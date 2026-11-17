(() => { W.load('wrong2', 22, 5, 'left'); const m = W.map; const rows = []; for (let y = 2; y <= 8; y++) { let s = ''; for (let x = 16; x <= 26; x++) s += m.g[y][x]; rows.push(y + ': ' + s); }
 const p = W.p; const info = { rows, solid: Array.from(Spr.SOLID).join(''), px: p.x, py: p.y, tile: [Math.floor(p.x/16), Math.floor((p.y-2)/16)], actors: W.actors.map(a => a.id + '@' + a.x + ',' + a.y + ' solid=' + a.solid + ' box=' + a.box), blockedLeft: W.blocked(p.x - 1.5, p.y, p), c: [-5,-3,5,0].length, bc: m.blockCircle || null };
 return JSON.stringify(info); })()
