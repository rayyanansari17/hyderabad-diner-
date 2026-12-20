  for (let j = 0; j < 2; j++) { const sx = (.8 + j * 5.6) * k, sw = 4.4 * k, sy = H - 2.9 * k, sh = 2.9 * k; g.fillStyle = '#6a6e72'; g.fillRect(sx, sy, sw, sh); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; for (let yy = sy + 8; yy < sy + sh; yy += 12) { g.beginPath(); g.moveTo(sx, yy); g.lineTo(sx + sw, yy); g.stroke(); } }
  grain(g, Wd, H, 10, 4); return c;
}
function drawOpposite() { // across the road: plain buildings, only one sign — MOHAMMEDIA FOREX, opposite the diner
  const Wd = 4096, H = 832, k = Wd / 64; const [c, g] = makeCanvas(Wd, H); const r = rng(5);
  const blds = [[-29, -20, 11], [-20, -12, 9], [-12, -4.5, 12.5], [-4.5, 10.5, 10], [10.5, 18, 12], [18, 26, 9.5], [26, 35, 11.5]];
  const X = m => (m + 29) * k, Y = m => H - m * k;
  for (const [a, b, h] of blds) {
    const hue = 25 + r() * 25; g.fillStyle = `hsl(${hue},${10 + r() * 14}%,${24 + r() * 14}%)`; g.fillRect(X(a), Y(h), (b - a) * k + 1, h * k);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X(a), Y(h), (b - a) * k, .3 * k);
    for (let fy = 4.2; fy < h - 1.5; fy += 3.1) for (let wx = a + .8; wx < b - 1.2; wx += 2.4) {
      const lit = r() < .45; g.fillStyle = lit ? `hsl(${35 + r() * 15},${60 + r() * 25}%,${52 + r() * 18}%)` : '#141317';
      g.fillRect(X(wx), Y(fy + 1.6), 1.3 * k, 1.5 * k); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X(wx) - 4, Y(fy) + 2, 1.3 * k + 8, 6);
    }
    if (!(a <= 3 && b >= 3)) for (let sx = a + .5; sx < b - 2; sx += 3.6) { const sw = Math.min(3.1, b - .4 - sx); g.fillStyle = '#4a4d51'; g.fillRect(X(sx), Y(2.8), sw * k, 2.8 * k); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; for (let yy = Y(2.8) + 6; yy < H; yy += 11) { g.beginPath(); g.moveTo(X(sx), yy); g.lineTo(X(sx + sw), yy); g.stroke(); } }
  }
  // MOHAMMEDIA FOREX — lit shop right opposite the diner
  const fx0 = -.2, fx1 = 6.3;
  const gl = g.createLinearGradient(0, Y(2.8), 0, H); gl.addColorStop(0, '#fff1d0'); gl.addColorStop(1, '#d9a85e');
  g.fillStyle = gl; g.fillRect(X(fx0 + .3), Y(2.75), (fx1 - fx0 - .6) * k, 2.75 * k);
  g.fillStyle = 'rgba(40,30,20,.55)'; for (let x = fx0 + 1.2; x < fx1 - .5; x += 1.6) g.fillRect(X(x), Y(2.75), 6, 2.75 * k);
  g.fillStyle = '#0d3b66'; g.fillRect(X(fx0), Y(3.85), (fx1 - fx0) * k, 1.0 * k);
  g.fillStyle = '#F5C518'; g.fillRect(X(fx0), Y(2.9), (fx1 - fx0) * k, .12 * k);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(.78 * k); spacedText(g, 'MOHAMMEDIA FOREX', X((fx0 + fx1) / 2), Y(3.36), 6);
  grain(g, Wd, H, 8, 11); return c;
}

