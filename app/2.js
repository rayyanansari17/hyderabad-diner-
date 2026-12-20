  const fg = new THREE.Group(); fg.position.set(0, R, -.62); g.add(fg); guard(fg, R + .03, 0, 1.2, 1.3, PD);
  rod(V(0, R, -.62), V(0, .85, -.52), .03, M.black, g);
  box(.42, .78, .12, P, 0, .68, -.47, { round: .05, parent: g, rx: -.22 });
  box(.36, .05, .5, M.seat, 0, .32, -.13, { round: .02, parent: g });
  box(.34, .34, .86, P, 0, .58, .3, { round: .13, parent: g }); box(.3, .14, .5, P, 0, .38, .42, { round: .06, parent: g });
  box(.3, .1, .62, M.seat, 0, .82, .28, { round: .045, parent: g });
  box(.56, .13, .17, P, 0, 1.03, -.52, { round: .05, parent: g });
  cyl(.06, .06, .02, M.lens, 0, 1.03, -.61, { rx: PI / 2, parent: g, seg: 20 });
  for (const x of [-.3, .3]) rod(V(x * .9, 1.03, -.52), V(x * 1.1, 1.03, -.52), .02, M.rubber, g);
  for (const x of [-.22, .22]) { rod(V(x, 1.08, -.5), V(x * 1.15, 1.3, -.48), .007, M.black, g); const mr = cyl(.045, .045, .015, M.black, x * 1.2, 1.32, -.48, { rx: PI / 2, parent: g, seg: 16 }); mr.scale.x = 1.4; }
  box(.14, .12, .5, M.steelDark, .08, .3, .45, { round: .03, parent: g });
  const rail = new THREE.CatmullRomCurve3([V(-.14, .86, .2), V(-.15, .88, .6), V(0, .9, .72), V(.15, .88, .6), V(.14, .86, .2)]);
  mesh(new THREE.TubeGeometry(rail, 20, .014, 6), M.chrome, 0, 0, 0, 0, 0, 0, g);
  box(.16, .05, .04, M.redLamp, 0, .7, .8, { parent: g }); box(.18, .09, .005, M.plate, 0, .58, .76, { parent: g, rx: -.3 });
  return g;
}

function buildKitchen() {
  const y = FF, zb = D - .72;
  boxE(.2, 2.7, y, y + .86, zb, D - .02, M.kSteel); boxE(.18, 2.72, y + .86, y + .9, zb - .02, D, M.kSteel);
  for (let x = .5; x < 2.7; x += .6) boxE(x - .005, x + .005, y + .1, y + .82, zb - .003, zb, M.steelDark);
  for (let i = 0; i < 4; i++) box(.3, .02, .4, M.white, .5 + i * .55, y + .91, zb + .35);
  boxE(2.75, 3.45, y, y + .9, zb, D - .02, M.kSteel); boxE(2.8, 3.1, y + .78, y + .88, zb + .1, zb + .5, M.oil); boxE(3.12, 3.42, y + .78, y + .88, zb + .1, zb + .5, M.oil);
  for (const x of [2.95, 3.27]) { boxE(x - .12, x + .12, y + .86, y + 1.0, zb + .12, zb + .45, M.steelDark); rod(V(x, y + 1.0, zb + .12), V(x, y + 1.12, zb + .02), .008, M.black); }
  boxE(3.5, 4.6, y, y + .84, zb, D - .02, M.kSteel); boxE(3.5, 4.6, y + .84, y + .9, zb, D - .02, M.griddle); boxE(3.5, 4.6, y + .9, y + 1.1, D - .05, D - .02, M.kSteel);
  for (let k = 0; k < 4; k++) cyl(.055, .055, .02, M.patty, 3.7 + (k % 2) * .22, y + .91, zb + .2 + Math.floor(k / 2) * .22, { seg: 18 });
  for (let k = 0; k < 2; k++) { const c = mesh(new THREE.SphereGeometry(.07, 16, 12), M.bun, 4.3, y + .92, zb + .2 + k * .25); c.scale.set(1.2, .4, .8); c.material = std({ color: 0xa55a22, roughness: .5 }); }
  boxE(4.75, 5.9, y, y + 1.95, zb + .02, D - .02, M.kSteel); boxE(5.32, 5.34, y + .05, y + 1.9, zb, zb + .02, M.steelDark); for (const x of [5.25, 5.41]) boxE(x - .01, x + .01, y + .8, y + 1.3, zb - .04, zb, M.chrome);
  // hood
  boxE(.4, 4.75, y + 2.05, y + 2.5, D - 1.0, D - .02, M.kSteel); boxE(.4, 4.75, y + 2.02, y + 2.06, D - 1.02, D - .96, M.steelDark);
  cyl(.2, .2, F_CEIL - y - 2.5, M.kSteel, 2.5, (y + 2.5 + F_CEIL) / 2, D - .5, { seg: 20 });
  // chai station (west)
  boxE(.02, .72, y, y + .88, KZ + .35, D - .8, M.kSteel); boxE(.0, .74, y + .88, y + .92, KZ + .33, D - .78, M.kSteel);
  for (const z of [KZ + .75, KZ + 1.45]) { cyl(.14, .14, .03, M.black, .37, y + .935, z, { seg: 20, open: false }); cyl(.17, .17, .3, M.kSteel, .37, y + 1.1, z, { seg: 28 }); cyl(.175, .175, .015, M.steelDark, .37, y + 1.25, z, { seg: 28 }); }
  boxE(.0, .3, y + 1.55, y + 1.58, KZ + .35, D - .8, M.kSteel);
  for (let k = 0; k < 7; k++) cyl(.03, .024, .08, M.glassRail, .15, y + 1.62, KZ + .45 + k * .18, { seg: 12 });
  for (let k = 0; k < 3; k++) cyl(.07, .07, .18, M.kSteel, .15, y + 1.68, KZ + 1.8 + k * .22, { seg: 16 });
  // ceiling light panel
  boxE(1.0, 5.0, F_CEIL - .03, F_CEIL - .01, KZ + .9, KZ + 1.5, M.ledCool);
}


