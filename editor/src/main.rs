// no console window in release builds on Windows
#![cfg_attr(all(windows, not(debug_assertions)), windows_subsystem = "windows")]
//! Map editor for The Way.
//!
//! The editor screen itself is HTML/JS (editor/ui), because it must draw tiles and sprites with the game's own
//! renderer (js/sprites.js, js/world.js): that way what you see is exactly what the game shows, and it can never drift.
//! This program is the part that touches the disk and the system:
//!   * serves the project folder on 127.0.0.1 (the editor page and the game itself, always fresh, never cached),
//!   * saves the patch file js/mapedits.js (atomically) when the editor asks,
//!   * launches the game on the map being edited ("Run"),
//!   * opens the editor in its own window (Edge --app mode, so it looks like a normal program) and quits when it closes.
//!
//! Only 127.0.0.1 is listened on, the Host header is checked (against DNS rebinding) and every write needs the random
//! per-run token that is handed to the editor page, so no other web page can write to your files.

use serde_json::{json, Map, Value};
use std::collections::hash_map::RandomState;
use std::hash::{BuildHasher, Hasher};
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tiny_http::{Header, Method, Request, Response, Server};

const EDITS_FILE: &str = "js/mapedits.js";
const HEADER: &str = "/* Written by the map editor (editor/). Do not edit by hand; see js/mapedit.js for the format. */\n";
const MAX_BODY: u64 = 16 * 1024 * 1024;

struct State {
    root: PathBuf,
    token: String,
    port: u16,
    edits: Mutex<Map<String, Value>>,
    /// set when the editor window says goodbye; the program quits unless a request arrives within the grace period
    bye_at: Mutex<Option<Instant>>,
    served: AtomicU64,
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let flag = |name: &str| args.iter().any(|a| a == name);
    let value = |name: &str| args.iter().position(|a| a == name).and_then(|i| args.get(i + 1)).cloned();

    let root = match value("--root").map(PathBuf::from).or_else(find_root) {
        Some(r) => r,
        None => {
            eprintln!("Cannot find the game folder (a folder holding index.html and js/world.js).");
            eprintln!("Run the editor from inside the project, or pass --root <path>.");
            std::process::exit(1);
        }
    };

    let edits = load_edits(&root.join(EDITS_FILE));
    let (server, port) = bind(value("--port").and_then(|p| p.parse().ok()));
    let state = Arc::new(State {
        root,
        token: make_token(),
        port,
        edits: Mutex::new(edits),
        bye_at: Mutex::new(None),
        served: AtomicU64::new(0),
    });

    let url = format!("http://127.0.0.1:{}/editor/ui/index.html?token={}", port, state.token);
    println!("The Way map editor");
    println!("  project : {}", state.root.display());
    println!("  address : http://127.0.0.1:{}/editor/ui/index.html", port);
    println!("  maps with saved edits: {}", state.edits.lock().unwrap().len());
    println!("Close the editor window to quit (or press Ctrl+C here).");

    let server = Arc::new(server);
    for _ in 0..6 {
        let (server, state) = (server.clone(), state.clone());
        thread::spawn(move || {
            for request in server.incoming_requests() {
                handle(&state, request);
            }
        });
    }

    if flag("--no-open") {
        println!("Open this in a browser: {}", url);
    } else if flag("--browser") {
        open_default(&url);
    } else {
        open_app_window(&url);
    }

    // quit shortly after the editor window is closed (a page reload cancels it by making a request)
    loop {
        thread::sleep(Duration::from_millis(500));
        let due = { *state.bye_at.lock().unwrap() };
        if let Some(t) = due {
            if t.elapsed() > Duration::from_secs(4) {
                println!("Editor closed. Bye.");
                std::process::exit(0);
            }
        }
    }
}