function drawSign(text, col, icon) {
  const Wd = 768, H = 256; const [c, g] = makeCanvas(Wd, H);
  g.fillStyle = '#1b1411'; rr(g, 0, 0, Wd, H, 30); g.fill(); g.strokeStyle = col; g.lineWidth = 8; rr(g, 8, 8, Wd - 16, H - 16, 24); g.stroke();
  g.fillStyle = col; const cx = 130, cy = 128;
  if (icon === 'drop') { g.beginPath(); g.moveTo(cx, cy - 70); g.bezierCurveTo(cx + 60, cy, cx + 50, cy + 66, cx, cy + 66); g.bezierCurveTo(cx - 50, cy + 66, cx - 60, cy, cx, cy - 70); g.fill(); }
  else if (icon !== 'none') { g.beginPath(); g.arc(cx, cy - 58, 24, 0, 7); g.fill(); if (icon === 'lady') { g.beginPath(); g.moveTo(cx, cy - 30); g.lineTo(cx + 44, cy + 40); g.lineTo(cx - 44, cy + 40); g.closePath(); g.fill(); g.fillRect(cx - 22, cy + 40, 12, 40); g.fillRect(cx + 10, cy + 40, 12, 40); } else { rr(g, cx - 30, cy - 30, 60, 76, 12); g.fill(); g.fillRect(cx - 26, cy + 40, 20, 42); g.fillRect(cx + 6, cy + 40, 20, 42); } }
  g.fillStyle = '#FFF3DD'; g.font = font(140); g.textBaseline = 'middle'; if (icon === 'none') { g.textAlign = 'center'; g.fillText(text, Wd / 2, 136); } else { g.textAlign = 'left'; g.fillText(text, 230, 136); }
  return c;
}
function drawNeon(text, col, w = 1024, h = 300, size = 130) {
  const [c, g] = makeCanvas(w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(size, 'script');
  g.lineJoin = 'round';
  for (const [blur, lw, a] of [[60, 16, .55], [30, 12, .8], [12, 8, 1]]) { g.shadowColor = col; g.shadowBlur = blur; g.strokeStyle = col; g.globalAlpha = a; g.lineWidth = lw; g.strokeText(text, w / 2, h / 2); }
  g.globalAlpha = 1; g.shadowBlur = 0; g.strokeStyle = '#fffaf0'; g.lineWidth = 3.5; g.strokeText(text, w / 2, h / 2);
  return c;
}
function drawTV() {
  const Wd = 1024, H = 576; const [c, g] = makeCanvas(Wd, H);
  const sky = g.createLinearGradient(0, 0, 0, H * .28); sky.addColorStop(0, '#0a0d1a'); sky.addColorStop(1, '#1f2433'); g.fillStyle = sky; g.fillRect(0, 0, Wd, H * .3);
  const r = rng(8); for (let i = 0; i < 1400; i++) { g.fillStyle = `hsl(${r() * 360},50%,${30 + r() * 40}%)`; g.fillRect(r() * Wd, H * .1 + r() * H * .18, 3, 3); }
  const fld = g.createLinearGradient(0, H * .28, 0, H); fld.addColorStop(0, '#2f7d34'); fld.addColorStop(1, '#1e5c22'); g.fillStyle = fld; g.fillRect(0, H * .28, Wd, H * .72);
  for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.beginPath(); g.moveTo(Wd / 2 - 40 - i * 140, H); g.lineTo(Wd / 2 - 20 - i * 34, H * .28); g.lineTo(Wd / 2 - 20 - (i + 1) * 34, H * .28); g.lineTo(Wd / 2 - 40 - (i + 1) * 140, H); g.fill(); g.beginPath(); g.moveTo(Wd / 2 + 40 + i * 140, H); g.lineTo(Wd / 2 + 20 + i * 34, H * .28); g.lineTo(Wd / 2 + 20 + (i + 1) * 34, H * .28); g.lineTo(Wd / 2 + 40 + (i + 1) * 140, H); g.fill(); }
  g.fillStyle = '#c9b48a'; g.beginPath(); g.moveTo(Wd / 2 - 70, H); g.lineTo(Wd / 2 - 24, H * .3); g.lineTo(Wd / 2 + 24, H * .3); g.lineTo(Wd / 2 + 70, H); g.fill();
  g.fillStyle = '#f3f3f3'; g.fillRect(Wd / 2 - 10, H * .78, 6, 60); g.fillRect(Wd / 2 + 4, H * .78, 6, 60); g.fillRect(Wd / 2 - 6, H * .34, 12, 22);
  g.fillStyle = '#1565c0'; g.fillRect(Wd / 2 - 16, H * .64, 32, 70); g.fillStyle = '#f0c27b'; g.beginPath(); g.arc(Wd / 2, H * .62, 14, 0, 7); g.fill();
  g.fillStyle = 'rgba(8,10,25,.88)'; rr(g, 30, H - 92, 470, 64, 10); g.fill();
  g.fillStyle = '#F5C518'; g.fillRect(30, H - 92, 12, 64);
  g.fillStyle = '#fff'; g.font = font(34, 'pop', '800'); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('HYD  187/3', 60, H - 60);
  g.font = font(24, 'pop', '600'); g.fillStyle = '#bcd'; g.fillText('18.4 OV  ·  RR 10.1', 270, H - 60);
  g.fillStyle = '#e53935'; rr(g, Wd - 130, 24, 100, 40, 8); g.fill(); g.fillStyle = '#fff'; g.font = font(24, 'pop', '800'); g.textAlign = 'center'; g.fillText('LIVE', Wd - 80, 45);
  return c;
}
function drawRiser(word, i) {
  const [c, g] = makeCanvas(512, 96); const dark = i % 2 === 0;
  g.fillStyle = dark ? '#3E2723' : '#F5C518'; g.fillRect(0, 0, 512, 96);
  g.fillStyle = dark ? '#F5C518' : '#3E2723'; g.font = font(70); g.textAlign = 'center'; g.textBaseline = 'middle'; spacedText(g, word, 256, 52, 6);
  return c;
}
function drawPoster(kind) {
  const Wd = 512, H = 683; const [c, g] = makeCanvas(Wd, H);
  const cfg = { burger: ['#F5C518', '#3E2723', 'SMASH', 'BURGER', illBurger], chai: ['#D35400', '#FFF3DD', 'CUTTING', 'CHAI', illChai], brew: ['#0E5A53', '#FFF3DD', 'COLD', 'BREW', illBottle] }[kind];
  g.fillStyle = cfg[0]; g.fillRect(0, 0, Wd, H);
  g.save(); g.translate(Wd / 2, 270); cfg[4](g, 330); g.restore();
  g.fillStyle = cfg[1]; g.textAlign = 'center'; g.font = font(78); g.fillText(cfg[2], Wd / 2, 540); g.font = font(120); g.fillText(cfg[3], Wd / 2, 640);
  return c;
}
function drawDecal() { const S = 512; const [c, g] = makeCanvas(S, S); g.fillStyle = '#F5C518'; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 6, 0, 7); g.fill(); g.strokeStyle = '#3E2723'; g.lineWidth = 14; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 30, 0, 7); g.stroke(); g.fillStyle = '#3E2723'; g.beginPath(); g.moveTo(S / 2, 70); g.lineTo(S / 2 + 90, 190); g.lineTo(S / 2 + 35, 190); g.lineTo(S / 2 + 35, 300); g.lineTo(S / 2 - 35, 300); g.lineTo(S / 2 - 35, 190); g.lineTo(S / 2 - 90, 190); g.closePath(); g.fill(); g.textAlign = 'center'; g.font = font(64); g.fillText('DINE-IN UP', S / 2, 380); return c; }
function drawParkingStencil() { const [c, g] = makeCanvas(1024, 256); g.fillStyle = 'rgba(245,197,24,.85)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(170); spacedText(g, 'TWO-WHEELER PARKING', 512, 136, 10); return c; }
function drawPlate() { const [c, g] = makeCanvas(256, 96); g.fillStyle = '#f6f6f2'; g.fillRect(0, 0, 256, 96); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(4, 4, 248, 88); g.fillStyle = '#111'; g.font = font(58); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TS 09', 128, 52); return c; }
function drawWashroom() { const [c, g] = makeCanvas(256, 96); g.fillStyle = '#3E2723'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#FFF3DD'; g.font = font(54); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WASHROOM', 128, 52); return c; }
function drawGlassVinyl() { const [c, g] = makeCanvas(2048, 128); g.fillStyle = 'rgba(255,255,255,.0)'; g.fillRect(0, 0, 2048, 128); g.fillStyle = 'rgba(255,255,255,.32)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(64); spacedText(g, 'MINISTRY OF CHEESE  ·  TRILLION CAFÉ  ·  CHARMINAR CHAI', 1024, 66, 12); return c; }

/* ───────────────────────── materials ───────────────────────── */
let M = {};
function std(p) { const { env = .35, ...rest } = p; const m = new THREE.MeshStandardMaterial(rest); m.envMapIntensity = env; return m; }
function paint(col) { return new THREE.MeshPhysicalMaterial({ color: col, metalness: .45, roughness: .32, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .9 }); }
function glow(col, k = 2.5) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: false }); }
function texMat(canvas, { emissive = 0, rough = .7, srgb = true, emissiveCanvas = null, transparent = false, basic = false, k = 1 } = {}) {
  const t = toTex(canvas, { srgb });
  if (basic) { const m = new THREE.MeshBasicMaterial({ map: t, transparent, toneMapped: !transparent, depthWrite: !transparent }); if (k !== 1) m.color.setScalar(k); return m; }
  const m = std({ map: t, roughness: rough, transparent, env: .3 });
  if (emissive) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = emissiveCanvas ? toTex(emissiveCanvas) : t; m.emissiveIntensity = emissive; }
  return m;
}
function buildMaterials() {
  const tile = texTile();
  M.tile = std({ map: tile.map, roughnessMap: tile.rough, roughness: 1, env: .9 });
  M.epoxy = std({ map: texEpoxy(), roughness: .5, env: .4 });
  M.brick = std({ map: texBrick(), roughness: .95, env: .1 });
  const pl = texPlaster(3);
  M.plaster = std({ map: pl, color: 0xefe7da, roughness: .9, env: .2 });
  M.plasterBrown = std({ map: pl, color: 0x3b2a22, roughness: .85, env: .2 });
  M.charcoal = std({ map: pl, color: 0x2a2522, roughness: .8, env: .2 });
  M.ceilDark = std({ color: 0x1b1a19, roughness: .95, env: .1 });
  M.ceilWhite = std({ color: 0xf2f2f0, roughness: .9, env: .2 });
  M.oak = std({ map: texOak(4), roughness: .42, env: .4 });
  M.oakDark = std({ map: texOak(8, '#6b4428'), roughness: .5, env: .35 });
  M.black = std({ color: 0x161616, roughness: .38, metalness: .7, env: .6 });
  M.chrome = std({ color: 0xdedede, roughness: .12, metalness: 1, env: 1.2 });
  M.steel = std({ color: 0xc4c8cc, roughness: .3, metalness: 1, env: 1.0 });
  M.ductBlack = std({ color: 0x222222, roughness: .55, metalness: .5, env: .3 });
  M.steelDark = std({ color: 0x6d7174, roughness: .4, metalness: .9, env: .8 });
  M.leather = std({ color: 0x5a3220, roughness: .55, env: .3 });
  M.seat = std({ color: 0x141414, roughness: .6, env: .3 });
  M.rubber = std({ color: 0x121212, roughness: .85, env: .1 });
  M.glass = new THREE.MeshStandardMaterial({ color: 0xbfd9de, transparent: true, opacity: .07, roughness: .03, metalness: .1, envMapIntensity: .35, depthWrite: false, side: THREE.DoubleSide });
  M.glassRail = new THREE.MeshStandardMaterial({ color: 0xcfe6ea, transparent: true, opacity: .18, roughness: .05, metalness: .1, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide });
  M.subway = std({ map: texSubway(), roughness: .25, env: .5 }); M.subway.userData.noReceive = true;
  M.kSteel = std({ color: 0xc4c8cc, roughness: .3, metalness: 1, env: 1.0 }); M.kSteel.userData.noReceive = true;
  M.terracotta = std({ map: texTerracotta(), roughness: .7, env: .2 }); M.terracotta.userData.noReceive = true;
  M.yellow = std({ color: 0xF5C518, roughness: .35, env: .4 });
  M.brown = std({ color: 0x3E2723, roughness: .5, env: .3 });
  M.cream = std({ color: 0xFFF3DD, roughness: .6, env: .3 });
  M.white = std({ color: 0xf4f4f2, roughness: .35, env: .5 });
  M.ceramic = std({ color: 0xfbfbf8, roughness: .15, env: .7 });
  M.kraft = std({ color: 0xb08a5c, roughness: .9, env: .1 });
  M.asphalt = std({ map: texAsphalt(), roughness: .9, env: .15 });
  M.sidewalk = std({ map: texSidewalk(), roughness: .85, env: .15 });
  M.lineY = std({ color: 0xF5C518, roughness: .6, env: .2 });
  M.lineW = std({ color: 0xe8e8e0, roughness: .7, env: .2 });
  M.cladding = std({ color: 0x2b1d17, roughness: .6, env: .3 });
  M.shutter = std({ color: 0x5e6266, roughness: .5, metalness: .6, env: .5 });
  M.bulb = glow(0xffc98a, 3.2);
  M.led = glow(0xfff2dc, 2.2);
  M.ledCool = glow(0xeaf4ff, 1.6);
  M.redLamp = std({ color: 0x7a0b0b, roughness: .3, env: .6 });
  M.lens = std({ color: 0xdde3e8, roughness: .05, metalness: .2, env: 1.2 });
  M.green = std({ color: 0x2f6b34, roughness: .7, env: .2 });
  M.greenL = std({ color: 0x4f9a46, roughness: .65, env: .2 });
  M.soil = std({ color: 0x2b1d14, roughness: 1, env: .05 });
  M.panelBrown = std({ map: pl, color: 0x3b2a22, roughness: .85, env: .2, side: THREE.DoubleSide });
  M.whiteBldg = std({ color: 0xe9e6e0, roughness: .9, env: .1 }); M.redBldg = std({ color: 0xb71c1c, roughness: .7, env: .1 }); M.cladding2 = std({ color: 0xb8aa92, roughness: .9, env: .1 });
  M.pot = std({ color: 0xd9d2c6, roughness: .7, env: .2 });
  M.bun = std({ color: 0xd48a3a, roughness: .6, env: .2 });
  M.patty = std({ color: 0x4a2414, roughness: .8, env: .1 });
  M.cheese = std({ color: 0xffbf1a, roughness: .5, env: .2 });
  M.fry = std({ color: 0xf2bd3c, roughness: .6, env: .2 });
  M.red = std({ color: 0xc62828, roughness: .5, env: .3 });
  M.tea = std({ color: 0x9a5422, roughness: .1, env: .5 });
  M.coffee = std({ color: 0x3b2418, roughness: .15, env: .5 });
  M.oil = std({ color: 0x8a6a1a, roughness: .05, metalness: .2, env: 1 });
  M.griddle = std({ color: 0x1c1c1c, roughness: .25, metalness: .8, env: .7 });
  M.screenOff = std({ color: 0x0a0a0a, roughness: .1, env: .8 });

  M.mocWall = texMat(drawMOCWall(), { emissive: .12, rough: .75 });
  M.eastWall = texMat(drawEastWall(), { emissive: .12, rough: .75 });
  M.brands3 = texMat(drawBrands3(), { emissive: .1, rough: .7 });
  const [fc, fe] = drawFascia(); M.fascia = texMat(fc, { emissive: 2.2, emissiveCanvas: fe, rough: .5 });
  const [rc, re] = drawReceptionFront(); M.recFront = texMat(rc, { emissive: 1.6, emissiveCanvas: re, rough: .55 });
  M.menu = texMat(drawMenuBoard(), { emissive: 1.0, rough: .4 });
  M.upSign = texMat(drawUpSign(), { emissive: .35, rough: .5 });
  M.tv = texMat(drawTV(), { basic: true, k: 1.25 });
  M.neonCheese = texMat(drawNeon('say cheese!', '#ffd54a'), { basic: true, transparent: true });
  M.neonChai = texMat(drawNeon('ek cutting?', '#ff9a3d'), { basic: true, transparent: true });
  M.tent = texMat(drawTentCard(), { rough: .6 });
  M.decal = texMat(drawDecal(), { rough: .5 });
  M.stencil = new THREE.MeshStandardMaterial({ map: toTex(drawParkingStencil()), transparent: true, roughness: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  M.plate = texMat(drawPlate(), { rough: .4 });
  M.washroom = texMat(drawWashroom(), { rough: .5 });
  M.vinyl = new THREE.MeshStandardMaterial({ map: toTex(drawGlassVinyl()), transparent: true, roughness: .3, depthWrite: false, side: THREE.DoubleSide });
  M.street = texMat(drawOpposite(), { basic: true, k: .85 });
  M.nbW = texMat(drawWhiteRedBldg(), { basic: true, k: .62 });
  M.nbE = texMat(drawOneFloorBldg(), { basic: true, k: .6 });
  M.deck = std({ map: texOak(12, '#7a4a2a'), roughness: .5, env: .3 });
  M.mirror = std({ color: 0xdfe6ea, roughness: .04, metalness: 1, env: 1.4 });
  M.hwSign = texMat(drawSign('HAND WASH', '#4FD1C5', 'drop'), { emissive: .5, rough: .5 });
  M.wcLadies = texMat(drawSign('LADIES', '#ff7aa8', 'lady'), { emissive: .5, rough: .5 });
  M.wcGents = texMat(drawSign('GENTS', '#5aa9ff', 'gent'), { emissive: .5, rough: .5 });
  M.staffSign = texMat(drawSign('STAFF ONLY', '#F5C518', 'none'), { emissive: .4, rough: .5 });
  M.posters = ['burger', 'chai', 'brew'].map(k => texMat(drawPoster(k), { rough: .5, emissive: .08 }));
  M.risers = ['WELCOME', 'TO THE', 'HYDERABAD', 'DINER', '★', 'SMASH', 'BURGERS', 'GRILLED', 'CHICKEN', 'LOADED', 'FRIES', 'CUTTING', 'CHAI', 'COLD', 'BREW', 'ALMOST', 'THERE!', '★'].map((w, i) => texMat(drawRiser(w, i), { rough: .5 }));
}

/* ───────────────────────── geometry helpers ───────────────────────── */
const root = new THREE.Group(); scene.add(root);
const dyn = new THREE.Group(); scene.add(dyn);
function mesh(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, parent = root) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m; }
function box(w, h, d, mat, x, y, z, o = {}) { const geo = o.round ? new RoundedBoxGeometry(w, h, d, 2, o.round) : new THREE.BoxGeometry(w, h, d); return mesh(geo, mat, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.parent || root); }
function boxE(x0, x1, y0, y1, z0, z1, mat, o) { return box(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, o); }
function cyl(rt, rb, h, mat, x, y, z, o = {}) { return mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 20, 1, !!o.open), mat, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.parent || root); }
function uvPlane(w, h, su = 1, sv = 1) { const g = new THREE.PlaneGeometry(w, h); if (su !== 1 || sv !== 1) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * su, a.getY(i) * sv); } return g; }
function floor(x0, x1, z0, z1, y, mat, tm = 0, parent = root) { const w = x1 - x0, d = z1 - z0; return mesh(uvPlane(w, d, tm ? w / tm : 1, tm ? d / tm : 1), mat, (x0 + x1) / 2, y, (z0 + z1) / 2, -PI / 2, 0, 0, parent); }
function ceil(x0, x1, z0, z1, y, mat) { const w = x1 - x0, d = z1 - z0; return mesh(uvPlane(w, d), mat, (x0 + x1) / 2, y, (z0 + z1) / 2, PI / 2, 0, 0); }
function wallX(x, z0, z1, y0, y1, mat, nx, tm = 0, parent = root) { const w = z1 - z0, h = y1 - y0; return mesh(uvPlane(w, h, tm ? w / tm : 1, tm ? h / tm : 1), mat, x, (y0 + y1) / 2, (z0 + z1) / 2, 0, nx > 0 ? PI / 2 : -PI / 2, 0, parent); }
function wallZ(z, x0, x1, y0, y1, mat, nz, tm = 0, parent = root) { const w = x1 - x0, h = y1 - y0; return mesh(uvPlane(w, h, tm ? w / tm : 1, tm ? h / tm : 1), mat, (x0 + x1) / 2, (y0 + y1) / 2, z, 0, nz > 0 ? 0 : PI, 0, parent); }
function rod(a, b, r, mat, parent = root, seg = 10) { const len = a.distanceTo(b); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); parent.add(m); return m; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ───────────────────────── building shell ───────────────────────── */
function buildShell() {
  floor(0, W, 0, 6.2, 0, M.epoxy, 2.0);
  floor(0, W, 6.2, D, 0, M.tile, 1.2);
  for (let k = 0; k <= 7; k++) { const z = .085 + k * .83; if (z > 6.0) continue; boxE(.05, 2.35, .001, .004, z - .03, z + .03, M.lineY); if (z < 3.0) boxE(W - 2.35, W - .05, .001, .004, z - .03, z + .03, M.lineY); }
  boxE(2.4, 2.45, .001, .004, .1, 6.0, M.lineY); boxE(3.65, 3.7, .001, .004, .1, 3.0, M.lineY);
  mesh(new THREE.PlaneGeometry(1.15, .29), M.stencil, 3.05, .006, 1.1, -PI / 2, 0, PI);
  wallX(0, 0, D, 0, G_CEIL, M.brick, 1, 1.2);
  wallX(W, 0, D, 0, G_CEIL, M.plaster, -1, 1.5);
  wallZ(D, 0, W, 0, G_CEIL, M.plaster, -1, 1.5);
  // ground ceiling with the stair opening
  ceil(0, W, 0, VOID.z0, G_CEIL, M.ceilDark); ceil(0, VOID.x0, VOID.z0, D, G_CEIL, M.ceilDark); ceil(VOID.x0, W, VOID.z1, D, G_CEIL, M.ceilDark);
  boxE(VOID.x0, W, G_CEIL, FF, VOID.z0 - .02, VOID.z0, M.cladding); boxE(VOID.x0 - .02, VOID.x0, G_CEIL, FF, VOID.z0, VOID.z1, M.cladding); boxE(VOID.x0, W, G_CEIL, FF, VOID.z1, VOID.z1 + .02, M.cladding);
  for (const x of [1.0, 3.05]) boxE(x - .03, x + .03, G_CEIL - .03, G_CEIL, .6, 5.6, M.led);
  boxE(5.07, 5.13, G_CEIL - .03, G_CEIL, .6, 5.3, M.led);
  for (const x of [.9, 2.1, 3.4]) boxE(x - .03, x + .03, G_CEIL - .03, G_CEIL, 6.6, D - 1.8, M.led);
  boxE(4.6, 4.66, G_CEIL - .03, G_CEIL, 9.5, D - 1.8, M.led);
  // first floor
  floor(0, W, 0, VOID.z0, FF, M.tile, 1.2); floor(0, VOID.x0, VOID.z0, KZ, FF, M.tile, 1.2); floor(VOID.x0, W, WK, KZ, FF, M.tile, 1.2);
  floor(0, W, KZ, D, FF, M.terracotta, .6);
  ceil(0, W, 0, KZ, F_CEIL, M.ceilDark); ceil(0, W, KZ, D, F_CEIL, M.ceilWhite);
  wallX(0.004, 0, WK, FF, F_CEIL, M.mocWall, 1); wallX(0.004, WK, KZ, FF, F_CEIL, M.plasterBrown, 1, 1.5);
  wallX(W - .004, 0, WK, FF, F_CEIL, M.eastWall, -1); wallX(W - .004, WK, KZ, FF, F_CEIL, M.plasterBrown, -1, 1.5);
  wallX(0, KZ, D, FF, F_CEIL, M.subway, 1, 1.2); wallX(W, KZ, D, FF, F_CEIL, M.subway, -1, 1.2); wallZ(D, 0, W, FF, F_CEIL, M.subway, -1, 1.2);
  // kitchen wall: door straight after the left turn at the end of the walkway
  const t = .06, pz0 = KZ - t, pz1 = KZ + t, y0 = FF, y1 = F_CEIL;
  const pieces = [[0, DOOR.x0, y0, y1], [DOOR.x0, DOOR.x1, y0 + 2.2, y1], [DOOR.x1, W, y0, y1]];
  for (const [a, b, c0, c1] of pieces) { boxE(a, b, c0, c1, pz0, pz1, M.charcoal); wallZ(pz1 + .002, a, b, c0, c1, M.subway, 1, 1.2); }
  // facade
  boxE(-.3, .15, 0, 7.0, -.3, .1, M.cladding); boxE(W - .15, W + .3, 0, 7.0, -.3, .1, M.cladding);
  boxE(-.3, W + .3, 3.0, 3.8, -.36, .06, M.cladding);
  mesh(new THREE.PlaneGeometry(6.5, .75), M.fascia, W / 2, 3.4, -.364, 0, PI, 0);
  boxE(.15, W - .15, 2.82, 3.0, -.12, .22, M.shutter);
  boxE(-.3, W + .3, 6.45, 7.05, -.3, .1, M.cladding);
  boxE(-.35, W + .35, 7.05, 7.12, -.35, .15, M.black);
  const gl = mesh(new THREE.PlaneGeometry(W - .3, F_CEIL - FF - .02), M.glass, W / 2, (FF + F_CEIL) / 2, 0.02, 0, 0, 0, dyn); gl.renderOrder = 2;
  const vin = mesh(new THREE.PlaneGeometry(4.6, .29), M.vinyl, W / 2, FF + 1.0, .03, 0, 0, 0, dyn); vin.renderOrder = 3;
  for (const x of [.15, 1.6, 3.05, 4.5, W - .15]) boxE(x - .03, x + .03, FF, F_CEIL, -.04, .08, M.black);
  for (const y of [FF + .02, FF + 2.35, F_CEIL - .02]) boxE(.12, W - .12, y - .03, y + .03, -.04, .08, M.black);
  boxE(0, W, G_CEIL, FF, -.02, 0, M.cladding);
  boxE(-.2, -.012, 0, 7.0, .1, D, M.cladding); boxE(W + .012, W + .2, 0, 7.0, .1, D, M.cladding); boxE(-.2, W + .2, 0, 7.0, D + .012, D + .2, M.cladding);
  boxE(-.2, W + .2, F_CEIL + .012, F_CEIL + .25, .1, D + .2, M.cladding);
  boxE(0, W, -.02, 0, -.3, 0, M.sidewalk);
}