/* ───────────────────────── merge static meshes ───────────────────────── */
function mergeStatic(group) {
  group.updateMatrixWorld(true);
  const buckets = new Map(), dead = [];
  group.traverse(o => {
    if (!o.isMesh) return;
    let gg = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    gg.applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(k)) gg.deleteAttribute(k);
    if (!gg.attributes.uv) gg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(gg.attributes.position.count * 2), 2));
    gg.clearGroups();
    const key = o.material.uuid; if (!buckets.has(key)) buckets.set(key, { mat: o.material, geos: [] });
    buckets.get(key).geos.push(gg); dead.push(o);
  });
  for (const o of dead) o.parent.remove(o);
  group.clear();
  for (const { mat, geos } of buckets.values()) {
    const merged = mergeGeometries(geos, false); if (!merged) continue;
    const m = new THREE.Mesh(merged, mat); const noShadow = mat.transparent || mat.isMeshBasicMaterial;
    m.castShadow = !noShadow; m.receiveShadow = !mat.isMeshBasicMaterial && !mat.userData.noReceive; m.matrixAutoUpdate = false; group.add(m);
  }
}

/* ───────────────────────── render pipeline ───────────────────────── */
let composer, gtao, bloom;
function buildComposer(w, h) {
  const pr = renderer.getPixelRatio();
  const rt = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  gtao = new GTAOPass(scene, camera, w, h);
  gtao.updateGtaoMaterial({ radius: .35, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: isMobile ? 8 : 12, distanceFallOff: 1 });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: isMobile ? 8 : 16 });
  gtao.blendIntensity = .9; gtao.enabled = Q.ao;
  composer.addPass(gtao);
  bloom = new UnrealBloomPass(new THREE.Vector2(w, h), .5, .5, 1.15);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
}
function resize() {
  const w = TEST ? +(params.get('w') || 1280) : innerWidth, h = TEST ? +(params.get('h') || 720) : innerHeight;
  renderer.setSize(w, h, !TEST ? true : false);
  const aspect = w / h; camera.aspect = aspect;
  const hf = 78 * D2R; camera.fov = Math.min(88, Math.max(60, 2 * Math.atan(Math.tan(hf / 2) / aspect) / D2R));
  camera.updateProjectionMatrix();
  if (composer) { composer.setSize(w, h); gtao.setSize(w, h); }
}

