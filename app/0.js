
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* ───────────────────────── setup ───────────────────────── */
const params = new URLSearchParams(location.search);
const TEST = params.has('test');
const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 600;
const Q = { pr: Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2), shadow: isMobile ? 1024 : 2048, ao: params.get('ao') !== '0' };
const PI = Math.PI, D2R = PI / 180;

const $ = id => document.getElementById(id);
const setLoad = (p, msg) => { $('lbar').style.width = (p * 100).toFixed(0) + '%'; if (msg) $('lmsg').textContent = msg; };
const tick = () => new Promise(r => setTimeout(r, 0));

const canvas = $('c'); if (TEST) document.body.classList.add('test');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(TEST ? 1 : Q.pr);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0d16);
scene.fog = new THREE.Fog(0x15121a, 30, 85);
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 160);

/* ───────────────────────── dimensions (metres) ───────────────────────── */
// North (street, glass front) is z = 0; south (back) is z = D. West (left when facing the street) is x = 0.
const FT = 0.3048;
const W = 20 * FT, D = 48 * FT;           // 6.096 × 12.192
const FF = 3.35;                            // first floor level
const G_CEIL = 3.15, F_CEIL = FF + 3.1;     // ceilings
const KZ = D - 10 * FT;                     // kitchen partition (kitchen 20 × 10 ft)
const RISE = FF / 18, TREAD = .25, HL = 9 * RISE;
// Two half flights joined by a walkway. Lower half on the far-left wall (seen from the entrance), first step facing the front.
const SA = { x0: 5.0, x1: 6.05, z0: 5.98, z1: 5.98 + 8 * TREAD };   // lower half: first riser z0, walkway edge z1 (height HL)
const SB = { x0: 3.0, x1: 4.05 };                                     // upper half: climbs from the walkway (z1) up to the first floor (z0)
const WK = 30 * FT;                                                    // back edge of the stair walkway (kitchen wall line before the extension)
const VOID = { x0: SB.x0, x1: W, z0: SA.z0, z1: WK };                 // stair well in the first floor
const HW = { x0: 2.35, x1: 2.95, z0: 6.25, z1: 7.25 };                // hand wash, left of the arrival
const DOOR = { x0: 1.45, x1: 2.45 };                                  // kitchen door, after the left U-turn

/* ───────────────────────── utils ───────────────────────── */
function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function toTex(c, { srgb = true, wrap = false } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = ANISO; return t;
}
function grain(g, w, h, amt, seed = 1) {
  const id = g.getImageData(0, 0, w, h), d = id.data, r = rng(seed);
  for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
}
function blotches(g, w, h, n, col, rmin, rmax, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rad = rmin + r() * (rmax - rmin);
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const F = { bebas: '"Bebas Neue", Impact, "Arial Narrow", sans-serif', script: 'Pacifico, "Brush Script MT", cursive', pop: 'Poppins, "Segoe UI", sans-serif' };
function font(px, fam = 'bebas', wt = '') { return `${wt} ${Math.round(px)}px ${F[fam]}`.trim(); }
function spacedText(g, txt, x, y, spacing) { // centred text with letter spacing
  const chars = [...txt]; const ws = chars.map(c => g.measureText(c).width);
  const total = ws.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = x - total / 2; const al = g.textAlign; g.textAlign = 'left';
  chars.forEach((c, i) => { g.fillText(c, cx, y); cx += ws[i] + spacing; }); g.textAlign = al; return total;
}

/* ───────────────────────── fonts ───────────────────────── */
async function loadFonts() {
  const want = ['400 40px "Bebas Neue"', '400 40px Pacifico', '600 20px Poppins', '800 20px Poppins'];
  const extra = new FontFace('Pacifico', 'url(https://cdn.jsdelivr.net/npm/@fontsource/pacifico@5.3.1/files/pacifico-latin-400-normal.woff2)');
  document.fonts.add(extra);
  await Promise.race([Promise.all([extra.load().catch(() => { }), ...want.map(f => document.fonts.load(f).catch(() => { }))]), new Promise(r => setTimeout(r, 7000))]);
}

/* ───────────────────────── surface textures ───────────────────────── */
function texTile() { // 2×2 white porcelain tiles = 1.2 m
  const S = 1024, n = 2, t = S / n, gr = 5; const r = rng(11);
  const [c, g] = makeCanvas(S, S), [rc, rg] = makeCanvas(S, S);
  g.fillStyle = '#c9c3b9'; g.fillRect(0, 0, S, S); rg.fillStyle = '#d8d8d8'; rg.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const tone = 241 - r() * 6; g.fillStyle = `rgb(${tone},${tone - 2},${tone - 5})`;
    g.fillRect(i * t + gr, j * t + gr, t - gr * 2, t - gr * 2);
    g.save(); g.beginPath(); g.rect(i * t + gr, j * t + gr, t - gr * 2, t - gr * 2); g.clip();
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = `rgba(140,134,128,${0.05 + r() * 0.07})`; g.lineWidth = 1 + r() * 2; g.beginPath();
      let x = i * t + r() * t, y = j * t; g.moveTo(x, y);
      for (let s = 0; s < 8; s++) { x += (r() - .5) * t * .35; y += t / 8; g.lineTo(x, y); } g.stroke();
    }
    g.restore();
    rg.fillStyle = '#262626'; rg.fillRect(i * t + gr, j * t + gr, t - gr * 2, t - gr * 2);
  }
  grain(g, S, S, 5, 3);
  return { map: toTex(c, { wrap: true }), rough: toTex(rc, { srgb: false, wrap: true }) };
}
function texEpoxy() { // 2 m
  const S = 1024; const [c, g] = makeCanvas(S, S);
  g.fillStyle = '#8b8e90'; g.fillRect(0, 0, S, S);
  blotches(g, S, S, 60, 'rgba(60,62,66,0.10)', 40, 200, 5);
  blotches(g, S, S, 40, 'rgba(200,200,200,0.06)', 30, 160, 9);
  const r = rng(4); g.strokeStyle = 'rgba(30,30,30,0.10)';
  for (let i = 0; i < 9; i++) { g.lineWidth = 8 + r() * 10; g.beginPath(); const x = r() * S; g.moveTo(x, 0); g.bezierCurveTo(x + 80, S * .3, x - 120, S * .7, x + 40, S); g.stroke(); }
  grain(g, S, S, 14, 7);
  return toTex(c, { wrap: true });
}
function texBrick() { // 1.2 m square
  const S = 1024, rows = 14, cols = 5, rh = S / rows, cw = S / cols, m = 7; const r = rng(21);
  const [c, g] = makeCanvas(S, S);
  g.fillStyle = '#b5ada1'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) {
    const x = i * cw + (j % 2 ? cw / 2 : 0), y = j * rh;
    const h = 8 + r() * 12, s = 38 + r() * 18, l = 27 + r() * 14;
    g.fillStyle = `hsl(${h},${s}%,${l}%)`; g.fillRect(x + m / 2, y + m / 2, cw - m, rh - m);
    blotches(g, 0, 0, 0); // no-op keeps call shape
    g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(x + m / 2, y + rh - m - 4, cw - m, 4);
  }
  blotches(g, S, S, 90, 'rgba(30,15,10,0.10)', 10, 70, 8);
  grain(g, S, S, 24, 9);
  return toTex(c, { wrap: true });
}
function texPlaster(seed = 1) { const S = 512; const [c, g] = makeCanvas(S, S); g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S); blotches(g, S, S, 50, 'rgba(0,0,0,0.035)', 20, 120, seed); grain(g, S, S, 10, seed + 3); return toTex(c, { wrap: true }); }
function texOak(seed = 1, base = '#b58553') {
  const Wd = 1024, H = 512; const [c, g] = makeCanvas(Wd, H); const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, Wd, H);
  for (let k = 0; k < 170; k++) {
    const y0 = r() * H, amp = 2 + r() * 9, f = 0.002 + r() * 0.006, ph = r() * 7;
    g.strokeStyle = r() < .5 ? `rgba(92,52,22,${0.06 + r() * .14})` : `rgba(255,225,180,${0.04 + r() * .08})`;
    g.lineWidth = 1 + r() * 3; g.beginPath();
    for (let x = 0; x <= Wd; x += 16) { const y = y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3.1) * amp * .3; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  }
  grain(g, Wd, H, 10, seed + 2);
  return toTex(c, { wrap: true });
}
function texSubway() { // 1.2 m square: 4 × 8 tiles of 300 × 150 mm
  const Wd = 512, H = 512; const [c, g] = makeCanvas(Wd, H); const r = rng(31);
  g.fillStyle = '#cfcfca'; g.fillRect(0, 0, Wd, H);
  const tw = Wd / 4, th = H / 8;
  for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) {
    const x = i * tw + (j % 2 ? tw / 2 : 0), y = j * th; const v = 238 + r() * 10;
    const gr = g.createLinearGradient(0, y, 0, y + th); gr.addColorStop(0, `rgb(${v},${v},${v - 2})`); gr.addColorStop(1, `rgb(${v - 6},${v - 6},${v - 8})`);
    g.fillStyle = gr; rr(g, x + 3, y + 3, tw - 6, th - 6, 6); g.fill();
  }
  return toTex(c, { wrap: true });
}
function texTerracotta() { // 0.6 m: 2 × 2 tiles
  const S = 512; const [c, g] = makeCanvas(S, S); const r = rng(41);
  g.fillStyle = '#3a2a24'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = `hsl(${12 + r() * 6},${48 + r() * 10}%,${33 + r() * 6}%)`; g.fillRect(i * 256 + 4, j * 256 + 4, 248, 248); }
  grain(g, S, S, 22, 5); return toTex(c, { wrap: true });
}
function texAsphalt() { const S = 1024; const [c, g] = makeCanvas(S, S); g.fillStyle = '#2a2a2c'; g.fillRect(0, 0, S, S); blotches(g, S, S, 50, 'rgba(0,0,0,0.25)', 50, 220, 3); blotches(g, S, S, 30, 'rgba(120,120,120,0.06)', 40, 180, 6); grain(g, S, S, 40, 8); return toTex(c, { wrap: true }); }
function texSidewalk() { const S = 512; const [c, g] = makeCanvas(S, S); g.fillStyle = '#4b4846'; g.fillRect(0, 0, S, S); const r = rng(2); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 108 + r() * 18; g.fillStyle = `rgb(${v},${v - 3},${v - 6})`; g.fillRect(i * 256 + 3, j * 256 + 3, 250, 250); } grain(g, S, S, 26, 4); return toTex(c, { wrap: true }); }