/* ───────────────────────── street ───────────────────────── */
function buildStreet() {
  floor(-30, 36, -2.7, 0, 0.0, M.sidewalk, 1.2);
  floor(-30, 36, -12.6, -2.7, -.14, M.asphalt, 4);
  boxE(-30, 36, -.14, 0, -2.75, -2.7, M.sidewalk);
  for (let x = -28; x < 34; x += 4) boxE(x, x + 2, -.135, -.13, -7.7, -7.6, M.lineW);
  floor(-30, 36, -15.5, -12.6, 0, M.sidewalk, 1.2);
  mesh(new THREE.PlaneGeometry(64, 13), M.street, 3, 6.4, -15.4, 0, 0, 0);
  boxE(-12, -.2, 0, 16.6, -.4, 16.5, M.whiteBldg); mesh(new THREE.PlaneGeometry(11.8, 16.6), M.nbW, -6.1, 8.3, -.41, 0, PI, 0);
  boxE(-12.1, -.1, 16.6, 17.1, -.5, 16.5, M.redBldg);
  boxE(W + .2, W + 12, 0, 4.2, -.4, 16.5, M.cladding2); mesh(new THREE.PlaneGeometry(11.8, 4.2), M.nbE, W + 6.1, 2.1, -.41, 0, PI, 0);
  for (const x of [-3.2, 10.5]) { cyl(.06, .08, 6, M.black, x, 3, -2.3); boxE(x - .05, x + .05, 5.9, 6.0, -2.3, -1.3, M.black); box(.35, .08, .2, M.bulb, x, 5.85, -1.35); }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: {}, vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vP; void main(){ float h = clamp(vP.y,0.,1.); vec3 top=vec3(.02,.03,.07), mid=vec3(.07,.06,.12), hor=vec3(.28,.16,.12); vec3 c = mix(hor, mid, smoothstep(0.,.12,h)); c = mix(c, top, smoothstep(.12,.6,h)); gl_FragColor = vec4(c,1.); }' }));
  scene.add(sky);
}