/* ───────────────────────── walking ───────────────────────── */
const EYE = 1.62, PR = .22;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const P = { x: 3.05, z: -8.5, level: 0, onStair: false, yaw: 180, pitch: 8, eye: EYE, bob: 0, moving: 0 };
const OB = [[], []];
function buildObstacles() {
  const r = (l, x0, x1, z0, z1) => OB[l].push({ x0, x1, z0, z1 }), c = (l, x, z, rad) => OB[l].push({ x, z, r: rad });
  // ground
  r(0, .1, 2.32, .08, 5.3); r(0, W - 2.32, W - .1, .08, 3.0);
  STANDING.forEach(([x, z]) => c(0, x, z, .34));
  r(0, SB.x0 - .03, SA.x0, SA.z0 - .34, WK); r(0, 0, W, WR.z0 - .05, D); r(0, SA.x0 - .03, W, SA.z0 + .45, WK);
  r(0, 0, REC.x1 + .05, REC.z0 - .05, REC.z1 + .05);
  r(0, -3.4, -.3, -2.45, -.4); r(0, W + .3, W + 3.4, -2.45, -.4);
  c(0, -3.2, -2.3, .12); c(0, 10.5, -2.3, .12);
  // first floor
  r(1, SB.x1, W, SA.z0 - .03, WK + .13); r(1, SB.x0 - .03, SB.x1, SA.z0 + .3, WK + .13);
  r(1, HW.x0 - .02, HW.x1, HW.z0, HW.z1);
  r(1, 0, DOOR.x0, KZ - .08, KZ + .08); r(1, DOOR.x1, W, KZ - .08, KZ + .08);
  DINING.forEach(([x, z]) => r(1, x - .62, x + .62, z - .62, z + .62));
  r(1, 0, .75, KZ + .33, D - .78); r(1, .18, W, D - .74, D);
}
function blocked(x, z, l) {
  if (l === 0) { if (z < -.4) { if (x < -14 || x > 20 || z < -12.3) return true; } else if (x < PR || x > W - PR || z > D - PR) return true; }
  else if (x < PR || x > W - PR || z < .1 + PR || z > D - PR) return true;
  for (const o of OB[l]) {
    if (o.r !== undefined) { const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz < (o.r + PR) ** 2) return true; }
    else if (x > o.x0 - PR && x < o.x1 + PR && z > o.z0 - PR && z < o.z1 + PR) return true;
  }
  return false;
}
// two half flights: lower half climbs south on the left wall, the walkway runs along the kitchen wall, the upper half climbs north to the centre
const inA = x => x >= (SA.x0 + SB.x1) / 2;
const stairH = (x, z) => z >= SA.z1 ? HL : inA(x) ? clamp((z - SA.z0) / (SA.z1 - SA.z0), 0, 1) * HL : HL + clamp((SA.z1 - z) / (SA.z1 - SA.z0), 0, 1) * (FF - HL);
const M_ = .22;
function onStairArea(x, z) {
  const zt = WK - M_;
  if (x >= SA.x0 + M_ && x <= SA.x1 - M_ && z >= SA.z0 - .7 && z <= zt) return true;
  if (x >= SB.x0 + M_ && x <= SB.x1 - M_ && z >= SA.z0 - .7 && z <= zt) return true;
  return x >= SB.x0 + M_ && x <= SA.x1 - M_ && z >= SA.z1 + .18 && z <= zt;
}
function move(dx, dz) {
  if (P.onStair) {
    let nx = P.x + dx, nz = P.z + dz;
    if (!onStairArea(nx, nz)) { if (onStairArea(nx, P.z)) nz = P.z; else if (onStairArea(P.x, nz)) nx = P.x; else return false; }
    if (nz < SA.z0 - .55) { P.onStair = false; P.level = inA(nx) ? 0 : 1; }
    P.x = nx; P.z = nz; return Math.abs(dx) + Math.abs(dz) > 0;
  }
  const nx = P.x + dx, nz = P.z + dz;
  const near = P.z >= SA.z0 - .6 && P.z <= SA.z0 + .2 && dz > Math.abs(dx) * .6;
  if (near && P.level === 0 && nx > SA.x0 + .12 && nx < SA.x1 - .12) { P.onStair = true; P.x = clamp(nx, SA.x0 + M_, SA.x1 - M_); P.z = nz; return true; }
  if (near && P.level === 1 && nx > SB.x0 + .12 && nx < SB.x1 - .12) { P.onStair = true; P.x = clamp(nx, SB.x0 + M_, SB.x1 - M_); P.z = nz; return true; }
  if (!blocked(nx, nz, P.level)) { P.x = nx; P.z = nz; return true; }
  if (Math.abs(dx) > 1e-6 && !blocked(nx, P.z, P.level)) { P.x = nx; return true; }
  if (Math.abs(dz) > 1e-6 && !blocked(P.x, nz, P.level)) { P.z = nz; return true; }
  return false;
}
const joy = { x: 0, y: 0 }, keys = {};
let auto = null;
function update(dt) {
  let moved = false;
  const kf = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const kt = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
  const ks = (keys.KeyE ? 1 : 0) - (keys.KeyQ ? 1 : 0);
  const f = clamp(-joy.y + kf, -1, 1), t = clamp(-joy.x + kt, -1, 1), s = ks;
  if (f || t || s) auto = null;
  const x0 = P.x, z0 = P.z;
  if (auto) {
    const dx = auto.x - P.x, dz = auto.z - P.z, d = Math.hypot(dx, dz);
    if (d < .12 || auto.t > 14) auto = null;
    else {
      const want = Math.atan2(-dx, -dz) / D2R, dy = ((want - P.yaw + 540) % 360) - 180;
      P.yaw += clamp(dy, -160 * dt, 160 * dt); P.pitch += (-6 - P.pitch) * Math.min(1, dt * 2);
      if (Math.abs(dy) < 55) { const sp = Math.min(d, 1.35 * dt); if (move(dx / d * sp, dz / d * sp)) auto.stuck = 0; else auto.stuck += dt; if (auto.stuck > .35) auto = null; }
      if (auto) auto.t += dt; moved = true;
    }
  }
  if (t) { P.yaw += t * 85 * Math.abs(t) * dt; moved = true; }
  if (f || s) {
    const y = P.yaw * D2R, sp = 1.5 * dt, fx = -Math.sin(y), fz = -Math.cos(y), rx = -fz, rz = fx;
    const ff = f * Math.abs(f) ** .5;
    move((fx * ff + rx * s) * sp, (fz * ff + rz * s) * sp); moved = true;
  }
  const dist = Math.hypot(P.x - x0, P.z - z0);
  P.bob += dist * PI * 2 / 1.3; P.moving = Math.min(1, P.moving * .9 + (dist > 1e-4 ? .25 : 0));
  if (P.moving > .01) moved = true;
  const target = (P.onStair ? stairH(P.x, P.z) : P.level * FF) + EYE;
  if (Math.abs(target - P.eye) > .0005) { P.eye += (target - P.eye) * Math.min(1, dt * 12); moved = true; }
  return moved;
}

