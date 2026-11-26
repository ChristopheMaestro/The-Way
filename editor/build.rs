// Gives map-editor.exe its own icon (editor/icon.ico). If the toolchain has no resource compiler the build still
// succeeds; the exe just keeps the default icon (the shortcut made by make-shortcut.ps1 has the icon either way).
fn main() {
    println!("cargo:rerun-if-changed=icon.ico");
    #[cfg(windows)]
    {
        let mut res = winresource::WindowsResource::new();
        res.set_icon("icon.ico");
        res.set("ProductName", "The Way - Map Editor");
        res.set("FileDescription", "The Way - Map Editor");
        if let Err(e) = res.compile() {
            println!("cargo:warning=could not embed the icon in the exe: {}", e);
        }
    }
}