/* ───────────────────────── ground floor fit-out ───────────────────────── */
const STANDING = [[.7, 6.55], [1.85, 6.55], [4.05, 5.0], [5.45, 3.7], [.75, 10.05], [2.3, 10.05], [4.4, 10.05], [5.55, 10.05], [.85, 11.55], [4.75, 11.55]];
const WR = { z0: D - 1.54, gents: [1.55, 2.45], ladies: [2.75, 3.65], staff: [4.95, 5.75] };   // washrooms on the back wall
const REC = { x0: 1.1, x1: 1.65, z0: 7.2, z1: 9.2 };   // reception on the right-hand brick wall, mid standing area
function buildGroundFitout() {
  for (const [x, z] of STANDING) standingTable(x, z);
  [[6.5, 0], [9.95, 2]].forEach(([z, i]) => { boxE(0, .04, 1.4, 2.3, z - .33, z + .33, M.black); wallX(.045, z - .3, z + .3, 1.43, 2.27, M.posters[i], 1); });
  // reception & parcel counter along the right-hand wall, facing the lane to the washrooms
  const { x0: rx0, x1: rx1, z0: cz0, z1: cz1 } = REC;
  boxE(rx0, rx1, .1, 1.0, cz0, cz1, M.brown); boxE(rx0, rx1 - .05, 0, .1, cz0 + .02, cz1 - .02, M.black);
  wallX(rx1 + .002, cz0, cz1, .1, 1.0, M.recFront, 1);
  boxE(rx0 - .02, rx1 + .05, 1.0, 1.06, cz0 - .02, cz1 + .02, M.yellow);
  box(.015, .16, .24, M.screenOff, rx0 + .3, 1.2, cz0 + .6); cyl(.02, .04, .12, M.black, rx0 + .33, 1.12, cz0 + .6);
  for (let k = 0; k < 4; k++) box(.16, .3, .26, M.kraft, rx0 + .25, 1.21 + Math.floor(k / 2) * .31, cz1 - .45 - (k % 2) * .3);
  cyl(.07, .07, .2, M.glassRail, rx0 + .3, 1.16, cz0 + 1.1, { seg: 16 });
  // back counter on the wall with the coffee machine
  boxE(.02, .58, 0, .9, cz0, cz1, M.oakDark); boxE(0, .6, .9, .94, cz0 - .02, cz1 + .02, M.white);
  boxE(.07, .5, .94, 1.42, cz0 + .2, cz0 + .95, M.steel); boxE(.07, .5, 1.42, 1.46, cz0 + .2, cz0 + .95, M.black);
  for (const z of [cz0 + .38, cz0 + .77]) cyl(.035, .035, .08, M.chrome, .53, 1.16, z, { seg: 12 });
  cyl(.09, .07, .32, M.black, .3, 1.1, cz0 + 1.3); cyl(.1, .1, .14, M.glassRail, .3, 1.33, cz0 + 1.3);
  for (let k = 0; k < 4; k++) cyl(.04, .035, .1, M.ceramic, .3, .99, cz0 + 1.6 + k * .14, { seg: 12 });
  wallX(.012, cz0 - .1, cz0 + 2.1, 1.7, 2.9, M.menu, 1);
  cyl(.07, .07, .45, M.red, .14, .5, 10.45, { seg: 16 });
  wallX(W - .01, .3, 2.6, 1.15, 2.4, M.brands3, -1);
  [[10.6, 1], [11.9, 0]].forEach(([z, i]) => { boxE(W - .04, W, 1.4, 2.3, z - .33, z + .33, M.black); wallX(W - .045, z - .3, z + .3, 1.43, 2.27, M.posters[i], -1); });
  box(.02, .5, .5, M.cream, .03, 2.2, .6); box(.022, .36, .36, M.yellow, .04, 2.2, .6);
  // DINE-IN UPSTAIRS sign hanging over the first step
  boxE(SA.x0 + .16, SA.x1 - .16, 2.06, G_CEIL, SA.z0 - .11, SA.z0 - .07, M.black);
  wallZ(SA.z0 - .112, SA.x0 + .19, SA.x1 - .19, 2.09, G_CEIL - .03, M.upSign, -1);
  // keep-clear lines in front of the stairs
  for (let z = 4.55; z < SA.z0 - .15; z += .26) boxE(SA.x0 + .32, SA.x1 - .06, .001, .004, z, z + .09, M.lineY);
  // front of the stair block: closed storage under the stairs with a branded standing ledge
  boxE(SB.x1, SA.x0, 0, 2.6, SA.z0, SA.z1, M.plaster); boxE(SB.x1 - .01, SA.x0 + .01, 2.6, 2.66, SA.z0 - .02, SA.z1, M.charcoal);
  wallZ(SA.z0 - .004, SB.x0 + .12, SA.x0 - .08, 1.2, 2.15, M.brands3, -1);
  boxE(SB.x0 + .15, SA.x0 - .05, 1.02, 1.06, SA.z0 - .32, SA.z0, M.oak);
  for (const x of [SB.x0 + .4, (SB.x0 + SA.x0) / 2, SA.x0 - .3]) boxE(x - .015, x + .015, .82, 1.02, SA.z0 - .05, SA.z0, M.black);
  // washrooms behind the white back wall: Gents, Ladies and a staff store
  boxE(0, W, 0, G_CEIL, WR.z0, D, M.plaster);
  boxE(0, W, 0, .1, WR.z0 - .012, WR.z0 + .01, M.charcoal);
  for (const [[x0, x1], sign] of [[WR.gents, M.wcGents], [WR.ladies, M.wcLadies], [WR.staff, M.staffSign]]) {
    const z = WR.z0, h = 2.05;
    boxE(x0, x1, 0, h, z - .035, z - .002, M.oakDark);
    boxE(x0 - .04, x0, 0, h + .04, z - .045, z, M.black); boxE(x1, x1 + .04, 0, h + .04, z - .045, z, M.black); boxE(x0 - .04, x1 + .04, h, h + .04, z - .045, z, M.black);
    rod(V(x1 - .1, .95, z - .05), V(x1 - .1, 1.2, z - .05), .012, M.chrome);
    wallZ(z - .047, (x0 + x1) / 2 - .3, (x0 + x1) / 2 + .3, 1.45, 1.65, sign, -1);
  }
}