/* ───────────────────────── places to jump to ───────────────────────── */
const PLACES = [
  { k: 'GROUND', sep: true },
  { name: 'Street', x: 3.05, z: -8.5, level: 0, yaw: 180, pitch: 8 },
  { name: 'Parking', x: 3.05, z: .4, level: 0, yaw: 180, pitch: -10 },
  { name: 'Stairs', x: 5.5, z: 4.75, level: 0, yaw: 180, pitch: 10 },
  { name: 'Washrooms', x: 3.3, z: 9.45, level: 0, yaw: 180, pitch: -3 },
  { name: 'Standing area', x: 2.2, z: 5.6, level: 0, yaw: 180, pitch: -8 },
  { name: 'Reception', x: 2.7, z: 6.15, level: 0, yaw: 148, pitch: -8 },
  { k: 'STAIRS', sep: true },
  { name: 'Walkway', x: 5.55, z: 8.55, level: 0, onStair: true, yaw: 62, pitch: 9 },
  { name: 'Upper half', x: 3.5, z: 8.6, level: 0, onStair: true, yaw: 0, pitch: 12 },
  { k: '1ST FLOOR', sep: true },
  { name: 'Top of stairs', x: 3.55, z: 5.55, level: 1, yaw: 0, pitch: -6 },
  { name: 'Hand wash', x: 1.75, z: 6.0, level: 1, yaw: 238, pitch: -16 },
  { name: 'Cheese wall', x: 3.65, z: 3.9, level: 1, yaw: 90, pitch: -2 },
  { name: 'Chai & coffee wall', x: 3.65, z: 3.9, level: 1, yaw: 270, pitch: -2 },
  { name: 'Glass front', x: 3.65, z: 2.0, level: 1, yaw: 355, pitch: -12 },
  { name: 'Big screen', x: 3.65, z: 4.4, level: 1, yaw: 192, pitch: 6 },
  { name: 'Kitchen', x: 1.95, z: KZ + .75, level: 1, yaw: 170, pitch: -10 },
];
let fading = false;
function jump(v, chip) {
  if (fading) return; fading = true; auto = null;
  $('fade').classList.add('on');
  setTimeout(() => {
    Object.assign(P, { x: v.x, z: v.z, level: v.level, onStair: !!v.onStair, yaw: v.yaw ?? P.yaw, pitch: v.pitch ?? P.pitch }); P.eye = (P.onStair ? stairH(P.x, P.z) : P.level * FF) + EYE;
    needs = true; frameOnce();
    setTimeout(() => { $('fade').classList.remove('on'); fading = false; }, 60);
  }, 200);
  document.querySelectorAll('#chips button').forEach(b => b.classList.toggle('on', b === chip));
}

