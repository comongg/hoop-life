import * as THREE from '../../vendor/three-0.180.0/three.module.min.js';
import { RoundedBoxGeometry } from '../../vendor/three-0.180.0/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from '../../vendor/three-0.180.0/postprocessing/EffectComposer.js';
import { RenderPass } from '../../vendor/three-0.180.0/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../../vendor/three-0.180.0/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../../vendor/three-0.180.0/postprocessing/OutputPass.js';

/* HOOP LIFE 奈落スカウト: the machine (v2.7.0). The game draws the result and saves it first (fx/hl-abyss.js); this file shows one ball, or ten at
   once, going down through the three bowls. It knows nothing of points, cards or saves. The picture is run by tick(dt), so a test can step it. */
const A = window.HoopAbyss, S = window.DropSnd, PI = Math.PI, rnd = Math.random, col = h => new THREE.Color(h), lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), V3 = (x, y, z) => new THREE.Vector3(x, y, z), ease = k => k * k * (3 - 2 * k), outC = k => 1 - (1 - k) ** 3;
const el = document.querySelector('#ab'), $ = q => el.querySelector(q);
const RS = [1.25, 1.5, 1.8], BY = [0, -5.4, -11.4], VY = 1.9, BR = .148, IN = -2.2, GOOD = 0; // radius and height of the bowls, how deep they are drawn, the ball, where the ball comes in
const TONE = [{ top: '#1c55a0', mid: '#123a74', deep: '#071833', ink: '#ffd27a', glow: 0x3f9cff }, { top: '#6a2aa6', mid: '#48187a', deep: '#1a0733', ink: '#ffcf7a', glow: 0xb45cff }, { top: '#b3151f', mid: '#7d0d14', deep: '#260307', ink: '#ffd86a', glow: 0xff3a2a }];
const HUE = [0xffb52e, 0x3fa2ff, 0xff3322, 0xffd84a, 0xffffff];

/* ---------- renderer ---------- */
if (window.gpuFree) await window.gpuFree();
const R = new THREE.WebGLRenderer({ canvas: $('.ab-gl'), antialias: false, powerPreference: 'high-performance' });
R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.1;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 90); scene.add(cam); scene.background = col(0x070205); scene.fog = new THREE.Fog(0x070205, 13, 34);
{
  const p = new THREE.PMREMGenerator(R), e = new THREE.Scene(), pan = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  e.background = col(0x12060a); pan(0xfff0dc, 6, 5, 1.6, -3, 7, 3); pan(0xff6a3a, 3, 1.4, 7, 7, 1, 2); pan(0xffc070, 3, 1.4, 7, -7, 1, 1); pan(0xffffff, 2.4, 7, .6, 0, 3, 7);
  scene.environment = p.fromScene(e, .02).texture; scene.environmentIntensity = .8; p.dispose();
}
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), comp = new EffectComposer(R, rt), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .55, .45, 1);
bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace('texture2D( tDiffuse, vUv )', 'min( texture2D( tDiffuse, vUv ), vec4( 3.0 ) )');
comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass());
const breath = () => new Promise(r => setTimeout(r, 24)); await breath();

/* ---------- drawn textures ---------- */
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const FONT = '"Dela Gothic One","Noto Sans JP",sans-serif'; try { await Promise.race([document.fonts.load('40px "Dela Gothic One"', '突破奈落壱弐参'), new Promise(r => setTimeout(r, 1500))]); } catch { }
// soft spots of light are numbers, not a drawn gradient: iOS dithers a gradient on a canvas, and enlarged that shows as a field of dots
const soft = (n, f) => { const d = new Uint16Array(n * n * 4), H = THREE.DataUtils.toHalfFloat, one = H(1); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, r = Math.hypot(x + .5 - n / 2, y + .5 - n / 2) / (n / 2); d[i] = d[i + 1] = d[i + 2] = one; d[i + 3] = H(r >= 1 ? 0 : f(r)); } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const glowT = soft(64, k => Math.exp(-k * k * 7) * (1 - k ** 3));
const ballT = cv(512, 256, (g, w, h) => {
  const d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = x / w * 2 * PI, b = y / h * PI, nx = -Math.cos(a) * Math.sin(b), ny = Math.cos(b), nz = Math.sin(a) * Math.sin(b), q = Math.atan2(nz, ny), seam = Math.min(Math.abs(nx), Math.abs(ny), Math.abs(Math.abs(nx) - .64 - .13 * Math.cos(2 * q))) < .04, c = seam ? [92, 34, 0] : nx > 0 ? [255, 216, 88] : [255, 176, 32], i = (y * w + x) * 4; for (let k = 0; k < 3; k++) d.data[i + k] = c[k]; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
});
// the lacquer of a bowl seen from above: rings, rays, a dome with the lines of a ball, a word at every hole
const bowlT = i => cv(1024, 1024, (g, w) => {
  const T = TONE[i], B = A.BOWL[i], N = A.HOLES[i], c = w / 2, u = c; g.fillStyle = T.deep; g.fillRect(0, 0, w, w);
  let r = g.createRadialGradient(c, c, 0, c, c, c); r.addColorStop(0, T.mid); r.addColorStop(Math.max(.1, B.q - B.h * 1.6), T.deep); r.addColorStop(B.q - B.h * 1.2, T.mid); r.addColorStop(B.q, T.top); r.addColorStop(.78, T.mid); r.addColorStop(.8, T.deep); r.addColorStop(.97, T.deep); r.addColorStop(1, T.mid); g.fillStyle = r; g.fillRect(0, 0, w, w);
  g.save(); g.translate(c, c); g.strokeStyle = T.ink; for (let k = 0; k < N * 12; k++) if (((k + 2) % 12) > 4 || N === 5 && ((k + 1) % 12) > 2) { g.rotate(2 * PI / (N * 12)); g.globalAlpha = k % 3 ? .10 : .26; g.lineWidth = k % 3 ? 2 : 4; g.beginPath(); g.moveTo(0, u * .80); g.lineTo(0, u * .965); g.stroke(); } g.restore();
  g.strokeStyle = T.ink; for (const [q, a, l] of [[.975, .9, 7], [.79, .5, 3], [B.q + B.h * 1.45, .55, 3], [Math.max(.12, B.q - B.h * 1.5), .85, 5]]) { g.globalAlpha = a; g.lineWidth = l; g.beginPath(); g.arc(c, c, u * q, 0, 7); g.stroke(); }
  // the dome: a basketball in gold line
  const d = u * Math.max(.12, B.q - B.h * 1.5) * .86; g.globalAlpha = .9; g.lineWidth = 5; g.beginPath(); g.moveTo(c - d, c); g.lineTo(c + d, c); g.moveTo(c, c - d); g.lineTo(c, c + d); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.arc(c + s * d * 1.25, c, d * .92, s > 0 ? PI * .73 : -PI * .27, s > 0 ? PI * 1.27 : PI * .27); g.stroke(); }
  // words: they lean outward from the hole, upright for the viewer at the good one
  for (let j = 1; j < N; j++) { const a = PI / 2 + j / N * 2 * PI, k = .884, x = c + Math.cos(a) * u * k, y = c + Math.sin(a) * u * k; g.save(); g.translate(x, y); g.rotate(a - PI / 2 + (Math.sin(a) < -.2 ? PI : 0)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 1; g.font = `${j ? 62 : 82}px ${FONT}`; g.lineWidth = 14; g.strokeStyle = '#000b'; g.strokeText(j ? '奈落' : '突破', 0, 0); g.fillStyle = j ? '#ff5b4a' : '#fff0b4'; if (!j) { g.shadowColor = '#ffb020'; g.shadowBlur = 34; } g.fillText(j ? '奈落' : '突破', 0, 0); g.restore(); }
  g.globalAlpha = 1;
});
const ringT = soft(128, k => k < .47 ? 0 : k < .63 ? (k - .47) / .16 * .95 : k < .70 ? .95 + (k - .63) / .07 * .05 : k < .8 ? 1 - (k - .70) / .1 * .53 : .47 * (1 - (k - .8) / .2) ** 1.4);
const shaftT = [['#fff6cc', '#ffb52a', '#ff8a08'], ['#5a0d08', '#1a0202', '#000000']].map(q => cv(8, 128, g => { const l = g.createLinearGradient(0, 0, 0, 128); q.forEach((x, i) => l.addColorStop([0, .35, 1][i], x)); g.fillStyle = l; g.fillRect(0, 0, 8, 128); }));
const numT = ['壱', '弐', '参'].map(t => cv(256, 256, g => { g.font = '210px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#000'; g.strokeText(t, 128, 140); g.fillStyle = '#ffc25a'; g.fillText(t, 128, 140); }));
const plateT = cv(512, 200, g => { g.fillStyle = '#1a0606'; g.beginPath(); g.roundRect(6, 6, 500, 188, 34); g.fill(); g.lineWidth = 11; g.strokeStyle = '#ffc04a'; g.stroke(); g.font = '118px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff9a10'; g.shadowBlur = 30; g.fillStyle = '#fff0b0'; g.fillText('突破', 256, 106); g.shadowBlur = 0; g.fillStyle = '#ffc04a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 196, 62); g.lineTo(256 + s * 226, 120); g.lineTo(256 + s * 166, 120); g.fill(); } });
const wallT = cv(512, 1024, (g, w, h) => { // iron plates with a gold pattern of waves
  const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, '#16070a'); l.addColorStop(.5, '#2c0d12'); l.addColorStop(1, '#16070a'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.strokeStyle = '#c98a35'; g.lineWidth = 1.6;
  for (let r = 0; r < 34; r++) for (let q = -1; q < 9; q++) { const x = q * 64 + (r % 2 ? 32 : 0), y = r * 32; g.save(); g.beginPath(); g.rect(x - 32, y - 32, 64, 32); g.clip(); for (const k of [31, 23, 15]) { g.globalAlpha = k === 31 ? .26 : .13; g.beginPath(); g.arc(x, y, k, PI, 0); g.stroke(); } g.restore(); }
  g.globalAlpha = 1; for (let y = 0; y < h; y += 256) { g.fillStyle = '#0009'; g.fillRect(0, y, w, 5); g.fillStyle = '#ffb86022'; g.fillRect(0, y + 5, w, 2); }
}); wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping;
const eyeT = cv(512, 256, g => { // an eye of the machine: a slanted almond of fire
  g.translate(256, 128); const p = () => { g.beginPath(); g.moveTo(-236, -34); g.quadraticCurveTo(-40, -120, 226, 34); g.quadraticCurveTo(10, 96, -236, -34); }; g.shadowColor = '#ff2a10'; g.shadowBlur = 40; g.fillStyle = '#ff3a12'; p(); g.fill(); g.shadowBlur = 0;
  const r = g.createRadialGradient(0, 0, 10, 0, 0, 210); r.addColorStop(0, '#fff3b0'); r.addColorStop(.3, '#ffc23a'); r.addColorStop(.7, '#ff5a14'); r.addColorStop(1, '#a30d06'); g.fillStyle = r; p(); g.fill(); });
const pupT = cv(64, 128, g => { const r = g.createRadialGradient(32, 64, 4, 32, 64, 60); r.addColorStop(0, '#120004'); r.addColorStop(.72, '#1a0205'); r.addColorStop(1, '#1a020500'); g.fillStyle = r; g.beginPath(); g.ellipse(32, 64, 17, 62, 0, 0, 7); g.fill(); });
await breath();

/* ---------- the tower ---------- */
const std = o => new THREE.MeshStandardMaterial(o), basic = o => new THREE.MeshBasicMaterial(o), tower = new THREE.Group(); scene.add(tower);
const add = (g, m, x = 0, y = 0, z = 0, p = tower) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
const goldM = std({ color: 0xffb845, roughness: .22, metalness: 1 }), ironM = std({ color: 0x1b1216, roughness: .45, metalness: .8 }), lacM = std({ color: 0x8f0d12, roughness: .2, metalness: .2 });
const hemi = new THREE.HemisphereLight(0xffd9c0, 0x2a0606, .55), key = new THREE.PointLight(0xfff0dc, 60, 22, 1.8), warm = new THREE.PointLight(0xff3a1a, 26, 16, 1.8); scene.add(hemi); tower.add(key, warm);
const TOPY = 8.2, BOT = -17.5, WZ = -2.55;
{ const w = add(new THREE.PlaneGeometry(9, TOPY - BOT), std({ map: wallT, roughness: .5, metalness: .55, envMapIntensity: .7 }), 0, (TOPY + BOT) / 2, WZ); const u = w.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2.2, u.getY(i) * 3.2); }
{ const w = add(new THREE.PlaneGeometry(64, TOPY - BOT + 22), std({ map: wallT.clone(), color: 0x6a4444, roughness: .7, metalness: .4, envMapIntensity: .35 }), 0, (TOPY + BOT) / 2, WZ - 1.6); const u = w.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 12, u.getY(i) * 5); }
const FIRE = []; for (const s of [-1, 1]) for (let q = 0; q < 4; q++) for (let k = 0; k < 7; k++) FIRE.push([s * (6.3 + q * 4.1), 7 - k * 4 - (q % 2) * 2, WZ - 1 + q * .25, rnd() * 9]);
const fires = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), FIRE.length * 2); fires.frustumCulled = false; for (let i = 0; i < FIRE.length * 2; i++) fires.setColorAt(i, new THREE.Color(0)); tower.add(fires);
{ const b = new THREE.InstancedMesh(new THREE.CylinderGeometry(.26, .12, .34, 10), ironM, FIRE.length), m = new THREE.Matrix4(); FIRE.forEach((f, i) => b.setMatrixAt(i, m.makeTranslation(f[0], f[1] - .34, f[2]))); b.frustumCulled = false; tower.add(b); }
for (const s of [-1, 1]) { add(new RoundedBoxGeometry(.75, TOPY - BOT + 1, 1.5, 3, .12), lacM, s * 3.55, (TOPY + BOT) / 2, WZ + .5); add(new THREE.BoxGeometry(.07, TOPY - BOT + 1, .07), goldM, s * 3.16, (TOPY + BOT) / 2, WZ + 1.28); add(new THREE.BoxGeometry(.07, TOPY - BOT + 1, .07), goldM, s * 3.94, (TOPY + BOT) / 2, WZ + 1.28);
  // horns
  const h = new THREE.CatmullRomCurve3([V3(s * 2.1, 8.1, WZ + .7), V3(s * 3.3, 8.9, WZ + .9), V3(s * 3.9, 10.4, WZ + .8), V3(s * 3.5, 12.2, WZ + .5)]), t = new THREE.TubeGeometry(h, 30, .46, 12), q = t.attributes.position, c = V3(); for (let i = 0; i < q.count; i++) { const k = Math.floor(i / 13) / 30; h.getPoint(k, c); q.setXYZ(i, lerp(c.x, q.getX(i), 1 - k * .97), lerp(c.y, q.getY(i), 1 - k * .97), lerp(c.z, q.getZ(i), 1 - k * .97)); } t.computeVertexNormals(); add(t, std({ color: 0x2a1410, roughness: .3, metalness: .7 })); }