/* ───────────────────────── stairs: two halves joined by the walkway ───────────────────────── */
function buildStairs() {
  const hy = .92, c = .04;
  // lower half: far-left wall, first step facing the entrance, climbing to the walkway
  for (let k = 1; k <= 8; k++) {
    const y = k * RISE, z0 = SA.z0 + (k - 1) * TREAD, z1 = SA.z0 + k * TREAD;
    boxE(SA.x0, SA.x1, 0, y - c, z0, z1, M.charcoal); boxE(SA.x0, SA.x1, y - c, y, z0 - .025, z1, M.oak);
    wallZ(z0 - .026, SA.x0, SA.x1, (k - 1) * RISE, y - c, M.risers[k - 1], -1);
  }
  wallZ(SA.z1 - .026, SA.x0, SA.x1, 8 * RISE, HL - c, M.risers[8], -1);
  // the walkway (half landing) along the kitchen wall, from the left wall to the centre
  boxE(SB.x0, W, 0, HL - c, SA.z1, WK, M.charcoal); boxE(SB.x0, W, HL - c, HL, SA.z1 - .025, WK, M.deck);
  boxE(SB.x0, W, HL - .005, HL + .002, SA.z1 - .03, SA.z1 + .02, M.yellow);
  boxE(SB.x0, W, HL - .05, FF + .02, WK - .02, WK + .1, M.plaster);
  wallZ(WK - .022, SB.x0 + .3, SB.x1 + .6, HL + .4, HL + 1.25, M.posters[2], -1);
  // upper half: from the end of the walkway straight up to the centre of the first floor, facing the glass front
  for (let j = 1; j <= 8; j++) {
    const y = HL + j * RISE, z1 = SA.z1 - (j - 1) * TREAD, z0 = SA.z1 - j * TREAD;
    boxE(SB.x0, SB.x1, 0, y - c, z0, z1, M.charcoal); boxE(SB.x0, SB.x1, y - c, y, z0, z1 + .025, M.oak);
    wallZ(z1 + .026, SB.x0, SB.x1, y - RISE, y - c, M.risers[8 + j], 1);
  }
  wallZ(SA.z0 + .026, SB.x0, SB.x1, FF - RISE, FF - c, M.risers[17], 1);
  // handrails
  rod(V(W - .06, RISE + hy, SA.z0 + .5 * TREAD), V(W - .06, HL + hy, SA.z1), .02, M.black);
  rod(V(SA.x0 + .05, RISE + hy, SA.z0 + .5 * TREAD), V(SA.x0 + .05, HL + hy, SA.z1 - .1), .025, M.oak);
  const xr = SB.x0 + .03;
  for (let j = 0; j <= 8; j += 2) { const y = HL + j * RISE, z = SA.z1 - (j + .5) * TREAD; rod(V(xr, y, z), V(xr, y + hy, z), .012, M.black); }
  rod(V(xr, HL + hy, SA.z1 - .1), V(xr, FF + hy, SA.z0), .025, M.oak);
  for (const z of [SA.z1 + .1, (SA.z1 + WK) / 2, WK - .08]) rod(V(xr, HL, z), V(xr, HL + hy, z), .012, M.black);
  rod(V(xr, HL + hy, SA.z1 - .1), V(xr, HL + hy, WK - .05), .025, M.oak);
  // first-floor glass guard round the stair well (open where the upper half arrives)
  const g = (len, x, z, ry) => { mesh(new THREE.PlaneGeometry(len, .9), M.glassRail, x, FF + .5, z, 0, ry, 0, dyn).renderOrder = 2; };
  g(W - SB.x1, (SB.x1 + W) / 2, SA.z0, 0); boxE(SB.x1, W, FF + 1.0, FF + 1.05, SA.z0 - .03, SA.z0 + .03, M.black);
  g(WK - SA.z0 - .02, SB.x0, (SA.z0 + WK) / 2, PI / 2); boxE(SB.x0 - .03, SB.x0 + .03, FF + 1.0, FF + 1.05, SA.z0, WK, M.black);
  g(W - SB.x0, (SB.x0 + W) / 2, WK + .1, 0); boxE(SB.x0, W, FF + 1.0, FF + 1.05, WK + .07, WK + .13, M.black);
  for (const [x, z] of [[SB.x1, SA.z0], [W - .03, SA.z0], [SB.x0, SA.z0], [SB.x0, WK + .1], [W - .03, WK + .1]]) boxE(x - .025, x + .025, FF, FF + 1.05, z - .025, z + .025, M.black);
}