/* ───────────────────────── camera + HUD ───────────────────────── */
const dirV = V(0, 0, 0), lookV = V(0, 0, 0);
function applyCamera() {
  P.pitch = clamp(P.pitch, -60, 60);
  const bob = .014 * P.moving * Math.sin(P.bob);
  camera.position.set(P.x, P.eye + bob, P.z);
  const yaw = P.yaw * D2R, pitch = P.pitch * D2R;
  dirV.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  camera.lookAt(lookV.copy(camera.position).add(dirV));
}
let lastZone = '';
function zoneName() {
  if (P.onStair) return P.z > SA.z1 - .05 ? 'STAIRS · WALKWAY' : inA(P.x) ? 'STAIRS · LOWER HALF' : 'STAIRS · UPPER HALF';
  if (P.level === 1) return P.z > KZ ? '1ST FLOOR · KITCHEN' : '1ST FLOOR · DINING';
  if (P.z < -.3) return 'OUTSIDE · STREET';
  if (P.z < 6.15) return 'GROUND · PARKING';
  if (P.z > 9.2) return P.z > WR.z0 - 1.3 ? 'GROUND · WASHROOMS' : 'GROUND · BACK STANDING AREA';
  if (P.x > 2.9 && P.z > 4.6 && P.z < SA.z0) return 'GROUND · STAIRS';
  if (P.x < 3.0 && P.z > 7.0) return 'GROUND · RECEPTION';
  return 'GROUND · STANDING AREA';
}
function updateHUD() {
  const z = zoneName(); if (z !== lastZone) { lastZone = z; $('floorTxt').textContent = z; }
  const ml = (P.level === 1 || (P.onStair && stairH(P.x, P.z) > HL + .05)) ? '1ST FLOOR' : 'GROUND'; if ($('mapLbl').textContent !== ml) $('mapLbl').textContent = ml;
  drawMap();
}
const mapC = $('map'), mg = mapC.getContext('2d');
let mapXf = null;
function drawMap() {
  const cw = mapC.clientWidth || 92, ch = mapC.clientHeight || 184, dpr = Math.min(2, devicePixelRatio || 1);
  if (mapC.width !== Math.round(cw * dpr)) { mapC.width = Math.round(cw * dpr); mapC.height = Math.round(ch * dpr); }
  const s = Math.min(mapC.width / W, mapC.height / D), ox = (mapC.width - W * s) / 2, oy = (mapC.height - D * s) / 2;
  mapXf = { s, ox, oy, dpr };
  const X = x => ox + x * s, Z = z => oy + z * s;
  mg.clearRect(0, 0, mapC.width, mapC.height);
  mg.fillStyle = 'rgba(255,255,255,.06)'; mg.fillRect(X(0), Z(0), W * s, D * s);
  const up = P.level === 1 || (P.onStair && stairH(P.x, P.z) > HL + .05);
  if (!up) {
    mg.fillStyle = 'rgba(245,197,24,.16)'; mg.fillRect(X(0), Z(0), W * s, 6.15 * s);
    mg.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 7; k++) { mg.fillRect(X(.4), Z(.36 + k * .83), 1.9 * s, .28 * s); mg.fillRect(X(W - 2.3), Z(.36 + k * .83), 1.9 * s, .28 * s); }
    mg.fillStyle = 'rgba(255,255,255,.45)'; for (const [x, z] of STANDING) { mg.beginPath(); mg.arc(X(x), Z(z), .3 * s, 0, 7); mg.fill(); }
    mg.fillStyle = '#F5C518'; mg.fillRect(X(REC.x0), Z(REC.z0), (REC.x1 - REC.x0) * s, (REC.z1 - REC.z0) * s);
  } else {
    mg.fillStyle = 'rgba(255,255,255,.5)'; for (const [x, z] of DINING) mg.fillRect(X(x - .36), Z(z - .36), .72 * s, .72 * s);
    mg.fillStyle = 'rgba(255,255,255,.12)'; mg.fillRect(X(0), Z(KZ), W * s, (D - KZ) * s);
    mg.fillStyle = 'rgba(255,255,255,.75)'; mg.fillRect(X(3.9), Z(KZ) - 2 * dpr, 1.7 * s, 2 * dpr);
    mg.fillStyle = 'rgba(79,209,197,.6)'; mg.fillRect(X(0), Z(0) - 1.5 * dpr, W * s, 3 * dpr);
    mg.fillStyle = 'rgba(245,197,24,.8)'; mg.fillRect(X(DOOR.x0), Z(KZ) - 1 * dpr, (DOOR.x1 - DOOR.x0) * s, 3 * dpr);
  }
  mg.strokeStyle = 'rgba(255,255,255,.55)'; mg.lineWidth = 1.2 * dpr; mg.strokeRect(X(0), Z(0), W * s, D * s);
  mg.strokeStyle = 'rgba(255,255,255,.45)'; mg.lineWidth = 1 * dpr;
  mg.strokeRect(X(SA.x0), Z(SA.z0), (SA.x1 - SA.x0) * s, (SA.z1 - SA.z0) * s); mg.strokeRect(X(SB.x0), Z(SA.z0), (SB.x1 - SB.x0) * s, (SA.z1 - SA.z0) * s);
  for (let k = 1; k < 8; k++) { const z = SA.z0 + k * TREAD; mg.beginPath(); mg.moveTo(X(SA.x0), Z(z)); mg.lineTo(X(SA.x1), Z(z)); mg.moveTo(X(SB.x0), Z(z)); mg.lineTo(X(SB.x1), Z(z)); mg.stroke(); }
  mg.fillStyle = 'rgba(181,133,83,.75)'; mg.fillRect(X(SB.x0), Z(SA.z1), (W - SB.x0) * s, (WK - SA.z1) * s);
  if (up) { mg.fillStyle = 'rgba(79,209,197,.8)'; mg.fillRect(X(HW.x0), Z(HW.z0), (HW.x1 - HW.x0) * s, (HW.z1 - HW.z0) * s); }
  else { mg.fillStyle = 'rgba(255,255,255,.28)'; mg.fillRect(X(0), Z(WR.z0), W * s, (D - WR.z0) * s); }
  const px = X(clamp(P.x, -.2, W + .2)), pz = Z(clamp(P.z, -.5, D)), a = Math.atan2(dirV.z, dirV.x);
  const g2 = mg.createRadialGradient(px, pz, 0, px, pz, 30 * dpr); g2.addColorStop(0, 'rgba(245,197,24,.55)'); g2.addColorStop(1, 'rgba(245,197,24,0)');
  mg.fillStyle = g2; mg.beginPath(); mg.moveTo(px, pz); mg.arc(px, pz, 30 * dpr, a - .55, a + .55); mg.closePath(); mg.fill();
  mg.fillStyle = '#F5C518'; mg.strokeStyle = '#fff'; mg.lineWidth = 1.5 * dpr; mg.beginPath(); mg.arc(px, pz, 4 * dpr, 0, 7); mg.fill(); mg.stroke();
}