/// the project folder: the first parent of the current directory or of the program that holds index.html and js/world.js
fn find_root() -> Option<PathBuf> {
    let mut starts = vec![std::env::current_dir().ok()?];
    if let Ok(exe) = std::env::current_exe() {
        if let Some(d) = exe.parent() {
            starts.push(d.to_path_buf());
        }
    }
    for s in starts {
        let mut dir = Some(s.as_path());
        while let Some(d) = dir {
            if d.join("index.html").is_file() && d.join("js").join("world.js").is_file() {
                return Some(d.to_path_buf());
            }
            dir = d.parent();
        }
    }
    None
}

fn bind(want: Option<u16>) -> (Server, u16) {
    let ports: Vec<u16> = match want {
        Some(p) => vec![p],
        None => (47321..47341).collect(),
    };
    for p in ports {
        if let Ok(s) = Server::http(format!("127.0.0.1:{}", p)) {
            return (s, p);
        }
    }
    eprintln!("No free port to listen on (tried 47321-47340). Is another editor already running?");
    std::process::exit(1);
}

fn make_token() -> String {
    let mut h = RandomState::new().build_hasher();
    h.write_u128(SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_nanos()).unwrap_or(1));
    h.write_u32(std::process::id());
    let a = h.finish();
    let mut h2 = RandomState::new().build_hasher();
    h2.write_u64(a);
    format!("{:016x}{:016x}", a, h2.finish())
}

// ---------------------------------------------------------------- the patch file

/// js/mapedits.js holds `window.MAP_EDITS = { ...json... };` : read the object between the first `{` and the last `}`
fn load_edits(path: &Path) -> Map<String, Value> {
    let text = match std::fs::read_to_string(path) {
        Ok(t) => t,
        Err(_) => return Map::new(),
    };
    let body = match text.find("MAP_EDITS") {
        Some(i) => &text[i..],
        None => return Map::new(),
    };
    let (a, b) = match (body.find('{'), body.rfind('}')) {
        (Some(a), Some(b)) if b > a => (a, b),
        _ => return Map::new(),
    };
    match serde_json::from_str::<Value>(&body[a..=b]) {
        Ok(Value::Object(m)) => m,
        Ok(_) => Map::new(),
        Err(e) => {
            eprintln!("WARNING: {} could not be read ({}); it will be rewritten from what you save.", path.display(), e);
            Map::new()
        }
    }
}

/// one map per line, keys sorted: small, stable diffs in git
fn save_edits(path: &Path, edits: &Map<String, Value>) -> std::io::Result<()> {
    let mut out = String::from(HEADER);
    out.push_str("window.MAP_EDITS = {\n");
    let n = edits.len();
    for (i, (k, v)) in edits.iter().enumerate() {
        out.push_str(&format!("{}: {}{}\n", Value::String(k.clone()), v, if i + 1 < n { "," } else { "" }));
    }
    out.push_str("};\n");
    let tmp = path.with_extension("js.tmp");
    std::fs::write(&tmp, out)?;
    std::fs::rename(&tmp, path)
}

// ---------------------------------------------------------------- requests

fn header(name: &str, value: &str) -> Header {
    Header::from_bytes(name.as_bytes(), value.as_bytes()).unwrap()
}

fn req_header(req: &Request, name: &str) -> Option<String> {
    req.headers().iter().find(|h| h.field.as_str().as_str().eq_ignore_ascii_case(name)).map(|h| h.value.as_str().to_string())
}

fn send(req: Request, code: u16, mime: &str, body: Vec<u8>) {
    let r = Response::from_data(body)
        .with_status_code(code)
        .with_header(header("Content-Type", mime))
        .with_header(header("Cache-Control", "no-store"))
        .with_header(header("X-Content-Type-Options", "nosniff"));
    let _ = req.respond(r);
}

fn send_json(req: Request, code: u16, v: Value) {
    send(req, code, "application/json; charset=utf-8", v.to_string().into_bytes());
}