/* ───────────────────────── first floor fit-out ───────────────────────── */
const DINING = [[.8, 1.0], [2.25, 1.0], [5.1, 1.0], [.8, 2.9], [2.25, 2.9], [5.1, 2.9], [.8, 4.75], [2.25, 4.75], [5.1, 4.75], [.8, 6.6], [.8, 8.3], [.8, 10.1], [4.2, 10.3], [5.4, 10.3]];
function buildFirstFitout() {
  const foods = { 0: ['burger', 'fries'], 4: ['latte', 'burger'], 6: ['fries', 'burger'], 10: ['burger', 'latte'] };
  DINING.forEach(([x, z], i) => table4(root, x, z, FF, foods[i]));
  const ty = FF + 2.25, tx = 4.75;
  boxE(tx - .85, tx + .85, ty - .49, ty + .49, KZ - .12, KZ - .06, M.black);
  mesh(new THREE.PlaneGeometry(1.64, .92), M.tv, tx, ty, KZ - .122, 0, PI, 0, dyn);
  boxE(tx - .5, tx + .5, ty - .66, ty - .58, KZ - .14, KZ - .06, M.black);
  mesh(new THREE.PlaneGeometry(1.5, .44), M.neonCheese, .04, FF + 2.86, 6.4, 0, PI / 2, 0, dyn);
  mesh(new THREE.PlaneGeometry(1.7, .5), M.neonChai, W - .04, FF + 2.62, 4.6, 0, -PI / 2, 0, dyn);
  // hand-wash station on the left as you arrive at the top, basins facing the dining side
  boxE(HW.x0, HW.x1 - .04, FF, FF + .84, HW.z0, HW.z1, M.oakDark); boxE(HW.x0 - .02, HW.x1, FF + .84, FF + .88, HW.z0 - .02, HW.z1 + .02, M.white);
  for (const z of [HW.z0 + .27, HW.z1 - .27]) {
    cyl(.17, .15, .03, M.ceramic, HW.x0 + .26, FF + .895, z, { seg: 28 }); cyl(.13, .13, .005, M.steelDark, HW.x0 + .26, FF + .912, z, { seg: 24 });
    rod(V(HW.x1 - .12, FF + .88, z), V(HW.x1 - .12, FF + 1.1, z), .014, M.chrome); rod(V(HW.x1 - .12, FF + 1.1, z), V(HW.x1 - .26, FF + 1.08, z), .012, M.chrome);
    box(.07, .16, .07, M.white, HW.x1 - .07, FF + 1.15, z + .17);
  }
  boxE(HW.x1 - .04, HW.x1 + .04, FF + .88, FF + 2.35, HW.z0 - .02, HW.z1 + .02, M.charcoal);
  wallX(HW.x1 - .042, HW.z0 + .04, HW.z1 - .04, FF + 1.05, FF + 1.95, M.mirror, -1);
  wallX(HW.x1 - .042, HW.z0 + .1, HW.z1 - .1, FF + 2.02, FF + 2.3, M.hwSign, -1);
  cyl(.2, .2, SA.z0 - 1.6, M.ductBlack, 3.85, F_CEIL - .32, (SA.z0 + 1.3) / 2 - .2, { rx: PI / 2, seg: 24 }); cyl(.21, .21, .03, M.ductBlack, 3.85, F_CEIL - .32, 1.3, { rx: PI / 2, seg: 24 });
  for (let z = 1.6; z < SA.z0 - .3; z += 1.6) boxE(3.82, 3.88, F_CEIL - .32, F_CEIL, z - .02, z + .02, M.black);
  for (const [x, ry] of [[.55, -.6], [W - .55, .6]]) for (let z = .8; z < KZ - .2; z += 1.5) cyl(.035, .035, .12, M.black, x, F_CEIL - .1, z, { rz: ry });
  for (const [x0, x1] of [[.3, .36], [W - .36, W - .3]]) boxE(x0, x1, F_CEIL - .04, F_CEIL - .02, .3, KZ - .3, M.black);
}