/* ───────────────────────── tap marker ───────────────────────── */
let marker, markT = -1;
function buildMarker() {
  marker = new THREE.Mesh(new THREE.RingGeometry(.16, .22, 40), new THREE.MeshBasicMaterial({ color: 0xF5C518, transparent: true, depthWrite: false, toneMapped: false }));
  marker.rotation.x = -PI / 2; marker.visible = false; scene.add(marker);
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function tapWalk(cx, cy) {
  if (P.onStair) return;
  const r = canvas.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const fy = P.level * FF, d = ray.ray.direction, o = ray.ray.origin; if (d.y > -.03) return;
  const t = (fy - o.y) / d.y; if (t <= 0 || t > 18) return;
  const x = o.x + d.x * t, z = o.z + d.z * t;
  auto = { x, z, t: 0, stuck: 0 };
  marker.position.set(x, fy + .01, z); marker.visible = true; markT = 0; needs = true;
  document.querySelectorAll('#chips button.on').forEach(b => b.classList.remove('on'));
}

/* ───────────────────────── loop ───────────────────────── */
let needs = true, last = performance.now(), perfFrames = 0, perfTime = 0, perfDone = false;
function frameOnce() { applyCamera(); updateHUD(); composer.render(); }
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (update(dt)) needs = true;
  if (markT >= 0) { markT += dt; const k = markT / .9; marker.scale.setScalar(1 + k * .6); marker.material.opacity = Math.max(0, 1 - k); if (k >= 1) { markT = -1; marker.visible = false; } needs = true; }
  if (!needs) return; needs = false;
  frameOnce();
  if (!perfDone && (P.moving > .1 || dragging)) { perfFrames++; perfTime += dt; if (perfFrames > 90) { const fps = perfFrames / perfTime; if (fps < 24 && gtao.enabled) { gtao.enabled = false; perfFrames = 0; perfTime = 0; } else if (fps < 20 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); resize(); perfDone = true; } else perfDone = true; } }
}