add(new RoundedBoxGeometry(7.6, 2.5, 1.3, 4, .25), lacM, 0, 7.55, WZ + .45); add(new RoundedBoxGeometry(7.15, 2.05, .1, 3, .04), ironM, 0, 7.55, WZ + 1.12);
const tl = new THREE.TextureLoader(), tex = {}, WORDS = ['naraku', 'toppa', 'saishu', 'atari', 'oshii', 'ochita'];
const load = Promise.all(WORDS.map(n => new Promise(r => { setTimeout(r, 9000); /* a picture that hangs is left out */ tl.load(`img/abyss/${n}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; tex[n] = t; r(); }, undefined, r); })));
const word = (p, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); m.position.z = z; m.visible = false; p.add(m); return m; };
const dress = (m, n, h) => { const t = tex[n]; if (!t) return false; if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; } m.userData.a = t.image.width / t.image.height; m.scale.set(h * m.userData.a, h, 1); return true; };
const sign = word(tower, 0); sign.position.set(0, 7.55, WZ + 1.25); sign.material.depthTest = true;

/* bulbs along the pillars and round every bowl: they run, blink and die with what happens */
const dm = new THREE.Object3D(), C = new THREE.Color(), BULB = []; for (const s of [-1, 1]) for (let i = 0; i < 44; i++) BULB.push([s * 3.55, 7.4 - i * .56, WZ + 1.3, 0, i]);
for (let b = 0; b < 3; b++) for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI; BULB.push([Math.cos(a) * RS[b] * 1.135, BY[b] + .62 * .25 * RS[b] * VY + .02, Math.sin(a) * RS[b] * 1.135, 1 + b, i]); }
const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.062, 10, 8), basic({}), BULB.length); bulbs.frustumCulled = false; BULB.forEach((b, i) => { dm.position.set(b[0], b[1], b[2]); dm.scale.setScalar(b[3] ? .85 : 1.7); dm.updateMatrix(); bulbs.setMatrixAt(i, dm.matrix); bulbs.setColorAt(i, C.set(0x331008)); }); tower.add(bulbs); dm.scale.setScalar(1);

/* ---------- bowls ---------- */
const prof = (i, r) => A.height(i, r) * RS[i] * VY; // the same curve the ball rolls on
const bowls = [0, 1, 2].map(i => {
  const g = new THREE.Group(); g.position.y = BY[i]; tower.add(g); const r = RS[i], B = A.BOWL[i], N = A.HOLES[i], T = TONE[i], pts = []; for (let k = 0; k <= 56; k++) pts.push(new THREE.Vector2(k / 56 * r, prof(i, k / 56)));
  const lip = prof(i, 1), geo = new THREE.LatheGeometry(pts, 96); { const p = geo.attributes.position, u = geo.attributes.uv; for (let k = 0; k < p.count; k++) u.setXY(k, p.getX(k) / r / 2 + .5, .5 - p.getZ(k) / r / 2); }
  const H = []; for (let j = 0; j < 5; j++) { const h = j < N ? A.holeAt(i, j) : [99, 99]; H.push(V3(h[0] * r, h[1] * r, B.h * r)); }
  const m = std({ map: bowlT(i), roughness: .16, metalness: .25, side: THREE.DoubleSide, envMapIntensity: 1.1 });
  m.onBeforeCompile = s => { s.uniforms.uH = { value: H }; s.vertexShader = 'varying vec2 vHp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHp = position.xz;'); s.fragmentShader = 'varying vec2 vHp; uniform vec3 uH[5];\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfor (int i = 0; i < 5; i++) { if (distance(vHp, uH[i].xy) < uH[i].z) discard; }'); };
  add(geo, m, 0, 0, 0, g);
  add(new THREE.TorusGeometry(r * 1.02, .055, 12, 96).rotateX(PI / 2), goldM, 0, lip + .02, 0, g); add(new THREE.TorusGeometry(r * 1.135, .085, 12, 96).rotateX(PI / 2), lacM, 0, lip - .04, 0, g);
  add(new THREE.LatheGeometry([[r * 1.135, lip - .06], [r * 1.09, lip - .3], [r * .9, -.34], [r * .55, -.52], [.28, -.6], [.2, -.9]].map(q => new THREE.Vector2(...q)), 64), ironM, 0, 0, 0, g);
  add(new THREE.CylinderGeometry(.16, .22, 1.9, 12).rotateX(PI / 2), ironM, 0, -.45, -r * .6 - .75, g);
  const holes = H.slice(0, N).map((h, j) => {
    const y = prof(i, B.q), good = j === GOOD, rm = std(good ? { color: 0xffc24a, roughness: .2, metalness: .9, emissive: 0xffa61a, emissiveIntensity: 1 } : { color: 0x3a1a18, roughness: .35, metalness: .8, emissive: 0xff1a08, emissiveIntensity: .18 });
    add(new THREE.TorusGeometry(h.z, good ? .034 : .026, 12, 40).rotateX(PI / 2), rm, h.x, y + .012, h.y, g);
    const tm = basic({ map: shaftT[good ? 0 : 1], side: THREE.BackSide, fog: false }), tube = add(new THREE.CylinderGeometry(h.z * .985, h.z * .8, .62, 28, 1, true), tm, h.x, y - .3, h.y, g), bot = add(new THREE.CircleGeometry(h.z * .82, 24).rotateX(-PI / 2), basic({ color: good ? 0xff9a18 : 0x000000, fog: false }), h.x, y - .6, h.y, g);
    const gl = add(new THREE.PlaneGeometry(1, 1), basic({ map: ringT, color: good ? 0xffb02a : 0xff1a08, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: good ? .5 : .12 }), h.x, y + .05, h.y, g); gl.rotation.x = -PI / 2; gl.scale.setScalar(h.z * (good ? 3.5 : 3.1)); gl.renderOrder = 3; return { x: h.x, z: h.y, r: h.z, y, good, rm, tm, gl, bot, hot: 0 };
  });
  // the eyes over the bowl: they open with the danger and follow the ball
  const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * r * .74, r * 1.26 + .12, WZ + .12); e.scale.set(-s * r * 1.02, r * .5, 1); g.add(e); const w = add(new THREE.PlaneGeometry(1, 1), basic({ map: eyeT, transparent: true, depthWrite: false, fog: false }), 0, 0, 0, e), p = add(new THREE.PlaneGeometry(.17, .82), basic({ map: pupT, transparent: true, depthWrite: false, fog: false }), 0, 0, .01, e); w.renderOrder = 1; p.renderOrder = 2; return { e, w, p, s }; });
  const plate = add(new THREE.PlaneGeometry(1.06, .414), basic({ map: plateT, transparent: true, fog: false }), 0, lip - .17, r * 1.135 + .27, g); plate.rotation.x = -.62; plate.scale.setScalar(.78 + r * .16); plate.renderOrder = 4;
  const num = add(new THREE.PlaneGeometry(1, 1), basic({ map: numT[i], transparent: true, depthWrite: false, opacity: .16 }), 0, r * .80, WZ + .07, g); num.scale.setScalar(r * .82);
  return { g, r, holes, eyes, num, plate, lip, m, open: 0, want: 0, lx: 0, ly: 0, blink: 1 + i };
});
const glassM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 1 } }, vertexShader: 'varying vec3 vN, vP; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float uK; varying vec3 vN, vP; void main() { vec3 n = normalize(vN), v = normalize(-vP); float f = pow(max(0., 1. - abs(dot(n, v))), 2.4), s = pow(max(0., dot(n, normalize(vec3(-.45, .75, .5)))), 26.); gl_FragColor = vec4(mix(vec3(1., .55, .25), vec3(1., .9, .75), f) * (.35 + f * .9 + s * 1.4) * uK, .05 + f * .5 + s * .5); }' });
const eased = (c, k = 90, turns = 260) => { const P = c.getSpacedPoints(k), A = [], n = P.length; for (let t = 0; t < turns; t++) { for (let i = 3; i < n - 3; i++) A[i] = P[i - 1].clone().add(P[i + 1]).multiplyScalar(.5); for (let i = 3; i < n - 3; i++) { const v = P[i].clone().sub(P[i - 1]).normalize(), w = P[i + 1].clone().sub(P[i]).normalize(), b = v.angleTo(w) / P[i].distanceTo(P[i - 1]); if (b > 1.9) for (let j = Math.max(3, i - 4); j <= Math.min(n - 4, i + 4); j++) P[j].lerp(A[j] || P[j], .5); } } return new THREE.CatmullRomCurve3(P.filter((_, i) => i % 5 === 0 || i === n - 1)); };
const pipes = [0, 1, 2].map(i => { const h = bowls[i].holes[GOOD], y = BY[i] + h.y, n = i + 1, last = i === 2, c = eased(last ? new THREE.CatmullRomCurve3([V3(h.x, y - .5, h.z), V3(h.x, y - 1.3, h.z), V3(0, y - 2.2, .9), V3(0, y - 3.1, .5)]) : new THREE.CatmullRomCurve3([V3(h.x, y - .5, h.z), V3(h.x + .1, y - 1.3, h.z * 1.02), V3(1.5 + i * .2, y - 2.3, .4), V3(.9, y - 3.2, -1.35), V3(Math.cos(IN) * RS[n] * .9, BY[n] + 1.35, Math.sin(IN) * RS[n] * 1.0), V3(Math.cos(IN) * RS[n] * .95, BY[n] + prof(n, .95) + BR + .1, Math.sin(IN) * RS[n] * .95)])); add(new THREE.TubeGeometry(c, 110, BR * 1.28, 16), glassM).renderOrder = 5; for (const k of last ? [.02, .5] : [.02, .24, .46, .68, .9]) { const p = c.getPointAt(k), t = c.getTangentAt(k), o = add(new THREE.TorusGeometry(BR * 1.32, .026, 8, 28), goldM, p.x, p.y, p.z); o.quaternion.setFromUnitVectors(V3(0, 0, 1), t); } return c; });
// the mouth at the bottom: teeth, and the light behind them
{ const y = -16.1; add(new RoundedBoxGeometry(5.6, 2.4, 1.6, 4, .3), lacM, 0, y - .2, WZ + .7); add(new RoundedBoxGeometry(4.4, 1.3, .3, 4, .12), basic({ color: 0x2a0402 }), 0, y, WZ + 1.45); for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { const t = add(new THREE.ConeGeometry(.23, .62, 4), goldM, -1.9 + k * .475, y + s * .62, WZ + 1.62); t.rotation.z = s > 0 ? PI : 0; } }
// brass nails over the first bowl
const NAIL = []; for (let r = 0; r < 6; r++) for (let q = 0; q < (r % 2 ? 9 : 10); q++) NAIL.push([(q - (r % 2 ? 4 : 4.5)) * .52, 5.55 - r * .44]);
{ const n = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 12, 10), std({ color: 0xffb845, roughness: .42, metalness: .85 }), NAIL.length); NAIL.forEach((p, i) => { dm.position.set(p[0], p[1], WZ + .42); dm.updateMatrix(); n.setMatrixAt(i, dm.matrix); }); n.frustumCulled = false; tower.add(n); }
await breath();

/* ---------- ball, trail, embers, gold rain ---------- */
const ballM = std({ map: ballT, roughness: .22, metalness: .55, emissive: 0xff8a10, emissiveIntensity: .25 }), ball = add(new THREE.SphereGeometry(BR, 28, 18), ballM), aura = add(new THREE.PlaneGeometry(1, 1), basic({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })), shade = add(new THREE.PlaneGeometry(1, 1), basic({ map: glowT, color: 0x000000, transparent: true, opacity: .55, depthWrite: false })); shade.rotation.x = -PI / 2; aura.renderOrder = 7; shade.renderOrder = 2; ball.visible = false;
const parts = (n, blend, geo, mat) => { const o = new THREE.InstancedMesh(geo || new THREE.PlaneGeometry(1, 1), mat || basic({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), n); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.renderOrder = 8; o.L = Array.from({ length: n }, () => ({ t: 9, T: 1 })); o.i = 0; for (let i = 0; i < n; i++) o.setColorAt(i, C.set(0)); scene.add(o); return o; };
const MB = 10, herd = (g, m, ro) => { const o = new THREE.InstancedMesh(g, m, MB); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.renderOrder = ro; o.visible = false; for (let i = 0; i < MB; i++) o.setColorAt(i, C.set(0xffffff)); tower.add(o); return o; };
const mBall = herd(ball.geometry, ballM, 0), mAura = herd(new THREE.PlaneGeometry(1, 1), basic({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 7), mShade = herd(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), basic({ map: glowT, color: 0x000000, transparent: true, opacity: .5, depthWrite: false }), 2);
const sparks = parts(260), embers = parts(90), trail = parts(170), jackM = std({ map: ballT, color: new THREE.Color(1.75, 1.7, 1.45), roughness: .2, metalness: .78, envMapIntensity: 2.4, emissive: 0xffffff, emissiveMap: ballT, emissiveIntensity: .30, fog: false, transparent: true }), rain = parts(150, 0, new THREE.SphereGeometry(.17, 22, 14), jackM), close = parts(14, 0, rain.geometry, jackM); rain.renderOrder = 19.5; close.renderOrder = 21; for (const o of [rain, close]) { for (let i = 0; i < o.count; i++) o.setColorAt(i, C.set(0xffffff)); o.instanceColor.needsUpdate = true; } // every colour of an instance began black, so the gold had neither light nor shade
const spawn = (o, p) => { o.L[o.i] = Object.assign({ t: 0, T: 1, vx: 0, vy: 0, vz: 0, g: 0, s: .1, c: 0xffffff, k: 1 }, p); o.i = (o.i + 1) % o.L.length; };
const spark = (v, n, c, sp = 2.4, s = .09) => { n = Math.ceil(n * (calm < 1 ? .35 : 1)); for (let i = 0; i < n; i++) { const a = rnd() * 2 * PI, u = .3 + rnd(); spawn(sparks, { x: v.x, y: v.y, z: v.z, vx: Math.cos(a) * sp * u * .6, vy: rnd() * sp * 1.1, vz: Math.sin(a) * sp * u * .6, g: 5, T: .3 + rnd() * .5, s: s * (.5 + rnd()), c }); } };
const big = word(cam, -4); big.renderOrder = 20; const raysU = { uK: { value: 1 } }, rays = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: raysU, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 vU; void main() { vU = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float uK; varying vec2 vU; void main() { float l = length(vU), a = atan(vU.y, vU.x) * 3.8197186, j = floor(a + .5), w = .235 + .075 * mod(j + 24., 3.), f = 3.8197186 * length(vec2(dFdx(vU.x), dFdy(vU.x))) / max(l, .002) * .9; gl_FragColor = vec4(1., .44, .035, smoothstep(w + f, w - f, abs(a - j)) * max(0., 1. - l * 2.) * smoothstep(.015, .09, l) * uK); }' })); rays.position.z = -4.3; rays.visible = false; rays.renderOrder = 19; cam.add(rays);

/* ---------- sound: files of its own, played through the game's volume ---------- */
const FILES = ['roll', 'edge1', 'edge2', 'edge3', 'edge4', 'nail1', 'nail2', 'nail3', 'launch', 'flipper', 'droplose', 'dropwin', 'creak', 'drone', 'heart', 'silence', 'burst'], buf = {}; let META = {};
const N = { raw: null, on: false, roll: null, drone: null };
N.get = () => N.raw ||= Promise.all([fetch('snd/abyss/audio.json').then(r => r.json()).then(j => { META = j; }).catch(() => { }), ...FILES.map(f => fetch(`snd/abyss/${f}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((y, n) => S.ctx ? S.ctx.decodeAudioData(b, y, n) : n())).then(b => { buf[f] = b; }).catch(() => { }))]).catch(() => { });
N.play = (f, v = 1, rate = 1, loop) => { const c = S.ctx, b = buf[f]; if (!c || !b) return null; const s = c.createBufferSource(), g = c.createGain(), m = META[f] || {}; s.buffer = b; s.playbackRate.value = rate; g.gain.value = v * (m.gain || 1); s.connect(g); g.connect(S.dry || c.destination); if (loop) { s.loop = true; if (m.loop) { s.loopStart = m.loop[0]; s.loopEnd = m.loop[1]; } } s.start(0, loop && m.loop ? m.loop[0] : 0); return { s, g, k: m.gain || 1 }; };
N.any = (a, v, r = 1) => N.play(a[Math.floor(rnd() * a.length)], v, r * (.94 + rnd() * .12));
N.set = (o, v, rate, t = .05) => { if (!o || !S.ctx) return; o.g.gain.setTargetAtTime(v * o.k, S.ctx.currentTime, t); if (rate) o.s.playbackRate.setTargetAtTime(rate, S.ctx.currentTime, t); };
N.stop = () => { for (const k of ['roll', 'drone']) if (N[k]) { try { N[k].g.gain.setTargetAtTime(0, S.ctx.currentTime, .08); N[k].s.stop(S.ctx.currentTime + .5); } catch { } N[k] = null; } };

/* ---------- the running picture ---------- */
let shown = false, W = 0, last = 0, pr = Math.min(devicePixelRatio || 1, 2), port = true, tilt = 0, tiltV = 0, tense = 0, tenseV = 0, calm = 1, flashy = 1, speed = 1, dark = 0, darkV = 0, gold = 0, shakeA = 0, beat = 0, mode = 'idle', skipOn = false, warp = 1, run = null, many = null, stageN = -1;
const waits = [], view = { x: 0, y: 1.4, z: 0, d: 24, p: -.16, fov: 40, ox: 0, oy: 0 }, want = { ...view }, dimV = [1, 1, 1], B0 = V3(), B1 = V3(), Q0 = new THREE.Quaternion(), AX = V3();
const wait = s => new Promise(r => { if (skipOn) r(); else waits.push([W + s / speed, r]); });
const pop = { t: 9, T: 1, h: 1 };
function say(n, h, T, ray) { if (!dress(big, n, h)) return; h = Math.min(h, 8 * Math.tan(cam.fov * PI / 360) * cam.aspect * .93 / big.userData.a); /* never wider than the screen */ pop.t = 0; pop.T = T; pop.h = h; pop.ray = !!ray; big.visible = true; }
function flash(c, a, ms = 420) { const f = $('.ab-fl'); f.style.background = c; f.style.transition = 'none'; f.style.opacity = a * flashy; void f.offsetWidth; f.style.transition = `opacity ${ms}ms ease-out`; f.style.opacity = 0; }
const shake = a => { shakeA = Math.max(shakeA, a * calm); };
// how far the camera must stand so that a thing w wide and h high fits the free part of the screen
const fit = (w, h) => { const t = 2 * Math.tan(want.fov * PI / 360), H0 = innerHeight; return Math.max(w / (t * cam.aspect), h / (t * (1 - Math.min(190, H0 * .24) / H0))); };
let tourT = 0, tourK = -1; // the tour of the bowls while nobody plays
function look(k, cut) {
  const sheet = $('.ab-bt'), idle = mode === 'idle' && sheet; want.ox = idle && !port ? 210 : 0; want.oy = idle && port ? sheet.offsetHeight * .5 - 26 : 0; if (idle) el.style.setProperty('--sh', sheet.offsetHeight + 'px');
  if (k === 'far') Object.assign(want, idle ? { x: 0, y: port ? 4.05 : 4.1, z: 0, d: fit(port ? 7.5 : 8.6, port ? 11.4 : 9.6), p: .27 } : { x: 0, y: 3.6, z: 0, d: fit(8.4, 11), p: .1 }); else if (k === 'gold') Object.assign(want, { x: 0, y: -13.4, z: 0, d: fit(7.4, 9), p: -.05 });
  else { const i = k, r = RS[i]; Object.assign(want, { x: 0, y: BY[i] + (port ? .1 : -.12), z: 0, d: fit(r * 2.52, r * 2.5) * (idle && port ? 1.13 : port ? 1 : 1.04), p: port ? .92 : .84 }); } if (cut) Object.assign(view, want);
}
function size() { const w = innerWidth, h = innerHeight; port = h > w * 1.02; R.setPixelRatio(pr); R.setSize(w, h, false); comp.setPixelRatio(pr); comp.setSize(w, h); bloom.setSize(w * pr / 2, h * pr / 2); cam.aspect = w / h; cam.fov = want.fov; cam.updateProjectionMatrix(); look(stageN < 0 ? 'far' : stageN); }
addEventListener('resize', () => { if (shown) size(); });
const place = (i, x, z, sink) => { const r = Math.hypot(x, z); return B1.set(x * RS[i], BY[i] + prof(i, r) + BR * .98 - sink * RS[i], z * RS[i]); };
function moveBall(v, o = ball) { AX.set(v.z - o.position.z, 0, -(v.x - o.position.x)); const d = AX.length(); if (d > 1e-5) { Q0.setFromAxisAngle(AX.multiplyScalar(1 / d), d / BR); o.quaternion.premultiply(Q0); } o.position.copy(v); }
const onPath = (i, r, t) => { const P = r.p, n = P.length / 3, f = Math.min(n - 1.001, t * 120), a = Math.floor(f), k = f - a, q = j => lerp(P[a * 3 + j], P[a * 3 + 3 + j], k); place(i, q(0), q(1), q(2)); return f >= n - 1.01; }; // where the ball is at the moment t: in B1
/* several balls: each has a queue of ways (a pipe: c, T; a bowl: roll, i), every one with the moment it begins */
function herdRun(dt, sm) {
  const M = many; let w = 1, v = 0, n = 0; const live = M.L.filter(b => b.Q.length), solo = M.i === 2 && live.length === 1 && live[0].Q[0].roll ? live[0].Q[0] : null;
  if (solo) { const t = M.t - solo.t0; for (const e of solo.roll.ev) if (e[1] === 2 && Math.abs(t - e[0]) < .16) w = .42; if (t > solo.roll.T - .5) w = Math.min(w, .5); } warp = sm(warp, w, 14); M.t += dt * warp * speed; M.quiet -= dt;
  for (const b of M.L) { const g = b.Q[0]; if (!g) continue; const t = M.t - g.t0; if (t < 0 && !skipOn) continue; b.on = true; B0.copy(b.position); let end;
    if (g.roll) { end = onPath(g.i, g.roll, Math.max(0, t)); moveBall(B1, b); for (g.e = g.e || 0; g.e < g.roll.ev.length && g.roll.ev[g.e][0] <= t; g.e++) { const e = g.roll.ev[g.e], h = bowls[g.i].holes[e[2]]; h.hot = Math.max(h.hot, .6); if (M.quiet < 0 && !skipOn) { M.quiet = .055; N.any(e[1] === 2 ? ['edge3', 'edge4'] : ['edge1', 'edge2'], .16 + .34 * (e[3] || 0), e[2] === GOOD ? 1.25 : .9); } } const s = B0.distanceTo(b.position) / Math.max(dt, .001); if (s < 20) { v += s; n++; } b.v = s; }
    else { const k = clamp(t / g.T, 0, 1); g.c.getPointAt(g.ez ? g.ez(k) : k, B1); moveBall(B1, b); b.v = 3; end = k >= 1; }
    if (skipOn || end) { b.Q.shift(); if (g.roll) { b.on = false; M.hit(b, g); } } }
  M.see = live.find(b => b.on && b.Q[0] && b.Q[0].roll) || live.find(b => b.on) || null; if (!M.L.some(b => b.Q.length)) { many = null; M.done(); }
  return n ? v / n * (1 + n * .04) : 0;
}
let flock = []; // the ten, for the picture
function herdDraw(dt) {
  const any = flock.some(b => b.on); mBall.visible = mAura.visible = mShade.visible = any; if (!any) return;
  flock.forEach((b, i) => { dm.position.copy(b.position); dm.quaternion.copy(b.quaternion); dm.scale.setScalar(b.on ? 1 : 1e-5); dm.updateMatrix(); mBall.setMatrixAt(i, dm.matrix);
    dm.quaternion.copy(cam.quaternion); dm.scale.setScalar(b.on ? BR * (4.4 + b.h * .8) * (1 + Math.sin(W * 9 + i) * .06) : 1e-5); dm.updateMatrix(); mAura.setMatrixAt(i, dm.matrix); if (b.h === 4) C.setHSL((W * 1.2 + i * .1) % 1, 1, .62); else C.setHex(HUE[b.h]); mAura.setColorAt(i, C.multiplyScalar([.26, .5, .72, .9, 1][b.h]));
    const inB = b.on && b.Q[0] && b.Q[0].roll; dm.quaternion.identity(); dm.position.y -= BR * .86; dm.scale.setScalar(inB ? BR * 3.4 : 1e-5); dm.updateMatrix(); mShade.setMatrixAt(i, dm.matrix);
    if (b.on && b.v > .6 && (b.w = (b.w || 0) + dt) > .045) { b.w = 0; const p = V3().copy(b.position).applyMatrix4(tower.matrixWorld); spawn(trail, { x: p.x, y: p.y, z: p.z, T: .3, s: BR * 2.2, c: HUE[Math.min(3, b.h)], k: .34 }); } });
  dm.scale.setScalar(1); for (const o of [mBall, mAura, mShade]) o.instanceMatrix.needsUpdate = true; mAura.instanceColor.needsUpdate = true;
}

function tick(dt) {
  W += dt; const sm = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k)); while (waits.length && (skipOn || waits.some(w => w[0] <= W))) { const i = skipOn ? 0 : waits.findIndex(w => w[0] <= W); waits.splice(i, 1)[0][1](); }
  tiltV = sm(tiltV, tilt, 2.2); tower.rotation.x = tiltV * .0017 + Math.sin(W * .7) * .0015; tenseV = sm(tenseV, tense, 3); darkV = sm(darkV, dark, 9);
  // the ball: along a path that was rolled before, or down a pipe
  let v = 0; if (run) {
    if (run.p) { // in a bowl; time thickens at a slow edge and at the very end
      const T = run.roll.T; let w = 1; if (run.i === 2) { for (const e of run.roll.ev) if (e[1] === 2 && Math.abs(run.t - e[0]) < .16) w = .42; if (run.t > T - .5) w = Math.min(w, .5); } else if (run.i === 1 && run.t > T - .3) w = .7; warp = sm(warp, w, 14); run.t += dt * warp * speed;
      B0.copy(ball.position); const over = onPath(run.i, run.roll, run.t); moveBall(B1); v = B0.distanceTo(ball.position) / Math.max(dt, .001);
      while (run.e < run.roll.ev.length && run.roll.ev[run.e][0] <= run.t) { const e = run.roll.ev[run.e++], h = bowls[run.i].holes[e[2]]; h.hot = 1; N.any(e[1] === 2 ? ['edge3', 'edge4'] : ['edge1', 'edge2'], (.18 + .5 * (e[3] || 0)) * (e[1] === 2 ? 1.2 : 1), e[2] === GOOD ? 1.25 : .9); if (e[3] > .35) spark(V3(h.x, BY[run.i] + h.y + .06, h.z).applyMatrix4(tower.matrixWorld), 4, h.good ? 0xffd070 : 0xff5030, 1.6, .06); }
      if (skipOn || over) { const d = run.done; run = null; d(); }
    } else { run.t += dt * speed / run.T; const k = clamp(run.t, 0, 1); run.c.getPointAt(run.ez ? run.ez(k) : k, B1); B0.copy(ball.position); moveBall(B1); v = B0.distanceTo(ball.position) / Math.max(dt, .001); if (skipOn || k >= 1) { const d = run.done; run = null; d(); } }
  } else if (many) v = herdRun(dt, sm); else warp = sm(warp, 1, 8);
  herdDraw(dt); const inBowl = run && run.p || many && many.L.some(b => b.on && b.Q[0] && b.Q[0].roll), see = many ? many.see && many.see.position : ball.visible ? ball.position : null; N.set(N.roll, inBowl && !skipOn ? clamp(v / 5, .04, .8) : 0, clamp(.62 + v * .13, .6, 1.7)); if (N.drone) N.set(N.drone, (stageN === 2 ? 0 : stageN < 0 ? .6 : .35 + tenseV * .5) * (1 - darkV * .8), 0, .2);
  aura.position.copy(ball.position); aura.quaternion.copy(cam.quaternion); aura.visible = ball.visible; shade.visible = ball.visible && !!(run && run.p); shade.position.set(ball.position.x, ball.position.y - BR * .86, ball.position.z); shade.scale.setScalar(BR * 3.4);
  if (ball.visible && v > .6 && (tick.n = (tick.n || 0) + dt) > .022) { tick.n = 0; const p = V3().copy(ball.position).applyMatrix4(tower.matrixWorld); spawn(trail, { x: p.x, y: p.y, z: p.z, T: .34, s: BR * 2.5, c: aura.c === 4 ? new THREE.Color().setHSL((W * 1.2) % 1, 1, .6).getHex() : HUE[aura.c || 0], k: .5 }); }
  if (aura.c === 4) aura.material.color.setHSL((W * 1.2) % 1, 1, .62); aura.material.opacity = sm(aura.material.opacity, ball.visible ? [.32, .62, .85, 1, 1][aura.c || 0] : 0, 6); aura.scale.setScalar(BR * (5 + (aura.c || 0) * .9) * (1 + Math.sin(W * 9) * .06));
  // nobody plays: the camera goes slowly from bowl to bowl and says how many holes stand against you, then back to the whole tower
  if (mode === 'idle' && stageN < 0 && calm === 1 && !run && !many) { tourT += dt; const k = tourT < 3 ? 3 : Math.floor((tourT - 3) / 4.6) % 4, j = k === 3 ? -1 : k; if (j !== tourK) { tourK = j; look(j < 0 ? 'far' : j); el.classList.toggle('ab-idle', j >= 0); if (j >= 0) $('.ab-ms').innerHTML = `${j + 1}段目　当たり <b>${j < 2 ? '1/' + A.HOLES[j] : Math.round(A.chance(2, tilt) * 100) + '%'}</b>`; } }
  else if (tourT) { tourT = 0; tourK = -1; el.classList.remove('ab-idle'); }
  const lit = stageN >= 0 ? stageN : tourK;
  // eyes: open with the danger, look at the ball, blink
  bowls.forEach((b, i) => { const act = i === lit; b.want = act ? .42 + tenseV * .66 : mode === 'idle' && i === 0 ? .5 + Math.sin(W * .6) * .06 : .06; if (gold) b.want = 1.1; b.blink -= dt; const bl = b.blink < .1 ? Math.abs(b.blink / .05 - 1) : 1; if (b.blink < 0) b.blink = 1.6 + rnd() * 3.4 * (1.3 - tenseV); b.open = sm(b.open, b.want, 6); const tx = act && see ? clamp(see.x / b.r, -1, 1) : Math.sin(W * .5) * .5, ty = act && see ? clamp(-see.z / b.r, -1, 1) * .5 - .1 : .1; b.lx = sm(b.lx, tx, 9); b.ly = sm(b.ly, ty, 9);
    b.num.visible = port; for (const y of b.eyes) { y.e.position.x = y.s * (port ? b.r * .74 : b.r * 1.02 + 1.02); y.e.position.y = port ? b.r * 1.26 + .12 : b.r * .9; y.e.scale.x = -y.s * (port ? b.r * 1.02 : 1.35); y.e.scale.y = b.r * .5 * Math.max(.02, b.open * bl); y.p.position.x = b.lx * .24 * -y.s; y.p.position.y = b.ly * .3; y.w.material.color.setScalar((act ? .8 + tenseV * .9 : .35) * (1 - darkV * .7) + gold); }
    b.num.material.opacity = sm(b.num.material.opacity, act || gold ? .62 * (1 - darkV) : .1, 5); b.plate.material.color.setScalar((act || gold ? .78 + .2 * Math.sin(W * 5) : .3) * (1 - darkV * .85));
    for (const h of b.holes) { h.hot = Math.max(0, h.hot - dt * 3); const on = act || gold ? 1 : .35, pu = .5 + .5 * Math.sin(W * 4 + i); h.rm.emissiveIntensity = h.good ? (.7 + pu * .7 + h.hot * 3) * on * (1 - darkV * .9) + gold * 2 : (.12 + tenseV * .35 + h.hot * 2.4) * on; h.gl.material.opacity = h.good ? (.55 + pu * .4 + h.hot * .8) * on * (1 - darkV * .9) : (.14 + tenseV * .3 + h.hot * .8) * on; h.tm.color.setScalar(h.good ? (1.1 + pu * .7 + gold) * on * (1 - darkV * .85) : 1); if (h.good) h.bot.material.color.setHex(0xff9a18).multiplyScalar((1.2 + pu * .8) * on * (1 - darkV * .85)); } });
  // bulbs
  for (let i = 0; i < BULB.length; i++) { const b = BULB[i], z = b[3]; let k; if (gold) { C.setHSL((b[4] * .045 + W * .9) % 1, 1, .55).multiplyScalar(2.6); bulbs.setColorAt(i, C); continue; } if (!z) k = mode === 'idle' ? ((b[4] + Math.floor(W * 7)) % 7 === 0 ? 1.7 : .22) : ((b[4] - Math.floor(W * (8 + tenseV * 14))) % 6 === 0 ? 2.2 : .2); else k = z - 1 === lit ? ((b[4] + Math.floor(W * (6 + tenseV * 10))) % 4 === 0 ? 2.4 : .35) : .12; k *= 1 - darkV; const t = z ? TONE[z - 1].glow : 0xff7a2a; bulbs.setColorAt(i, C.setHex(t).multiplyScalar(k)); } bulbs.instanceColor.needsUpdate = true;
  // fires on the walls
  if (!port || innerWidth > 700) FIRE.forEach((f, i) => { const k = .8 + .2 * Math.sin(W * 11 + f[3]) + .16 * Math.sin(W * 23 + f[3] * 3), e = (1 - darkV * .8) * (gold ? 1.5 : .75 + tenseV * .5); dm.quaternion.copy(cam.quaternion); dm.position.set(f[0], f[1] + .1, f[2]); dm.scale.set(.75 * k, 1.15 * k, 1); dm.updateMatrix(); fires.setMatrixAt(i * 2, dm.matrix); fires.setColorAt(i * 2, C.setHex(gold ? 0xffc040 : 0xff7a1c).multiplyScalar(1.5 * e)); dm.scale.setScalar(4.6 * k); dm.updateMatrix(); fires.setMatrixAt(i * 2 + 1, dm.matrix); fires.setColorAt(i * 2 + 1, C.setHex(0xff3208).multiplyScalar(.34 * e)); }), fires.instanceMatrix.needsUpdate = fires.instanceColor.needsUpdate = true, dm.quaternion.identity(), dm.scale.setScalar(1); fires.visible = innerWidth > 700;
  // light where the ball is
  const ly = stageN < 0 ? 5.5 : BY[stageN]; key.position.y = sm(key.position.y, ly + 4.2, 5); key.position.z = 2.8; key.position.x = Math.sin(W * .4) * .6; key.intensity = (stageN < 0 ? 130 : 62) * (1 - darkV * .96) + gold * 90; warm.position.set(0, sm(warm.position.y, ly - 1.6, 5), 1.2); warm.intensity = (18 + tenseV * 30 * (1 + .25 * Math.sin(W * 7))) * (1 - darkV * .5); hemi.intensity = .5 * (1 - darkV * .8) + gold * .6;
  if (stageN >= 0) { if (tenseV > .3 && !gold && (beat += dt * (.95 + tenseV * 1.05)) > 1) { beat = 0; N.play('heart', .5 + tenseV * .6); $('.ab-vg').classList.remove('b'); void $('.ab-vg').offsetWidth; $('.ab-vg').classList.add('b'); } }
  $('.ab-vg').style.opacity = clamp(tenseV * .85 + darkV * .5, 0, 1);
  // words
  if (big.visible) { pop.t += dt; const k = pop.t, T = pop.T, a = pop.h * (k < .16 ? lerp(2.4, 1, outC(k / .16)) : 1 + (k - .16) * .035); big.scale.set(a * big.userData.a, a, 1); big.material.opacity = clamp(k / .07, 0, 1) * clamp((T - k) / .18, 0, 1); rays.visible = pop.ray; if (pop.ray) { rays.rotation.z += dt * .5; rays.scale.setScalar(pop.h * 7); raysU.uK.value = big.material.opacity * .5; } if (k > T) { big.visible = rays.visible = false; } }
  // small things in the air
  if (rnd() < dt * (10 + tenseV * 26) * (calm < 1 ? .3 : 1)) { const y = view.y - 5 + rnd() * 3; spawn(embers, { x: (rnd() - .5) * 7, y, z: -1.6 + rnd() * 4, vx: (rnd() - .5) * .3, vy: .7 + rnd() * 1.1, T: 3 + rnd() * 2, s: .035 + rnd() * .05, c: rnd() < .3 ? 0xffc050 : 0xff4a18 }); }
  if (gold && rnd() < dt * (calm < 1 ? 16 : 60)) for (let i = 0; i < 2; i++) { const s = rnd() < .5 ? -1 : 1, m = rnd() < .55; spawn(rain, m ? { x: (rnd() - .5) * 3.6, y: -16, z: -.6, vx: (rnd() - .5) * 5, vy: 6 + rnd() * 5, vz: 3 + rnd() * 5, g: 13, T: 2.4, s: 1 } : { x: s * (1.2 + rnd() * 2), y: view.y + 8, z: rnd() * 3, vx: 0, vy: -2, vz: 0, g: 11, T: 2, s: .8 }); }
  if (gold && calm === 1 && rnd() < dt * 6) { const q = rnd() < .5 ? -1 : 1, f = cam.position.clone().lerp(big.getWorldPosition(new THREE.Vector3()), .62 + rnd() * .2), w = Math.tan(cam.fov * PI / 360) * cam.position.distanceTo(f) * cam.aspect; spawn(close, { x: f.x + q * w * (.56 + rnd() * .42), y: f.y - w / cam.aspect * 1.25, z: f.z, vx: (rnd() - .5) * 1.6, vy: 5.4 + rnd() * 2.2, vz: 0, g: 9, T: 1.7, s: .40 + rnd() * .34 }); }
  for (const o of [sparks, embers, trail, rain, close]) { let live = false; o.L.forEach((p, i) => { if (p.t < p.T) { live = true; p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = 1 - p.t / p.T, s = o === rain || o === close ? p.s * clamp(k * 6, 0, 1) : p.s * (o === trail ? k : .4 + k * .6); dm.position.set(p.x, p.y, p.z); if (o === rain || o === close) dm.rotation.set(p.t * 5 + i, p.t * 3, 0); else dm.quaternion.copy(cam.quaternion); dm.scale.setScalar(Math.max(s, 1e-4)); if (o !== rain && o !== close) o.setColorAt(i, C.setHex(p.c).multiplyScalar(k * p.k * 1.4)); } else dm.scale.setScalar(1e-5); dm.updateMatrix(); o.setMatrixAt(i, dm.matrix); }); o.visible = live; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; } dm.scale.setScalar(1); dm.quaternion.identity();
  // the camera
  const cs = mode === 'drop' ? 7 : tourT > 3 ? 1.9 : 4.6; for (const k of ['x', 'y', 'z', 'd', 'p', 'ox', 'oy']) view[k] = sm(view[k], want[k], cs); cam.setViewOffset(innerWidth, innerHeight, view.ox, view.oy, innerWidth, innerHeight); shakeA = Math.max(0, shakeA - dt * 2.2); const near = stageN >= 0 && inBowl ? 1 - tenseV * (stageN === 2 ? .15 : .06) : 1, fx = stageN >= 0 && ball.visible ? ball.position.x * .10 : Math.sin(W * .23) * .5, d = view.d * near, br = Math.sin(W * .5) * .03;
  cam.position.set(view.x + fx * .6 + (rnd() - .5) * shakeA * .5, view.y + Math.sin(view.p) * d + (rnd() - .5) * shakeA * .5 + br, view.z + Math.cos(view.p) * d); cam.lookAt(view.x + fx * .4, view.y, view.z); if (tenseV > .5) cam.rotation.z += Math.sin(W * 1.1) * .006 * tenseV * calm; scene.fog.near = d * .8; scene.fog.far = d + 17;
}
function frame(now) { if (!shown) { last = 0; return; } requestAnimationFrame(frame); if (api.qa.hold) return; if (!last) last = now - 16; const dt = clamp((now - last) / 1000, .001, .05); last = now; tick(dt); comp.render(); judge(dt); }
// a slow phone loses sharpness first, then the glow. The first time it is tried once at the lowest setting: when that is no faster, the phone itself holds
// the frame rate (iPhone 省電力モード gives 30 a second) and the full picture stays
const PR0 = pr, QL = [[2, 1], [1.5, 1], [1.5, 0], [1.1, 0]], Q = { step: 0, probe: 0, from: 0, goal: 22, lock: false }; let jt = 0, jn = 0, jb = 0;
function quality(n) { Q.step = n; pr = Math.min(PR0, QL[n][0]); bloom.enabled = !!QL[n][1]; size(); jt = 0; jn = -8; }
function judge(dt) { if (Q.lock || document.hidden) return; if (jn >= 0) jt += dt; if (++jn < (Q.probe ? 24 : 50)) return; const ms = jt * 1000 / jn; jt = jn = 0;
  if (Q.probe) { Q.probe = 0; if (ms > Q.from * .85) { Q.lock = true; quality(0); } else { Q.goal = Math.max(22, ms * 1.12); quality(1); } return; }
  jb = ms > Q.goal ? jb + 1 : 0; if (jb > 1 && Q.step < 3) { jb = 0; if (Q.step) quality(Q.step + 1); else { Q.probe = 1; Q.from = ms; quality(3); } } }