/* ───────────────────────── illustrations (drawn around 0,0; size s) ───────────────────────── */
const INK = '#2b1a12';
function ol(g, w, col = INK) { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round'; }
function fs(g) { g.fill(); g.stroke(); }
function illBurger(g, s) {
  const k = s / 2; ol(g, k * .045);
  g.fillStyle = '#d4842c'; rr(g, -k * .78, k * .28, k * 1.56, k * .32, k * .16); fs(g);
  g.fillStyle = '#5b2d1a'; rr(g, -k * .86, k * .04, k * 1.72, k * .3, k * .15); fs(g);
  g.fillStyle = '#ffc619'; g.beginPath(); g.moveTo(-k * .92, -k * .02); g.lineTo(k * .92, -k * .02); g.lineTo(k * .92, k * .07);
  const dr = [[.62, .30], [.38, .12], [.12, .38], [-.18, .14], [-.42, .28], [-.7, .1]];
  for (const [x, l] of dr) { g.lineTo(k * (x + .1), k * .07); g.quadraticCurveTo(k * (x + .1), k * (.07 + l), k * x, k * (.07 + l)); g.quadraticCurveTo(k * (x - .1), k * (.07 + l), k * (x - .1), k * .07); }
  g.lineTo(-k * .92, k * .07); g.closePath(); fs(g);
  g.fillStyle = '#e53935'; rr(g, -k * .74, -k * .17, k * 1.48, k * .12, k * .06); fs(g);
  g.fillStyle = '#58b947'; g.beginPath(); g.moveTo(-k * .95, -k * .04);
  for (let i = 0; i <= 12; i++) { const x = -.95 + i * (1.9 / 12); g.quadraticCurveTo(k * (x - .08), k * (i % 2 ? -.17 : .05), k * x, -k * .05); }
  g.lineTo(k * .95, -k * .1); g.lineTo(-k * .95, -k * .1); g.closePath(); fs(g);
  g.fillStyle = '#e39a3b'; g.beginPath(); g.moveTo(-k * .88, -k * .13); g.bezierCurveTo(-k * .9, -k * .98, k * .9, -k * .98, k * .88, -k * .13); g.closePath(); fs(g);
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(-k * .3, -k * .56, k * .26, k * .09, -.35, 0, 7); g.fill();
  g.fillStyle = '#fff2d2'; ol(g, k * .015);
  for (const [x, y, a] of [[-.45, -.42, .4], [-.1, -.62, -.3], [.25, -.48, .5], [.5, -.33, -.2], [.05, -.32, .1], [-.3, -.25, -.6]]) { g.beginPath(); g.ellipse(k * x, k * y, k * .055, k * .028, a, 0, 7); fs(g); }
}
function illFries(g, s) {
  const k = s / 2; ol(g, k * .045); const r = rng(5);
  const fr = [[-.42, -.92, -.18], [-.22, -1.0, -.06], [-.02, -.95, .04], [.2, -1.02, .12], [.4, -.88, .22], [-.32, -.78, .1], [.1, -.8, -.12], [.3, -.75, .02]];
  for (const [x, y, a] of fr) { g.save(); g.translate(k * x, k * -.1); g.rotate(a); g.fillStyle = r() < .5 ? '#ffcf3f' : '#f7bd2a'; rr(g, -k * .07, k * (y + .1), k * .14, k * .9, k * .03); fs(g); g.restore(); }
  g.strokeStyle = '#ffd84a'; g.lineWidth = k * .1; g.beginPath(); g.moveTo(-k * .5, -k * .55); g.bezierCurveTo(-k * .2, -k * .2, k * .1, -k * .8, k * .5, -k * .45); g.stroke();
  ol(g, k * .03); g.fillStyle = '#3fa34d'; for (const [x, y] of [[-.25, -.55], [.15, -.6], [.38, -.4]]) { g.beginPath(); g.ellipse(k * x, k * y, k * .07, k * .05, .3, 0, 7); fs(g); }
  ol(g, k * .045); g.fillStyle = '#d62f2f'; g.beginPath(); g.moveTo(-k * .62, -k * .25); g.lineTo(k * .62, -k * .25); g.lineTo(k * .45, k * .85); g.lineTo(-k * .45, k * .85); g.closePath(); fs(g);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-k * .58, -k * .05); g.lineTo(k * .58, -k * .05); g.lineTo(k * .55, k * .12); g.lineTo(-k * .55, k * .12); g.closePath(); g.fill();
  g.fillStyle = '#F5C518'; g.font = font(k * .38); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MOC', 0, k * .5);
}
function illCheesePull(g, s) {
  const k = s / 2; ol(g, k * .045);
  g.strokeStyle = '#ffc619'; g.lineCap = 'round';
  for (const [w, y1, y2] of [[.12, -.25, .1], [.08, -.05, .32], [.1, .1, .02], [.06, -.18, .4]]) { g.lineWidth = k * w; g.beginPath(); g.moveTo(-k * .25, k * y1); g.bezierCurveTo(-k * .05, k * (y1 + .35), k * .05, k * (y2 + .35), k * .25, k * y2); g.stroke(); }
  ol(g, k * .045);
  for (const sd of [-1, 1]) {
    g.save(); g.translate(sd * k * .48, 0); g.rotate(sd * .28);
    g.fillStyle = '#c87a2d'; g.beginPath(); g.moveTo(-k * .35, -k * .55); g.lineTo(k * .35, -k * .55); g.lineTo(k * .35, k * .55); g.closePath(); if (sd > 0) { g.setTransform(g.getTransform()); } fs(g);
    g.fillStyle = '#f3c07a'; g.beginPath(); g.moveTo(-k * .25, -k * .45); g.lineTo(k * .27, -k * .45); g.lineTo(k * .27, k * .38); g.closePath(); g.fill();
    g.fillStyle = '#ffc619'; g.fillRect(-k * .02, -k * .3, k * .3, k * .12);
    g.restore();
  }
}
function illDrumstick(g, s) {
  const k = s / 2; ol(g, k * .045);
  g.save(); g.rotate(-.6);
  g.fillStyle = '#f7efe1'; rr(g, k * .3, -k * .09, k * .6, k * .18, k * .09); fs(g);
  for (const y of [-.13, .13]) { g.beginPath(); g.arc(k * .92, k * y, k * .13, 0, 7); fs(g); }
  const gr = g.createRadialGradient(-k * .25, -k * .15, k * .05, -k * .15, 0, k * .7); gr.addColorStop(0, '#e9913a'); gr.addColorStop(1, '#9c4417');
  g.fillStyle = gr; g.beginPath(); g.ellipse(-k * .15, 0, k * .62, k * .45, 0, 0, 7); fs(g);
  g.save(); g.beginPath(); g.ellipse(-k * .15, 0, k * .6, k * .43, 0, 0, 7); g.clip();
  g.strokeStyle = 'rgba(40,15,5,.75)'; g.lineWidth = k * .07; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(-k * .8 + i * k * .22, -k * .6); g.lineTo(-k * .4 + i * k * .22, k * .6); g.stroke(); }
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-k * .3, -k * .22, k * .22, k * .07, -.2, 0, 7); g.fill();
  g.restore();
}
function illCheeseBalls(g, s) {
  const k = s / 2; ol(g, k * .04); const r = rng(9);
  for (const [x, y, rad] of [[-.42, .18, .38], [.42, .2, .38], [0, -.28, .42]]) {
    const gr = g.createRadialGradient(k * (x - .1), k * (y - .12), k * .05, k * x, k * y, k * rad); gr.addColorStop(0, '#ffcc66'); gr.addColorStop(1, '#c46e1f');
    g.fillStyle = gr; g.beginPath(); g.arc(k * x, k * y, k * rad, 0, 7); fs(g);
    g.fillStyle = 'rgba(110,50,10,.55)'; for (let i = 0; i < 14; i++) { const a = r() * 7, d = r() * rad * .8; g.fillRect(k * (x + Math.cos(a) * d), k * (y + Math.sin(a) * d), k * .03, k * .03); }
  }
  g.fillStyle = '#ffd93b'; g.beginPath(); g.moveTo(-k * .05, -k * .2); g.quadraticCurveTo(k * .05, k * .25, -k * .02, k * .55); g.quadraticCurveTo(k * .12, k * .3, k * .1, -k * .18); g.closePath(); fs(g);
}
function illWrap(g, s) {
  const k = s / 2; ol(g, k * .045); g.save(); g.rotate(.25);
  g.fillStyle = '#58b947'; g.beginPath(); g.ellipse(0, -k * .62, k * .42, k * .2, 0, 0, 7); fs(g);
  g.fillStyle = '#e04a2f'; g.beginPath(); g.arc(-k * .15, -k * .66, k * .1, 0, 7); fs(g);
  g.fillStyle = '#d58a43'; g.beginPath(); g.arc(k * .15, -k * .7, k * .11, 0, 7); fs(g);
  g.fillStyle = '#ead1a0'; g.beginPath(); g.moveTo(-k * .45, -k * .62); g.lineTo(k * .45, -k * .62); g.lineTo(k * .1, k * .9); g.lineTo(-k * .1, k * .9); g.closePath(); fs(g);
  g.strokeStyle = 'rgba(150,100,40,.6)'; g.lineWidth = k * .03; g.beginPath(); g.moveTo(-k * .3, -k * .3); g.quadraticCurveTo(0, -k * .1, k * .32, -k * .4); g.stroke();
  ol(g, k * .045); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-k * .32, 0); g.lineTo(k * .32, 0); g.lineTo(k * .1, k * .9); g.lineTo(-k * .1, k * .9); g.closePath(); fs(g);
  g.fillStyle = '#d62f2f'; for (let i = 0; i < 3; i++) g.fillRect(-k * .3 + i * k * .22, k * .05, k * .08, k * .5);
  g.restore();
}
function illMocktail(g, s) {
  const k = s / 2; ol(g, k * .045);
  g.strokeStyle = INK; g.fillStyle = '#ff5b8a'; g.save(); g.translate(k * .3, -k * .55); g.rotate(.35); rr(g, -k * .04, -k * .5, k * .08, k * 1.0, k * .04); fs(g); g.restore();
  const gr = g.createLinearGradient(0, -k * .5, 0, k * .7); gr.addColorStop(0, '#ff7aa8'); gr.addColorStop(1, '#ffb347');
  g.fillStyle = gr; g.beginPath(); g.moveTo(-k * .5, -k * .45); g.lineTo(k * .5, -k * .45); g.lineTo(k * .36, k * .72); g.lineTo(-k * .36, k * .72); g.closePath(); fs(g);
  g.fillStyle = 'rgba(255,255,255,.45)'; for (const [x, y] of [[-.18, -.2], [.12, 0], [-.05, .25]]) { g.save(); g.translate(k * x, k * y); g.rotate(.4); g.fillRect(-k * .11, -k * .11, k * .22, k * .22); g.restore(); }
  g.fillStyle = '#f4e04d'; g.beginPath(); g.arc(-k * .46, -k * .45, k * .22, 0, 7); fs(g);
  g.strokeStyle = '#c9a400'; g.lineWidth = k * .02; for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(-k * .46, -k * .45); g.lineTo(-k * .46 + Math.cos(a) * k * .18, -k * .45 + Math.sin(a) * k * .18); g.stroke(); }
  ol(g, k * .04); g.fillStyle = '#3fa34d'; g.beginPath(); g.ellipse(k * .15, -k * .52, k * .16, k * .07, -.5, 0, 7); fs(g);
}
function illCoffee(g, s, sleeve = '#8d5a3b') {
  const k = s / 2; ol(g, k * .045);
  g.fillStyle = '#fbf6ee'; g.beginPath(); g.moveTo(-k * .42, -k * .48); g.lineTo(k * .42, -k * .48); g.lineTo(k * .32, k * .78); g.lineTo(-k * .32, k * .78); g.closePath(); fs(g);
  g.fillStyle = sleeve; g.beginPath(); g.moveTo(-k * .4, -k * .1); g.lineTo(k * .4, -k * .1); g.lineTo(k * .36, k * .35); g.lineTo(-k * .36, k * .35); g.closePath(); fs(g);
  g.fillStyle = '#2c2320'; rr(g, -k * .5, -k * .66, k * 1.0, k * .2, k * .07); fs(g);
  ol(g, k * .045, '#fff3dd'); for (const x of [-.18, 0, .18]) { g.beginPath(); g.moveTo(k * x, -k * .76); g.bezierCurveTo(k * (x + .12), -k * .9, k * (x - .12), -k * 1.0, k * x, -k * 1.12); g.stroke(); }
}
function illChai(g, s) {
  const k = s / 2; ol(g, k * .045);
  ol(g, k * .045, '#fff3dd'); for (const x of [-.14, .1]) { g.beginPath(); g.moveTo(k * x, -k * .62); g.bezierCurveTo(k * (x + .14), -k * .8, k * (x - .14), -k * .92, k * x, -k * 1.08); g.stroke(); }
  ol(g, k * .045);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-k * .4, -k * .55); g.lineTo(k * .4, -k * .55); g.lineTo(k * .3, k * .75); g.lineTo(-k * .3, k * .75); g.closePath(); fs(g);
  g.fillStyle = '#b8682a'; g.beginPath(); g.moveTo(-k * .37, -k * .35); g.lineTo(k * .37, -k * .35); g.lineTo(k * .3, k * .72); g.lineTo(-k * .3, k * .72); g.closePath(); g.fill();
  g.fillStyle = '#e6b27a'; g.fillRect(-k * .37, -k * .38, k * .74, k * .08);
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = k * .03; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(k * i * .15, -k * .5); g.lineTo(k * i * .12, k * .7); g.stroke(); }
}
function illBun(g, s) {
  const k = s / 2; ol(g, k * .045);
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, k * .5, k * .9, k * .22, 0, 0, 7); fs(g);
  g.fillStyle = '#d98d3f'; g.beginPath(); g.moveTo(-k * .7, k * .4); g.bezierCurveTo(-k * .75, -k * .55, k * .75, -k * .55, k * .7, k * .4); g.closePath(); fs(g);
  g.fillStyle = '#fff4c4'; rr(g, -k * .65, k * .02, k * 1.3, k * .16, k * .06); fs(g);
  g.fillStyle = '#ffe27a'; rr(g, -k * .25, -k * .12, k * .5, k * .16, k * .04); fs(g);
}
function illBiscuit(g, s) {
  const k = s / 2; ol(g, k * .045);
  const gr = g.createRadialGradient(-k * .2, -k * .2, k * .1, 0, 0, k * .8); gr.addColorStop(0, '#f2b766'); gr.addColorStop(1, '#c97a2c');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, k * .72, 0, 7); fs(g);
  g.fillStyle = 'rgba(90,40,10,.6)'; for (let a = 0; a < 7; a += .9) for (const d of [.25, .5]) { g.beginPath(); g.arc(Math.cos(a) * k * d, Math.sin(a) * k * d, k * .035, 0, 7); g.fill(); }
}
function illIcedLatte(g, s) {
  const k = s / 2; ol(g, k * .045);
  g.fillStyle = '#2b2320'; g.save(); g.translate(k * .2, -k * .7); g.rotate(.2); g.fillRect(-k * .04, -k * .35, k * .08, k * .7); g.restore();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-k * .38, -k * .7); g.lineTo(k * .38, -k * .7); g.lineTo(k * .3, k * .8); g.lineTo(-k * .3, k * .8); g.closePath(); fs(g);
  const gr = g.createLinearGradient(0, -k * .5, 0, k * .78); gr.addColorStop(0, '#f1e3cf'); gr.addColorStop(.45, '#c79a6a'); gr.addColorStop(1, '#5a341f');
  g.fillStyle = gr; g.beginPath(); g.moveTo(-k * .36, -k * .5); g.lineTo(k * .36, -k * .5); g.lineTo(k * .3, k * .77); g.lineTo(-k * .3, k * .77); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)'; for (const [x, y] of [[-.15, -.35], [.12, -.2], [-.05, 0]]) { g.save(); g.translate(k * x, k * y); g.rotate(.5); g.fillRect(-k * .1, -k * .1, k * .2, k * .2); g.restore(); }
}
function illBottle(g, s) {
  const k = s / 2; ol(g, k * .045);
  g.fillStyle = '#3a241a'; g.beginPath(); g.moveTo(-k * .12, -k * .95); g.lineTo(k * .12, -k * .95); g.lineTo(k * .12, -k * .6); g.quadraticCurveTo(k * .36, -k * .5, k * .36, -k * .25); g.lineTo(k * .36, k * .85); g.lineTo(-k * .36, k * .85); g.lineTo(-k * .36, -k * .25); g.quadraticCurveTo(-k * .36, -k * .5, -k * .12, -k * .6); g.closePath(); fs(g);
  g.fillStyle = '#fff3dd'; g.fillRect(-k * .36, -k * .05, k * .72, k * .48); g.strokeRect(-k * .36, -k * .05, k * .72, k * .48);
  g.fillStyle = '#0E5A53'; g.font = font(k * .2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('COLD', 0, k * .08); g.fillText('BREW', 0, k * .29);
}
function illWedge(g, s) {
  const k = s / 2; ol(g, k * .05);
  g.fillStyle = '#ffc619'; g.beginPath(); g.moveTo(-k * .8, k * .45); g.lineTo(k * .8, k * .45); g.lineTo(k * .8, -k * .1); g.lineTo(-k * .8, k * .05); g.closePath(); fs(g);
  g.fillStyle = '#ffd84f'; g.beginPath(); g.moveTo(-k * .8, k * .05); g.lineTo(k * .8, -k * .1); g.lineTo(k * .55, -k * .5); g.closePath(); fs(g);
  g.fillStyle = '#e0a400'; for (const [x, y, r] of [[-.4, .25, .1], [.1, .2, .13], [.5, .28, .08], [.45, -.2, .07]]) { g.beginPath(); g.arc(k * x, k * y, k * r, 0, 7); g.fill(); }
}

/* ── stickers ── */
function sticker(g, o) {
  const { x, y, r, rot = 0, bg = '#3E2723', ill, label, lbg = '#3E2723', lfg = '#F5C518', sq = false } = o;
  g.save(); g.translate(x, y); g.rotate(rot * D2R);
  g.shadowColor = 'rgba(40,20,5,.35)'; g.shadowBlur = r * .14; g.shadowOffsetY = r * .06;
  g.fillStyle = '#fff'; if (sq) rr(g, -r, -r, r * 2, r * 2, r * .28); else { g.beginPath(); g.arc(0, 0, r, 0, 7); } g.fill();
  g.shadowColor = 'transparent';
  g.fillStyle = bg; if (sq) rr(g, -r * .9, -r * .9, r * 1.8, r * 1.8, r * .22); else { g.beginPath(); g.arc(0, 0, r * .9, 0, 7); } g.fill();
  if (ill) { g.save(); g.translate(0, label ? -r * .1 : 0); ill(g, r * 1.15); g.restore(); }
  if (label) {
    g.font = font(r * .3); const tw = g.measureText(label).width; const w = tw + r * .32, h = r * .4;
    g.fillStyle = lbg; g.strokeStyle = '#fff'; g.lineWidth = r * .05; rr(g, -w / 2, r * .48, w, h, h * .35); g.fill(); g.stroke();
    g.fillStyle = lfg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, r * .48 + h * .54);
  }
  g.restore();
}
function textSticker(g, o) {
  const { x, y, text, size, rot = 0, bg = '#3E2723', fg = '#F5C518', shape = 'pill', fam = 'bebas', sub } = o;
  g.save(); g.translate(x, y); g.rotate(rot * D2R);
  g.font = font(size, fam, fam === 'pop' ? '800' : ''); const tw = g.measureText(text).width;
  const w = tw + size * .9, h = size * (sub ? 1.75 : 1.25);
  g.shadowColor = 'rgba(40,20,5,.35)'; g.shadowBlur = size * .3; g.shadowOffsetY = size * .12;
  g.fillStyle = '#fff';
  if (shape === 'burst') { const R = w * .62, n = 18; g.beginPath(); for (let i = 0; i < n * 2; i++) { const rad = i % 2 ? R * .82 : R; const a = i / (n * 2) * PI * 2; g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad * .62); } g.closePath(); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = bg; g.save(); g.scale(.9, .9); g.fill(); g.restore(); }
  else if (shape === 'bubble') { rr(g, -w / 2 - size * .12, -h / 2 - size * .12, w + size * .24, h + size * .24, size * .4); g.fill(); g.beginPath(); g.moveTo(-w * .25, h / 2); g.lineTo(-w * .38, h / 2 + size * .6); g.lineTo(-w * .05, h / 2); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = bg; rr(g, -w / 2, -h / 2, w, h, size * .32); g.fill(); g.beginPath(); g.moveTo(-w * .23, h / 2 - 2); g.lineTo(-w * .33, h / 2 + size * .42); g.lineTo(-w * .08, h / 2 - 2); g.fill(); }
  else { rr(g, -w / 2 - size * .12, -h / 2 - size * .12, w + size * .24, h + size * .24, (h + size * .24) / 2); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = bg; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 0, sub ? -size * .22 : size * .05);
  if (sub) { g.font = font(size * .42, 'pop', '600'); g.fillText(sub, 0, size * .5); }
  g.restore();
}