/* ───────────────────────── input ───────────────────────── */
let dragging = false, hintTimer = 0;
function hideHint() { $('hint').classList.add('gone'); }
function wireUI() {
  const chips = $('chips');
  for (const p of PLACES) {
    if (p.sep) { const s = document.createElement('span'); s.className = 'sep'; s.textContent = p.k; chips.appendChild(s); continue; }
    const b = document.createElement('button'); b.textContent = p.name; b.onclick = () => { hideHint(); jump(p, b); }; chips.appendChild(b);
  }
  // look around + tap to walk
  let id = null, sx = 0, sy = 0, lx = 0, ly = 0, t0 = 0, moved = 0;
  canvas.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; sx = lx = e.clientX; sy = ly = e.clientY; t0 = performance.now(); moved = 0; dragging = true; canvas.setPointerCapture(id); });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const k = 120 / Math.max(320, Math.min(innerWidth, innerHeight));
    P.yaw += (e.clientX - lx) * k; P.pitch += (e.clientY - ly) * k * .8;
    moved += Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly); lx = e.clientX; ly = e.clientY; needs = true;
    if (moved > 8) { auto = null; hideHint(); }
  });
  const end = e => { if (e.pointerId !== id) return; id = null; dragging = false; if (moved < 9 && performance.now() - t0 < 350) { hideHint(); tapWalk(e.clientX, e.clientY); } };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', e => { if (e.pointerId === id) { id = null; dragging = false; } });
  // joystick
  const J = $('joy'), kn = $('kn'); let jid = null;
  const setJ = e => { const r = J.getBoundingClientRect(), R = r.width / 2 - 14; let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const L = Math.hypot(dx, dy); if (L > R) { dx *= R / L; dy *= R / L; } joy.x = dx / R; joy.y = dy / R; kn.style.transform = `translate(${dx}px,${dy}px)`; };
  J.addEventListener('pointerdown', e => { jid = e.pointerId; J.setPointerCapture(jid); J.classList.add('act'); setJ(e); hideHint(); });
  J.addEventListener('pointermove', e => { if (e.pointerId === jid) setJ(e); });
  const jend = e => { if (e.pointerId !== jid) return; jid = null; joy.x = joy.y = 0; kn.style.transform = ''; J.classList.remove('act'); };
  J.addEventListener('pointerup', jend); J.addEventListener('pointercancel', jend);
  // minimap: tap to jump there on the floor you're on
  $('mapwrap').addEventListener('click', e => {
    if (!mapXf) return; const r = mapC.getBoundingClientRect();
    const x = ((e.clientX - r.left) * mapXf.dpr - mapXf.ox) / mapXf.s, z = ((e.clientY - r.top) * mapXf.dpr - mapXf.oy) / mapXf.s;
    const l = P.onStair ? (stairH(P.x, P.z) > HL + .05 ? 1 : 0) : P.level;
    if (x > 0 && x < W && z > 0 && z < D && !blocked(x, z, l)) { hideHint(); jump({ x, z, level: l }, null); }
  });
  addEventListener('keydown', e => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault(); keys[e.code] = true; hideHint(); });
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  addEventListener('resize', () => { resize(); needs = true; });
  $('enter').onclick = () => {
    $('intro').classList.add('gone'); ['floor', 'mapwrap', 'chips', 'joy'].forEach(i => $(i).classList.remove('hidden'));
    if (!isMobile) $('hintP').innerHTML = 'Drag with the mouse to look around.<br>Walk with W A S D or the arrow keys, or the yellow stick.<br>Click the floor to walk straight there.<br>Use the bar at the bottom to jump to any spot.';
    $('hint').classList.remove('gone'); clearTimeout(hintTimer); hintTimer = setTimeout(hideHint, 9000); needs = true;
  };
}