fn handle(state: &State, mut req: Request) {
    *state.bye_at.lock().unwrap() = None;
    state.served.fetch_add(1, Ordering::Relaxed);

    // DNS-rebinding guard: only our own address is a valid Host
    let host_ok = req_header(&req, "Host")
        .map(|h| h == format!("127.0.0.1:{}", state.port) || h == format!("localhost:{}", state.port))
        .unwrap_or(false);
    if !host_ok {
        return send(req, 403, "text/plain", b"forbidden".to_vec());
    }

    let url = req.url().to_string();
    let path = url.split('?').next().unwrap_or("/").to_string();

    if path.starts_with("/api/") {
        let token_ok = req_header(&req, "X-Editor-Token").map(|t| t == state.token).unwrap_or(false);
        return match (req.method(), path.as_str()) {
            (Method::Get, "/api/ping") => send_json(req, 200, json!({ "ok": true })),
            (Method::Post, "/api/bye") => {
                if token_ok {
                    *state.bye_at.lock().unwrap() = Some(Instant::now());
                }
                send_json(req, 200, json!({ "ok": true }))
            }
            (Method::Post, "/api/save") if token_ok => {
                let body = read_body(&mut req);
                api_save(state, req, body)
            }
            (Method::Post, "/api/run") if token_ok => {
                let body = read_body(&mut req);
                api_run(state, req, body)
            }
            (Method::Post, _) => send_json(req, 403, json!({ "ok": false, "error": "bad token or unknown call" })),
            _ => send_json(req, 404, json!({ "ok": false, "error": "unknown call" })),
        };
    }

    if *req.method() != Method::Get && *req.method() != Method::Head {
        return send(req, 405, "text/plain", b"method not allowed".to_vec());
    }
    serve_file(state, req, &path);
}

fn read_body(req: &mut Request) -> String {
    let mut s = String::new();
    let _ = req.as_reader().take(MAX_BODY).read_to_string(&mut s);
    s
}

/// body: { "id": "<map id>", "doc": { patch } | null }   (null: forget every edit of that map)
fn api_save(state: &State, req: Request, body: String) {
    let v: Value = match serde_json::from_str(&body) {
        Ok(v) => v,
        Err(e) => return send_json(req, 400, json!({ "ok": false, "error": format!("bad JSON: {}", e) })),
    };
    let id = v.get("id").and_then(|x| x.as_str()).unwrap_or("");
    if !valid_id(id) {
        return send_json(req, 400, json!({ "ok": false, "error": "bad map id" }));
    }
    let mut edits = state.edits.lock().unwrap();
    match v.get("doc") {
        Some(Value::Object(d)) if !d.is_empty() => {
            edits.insert(id.to_string(), Value::Object(d.clone()));
        }
        Some(Value::Null) | Some(Value::Object(_)) => {
            edits.remove(id);
        }
        _ => return send_json(req, 400, json!({ "ok": false, "error": "doc must be an object or null" })),
    }
    match save_edits(&state.root.join(EDITS_FILE), &edits) {
        Ok(()) => send_json(req, 200, json!({ "ok": true, "maps": edits.len() })),
        Err(e) => send_json(req, 500, json!({ "ok": false, "error": format!("cannot write {}: {}", EDITS_FILE, e) })),
    }
}

/// body: { "map", "x", "y", "dir", "ch", "lang" } : open the game in the default browser, standing on that tile
fn api_run(state: &State, req: Request, body: String) {
    let v: Value = serde_json::from_str(&body).unwrap_or(Value::Null);
    let map = v.get("map").and_then(|x| x.as_str()).unwrap_or("");
    if !valid_id(map) {
        return send_json(req, 400, json!({ "ok": false, "error": "bad map id" }));
    }
    let num = |k: &str, d: i64| v.get(k).and_then(|x| x.as_i64()).unwrap_or(d).clamp(0, 9999);
    let dir = match v.get("dir").and_then(|x| x.as_str()) {
        Some(d @ ("up" | "down" | "left" | "right")) => d,
        _ => "down",
    };
    let lang = match v.get("lang").and_then(|x| x.as_str()) {
        Some("fr") => "fr",
        _ => "en",
    };
    let url = format!(
        "http://127.0.0.1:{}/index.html?editmap={}&x={}&y={}&dir={}&ch={}&lang={}&nointro=1",
        state.port, map, num("x", 2), num("y", 2), dir, num("ch", 1).max(1), lang
    );
    open_default(&url);
    send_json(req, 200, json!({ "ok": true, "url": url }))
}