/* ───────────────────────── brand logos ───────────────────────── */
const LOGO = {};
async function loadLogos() {
  await Promise.all(Object.entries(window.LOGO_SRC).map(async ([k, src]) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = src; try { await im.decode(); } catch (e) { await new Promise(r => { im.onload = r; im.onerror = r; }); } LOGO[k] = im; }));
  LOGO.chai = makeChaiLogo();
}
function outlined(img, pad, col) {
  const [c, g] = makeCanvas(Math.ceil(img.width + pad * 2), Math.ceil(img.height + pad * 2));
  for (let a = 0; a < 32; a++) { const t = a / 32 * PI * 2; g.drawImage(img, pad + Math.cos(t) * pad, pad + Math.sin(t) * pad); }
  g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  return c;
}
function logo(g, img, cx, cy, w, { pad = 0, col = '#fff', shadow = true, rot = 0, alpha = 1 } = {}) {
  const s = w / img.width, h = img.height * s;
  g.save(); g.translate(cx, cy); g.rotate(rot * D2R); g.globalAlpha = alpha;
  if (pad) {
    const o = outlined(img, pad / s, col);
    if (shadow) { g.shadowColor = 'rgba(30,15,5,.42)'; g.shadowBlur = w * .05; g.shadowOffsetY = w * .025; }
    g.drawImage(o, -w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2); g.shadowColor = 'transparent';
  } else if (shadow) { g.shadowColor = 'rgba(30,15,5,.35)'; g.shadowBlur = w * .04; g.shadowOffsetY = w * .02; }
  g.drawImage(img, -w / 2, -h / 2, w, h); g.restore(); return h;
}
function makeChaiLogo() { // Charminar Chai badge built around the Charminar artwork
  const S = 800; const [c, g] = makeCanvas(S, S);
  g.fillStyle = '#FFF3DD'; g.beginPath(); g.arc(S / 2, S / 2, 396, 0, 7); g.fill();
  g.fillStyle = '#D35400'; g.beginPath(); g.arc(S / 2, S / 2, 372, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(S / 2, S / 2, 350, 0, 7); g.clip();
  g.fillStyle = '#E2671A'; for (let i = 0; i < 24; i++) { const a0 = i / 24 * PI * 2, a1 = a0 + PI / 24; g.beginPath(); g.moveTo(S / 2, 470); g.lineTo(S / 2 + Math.cos(a0) * 700, 470 + Math.sin(a0) * 700); g.lineTo(S / 2 + Math.cos(a1) * 700, 470 + Math.sin(a1) * 700); g.closePath(); g.fill(); }
  g.restore();
  g.strokeStyle = '#FFF3DD'; g.lineWidth = 6; g.beginPath(); g.arc(S / 2, S / 2, 350, 0, 7); g.stroke();
  const ci = LOGO.charminar; const ch = 420, cw = ch * ci.width / ci.height; g.drawImage(ci, S / 2 - cw / 2, 92, cw, ch);
  g.fillStyle = '#3E1A0A'; rr(g, 95, 492, 610, 126, 26); g.fill(); g.strokeStyle = '#FFF3DD'; g.lineWidth = 6; rr(g, 95, 492, 610, 126, 26); g.stroke();
  g.fillStyle = '#FFF3DD'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(118); spacedText(g, 'CHARMINAR', S / 2, 562, 8);
  g.font = font(104, 'script'); g.fillText('chai', S / 2, 690);
  return c;
}

/* ───────────────────────── murals & signage ───────────────────────── */
const MW = 4096, MH = Math.round(4096 * 3.1 / KZ);
function drawMOCWall() {
  const [c, g] = makeCanvas(MW, MH); const PX = MW / KZ; const r = rng(77); const S = PX;
  const dado = MH - 0.9 * PX;
  g.fillStyle = '#F5C518'; g.fillRect(0, 0, MW, MH);
  g.fillStyle = 'rgba(205,150,0,.22)';
  for (let y = 0; y < dado; y += 30) for (let x = (y / 30) % 2 ? 15 : 0; x < MW; x += 30) { const rad = 2.5 + 4 * Math.pow(Math.sin(x * .0016 + y * .004), 2); g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
  const band = 0.42 * PX; g.fillStyle = '#3E2723'; g.fillRect(0, 0, MW, band);
  g.fillStyle = '#FFF3DD'; g.fillRect(0, band, MW, 10);
  g.fillStyle = '#ffc619'; g.strokeStyle = '#d99a00'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(MW, 0); g.lineTo(MW, 0.1 * PX);
  for (let x = MW; x > 0;) { const w = (0.08 + r() * 0.2) * PX, l = (0.06 + r() * 0.24) * PX, base = 0.1 * PX; g.lineTo(x - w * .1, base); g.quadraticCurveTo(x - w * .1, base + l, x - w * .5, base + l); g.quadraticCurveTo(x - w * .9, base + l, x - w * .9, base); g.lineTo(x - w - r() * .25 * PX, base); x -= w + r() * .25 * PX; }
  g.lineTo(0, 0.1 * PX); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#3E2723'; g.fillRect(0, dado, MW, MH - dado);
  g.fillStyle = '#F5C518'; g.fillRect(0, dado + 14, MW, 8);
  g.fillStyle = 'rgba(245,197,24,.12)'; g.font = font(0.28 * PX); g.textBaseline = 'middle'; g.textAlign = 'left';
  for (let x = 40; x < MW; x += 900) g.fillText('SAY CHEESE  ·  MINISTRY OF CHEESE  ·', x, dado + 0.5 * PX);
  // the real logo, big
  logo(g, LOGO.moc, MW * .5, MH - 1.86 * PX, 2.6 * PX, { pad: 20, col: '#FFF3DD' });
  g.fillStyle = '#3E2723'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(0.13 * PX); spacedText(g, 'EST. MOGHALPURA', MW * .5, MH - 0.99 * PX, 10);
  const list = [
    ['s', { x: .45 * S, y: MH - 2.0 * S, r: .4 * S, rot: -8, ill: illBurger, label: 'SMASH BURGER', bg: '#FFF3DD' }],
    ['t', { x: 1.25 * S, y: MH - 2.45 * S, text: 'SAY CHEESE!', size: .2 * S, rot: -6, bg: '#E53935', fg: '#fff' }],
    ['s', { x: 1.35 * S, y: MH - 1.55 * S, r: .34 * S, rot: 6, ill: illCheeseBalls, label: 'CHEESE BALLS', bg: '#3E2723' }],
    ['t', { x: .55 * S, y: MH - 1.2 * S, text: 'EXTRA CHEESE, PLEASE', size: .13 * S, rot: 4, shape: 'bubble', bg: '#FFF3DD', fg: '#3E2723', fam: 'pop' }],
    ['s', { x: 2.15 * S, y: MH - 2.15 * S, r: .4 * S, rot: 5, ill: illFries, label: 'LOADED FRIES', bg: '#F5C518', sq: true }],
    ['s', { x: 2.75 * S, y: MH - 1.4 * S, r: .36 * S, rot: -10, ill: illDrumstick, label: 'GRILLED CHICKEN', bg: '#FFF3DD' }],
    ['t', { x: 2.9 * S, y: MH - 2.55 * S, text: 'NEW!', size: .2 * S, rot: 10, shape: 'burst', bg: '#E53935', fg: '#fff', sub: 'GRILLED CHICKEN' }],
    ['s', { x: 6.35 * S, y: MH - 2.2 * S, r: .42 * S, rot: 7, ill: illCheesePull, label: 'CHEESE PULL', bg: '#3E2723' }],
    ['t', { x: 6.55 * S, y: MH - 1.32 * S, text: 'STRETCH IT', size: .19 * S, rot: -5, bg: '#3E2723', fg: '#F5C518' }],
    ['s', { x: 7.2 * S, y: MH - 1.75 * S, r: .34 * S, rot: -6, ill: illMocktail, label: 'MOCKTAILS', bg: '#FFF3DD' }],
    ['s', { x: 7.85 * S, y: MH - 2.3 * S, r: .36 * S, rot: 8, ill: illWrap, label: 'WRAPS', bg: '#3E2723', sq: true }],
    ['t', { x: 8.35 * S, y: MH - 1.12 * S, text: 'MELT MODE: ON', size: .14 * S, rot: 4, bg: '#FFF3DD', fg: '#3E2723', fam: 'pop' }],
    ['s', { x: 8.7 * S, y: MH - 1.85 * S, r: .32 * S, rot: -4, ill: illCoffee, label: 'COFFEE', bg: '#F5C518' }],
    ['t', { x: 6.0 * S, y: MH - 1.0 * S, text: 'HYDERABAD × CHEESE', size: .13 * S, rot: -3, bg: '#E53935', fg: '#fff', fam: 'pop' }],
    ['s', { x: 3.12 * S, y: MH - 2.4 * S, r: .18 * S, rot: 12, ill: illWedge, bg: '#3E2723' }],
    ['s', { x: .3 * S, y: MH - 1.15 * S, r: .16 * S, rot: 0, ill: illChai, bg: '#3E2723' }],
  ];
  for (const [k, o] of list) k === 's' ? sticker(g, o) : textSticker(g, o);
  // logo stickers
  logo(g, LOGO.moc, 1.98 * S, MH - 1.05 * S, .72 * S, { pad: 12, rot: -8 });
  logo(g, LOGO.triBrown, 7.45 * S, MH - .97 * S, .7 * S, { pad: 14, rot: 6 });
  logo(g, LOGO.chai, 8.62 * S, MH - 2.52 * S, .5 * S, { rot: -6 });
  grain(g, MW, MH, 6, 12);
  return c;
}
function drawEastWall() {
  const [c, g] = makeCanvas(MW, MH); const PX = MW / KZ; const r = rng(55);
  const split = z => z * PX; const s0 = split(4.35);
  g.fillStyle = '#0E5A53'; g.fillRect(0, 0, s0 + 200, MH);
  g.strokeStyle = 'rgba(120,200,190,.13)'; g.lineWidth = 5;
  for (let y = 60; y < MH; y += 150) for (let x = (y / 150 % 2) * 75 + 40; x < s0 + 200; x += 150) { g.save(); g.translate(x, y); g.rotate(r() * 3); g.beginPath(); g.ellipse(0, 0, 30, 20, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-24, 0); g.quadraticCurveTo(0, 10, 24, 0); g.stroke(); g.restore(); }
  const dado = MH - 0.9 * PX; g.fillStyle = '#0A433E'; g.fillRect(0, dado, s0 + 200, MH - dado); g.fillStyle = '#F2C14E'; g.fillRect(0, dado + 14, s0 + 200, 8);
  g.save(); g.beginPath(); g.moveTo(s0 + 60, 0); g.lineTo(MW, 0); g.lineTo(MW, MH); g.lineTo(s0 + 200, MH); g.closePath(); g.clip();
  g.fillStyle = '#D35400'; g.fillRect(0, 0, MW, MH);
  const cxC = split(5.75), baseY = MH - 0.12 * PX;
  g.fillStyle = '#E2671A'; for (let i = 0; i < 28; i++) { const a0 = PI + i / 28 * PI, a1 = a0 + PI / 56; g.beginPath(); g.moveTo(cxC, baseY); g.lineTo(cxC + Math.cos(a0) * 4000, baseY + Math.sin(a0) * 4000); g.lineTo(cxC + Math.cos(a1) * 4000, baseY + Math.sin(a1) * 4000); g.closePath(); g.fill(); }
  g.restore();
  g.strokeStyle = '#FFF3DD'; g.lineWidth = 34; g.beginPath(); g.moveTo(s0 + 60, 0); g.lineTo(s0 + 200, MH); g.stroke();
  // Trillion: real logo
  const tx = split(2.2); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#FFF3DD'; g.font = font(0.15 * PX, 'script'); g.fillText('brew · sip · repeat', tx, MH - 2.78 * PX);
  logo(g, LOGO.triCream, tx, MH - 1.95 * PX, 2.45 * PX, { shadow: false });
  g.fillStyle = '#F2C14E'; g.font = font(0.26 * PX); spacedText(g, 'C A F É', tx, MH - 1.1 * PX, 16);
  const lineIll = (fn, x, y, sz, rot) => { g.save(); g.translate(x, y); g.rotate(rot); fn(g, sz); g.restore(); };
  lineIll(illIcedLatte, split(0.5), MH - 1.95 * PX, 0.7 * PX, -.12);
  lineIll(illBottle, split(3.9), MH - 2.0 * PX, 0.66 * PX, .1);
  sticker(g, { x: split(0.85), y: MH - 1.12 * PX, r: .24 * PX, rot: 8, ill: illCoffee, bg: '#F2C14E' });
  sticker(g, { x: split(3.6), y: MH - 1.08 * PX, r: .23 * PX, rot: -8, ill: illMocktail, bg: '#FFF3DD' });
  // Charminar Chai: the Charminar artwork + wordmark
  logo(g, LOGO.charminar, cxC, baseY - 1.2 * PX, 1.62 * PX, { pad: 16, col: '#FFF3DD' });
  const chx = split(7.95);
  g.textBaseline = 'alphabetic';
  g.fillStyle = '#3E1A0A'; g.font = font(0.36 * PX); spacedText(g, 'CHARMINAR', chx, MH - 2.05 * PX, 8);
  g.fillStyle = '#FFF3DD'; g.font = font(0.78 * PX); g.fillText('CHAI', chx, MH - 1.32 * PX);
  g.fillStyle = '#3E1A0A'; g.font = font(0.14 * PX, 'script'); g.fillText('chai · bun · baatein', chx, MH - 1.08 * PX);
  logo(g, LOGO.chai, split(6.95), MH - 2.62 * PX, .5 * PX, { rot: 8 });
  sticker(g, { x: split(7.25), y: MH - 0.62 * PX, r: .26 * PX, rot: -8, ill: illChai, label: 'IRANI CHAI', bg: '#3E1A0A', lbg: '#FFF3DD', lfg: '#D35400' });
  sticker(g, { x: split(8.05), y: MH - 0.5 * PX, r: .24 * PX, rot: 6, ill: illBun, label: 'BUN MASKA', bg: '#FFF3DD', lbg: '#3E1A0A', lfg: '#FFF3DD' });
  sticker(g, { x: split(8.8), y: MH - 0.68 * PX, r: .22 * PX, rot: -4, ill: illBiscuit, label: 'OSMANIA', bg: '#3E1A0A', lbg: '#FFF3DD', lfg: '#D35400' });
  grain(g, MW, MH, 6, 14);
  return c;
}
function drawFascia() { // 6.5 × 0.75 m
  const [c, g] = makeCanvas(2048, 236), [e, eg] = makeCanvas(2048, 236);
  g.fillStyle = '#2a1c16'; g.fillRect(0, 0, 2048, 236); grain(g, 2048, 236, 10, 4);
  eg.fillStyle = '#000'; eg.fillRect(0, 0, 2048, 236);
  for (const G of [g, eg]) {
    G.textAlign = 'center'; G.textBaseline = 'middle'; G.font = font(128); G.fillStyle = '#FFF3DD'; spacedText(G, 'THE HYDERABAD DINER', 1024, 124, 8);
    logo(G, LOGO.moc, 205, 118, 290, { shadow: false, alpha: G === eg ? .75 : 1 });
    logo(G, LOGO.triCream, 1735, 118, 225, { shadow: false, alpha: G === eg ? .75 : 1 });
    logo(G, LOGO.chai, 1955, 118, 176, { shadow: false, alpha: G === eg ? .7 : 1 });
  }
  return [c, e];
}
function drawReceptionFront() { // 2.2 × 0.9 m
  const Wd = 2048, H = 838; const [c, g] = makeCanvas(Wd, H), [e, eg] = makeCanvas(Wd, H); const r = rng(3);
  for (let x = 0; x < Wd; x += 64) { const v = 50 + r() * 14; g.fillStyle = `rgb(${v + 18},${v},${v - 12})`; g.fillRect(x, 0, 60, H); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 60, 0, 4, H); }
  grain(g, Wd, H, 12, 6); eg.fillStyle = '#000'; eg.fillRect(0, 0, Wd, H);
  logo(g, LOGO.moc, Wd / 2, H * .41, 1060, { pad: 14, col: '#FFF3DD' }); logo(eg, LOGO.moc, Wd / 2, H * .41, 1060, { shadow: false, alpha: .8 });
  for (const G of [g, eg]) { G.textAlign = 'center'; G.textBaseline = 'middle'; G.fillStyle = '#FFF3DD'; G.font = font(50, 'pop', '600'); spacedText(G, 'ORDER  ·  PICK-UP  ·  PARCELS', Wd / 2, H * .88, 6); }
  return [c, e];
}
function drawMenuBoard() { // 2.1 × 1.2 m
  const Wd = 2048, H = 1170; const [c, g] = makeCanvas(Wd, H);
  g.fillStyle = '#141110'; g.fillRect(0, 0, Wd, H);
  const cols = [
    [LOGO.moc, 430, '#F5C518', ['Smash Burger', 'Double Cheese Burger', 'Grilled Chicken Burger', 'Loaded Fries', 'Cheese Balls', 'Chicken Wrap']],
    [LOGO.triCream, 420, '#3fc7b6', ['Cold Brew', 'Iced Latte', 'Cappuccino', 'Berry Mocktail', 'Mint Mojito', 'Hot Chocolate']],
    [LOGO.chai, 250, '#FF8A3D', ['Irani Chai', 'Cutting Chai', 'Bun Maska', 'Osmania Biscuits', 'Samosa', 'Lukhmi']]];
  cols.forEach(([img, lw, col, items], i) => {
    const x0 = i * Wd / 3; g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(x0 + 16, 16, Wd / 3 - 32, H - 32);
    g.fillStyle = col; g.fillRect(x0 + 16, 16, Wd / 3 - 32, 10);
    logo(g, img, x0 + Wd / 6, 175, lw, { shadow: false });
    g.font = font(46, 'pop', '600'); g.textAlign = 'left'; g.textBaseline = 'middle';
    items.forEach((it, j) => { const y = 400 + j * 118; g.fillStyle = col; g.beginPath(); g.arc(x0 + 60, y, 9, 0, 7); g.fill(); g.fillStyle = '#f3ebe2'; g.fillText(it, x0 + 88, y + 2); });
  });
  return c;
}
function drawUpSign() { // under the landing, facing the entrance: 1.15 × 1.93 m
  const Wd = 512, H = 862; const [c, g] = makeCanvas(Wd, H);
  g.fillStyle = '#2a1c16'; g.fillRect(0, 0, Wd, H); grain(g, Wd, H, 10, 7);
  g.fillStyle = '#F5C518'; rr(g, 26, 26, Wd - 52, 384, 30); g.fill();
  g.fillStyle = '#3E2723'; g.beginPath(); g.moveTo(Wd / 2, 52); g.lineTo(Wd / 2 + 66, 136); g.lineTo(Wd / 2 + 24, 136); g.lineTo(Wd / 2 + 24, 186); g.lineTo(Wd / 2 - 24, 186); g.lineTo(Wd / 2 - 24, 136); g.lineTo(Wd / 2 - 66, 136); g.closePath(); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(116); g.fillText('DINE-IN', Wd / 2, 255); g.font = font(78); g.fillText('UPSTAIRS', Wd / 2, 334);
  g.font = font(24, 'pop', '600'); g.fillText('40 seats · big screen', Wd / 2, 384);
  logo(g, LOGO.moc, Wd / 2, 560, 390, { shadow: false });
  logo(g, LOGO.triCream, Wd / 2, 760, 290, { shadow: false });
  return c;
}
function drawBrands3() { // 4.0 × 1.85 m
  const Wd = 2048, H = 947; const [c, g] = makeCanvas(Wd, H);
  g.fillStyle = '#2a1d17'; g.fillRect(0, 0, Wd, H); grain(g, Wd, H, 14, 2);
  g.fillStyle = '#FFF3DD'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(140); spacedText(g, '3 BRANDS. 1 ROOF.', Wd / 2, 130, 8);
  const y = 560;
  g.fillStyle = '#F5C518'; g.beginPath(); g.arc(Wd / 6, y, 285, 0, 7); g.fill(); g.fillStyle = '#3E2723'; g.beginPath(); g.arc(Wd / 6, y, 262, 0, 7); g.fill();
  logo(g, LOGO.moc, Wd / 6, y, 430, { shadow: false });
  g.fillStyle = '#FFF3DD'; g.beginPath(); g.arc(Wd / 2, y, 285, 0, 7); g.fill(); g.fillStyle = '#0E5A53'; g.beginPath(); g.arc(Wd / 2, y, 262, 0, 7); g.fill();
  logo(g, LOGO.triCream, Wd / 2, y, 400, { shadow: false });
  logo(g, LOGO.chai, Wd * 5 / 6, y, 570, { shadow: false });
  return c;
}
function drawTentCard() { const [c, g] = makeCanvas(256, 160); g.fillStyle = '#3E2723'; g.fillRect(0, 0, 256, 160); logo(g, LOGO.moc, 128, 80, 210, { shadow: false }); return c; }

/* ── the street around the diner ── */
function drawWhiteRedBldg() { // right of the diner: plain white & red 5-floor building, 11.8 × 16.6 m
  const Wd = 1024, H = 1440, k = Wd / 11.8; const [c, g] = makeCanvas(Wd, H); const r = rng(61);
  g.fillStyle = '#efece6'; g.fillRect(0, 0, Wd, H); blotches(g, Wd, H, 60, 'rgba(0,0,0,0.04)', 30, 160, 3);
  const RED = '#b71c1c', y = m => H - m * k;
  g.fillStyle = RED; g.fillRect(0, 0, Wd, .45 * k);
  g.fillRect(0, 0, .35 * k, H); g.fillRect(Wd - .35 * k, 0, .35 * k, H);
  const floors = [3.6, 6.85, 10.1, 13.35];
  for (const f of floors) { g.fillStyle = RED; g.fillRect(0, y(f + .12), Wd, .3 * k); }
  for (let i = 0; i < 4; i++) {
    const base = floors[i] + .9;
    for (let j = 0; j < 3; j++) {
      const wx = (1.0 + j * 3.6) * k, ww = 2.4 * k, wy = y(base + 1.55), wh = 1.55 * k;
      g.fillStyle = RED; g.fillRect(wx - 10, wy - 10, ww + 20, wh + 20);
      const lit = r() < .5; const gr = g.createLinearGradient(0, wy, 0, wy + wh);
      if (lit) { gr.addColorStop(0, '#f3c77a'); gr.addColorStop(1, '#c98c3e'); } else { gr.addColorStop(0, '#1d2433'); gr.addColorStop(1, '#0e121b'); }
      g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
      g.fillStyle = '#efece6'; g.fillRect(wx + ww / 2 - 4, wy, 8, wh); g.fillRect(wx, wy + wh * .45, ww, 6);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(wx - 14, wy + wh + 10, ww + 28, 10);
    }
  }
  for (let j = 0; j < 2; j++) { const sx = (.8 + j * 5.4) * k, sw = 4.6 * k, sy = y(2.9), sh = 2.9 * k; g.fillStyle = '#5c6064'; g.fillRect(sx, sy, sw, sh); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; for (let yy = sy + 8; yy < sy + sh; yy += 12) { g.beginPath(); g.moveTo(sx, yy); g.lineTo(sx + sw, yy); g.stroke(); } g.fillStyle = RED; g.fillRect(sx - 6, sy - 18, sw + 12, 16); }
  grain(g, Wd, H, 8, 5); return c;
}
function drawOneFloorBldg() { // left of the diner: plain 1-floor building, 11.8 × 4.2 m
  const Wd = 1024, H = 364, k = Wd / 11.8; const [c, g] = makeCanvas(Wd, H);
  g.fillStyle = '#cdbfa6'; g.fillRect(0, 0, Wd, H); blotches(g, Wd, H, 30, 'rgba(0,0,0,0.06)', 20, 90, 9);
  g.fillStyle = '#a8977a'; g.fillRect(0, 0, Wd, .35 * k);