/* ---------- one ball ---------- */
const pipe = (c, T, ez) => new Promise(done => { if (skipOn) return done(); run = { c, T, t: 0, done, ez }; });
const lamp = (i, k) => { const e = el.querySelectorAll('.ab-lp i')[i]; if (e) e.className = k; };
const eyesReady = L => (L || []).forEach(u => { const m = new Image(); m.src = u; if (m.decode) m.decode().catch(() => { }); eyesReady.k = (eyesReady.k || []).concat(m).slice(-6); });
function cutEyes(L) { const b = $('.ab-ey'); b.innerHTML = L.map((u, i) => `<i class="${L.length > 1 ? 'hot' : ''}" style="--i:${i};--n:${L.length};--d:${i % 2 ? -1 : 1}"><s><u></u><b style="background-image:url(${u})"></b></s></i>`).join(''); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
const upC = () => new THREE.CatmullRomCurve3([V3(3.1, -3.4, -.9), V3(3.1, 2, -.9), V3(3.0, 5.6, -1.2), V3(1.9, 6.25, WZ + .55), V3(.6, 5.9, WZ + .46)]);
const nailC = () => { const pts = [V3(.6, 5.9, WZ + .46)]; let x = .6; for (let r = 0; r < 6; r++) { x += (rnd() < .5 ? -1 : 1) * .26; x = clamp(x, -1.9, 1.9); pts.push(V3(x + (r % 2 ? .06 : -.06), 5.55 - r * .44 + .13, WZ + .46)); } pts.push(V3(-.9, 2.6, WZ + .9), V3(Math.cos(IN) * RS[0] * .95, prof(0, .95) + BR + .1, Math.sin(IN) * RS[0] * .95)); return new THREE.CatmullRomCurve3(pts); };
const fall = k => k * (.55 + .45 * k), slide = k => k * (.5 + .5 * k), odds = (i, a, b) => i < 2 ? '1/' + A.HOLES[i] : a === b ? a + '%' : a + '〜' + b + '%', pct = t => Math.round(A.chance(2, t) * 100);
/* all three bowls passed: nothing for a moment, and then everything */
async function jackpot(n) {
  tense = 0; dark = 1; N.stop(); N.play('silence', 1); await wait(.85); dark = 0; gold = 1; mode = 'gold'; look('gold'); el.classList.add('gold'); if (!skipOn) { N.play('burst', 1); S.file('fan_rb', .9); S.file('crowd', .9); S.kick(1); flash('#ffffff', 1, 700); shake(1.3); say('atari', port ? .82 : 1.15, 3.1, true); } if (n > 1) { const m = $('.ab-ms'); m.innerHTML = `<b>×${n}</b>`; } await wait(1.5); if (!skipOn) { S.file('kakutei', .7); shake(.6); } await wait(1.7); }
/* the end of a run without a jackpot: the machine leans a little more */
async function leaned(o, msg) {
  dark = .35; stageN = -1; mode = 'idle'; tense = .1; if (!skipOn) { look('far'); await wait(.35); N.play('creak', 1); shake(.3); api.lean(o.next); msg.innerHTML = o.next > o.tilt ? '台が傾いた' : ''; el.querySelector('.ab-lv').classList.add('up'); await wait(.95); el.querySelector('.ab-lv').classList.remove('up'); } else { look('far', true); api.lean(o.next); } dark = 0; }

/* ten balls: all of them roll in the first bowl at the same time, those that pass go on together to the next. o.L: [{ d: bowls passed, t: the lean this ball had, h: colour }] */
async function pour(o) {
  skipOn = false; mode = 'run'; const pace = i => (o.short ? 1.35 : 1) * [1.25, 1.14, 1][i]; speed = pace(0); gold = 0; dark = 0; const msg = $('.ab-ms'); [0, 1, 2].forEach(i => lamp(i, '')); el.classList.add('run'); msg.textContent = ''; eyesReady(o.eyes);
  flock = o.L.slice(0, MB).map(x => ({ d: x.d, t: x.t, h: x.h, position: V3(3.1, -3.4, -.9), quaternion: new THREE.Quaternion(), on: false, Q: [] })); const GAP = [.13, .24, .4], T1 = [1.62, 1.0, 1.35], plan = []; look('far');
  for (let i = 0; i < 3; i++) { const G = flock.filter(b => b.d >= i), out = []; if (!G.length) break; if (i === 2) G.sort((a, b) => (a.d > 2) - (b.d > 2)); const more = i === 2 && G.length > 1 && G.some(b => b.d > 2); // in the last bowl the good one falls last
    const P = []; for (let j = 0; j < G.length; j++) { const b = G[j], win = b.d > i, off = j * GAP[i]; P.push({ b, off, r: G.length === 1 ? A.roll(i, win, b.t / 80, IN, rnd, 60) : A.join(out, i, win, off, b.t / 80, IN, rnd, more ? win ? { from: Math.max(0, ...out.map(q => q.off + q.r.T)) + .4, lim: Math.max(0, ...out.map(q => q.off + q.r.T)) + 2 - off } : { lim: 5.9 } : null) }); await breath(); } plan.push(P); }
  if (!shown) return; let pass = 0, left = 0, st = 0; const tell = () => { msg.innerHTML = left ? `${st + 1}段目　突破 <b>${pass}</b>　残り <b>${left}</b>` : pass ? `<b>${pass}</b> 玉が突破` : '全部落ちた'; };
  const hit = (b, g) => { const win = b.d > g.i, h = bowls[g.i].holes[g.roll.hole]; left--; h.hot = 1; if (win) pass++; if (!skipOn) { const at = V3(h.x, BY[g.i] + h.y, h.z).applyMatrix4(tower.matrixWorld); if (win) { N.play('dropwin', .85, 2 ** ([[2, 7, 9, 14], [0, 5, 7, 12], [0, 0, 0, 0]][g.i][Math.min(pass, 4) - 1] / 12)); spark(at, 26, 0xffc850, 3.4, .1); flash('#ffd070', g.i === 2 ? .5 : .22, 300); shake(g.i === 2 ? .4 : .16); } else { N.play('droplose', .42, 1 + rnd() * .25); spark(at, 7, 0xff3010, 1.5, .07); } } tell(); };
  for (let i = 0; i < 3 && plan[i]; i++) {
    const P = plan[i]; pass = 0; left = P.length; st = i; speed = pace(i); tense = [.12, .45, .85][i]; const ts = P.map(p => p.b.t), run1 = new Promise(done => {
      for (const p of P) { const b = p.b, t0 = p.off + T1[i]; b.Q = i ? [{ c: pipes[i - 1], T: T1[i], ez: slide, t0: p.off }] : [{ c: upC(), T: .62, ez: outC, t0: p.off }, { c: nailC(), T: 1, ez: fall, t0: p.off + .62 }]; if (p.r) b.Q.push({ roll: p.r, i, t0 }); b.on = false; }
      many = { i, t: 0, L: flock, quiet: 0, see: null, done, hit }; });
    if (!i) { for (let k = 0; k < P.length; k++) setTimeout(() => { if (!skipOn && shown) N.play('launch', .55, 1 + k * .03); }, k * 130 / speed); for (let k = 0; k < 22; k++) setTimeout(() => { if (!skipOn && shown) N.any(['nail1', 'nail2', 'nail3'], .34); }, (680 + k * 96) / speed);
      if (flock.some(b => b.h > 1)) setTimeout(() => { if (!skipOn && shown) { const h = Math.max(...flock.map(b => b.h)); S.file(h > 3 ? 'kakutei' : 'kyuin', .6); flash(['', '', '#ff3322', '#ffd84a', '#ffffff'][h], .35); shake(.25); } }, 640 / speed); await wait(.7); mode = 'drop'; }
    stageN = i; look(i); lamp(i, 'on'); if (i === 2) wait(1.3).then(() => { if (skipOn || !shown || stageN !== 2) return; N.play('silence', .8); say('saishu', port ? .62 : .8, 1.05); S.kick(.9); shake(.35); }); // after the eyes have crossed the picture
    if (!N.roll) N.roll = N.play('roll', 0, 1, true); msg.innerHTML = `${i + 1}段目　当たり <b>${odds(i, pct(Math.min(...ts)), pct(Math.max(...ts)))}</b>`; if (!i) { await wait(1.1); mode = 'run'; }
    await run1; if (!shown) return; await wait(.25);
    if (!pass) { lamp(i, 'ng'); dark = 1; tense = i === 2 ? .7 : .25; if (skipOn) { dark = 0; break; } N.play('droplose', 1); shake(i === 2 ? .7 : .35); await wait(i === 2 ? .6 : .4); say(i === 2 ? 'oshii' : 'ochita', port ? .6 : .8, i === 2 ? 1.35 : 1); if (i === 2) S.file('miss', .5); await wait(i === 2 ? 1.25 : .9); break; }
    lamp(i, 'ok'); if (i === 2) { const G = P.filter(p => p.b.d > 2); await new Promise(done => { G.forEach((p, j) => { p.b.Q = [{ c: pipes[2], T: .7, ez: k => k * k, t0: j * .2 }]; }); many = { i: 3, t: 0, L: flock, quiet: 0, see: null, done, hit }; }); flock.forEach(b => { b.on = false; }); await jackpot(pass); break; }
    if (!skipOn) { S.file(i ? 'fan_gold' : 'star', .55); say('toppa', port ? .74 : .95, .85, true); shake(.4); } tense = .2; await wait(.55); if (!skipOn && o.eyes && o.eyes.length) setTimeout(() => { if (shown && !skipOn) cutEyes(i ? o.eyes.slice(0, 3) : o.eyes.slice(0, 1)); }, 200);
  }
  N.stop(); flock.forEach(b => { b.on = false; }); if (o.L.every(x => x.d < 3)) await leaned(o, msg); else api.lean(o.next); skipOn = false; many = null; flock = [];
}

async function spin(o) {
  skipOn = false; mode = 'run'; speed = o.short ? 1.35 : 1; gold = 0; dark = 0; const Rn = rnd, msg = $('.ab-ms'), plan = [0, 1, 2].map(i => o.depth >= i ? A.roll(i, o.depth > i, o.tilt / 80, IN, Rn, 60) : null); eyesReady(o.eyes); [0, 1, 2].forEach(i => lamp(i, '')); el.classList.add('run'); aura.c = 0; aura.material.color.setHex(HUE[0]); ballM.emissive.setHex(0xff8a10);
  // let go: up the pillar, through the nails, into the first bowl
  N.play('launch', .9); stageN = -1; look('far'); ball.visible = true; ball.position.set(3.1, -3, -.9); msg.textContent = ''; await pipe(upC(), .62, outC);
  aura.c = o.hint; aura.material.color.setHex(HUE[Math.min(3, o.hint)]); if (o.hint > 1) { S.file(o.hint > 3 ? 'kakutei' : 'kyuin', .6); flash(['', '#3fa2ff', '#ff3322', '#ffd84a', '#ffffff'][o.hint], .35); shake(.25); }
  stageN = 0; mode = 'drop'; look(0); { for (let k = 0; k < 7; k++) setTimeout(() => { if (!skipOn && shown) N.any(['nail1', 'nail2', 'nail3'], .55); }, (90 + k * 118) / speed); await pipe(nailC(), 1.0, fall); } N.play('flipper', .5);
  mode = 'run';
  for (let i = 0; i < 3; i++) {
    const win = o.depth > i; stageN = i; look(i); lamp(i, 'on'); msg.innerHTML = `${i + 1}段目　当たり <b>${odds(i, pct(o.tilt), pct(o.tilt))}</b>`;
    tense = [.12, .5, .85][i]; if (i === 2) { N.play('silence', .8); if (N.drone) N.set(N.drone, 0, 0, .1); say('saishu', port ? .62 : .8, 1.05); S.kick(.9); shake(.35); }
    const roll = plan[i]; if (!N.roll) N.roll = N.play('roll', 0, 1, true);
    await new Promise(done => { if (skipOn || !roll) return done(); run = { p: 1, i, roll, t: 0, e: 0, done }; setTimeout(() => { if (shown && i === 2 && !skipOn) tense = 1; }, Math.max(0, roll.T - 1.8) * 1000 / speed); });
    const h = bowls[i].holes[roll ? roll.hole : win ? 0 : 1], at = V3(h.x, BY[i] + h.y, h.z);
    if (!shown) return; if (!win) { // lost: the light goes, the ball falls and falls
      ball.visible = false; lamp(i, 'ng'); dark = 1; tense = i === 2 ? .7 : .25; N.play('droplose', 1); shake(i === 2 ? .7 : .35); if (skipOn) { dark = 0; break; } await wait(i === 2 ? .75 : .4); say(i === 2 ? 'oshii' : 'ochita', port ? .6 : .8, i === 2 ? 1.35 : .95); if (i === 2) S.file('miss', .5); await wait(i === 2 ? 1.25 : .85); break; }
    lamp(i, 'ok'); msg.textContent = ''; N.play('dropwin', 1); h.hot = 1; if (!skipOn) { flash('#ffd070', .55); spark(at.clone().applyMatrix4(tower.matrixWorld), 46, 0xffc850, 4, .11); shake(.45); if (i < 2) S.file(i ? 'fan_gold' : 'star', .55); /* nothing rings on into the silence before a jackpot */ }
    if (i < 2) { if (!skipOn) say('toppa', port ? .74 : .95, .85, true); tense = .2; await wait(.28); if (!skipOn && o.eyes && o.eyes.length) setTimeout(() => { if (shown && !skipOn) cutEyes(i ? o.eyes.slice(0, 3) : o.eyes.slice(0, 1)); }, 260); ball.visible = true; stageN = i + 1; look(i + 1); await pipe(pipes[i], i ? 1.35 : 1.0, slide); N.play('flipper', .4); }
    else { tense = 0; await pipe(pipes[2], .7, k => k * k); ball.visible = false; await jackpot(1); }
  }
  N.stop(); if (o.depth < 3) await leaned(o, msg);
  skipOn = false; run = null; ball.visible = false;
}
// everything that waits is let go and nothing is drawn any more
function halt() { shown = false; skipOn = true; while (waits.length) waits.pop()[1](); if (run) { const d = run.done; run = null; d(); } if (many) { const d = many.done; many = null; d(); } N.stop(); }
const api = {
  onlost: null,
  ready: load.then(async () => { dress(sign, 'naraku', 1.75); sign.visible = !!tex.naraku; size(); look('far', true); for (const o of [big, rays, ball, rain, close, sparks, trail, embers, mBall, mAura, mShade]) o.visible = true; dress(big, 'atari', 1); try { R.setRenderTarget(comp.readBuffer); const p = R.compileAsync(scene, cam); R.setRenderTarget(null); await Promise.race([p, new Promise(r => setTimeout(r, 6000))]); } catch { } for (const n of WORDS) if (tex[n]) { R.initTexture(tex[n]); await breath(); }
    // everything that comes later is drawn once now: the first drawing of a thing makes a phone (and a PC) stop for a fifth of a second
    const all = [big, rays, ball, aura, shade, rain, close, sparks, trail, embers, mBall, mAura, mShade]; tick(.016); for (const o of all) o.visible = true; big.material.opacity = rays.material.opacity = 1; comp.render(); await breath(); comp.render(); for (const o of all) o.visible = false; return api; }),
  open(o) { shown = true; el.hidden = false; calm = o.calm ? .2 : 1; flashy = o.flash ? .25 : 1; mode = 'idle'; stageN = -1; tense = tenseV = 0; dark = darkV = gold = 0; tilt = tiltV = o.tilt; el.classList.remove('run', 'gold'); size(); look('far', true); view.d *= 1.25; view.y -= 3; last = 0; N.get().then(() => { if (shown && !N.drone) N.drone = N.play('drone', .3, 1, true); }); api.lean(o.tilt); requestAnimationFrame(frame); },
  idle() { [0, 1, 2].forEach(i => lamp(i, '')); mode = 'idle'; gold = 0; dark = 0; tense = 0; stageN = -1; el.classList.remove('run', 'gold'); look('far'); if (shown && !N.drone) N.drone = N.play('drone', .3, 1, true); },
  lean(t) { tilt = t; el.style.setProperty('--tilt', t); const n = $('.ab-lv b'); if (n) n.textContent = t; const q = $('.ab-lv em'); if (q) q.textContent = Math.round(A.chance(2, t) * 100) + '%'; },
  spin, pour, skip() { skipOn = true; }, close() { halt(); el.hidden = true; R.setSize(4, 4, false); comp.setSize(4, 4); },
  get on() { return shown; }, dead: false, qa: { hold: false, tick(dt) { tick(dt); comp.render(); }, stat() { R.info.autoReset = false; R.info.reset(); comp.render(); const r = { calls: R.info.render.calls, tris: R.info.render.triangles, tex: R.info.memory.textures, geo: R.info.memory.geometries }; R.info.autoReset = true; return r; }, get s() { return { W, mode, stageN, tense: tenseV, tilt: tiltV, gold, dark: darkV, ball: ball.visible ? ball.position.toArray() : null, balls: flock.filter(b => b.on).length, pr, calls: R.info.render.calls, tris: R.info.render.triangles }; } }
};
R.domElement.addEventListener('webglcontextlost', e => { api.dead = true; halt(); if (api.onlost) api.onlost(); }); // the phone took the picture away: the page builds the machine again (index.html, abyDead)
export default api;