fn valid_id(id: &str) -> bool {
    !id.is_empty() && id.len() <= 64 && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-')
}

// ---------------------------------------------------------------- static files

fn percent_decode(s: &str) -> Option<String> {
    let b = s.as_bytes();
    let mut out = Vec::with_capacity(b.len());
    let mut i = 0;
    while i < b.len() {
        if b[i] == b'%' {
            let h = std::str::from_utf8(b.get(i + 1..i + 3)?).ok()?;
            out.push(u8::from_str_radix(h, 16).ok()?);
            i += 3;
        } else {
            out.push(b[i]);
            i += 1;
        }
    }
    String::from_utf8(out).ok()
}

fn mime_of(p: &Path) -> &'static str {
    match p.extension().and_then(|e| e.to_str()).map(|e| e.to_ascii_lowercase()).as_deref() {
        Some("html") | Some("htm") => "text/html; charset=utf-8",
        Some("js") | Some("mjs") => "text/javascript; charset=utf-8",
        Some("css") => "text/css; charset=utf-8",
        Some("json") => "application/json; charset=utf-8",
        Some("png") => "image/png",
        Some("gif") => "image/gif",
        Some("jpg") | Some("jpeg") => "image/jpeg",
        Some("svg") => "image/svg+xml",
        Some("ico") => "image/x-icon",
        Some("woff2") => "font/woff2",
        Some("woff") => "font/woff",
        Some("flac") => "audio/flac",
        Some("ogg") => "audio/ogg",
        Some("mp3") => "audio/mpeg",
        Some("txt") | Some("md") => "text/plain; charset=utf-8",
        _ => "application/octet-stream",
    }
}

fn serve_file(state: &State, req: Request, url_path: &str) {
    let decoded = match percent_decode(url_path) {
        Some(d) => d,
        None => return send(req, 400, "text/plain", b"bad path".to_vec()),
    };
    let rel = if decoded == "/" { "/editor/ui/index.html".to_string() } else { decoded };
    let mut full = state.root.clone();
    for part in rel.split('/').filter(|p| !p.is_empty()) {
        // no climbing out of the project, no drive letters / alternate streams, and never the git folder
        if part == ".." || part == "." || part.contains(':') || part.contains('\\') || part.eq_ignore_ascii_case(".git") {
            return send(req, 403, "text/plain", b"forbidden".to_vec());
        }
        full.push(part);
    }
    if full.is_dir() {
        full.push("index.html");
    }
    match std::fs::read(&full) {
        Ok(bytes) => send(req, 200, mime_of(&full), bytes),
        Err(_) => send(req, 404, "text/plain", b"not found".to_vec()),
    }
}

// ---------------------------------------------------------------- launching windows

#[cfg(windows)]
fn open_default(url: &str) {
    // the empty "" is the window title that `start` expects before a URL
    use std::os::windows::process::CommandExt;
    let _ = Command::new("cmd").args(["/C", "start", "", url]).creation_flags(0x0800_0000).spawn(); // CREATE_NO_WINDOW
}
#[cfg(target_os = "macos")]
fn open_default(url: &str) {
    let _ = Command::new("open").arg(url).spawn();
}
#[cfg(all(unix, not(target_os = "macos")))]
fn open_default(url: &str) {
    let _ = Command::new("xdg-open").arg(url).spawn();
}