/* ───────────────────────── boot ───────────────────────── */
async function boot() {
  setLoad(.05, 'Loading fonts…'); await loadFonts();
  setLoad(.12, 'Loading your logos…'); await loadLogos();
  setLoad(.2, 'Painting the walls…'); await tick();
  buildMaterials();
  setLoad(.45, 'Building both floors…'); await tick();
  buildShell(); buildStreet(); buildGroundFitout(); buildStairs(); buildFirstFitout(); buildKitchen();
  setLoad(.6, 'Parking the bikes…'); await tick();
  buildBikes();
  setLoad(.72, 'Switching on the lights…'); await tick();
  buildLights(); buildObstacles(); buildMarker();
  mergeStatic(root);
  const pm = new THREE.PMREMGenerator(renderer); const crt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }); const cc = new THREE.CubeCamera(.05, 80, crt); cc.position.set(3.0, FF + 1.6, 4.2); scene.add(cc); cc.update(renderer, scene); scene.environment = pm.fromCubemap(crt.texture).texture; scene.remove(cc);
  resize(); buildComposer(TEST ? +(params.get('w') || 1280) : innerWidth, TEST ? +(params.get('h') || 720) : innerHeight); resize();
  setLoad(.9, 'Almost there…'); await tick();
  applyCamera(); renderer.compile(scene, camera); frameOnce();
  setLoad(1);
  if (TEST) {
    window.__P = P;
    window.__go = (i) => { const v = typeof i === 'number' ? PLACES.filter(p => !p.sep)[i] : i; Object.assign(P, { x: v.x, z: v.z, level: v.level, onStair: !!v.onStair, yaw: v.yaw ?? P.yaw, pitch: v.pitch ?? P.pitch }); P.eye = (P.onStair ? stairH(P.x, P.z) : P.level * FF) + EYE; P.moving = 0; for (let k = 0; k < 2; k++) frameOnce(); return { ...P, blocked: blocked(P.x, P.z, P.level) }; };
    window.__sim = (sec, f, t, s = 0) => { joy.y = -f; joy.x = -t; if (s) keys.KeyE = s > 0, keys.KeyQ = s < 0; for (let i = 0; i < sec * 30; i++) update(1 / 30); joy.x = joy.y = 0; keys.KeyE = keys.KeyQ = false; P.moving = 0; for (let i = 0; i < 40; i++) update(1 / 30); P.moving = 0; for (let k = 0; k < 2; k++) frameOnce(); return { x: +P.x.toFixed(2), z: +P.z.toFixed(2), level: P.level, onStair: P.onStair, eye: +P.eye.toFixed(2), yaw: Math.round(P.yaw) }; };
    window.__places = PLACES.filter(p => !p.sep).length;
    $('loader').classList.add('gone'); ['floor', 'mapwrap', 'chips', 'joy'].forEach(i => $(i).classList.remove('hidden'));
    window.__ready = true; return;
  }
  wireUI();
  $('loader').classList.add('gone'); $('intro').classList.remove('gone');
  requestAnimationFrame(frame);
}
boot().catch(err => { console.error(err); $('lmsg').textContent = 'Something went wrong loading the 3D view: ' + err.message; });