/* ───────────────────────── bikes ───────────────────────── */
function buildBikes() {
  const cols = ['#b3121a', '#121212', '#0d3f8f', '#e9e9e6', '#4a565e', '#6d0f14', '#26402a', '#b9bcc0', '#f3f3ef', '#1b2a6b', '#8a1c1c', '#2f2f33'];
  const types = ['m', 's', 'm', 's', 'm', 'm', 's', 'm', 's', 'm', 's', 'm'];
  let i = 0;
  const place = (x, z, ry) => {
    const t = types[i % 12], col = cols[(i * 5) % 12]; i++;
    const b = t === 'm' ? motorcycle(col) : scooter(col);
    const lean = new THREE.Group(); lean.add(b); if (t === 'm') lean.rotation.z = .085;
    const outer = new THREE.Group(); outer.add(lean); outer.position.set(x, 0, z); outer.rotation.y = ry; root.add(outer);
  };
  for (let k = 0; k < 7; k++) place(1.35, .45 + k * .74, PI / 2);
  for (let k = 0; k < 4; k++) place(W - 1.35, .45 + k * .74, -PI / 2);
  for (const x of [-1.2, -2.05, -2.9, W + 1.2, W + 2.05, W + 2.9]) place(x, -1.45, PI);
}

/* ───────────────────────── lights ───────────────────────── */
const shadowLights = [];
function spot(col, I, pos, tgt, ang, pen, dist, shadow) {
  const l = new THREE.SpotLight(col, I, dist, ang, pen, 2); l.position.set(...pos); l.target.position.set(...tgt);
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(Q.shadow, Q.shadow); l.shadow.bias = -.0004; l.shadow.normalBias = .025; l.shadow.camera.near = .2; shadowLights.push(l); }
  scene.add(l, l.target); return l;
}
function point(col, I, pos, dist) { const l = new THREE.PointLight(col, I, dist, 2); l.position.set(...pos); scene.add(l); return l; }
function buildLights() {
  scene.add(new THREE.HemisphereLight(0x8899cc, 0x221a14, .3));
  spot(0xfff1dd, 30, [3.05, 3.08, 3.0], [3.05, 0, 3.1], 1.25, .8, 11, true);
  spot(0xffe2b8, 26, [1.6, 3.08, 8.6], [1.6, 0, 8.7], 1.2, .8, 9, true);
  point(0xffd7a8, 8, [1.6, 2.7, 6.6], 6); point(0xffd7a8, 6, [1.5, 2.7, 8.2], 6); point(0xffd7a8, 7, [3.0, 2.7, 10.0], 6); point(0xffd7a8, 7, [3.0, 2.7, 12.0], 6);
  spot(0xffe2b8, 20, [3.0, 3.08, 11.2], [3.0, 0, 11.3], 1.2, .8, 8, false);
  point(0xffd6a0, 9, [4.4, 2.7, 4.9], 5); point(0xffd6a0, 7, [5.5, 3.6, 7.0], 5); point(0xffd6a0, 6, [3.6, 4.6, 7.4], 5);
  spot(0xffe0b0, 32, [3.05, F_CEIL - .05, 2.0], [3.05, FF, 2.1], 1.25, .85, 10, true);
  spot(0xffe0b0, 26, [1.9, F_CEIL - .05, 6.4], [1.9, FF, 6.5], 1.15, .85, 9, true);
  point(0xeef5ff, 6, [3.0, F_CEIL - .2, KZ + 1.4], 7);
  for (const x of [-3.2, 10.5]) point(0xffb066, 30, [x, 5.6, -1.6], 16);
  const moon = new THREE.DirectionalLight(0x7088c0, .15); moon.position.set(-10, 20, -15); scene.add(moon);
  point(0xffd9a0, 6, [W / 2, 2.0, -1.2], 6);
}
/* ───────────────────────── furniture ───────────────────────── */
function chair(parent, x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(.43, .055, .43, M.leather, 0, .465, 0, { round: .02, parent: g });
  for (const [lx, lz] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) rod(V(lx, .44, lz), V(lx * 1.12, 0, lz * 1.12), .012, M.black, g, 8);
  rod(V(-.18, .45, .19), V(-.17, .86, .24), .012, M.black, g, 8); rod(V(.18, .45, .19), V(.17, .86, .24), .012, M.black, g, 8);
  box(.41, .2, .028, M.oak, 0, .76, .235, { rx: -.12, round: .01, parent: g });
}
function table4(parent, x, z, y0, food) {
  const g = new THREE.Group(); g.position.set(x, y0, z); parent.add(g);
  box(.72, .035, .72, M.oak, 0, .745, 0, { round: .012, parent: g });
  cyl(.035, .035, .7, M.black, 0, .38, 0, { parent: g, seg: 12 });
  box(.5, .03, .06, M.black, 0, .015, 0, { parent: g }); box(.06, .03, .5, M.black, 0, .015, 0, { parent: g });
  for (const [cx, cz, ry] of [[0, .52, 0], [0, -.52, PI], [.52, 0, PI / 2], [-.52, 0, -PI / 2]]) chair(g, cx, cz, ry);
  const tc = mesh(new THREE.BoxGeometry(.11, .07, .004), M.tent, 0, .8, 0, 0, .4, 0, g); tc.rotation.x = 0;
  if (food) {
    const [a, b] = food;
    const plate = (px, pz) => cyl(.12, .1, .014, M.ceramic, px, .77, pz, { parent: g, seg: 28 });
    const burger = (px, pz) => { plate(px, pz); cyl(.058, .055, .026, M.bun, px, .79, pz, { parent: g }); cyl(.062, .062, .016, M.patty, px, .81, pz, { parent: g }); box(.1, .004, .1, M.cheese, px, .82, pz, { parent: g, ry: .6 }); const top = mesh(new THREE.SphereGeometry(.06, 20, 10, 0, PI * 2, 0, PI / 2), M.bun, px, .822, pz, 0, 0, 0, g); top.scale.y = .75; };
    const fries = (px, pz) => { box(.12, .07, .08, M.red, px, .8, pz, { parent: g }); for (let i = 0; i < 9; i++) box(.012, .09, .012, M.fry, px - .045 + (i % 5) * .022, .85, pz - .02 + Math.floor(i / 5) * .03, { parent: g, rz: (i % 3 - 1) * .2 }); };
    const chai = (px, pz) => { cyl(.03, .024, .08, M.glassRail, px, .805, pz, { parent: g, seg: 14 }); cyl(.026, .022, .06, M.tea, px, .797, pz, { parent: g, seg: 14 }); };
    const latte = (px, pz) => { cyl(.035, .03, .13, M.glassRail, px, .83, pz, { parent: g, seg: 14 }); cyl(.031, .027, .11, M.coffee, px, .82, pz, { parent: g, seg: 14 }); };
    const items = { burger, fries, chai, latte };
    items[a](.17, .16); items[b](-.16, -.15); chai(.2, -.2);
  }
  // pendant above
  if (y0 > 1) {
    rod(V(x, F_CEIL, z), V(x, y0 + 1.62, z), .004, M.black, root, 6);
    const sh = mesh(new THREE.SphereGeometry(.16, 24, 12, 0, PI * 2, 0, PI / 2), M.black, x, y0 + 1.5, z, 0, 0, 0); sh.material = M.black;
    cyl(.165, .165, .012, M.yellow, x, y0 + 1.5, z, { seg: 28 });
    mesh(new THREE.SphereGeometry(.05, 16, 10), M.bulb, x, y0 + 1.46, z, 0, 0, 0, dyn);
  }
}
function standingTable(x, z) { cyl(.33, .33, .035, M.oak, x, 1.05, z, { seg: 32 }); cyl(.035, .035, 1.02, M.black, x, .52, z, { seg: 12 }); cyl(.24, .26, .03, M.black, x, .015, z, { seg: 28 }); }
function plant(x, y, z, s = 1) {
  cyl(.16 * s, .12 * s, .36 * s, M.pot, x, y + .18 * s, z, { seg: 20 });
  const r = rng(Math.round(x * 100 + z * 10));
  for (let i = 0; i < 9; i++) { const a = r() * PI * 2, h = (.5 + r() * .55) * s; const leaf = mesh(new THREE.SphereGeometry(.13 * s, 10, 8), r() < .5 ? M.green : M.greenL, x + Math.cos(a) * .1 * s, y + .36 * s + h * .6, z + Math.sin(a) * .1 * s, r(), a, .6); leaf.scale.set(.5, 1.6, .25); rod(V(x, y + .36 * s, z), V(x + Math.cos(a) * .09 * s, y + .36 * s + h * .45, z + Math.sin(a) * .09 * s), .008, M.green); }
}