#[cfg(windows)]
fn find_browser_exe() -> Option<std::path::PathBuf> {
    use std::path::PathBuf;
    let mut roots: Vec<PathBuf> = Vec::new();
    for var in ["ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"] {
        if let Ok(v) = std::env::var(var) {
            roots.push(PathBuf::from(v));
        }
    }
    for r in &roots {
        let fixed = [r.join("Microsoft/Edge/Application/msedge.exe"), r.join("Google/Chrome/Application/chrome.exe")];
        for p in fixed {
            if p.exists() {
                return Some(p);
            }
        }
        // EdgeCore keeps msedge.exe in a versioned folder
        if let Ok(rd) = std::fs::read_dir(r.join("Microsoft/EdgeCore")) {
            let mut dirs: Vec<PathBuf> = rd.flatten().map(|e| e.path().join("msedge.exe")).filter(|p| p.exists()).collect();
            dirs.sort();
            if let Some(p) = dirs.pop() {
                return Some(p);
            }
        }
    }
    None
}

/// the editor in its own chromeless window (Edge or Chrome --app); falls back to the default browser
/// Windows: find the editor's browser window by its title, give it the editor's own icon (taskbar + title bar,
/// instead of the browser's) and maximise it once. Runs in the background for a while because the window
/// appears a moment after the browser starts and the browser may reset the icon when the page's favicon loads.
#[cfg(windows)]
fn brand_window() {
    use windows_sys::Win32::Foundation::{BOOL, HWND, LPARAM};
    use windows_sys::Win32::System::LibraryLoader::GetModuleHandleW;
    use windows_sys::Win32::UI::WindowsAndMessaging::*;
    const TITLE: &str = "The Way - Map Editor";
    struct Ctx { found: Vec<HWND> }
    unsafe extern "system" fn each(h: HWND, lp: LPARAM) -> BOOL {
        let ctx = &mut *(lp as *mut Ctx);
        if IsWindowVisible(h) != 0 {
            let mut buf = [0u16; 128];
            let n = GetWindowTextW(h, buf.as_mut_ptr(), 128);
            if n > 0 && String::from_utf16_lossy(&buf[..n as usize]) == TITLE {
                ctx.found.push(h);
            }
        }
        1
    }
    thread::spawn(|| unsafe {
        let hinst = GetModuleHandleW(std::ptr::null());
        let big = LoadImageW(hinst, 1 as *const u16, IMAGE_ICON, 32, 32, 0);
        let small = LoadImageW(hinst, 1 as *const u16, IMAGE_ICON, 16, 16, 0);
        let mut maximised = false;
        for i in 0..60 {
            let mut ctx = Ctx { found: Vec::new() };
            EnumWindows(Some(each), &mut ctx as *mut Ctx as LPARAM);
            for h in ctx.found {
                if !big.is_null() { SendMessageW(h, WM_SETICON, ICON_BIG as usize, big as LPARAM); }
                if !small.is_null() { SendMessageW(h, WM_SETICON, ICON_SMALL as usize, small as LPARAM); }
                if !maximised { ShowWindow(h, SW_MAXIMIZE); maximised = true; }
            }
            thread::sleep(Duration::from_millis(if i < 20 { 250 } else { 1000 }));
        }
    });
}

fn open_app_window(url: &str) {
    #[cfg(windows)]
    {
        brand_window();
        if let Some(exe) = find_browser_exe() {
            if Command::new(exe).args([&format!("--app={}", url), "--start-maximized"]).spawn().is_ok() {
                return;
            }
        }
        for exe in ["msedge", "chrome"] {
            use std::os::windows::process::CommandExt;
            let ok = Command::new("cmd")
                .creation_flags(0x0800_0000)
                .args(["/C", "start", "", exe, &format!("--app={}", url), "--start-maximized"])
                .status()
                .map(|s| s.success())
                .unwrap_or(false);
            if ok {
                return;
            }
        }
    }
    open_default(url);
}