/* ───────────────────────── bikes ───────────────────────── */
function wheel(parent, R, tube, z, front, scooter) {
  const w = new THREE.Group(); w.position.set(0, R, z); parent.add(w);
  mesh(new THREE.TorusGeometry(R - tube, tube, 10, 40), M.rubber, 0, 0, 0, 0, PI / 2, 0, w);
  if (scooter) { cyl(R - tube * 1.8, R - tube * 1.8, .05, M.steelDark, 0, 0, 0, { rz: PI / 2, parent: w, seg: 28 }); cyl(R * .35, R * .35, .07, M.chrome, 0, 0, 0, { rz: PI / 2, parent: w, seg: 16 }); }
  else {
    mesh(new THREE.TorusGeometry(R - tube * 2.05, .012, 6, 36), M.black, 0, 0, 0, 0, PI / 2, 0, w);
    cyl(.05, .05, .13, M.steelDark, 0, 0, 0, { rz: PI / 2, parent: w, seg: 12 });
    const L = R - tube * 2.05 - .04;
    for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; const s = box(.016, L, .028, M.black, 0, Math.cos(a) * (L / 2 + .03), Math.sin(a) * (L / 2 + .03), { parent: w }); s.rotation.x = a; }
    if (front) cyl(.14, .14, .006, M.steel, .07, 0, 0, { rz: PI / 2, parent: w, seg: 28 });
  }
}
function guard(parent, R, z, t0, tl, mat) { const m = mesh(new THREE.CylinderGeometry(R, R, .13, 24, 1, true, t0, tl), mat, 0, 0, 0, 0, 0, PI / 2, parent); m.position.set(0, 0, z); return m; }
function motorcycle(color) {
  const g = new THREE.Group(); const P = paint(color); const PD = paint(color); PD.side = THREE.DoubleSide; const R = .31;
  wheel(g, R, .055, -.66, true); wheel(g, R, .055, .66, false);
  const fg = new THREE.Group(); fg.position.set(0, R, -.66); g.add(fg); guard(fg, R + .03, 0, 1.25, 1.2, PD);
  const rg = new THREE.Group(); rg.position.set(0, R, .66); g.add(rg); guard(rg, R + .04, 0, -.2, 1.7, PD);
  for (const x of [.085, -.085]) { rod(V(x, R, -.66), V(x, .72, -.56), .022, M.chrome, g); rod(V(x, .72, -.56), V(x, .98, -.48), .028, M.black, g); }
  cyl(.1, .095, .12, M.chrome, 0, .98, -.6, { rx: PI / 2, parent: g, seg: 24 }); cyl(.085, .085, .01, M.lens, 0, .98, -.665, { rx: PI / 2, parent: g, seg: 24 });
  rod(V(-.36, 1.07, -.43), V(.36, 1.07, -.43), .013, M.black, g); for (const x of [-.36, .36]) rod(V(x * .85, 1.07, -.43), V(x * 1.02, 1.07, -.43), .02, M.rubber, g);
  for (const x of [-.26, .26]) { rod(V(x, 1.07, -.42), V(x * 1.1, 1.3, -.4), .007, M.black, g); const mr = cyl(.05, .05, .015, M.black, x * 1.15, 1.33, -.4, { rx: PI / 2, parent: g, seg: 16 }); mr.scale.x = 1.4; }
  cyl(.055, .055, .05, M.black, 0, 1.12, -.47, { rx: .5, parent: g, seg: 16 });
  const tank = mesh(new THREE.SphereGeometry(1, 28, 18), P, 0, .92, -.16, 0, 0, 0, g); tank.scale.set(.155, .12, .29);
  box(.27, .085, .6, M.seat, 0, .865, .3, { round: .035, parent: g });
  box(.24, .16, .3, P, 0, .7, .22, { round: .04, parent: g });
  rod(V(0, .95, -.46), V(0, .42, -.12), .028, M.black, g); rod(V(0, .88, -.05), V(0, .55, .72), .025, M.black, g);
  box(.26, .27, .34, M.steelDark, 0, .44, -.06, { round: .04, parent: g });
  for (let i = 0; i < 5; i++) box(.3 - i * .01, .012, .14, M.steel, 0, .6 + i * .03, -.2, { parent: g, rx: -.35 });
  const pipe = new THREE.CatmullRomCurve3([V(.08, .5, -.25), V(.16, .32, -.1), V(.17, .32, .3), V(.17, .38, .62)]);
  mesh(new THREE.TubeGeometry(pipe, 24, .022, 8), M.chrome, 0, 0, 0, 0, 0, 0, g);
  cyl(.048, .055, .42, M.chrome, .17, .39, .58, { rx: PI / 2 - .1, parent: g, seg: 16 });
  for (const x of [.09, -.09]) { rod(V(x, .45, .05), V(x, R, .66), .02, M.black, g); rod(V(x * 1.2, R + .05, .6), V(x * 1.2, .82, .45), .02, M.chrome, g); }
  box(.1, .05, .04, M.redLamp, 0, .84, .99, { parent: g }); box(.18, .09, .005, M.plate, 0, .7, 1.0, { parent: g, rx: -.2 });
  rod(V(-.12, .35, -.02), V(-.3, .01, .05), .012, M.black, g);
  return g;
}
function scooter(color) {
  const g = new THREE.Group(); const P = paint(color); const PD = paint(color); PD.side = THREE.DoubleSide; const R = .25;
  wheel(g, R, .055, -.62, true, true); wheel(g, R, .06, .55, false, true);
