import * as THREE from '../../vendor/three-0.180.0/three.module.min.js';
import { RoundedBoxGeometry } from '../../vendor/three-0.180.0/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from '../../vendor/three-0.180.0/utils/BufferGeometryUtils.js';
import { EffectComposer } from '../../vendor/three-0.180.0/postprocessing/EffectComposer.js';
import { RenderPass } from '../../vendor/three-0.180.0/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../../vendor/three-0.180.0/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../../vendor/three-0.180.0/postprocessing/OutputPass.js';

/* HOOP LIFE ボール落とし: the board one year of a life is played on (it took the place of the roulette). The game says what the year is
   (whose balls fall, what the hoops pay, the line to reach) and gets back what every skill gained; the path of a ball alone decides it.
   Nothing here knows about saves, tournaments or cards. */
const root = document.querySelector('#dz'), H = window.HoopDrop, S = window.DropSnd, $ = q => root.querySelector(q.replace(/#/g, '.z-')), { PINS, RULE, RIM } = H, rnd = Math.random, PI = Math.PI;
const SK = [['決定', '#ff5a36'], ['シュ', '#ffb02e'], ['ドリ', '#ffe24a'], ['パス', '#7dea5a'], ['守備', '#35d6c0'], ['リバ', '#3fa2ff'], ['身体', '#a184ff'], ['IQ', '#ff6fc4']];
const TINT = [0x0887a3, 0x1f5fd0, 0x0c8a56, 0x5a35c8, 0x23232c], ENDS = [5, 8, 12, 16];
let calm = 1, flashy = 1; // the game's own settings
// board px (360 x 500, y down) to world units
const X = x => (x - 180) / 100, Y3 = y => (250 - y) / 100, col = h => new THREE.Color(h), lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const HC = [0x39474c, 0xdfe9ec, 0x2a86ff, 0xff3a1c, 0xffb21e, 0xffffff];

/* ---------- renderer ---------- */
if (window.gpuFree) await window.gpuFree(); // index.html: a first context made too early holds the page for seconds
const R = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' });
R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.12;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60);
scene.add(cam); scene.background = col(0x03151b);
{
  // a small studio for the metal to reflect: soft panels, kept dim enough that a highlight never burns the bloom
  const p = new THREE.PMREMGenerator(R), e = new THREE.Scene(), pan = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  e.background = col(0x0a2730); pan(0xfff2dc, 5, 5, 2.5, -4, 6, 5); pan(0xffffff, 3, 1.2, 7, 6, 1, 4); pan(0xff6a2a, 2.2, 6, 1.6, 0, -6, 4); pan(0x39c8e0, 1.8, 1.5, 6, -7, 0, 2);
  scene.environment = p.fromScene(e, .03).texture; scene.environmentIntensity = .9; p.dispose();
}
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), comp = new EffectComposer(R, rt);
const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .42, .35, 1);
bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace('texture2D( tDiffuse, vUv )', 'min( texture2D( tDiffuse, vUv ), vec4( 3.0 ) )');
comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass());
let shown = false, pr = Math.min(devicePixelRatio || 1, 2), dist = 11, offY = 0;
function size() {
  const w = innerWidth, h = innerHeight, top = $('#hud').offsetHeight + 4, bot = h < 600 ? 40 : 50;
  R.setPixelRatio(pr); R.setSize(w, h, false); comp.setPixelRatio(pr); comp.setSize(w, h); bloom.setSize(w * pr / 2, h * pr / 2);
  cam.aspect = w / h; cam.updateProjectionMatrix();
  const t = 2 * Math.tan(cam.fov * PI / 360);
  dist = Math.max(5.42 / t * h / (h - top - bot), 3.86 / t / cam.aspect); offY = dist * t * (top - bot) / (2 * h);
}
addEventListener('resize', () => { if (shown) size(); });

// a short rest between two heavy steps, so the page keeps answering while the board gets ready
const breath = () => new Promise(r => setTimeout(r, 30));
await breath();

/* ---------- drawn textures ---------- */
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const ballTex = money => cv(512, 256, (g, w, h) => {
  const d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = x / w * 2 * PI, b = y / h * PI, nx = -Math.cos(a) * Math.sin(b), ny = Math.cos(b), nz = Math.sin(a) * Math.sin(b), q = Math.atan2(nz, ny);
    const seam = Math.min(Math.abs(nx), Math.abs(ny), Math.abs(Math.abs(nx) - .64 - .13 * Math.cos(2 * q))) < .032, p = ((x * 7 + (y % 6) * 3) % 6 < 2 && y % 6 < 2) ? .86 : 1;
    const c = seam ? (money ? [120, 40, 0] : [26, 12, 8]) : money ? (nx > 0 ? [255, 214, 70] : [255, 170, 20]) : [238, 96, 24], i = (y * w + x) * 4;
    for (let k = 0; k < 3; k++) d.data[i + k] = c[k] * p; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
});
const glowT = cv(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, '#fffb'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const rayT = cv(512, 512, g => { g.translate(256, 256); for (let i = 0; i < 24; i++) { g.rotate(PI / 12); const r = g.createRadialGradient(0, 0, 20, 0, 0, 256); r.addColorStop(0, '#ffff'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, -16 - (i % 3) * 5); g.lineTo(256, 16 + (i % 3) * 5); g.fill(); } });
const boardT = cv(720, 1000, (g, w, h) => {
  const l = g.createRadialGradient(360, 330, 60, 360, 430, 760); l.addColorStop(0, '#c4c4c4'); l.addColorStop(.5, '#868686'); l.addColorStop(1, '#424242'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.scale(2, 2);
  g.globalAlpha = .05; g.strokeStyle = '#fff'; g.lineWidth = .5; for (let i = -10; i < 60; i++) { g.beginPath(); g.moveTo(i * 9, 0); g.lineTo(i * 9 + 60, 500); g.stroke(); }
  g.globalAlpha = .9; g.strokeStyle = '#fff'; g.lineWidth = 2; const arc = (x, y, r, a, b) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  arc(180, 440, 158, PI, 2 * PI); arc(180, 300, 48, 0, 7); g.strokeRect(118, 300, 124, 160); arc(180, 78, 40, 0, PI); g.beginPath(); g.moveTo(10, 78); g.lineTo(350, 78); g.stroke();
});
const bokeh = cv(512, 512, g => { g.fillStyle = '#03141a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 150; i++) { g.globalAlpha = .05 + rnd() * .22; g.fillStyle = ['#ff6a2a', '#1fb4c4', '#ffd08a', '#0c6b7c'][i % 4]; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 4 + rnd() * 20, 0, 7); g.fill(); } });

await breath();

/* ---------- the machine ---------- */
const key = new THREE.DirectionalLight(0xfff0d8, 1.9); key.position.set(-3, 4, 7); scene.add(key);
const fill = new THREE.PointLight(0xff7a3a, 4, 9); fill.position.set(0, -2.6, 2.2); scene.add(fill);
const machine = new THREE.Group(); scene.add(machine);
const std = o => new THREE.MeshStandardMaterial(o), add = (g, m, x = 0, y = 0, z = 0, p = machine) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
const back = add(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ map: bokeh }), 0, 0, -9, scene);
const frameM = std({ color: 0xc81e08, roughness: .2, metalness: .15 });
const boardM = std({ map: boardT, roughness: .55, metalness: 0, emissive: 0xffffff, emissiveMap: boardT, emissiveIntensity: .3, envMapIntensity: .35 }), TEAL = col(0x0887a3), HOT = new THREE.Color();
add(new THREE.PlaneGeometry(3.6, 5), boardM);
{
  const red = frameM, br = std({ color: 0xffb545, roughness: .18, metalness: 1 });
  for (const s of [-1, 1]) {
    add(new RoundedBoxGeometry(.2, 5.34, .55, 4, .07), red, s * 1.79, 0, .1); add(new THREE.BoxGeometry(.025, 5, .03), br, s * 1.685, 0, .37);
    add(new RoundedBoxGeometry(3.78, .2, .55, 4, .07), red, 0, s * 2.57, .1);
  }
  add(new RoundedBoxGeometry(3.4, .13, .3, 3, .04), std({ color: 0x10242a, roughness: .4, metalness: .6 }), 0, -2.43, .15);
}
const dm = new THREE.Object3D(), C = new THREE.Color();
const inst = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; for (let i = 0; i < n; i++) o.setColorAt(i, C.set(0xffffff)); machine.add(o); return o; };
const put = (o, i, x, y, z, s = 1) => { dm.position.set(x, y, z); dm.rotation.set(0, 0, 0); dm.scale.setScalar(s); dm.updateMatrix(); o.setMatrixAt(i, dm.matrix); };
const BULB = [];
for (let i = 0; i < 17; i++) BULB.push([-1.79, 2.4 - i * .3]); for (let i = 0; i < 11; i++) BULB.push([-1.5 + i * .3, -2.57]);
for (let i = 0; i < 17; i++) BULB.push([1.79, -2.4 + i * .3]); for (let i = 0; i < 11; i++) BULB.push([1.5 - i * .3, 2.57]);
const bulbs = inst(new THREE.SphereGeometry(.042, 12, 8), new THREE.MeshBasicMaterial(), BULB.length); BULB.forEach((b, i) => put(bulbs, i, b[0], b[1], .385));
const pinG = mergeGeometries([new THREE.CylinderGeometry(.02, .02, .26, 10).rotateX(PI / 2).translate(0, 0, .13), new THREE.SphereGeometry(.037, 14, 10).translate(0, 0, .27)]);
const pins = inst(pinG, std({ color: 0xffcf7a, roughness: .24, metalness: .75, emissive: 0xff9a2a, emissiveIntensity: .28 }), PINS.length), pinHot = new Float32Array(PINS.length);
const shad = inst(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: glowT, color: 0x000000, transparent: true, opacity: .42, depthWrite: false }), PINS.length + 64);
PINS.forEach((p, i) => put(shad, i, X(p[0]) + .04, Y3(p[1]) - .055, .006, .55));

/* ---------- lettering textures (rendered in Blender), star pin, gate ---------- */
const tl = new THREE.TextureLoader(), tex = {}, VALS = [[1], [2], [3, 4], [6, 8], [15, 20]].flatMap((vs, i) => vs.flatMap(v => [1, 2, 4].map(m => `p${i + 1}_${v * m}`))).concat(['p2_3', 'p2_6', 'p2_12', 'p3_5', 'p3_10', 'p3_20', 'p4_10', 'p4_20', 'p4_40', 'p5_120']);
const TN = ['n0', ...VALS, 'x2', 'x3', 'rb', 'gd', 'fv', 'nc', 'full', 'up', 'grow', 'stay', 'quit', 'ms', 'hs', 'col', 'nba', 'lim', 'last', 'tal5', 'tal6', 'gear'];
const load = Promise.all(TN.map(n => new Promise(r => tl.load(`img/drop/t_${n}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; tex[n] = t; r(); }, undefined, r))));
const dress = (m, n, h) => { const t = tex[n]; if (!t) return m; if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; } m.userData.a = t.image.width / t.image.height; m.scale.set(h * m.userData.a, h, 1); return m; };
const flat = (n, h, z, p = machine) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); m.position.z = z; p.add(m); if (n) dress(m, n, h); return m; };
const glow = (c, s, x, y, z, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowT, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); m.scale.set(s, s, 1); p.add(m); return m; };
const starS = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .052 : .115, a = PI / 2 + i * PI / 5; starS[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); }
const starM = std({ color: 0xffd23c, emissive: 0xffa800, emissiveIntensity: 1.1, roughness: .25, metalness: .6 });
const star = add(new THREE.ExtrudeGeometry(starS, { depth: .05, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), starM, 0, 0, .25);
const gates = [0, 1].map(() => {
  const g = new THREE.Group(); machine.add(g); g.k = 0; for (const q of [-1, 1]) add(new THREE.SphereGeometry(.05, 16, 12), std({ color: 0xffb545, metalness: 1, roughness: .2 }), q * .29, 0, .16, g);
  add(new THREE.CylinderGeometry(.013, .013, .56, 8).rotateZ(PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 1.7, .2) }), 0, 0, .16, g); g.gl = glow(0xff9a20, .9, 0, 0, .1, g); g.gl.scale.y = .35; return g;
});

/* ---------- hoops ---------- */
// v2.0.4 (owner: the hoops looked rough): each hoop is built at its own width, so the net's strands keep one thickness (a narrow hoop has
// fewer) and the rim is round; both are kept shallow, or the back of a wide rim sinks into the board and looks broken
const HZ = .15, geos = new Map(), hoopG = r => {
  const k = Math.round(r * 100); if (geos.has(k)) return geos.get(k);
  const a = [], N = Math.max(4, Math.min(9, Math.round(r * 26))), z = Math.min(1, HZ / r);
  for (const d of [-1, 1]) for (let j = 0; j < N; j++) { const p = []; for (let q = 0; q <= 8; q++) { const f = q / 8, t = (j + .25) / N * 2 * PI + d * f * 1.3, w = r * (1 - .42 * f ** .8); p.push(new THREE.Vector3(w * Math.cos(t), -.36 * f, w * Math.sin(t) * z)); } a.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 16, .0085, 6)); }
  const o = { net: mergeGeometries(a), rim: new THREE.TorusGeometry(r, Math.min(.021, .008 + r * .055), 14, 64).rotateX(PI / 2).scale(1, 1, z) }; geos.set(k, o); return o;
};
const hoops = [];
for (let i = 0; i < 9; i++) {
  const g = new THREE.Group(); machine.add(g);
  const rm = std({ roughness: .2, metalness: .5 }), rim = add(hoopG(.2).rim, rm, 0, 0, 0, g);
  const nm = std({ color: 0xffffff, roughness: .8, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: .12 }), net = add(hoopG(.2).net, nm, 0, 0, 0, g);
  const num = flat(null, 0, .3, g), gl = glow(0xffffff, 1, 0, -.1, -.1, g); num.renderOrder = 4;
  hoops.push({ g, rim, net, num, gl, rm, nm, l: 0, sw: 0, pop: 0 });
}
const posts = inst(new THREE.SphereGeometry(.036, 14, 10), std({ color: 0xffc98a, roughness: .2, metalness: 1 }), 8);
const guard = add(new THREE.SphereGeometry(.06, 20, 14), std({ color: 0xffffff, roughness: .1, metalness: 1, emissive: 0xffffff, emissiveIntensity: .6 }), 0, 0, .17), guard2 = add(guard.geometry, guard.material, 0, 0, .17); guard2.visible = false; // the 伝説のコート has two rainbows
let VN = [0, 1, 2, 3, 6, 15]; // what the hoops pay this year
function hoopLook(h, l) {
  h.l = l; h.rm.color.set(HC[l]); h.rm.emissive.set(HC[l]); h.nm.color.set(l ? 0xffffff : 0x4b5b60); h.nm.emissiveIntensity = l ? .15 : 0;
  h.gl.material.color.set(HC[l]); h.gl.material.opacity = [0, .05, .16, .28, .55, .9][l]; dress(h.num, l ? `p${l}_${VN[l]}` : 'n0', [.15, .15, .17, .19, .23, .27][l]); h.nh = h.num.scale.y; h.num.position.z = .3 + l * .012;
}

await breath();

/* ---------- balls, trails, sparks, coins, rings, numbers ---------- */
const MAXB = 64, ballG = new THREE.SphereGeometry(H.BR / 100 * 1.1, 24, 16), bN = inst(ballG, std({ map: ballTex(false), roughness: .45, emissive: 0xff5a10, emissiveIntensity: .22 }), MAXB), bM = inst(ballG, std({ map: ballTex(true), roughness: .25, metalness: .35, emissive: 0xff9a00, emissiveIntensity: .55 }), 8);
const TR = 10, tn = MAXB * TR, tg = new THREE.BufferGeometry(), tp = new Float32Array(tn * 3), tc = new Float32Array(tn * 3), ts = new Float32Array(tn);
const PN = 1400, pg = new THREE.BufferGeometry(), pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 3), ps = new Float32Array(PN), pv = new Float32Array(PN * 3), pb = new Float32Array(PN * 3), pl = new Float32Array(PN), pm = new Float32Array(PN);
const ptM = new THREE.ShaderMaterial({
  uniforms: { m: { value: glowT }, k: { value: 1 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  vertexShader: 'attribute float size;attribute vec3 tint;varying vec3 c;uniform float k;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*k/-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'uniform sampler2D m;varying vec3 c;void main(){gl_FragColor=vec4(c,1.)*texture2D(m,gl_PointCoord).a;}' });
for (const [g, p, c, s] of [[tg, tp, tc, ts], [pg, pp, pc, ps]]) {
  g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('tint', new THREE.BufferAttribute(c, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('size', new THREE.BufferAttribute(s, 1).setUsage(THREE.DynamicDrawUsage));
  const o = new THREE.Points(g, ptM); o.frustumCulled = false; o.renderOrder = 3; machine.add(o);
}
let pi = 0;
function spark(x, y, z, n, c, sp = 2, up = 0, sz = .07, life = .5) {
  C.set(c);
  for (let k = 0; k < n; k++) {
    const i = pi = (pi + 1) % PN, j = i * 3, a = rnd() * 2 * PI, v = sp * (.3 + rnd() * .7), w = 1 + rnd() * .9;
    pp[j] = x; pp[j + 1] = y; pp[j + 2] = z; pv[j] = Math.cos(a) * v; pv[j + 1] = Math.sin(a) * v + up; pv[j + 2] = (rnd() - .2) * v * .8;
    pl[i] = pm[i] = life * (.5 + rnd() * .6); ps[i] = sz * (.6 + rnd() * .8); pb[j] = C.r * w; pb[j + 1] = C.g * w; pb[j + 2] = C.b * w;
  }
}
const CN = 260, conf = inst(new THREE.CylinderGeometry(.05, .05, .012, 14).rotateX(PI / 2), std({ roughness: .25, metalness: .55, emissive: 0xffffff, emissiveIntensity: .06 }), CN), cd = Array.from({ length: CN }, () => ({ t: 0 })); let ci = 0;
function coins(x, y, n, gold, pow = 5) {
  for (let k = 0; k < n; k++) {
    const i = ci = (ci + 1) % CN, a = PI / 2 + (rnd() - .5) * 1.5, v = pow * (.5 + rnd() * .7);
    cd[i] = { t: 2.2 + rnd() * .5, x, y, z: .4, vx: Math.cos(a) * v * .8, vy: Math.sin(a) * v, vz: 1 + rnd() * 3.2, r: [rnd() * 6, rnd() * 6], w: [rnd() * 14 - 7, rnd() * 14 - 7] };
    conf.setColorAt(i, gold ? C.setHSL(.11 + rnd() * .03, 1, .5) : C.setHSL(rnd(), 1, .55));
  }
  conf.instanceColor.needsUpdate = true;
}
const rings = Array.from({ length: 8 }, () => { const m = add(new THREE.RingGeometry(.86, 1, 64), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, .4); m.visible = false; return m; }); let ri = 0;
function ring(x, y, c, s = 1.2, t = .45) { const r = rings[ri = (ri + 1) % 8]; r.position.set(x, y, .42); r.material.color.set(c).multiplyScalar(2); r.t = 0; r.d = t; r.s = s; r.visible = true; }
const pops = Array.from({ length: 18 }, () => { const m = flat(null, 0, .55); m.visible = false; m.renderOrder = 8; return m; }); let po = 0;
function pop(n, x, y, h) { if (!tex[n]) return; const m = pops[po = (po + 1) % 18]; dress(m, n, h); m.h = h; m.x = clamp(x, -1.45, 1.45); m.y = y; m.t = 0; m.visible = true; }

/* ---------- lettering, rays and flash in front of the camera ---------- */
const front = new THREE.Group(); cam.add(front); front.position.z = -5;
const rays = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: rayT, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false })); rays.renderOrder = 18; front.add(rays);
const flash = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false })); flash.renderOrder = 17; front.add(flash);
let flK = 0; const boom = (c, k) => { flash.material.color.set(c); flK = Math.max(flK, k * flashy); };
const big = flat(null, 0, 0, front); big.material.depthTest = false; big.renderOrder = 20; big.visible = false; let bg = null, bq = [];
// p:1 cuts in at once, anything else waits its turn (two at most)
function title(n, o = {}) { const t = { n, d: .9, y: .35, w: .84, ...o, t: 0 }; if (bg && !t.p) { if (bq.length < 2) bq.push(t); return; } bg = t; }

/* ---------- aiming ---------- */
const beamT = cv(32, 256, g => { const a = g.createLinearGradient(0, 0, 0, 256); a.addColorStop(0, '#fff'); a.addColorStop(1, '#fff0'); const b = g.createLinearGradient(0, 0, 32, 0); b.addColorStop(0, '#fff0'); b.addColorStop(.5, '#fff'); b.addColorStop(1, '#fff0'); g.fillStyle = a; g.fillRect(0, 0, 32, 256); g.globalCompositeOperation = 'destination-in'; g.fillStyle = b; g.fillRect(0, 0, 32, 256); });
const beam = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: beamT, color: 0xffc27a, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, .02); beam.scale.set(.2, 4.1, 1);
const noz = new THREE.Group(); machine.add(noz);
add(new THREE.TorusGeometry(.115, .022, 10, 32).rotateX(PI / 2 - .3), std({ color: 0xffb545, metalness: 1, roughness: .2 }), 0, 0, .17, noz); add(new RoundedBoxGeometry(.32, .07, .16, 3, .02), std({ color: 0xc81e08, roughness: .25 }), 0, .1, .1, noz);
let ax = 180, axS = 180, held = false;
const ray = new THREE.Raycaster(), pl0 = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.15), hit = new THREE.Vector3(), aimCam = new THREE.PerspectiveCamera(30, 1, .1, 60), gl = $('#gl');
const aim = e => { ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), aimCam); if (ray.ray.intersectPlane(pl0, hit)) ax = clamp(hit.x * 100 + 180, 20, 340); };
gl.addEventListener('pointerdown', e => { e.preventDefault(); try { gl.setPointerCapture(e.pointerId); } catch { } held = true; aim(e); api.onpress?.(); });
gl.addEventListener('pointermove', e => { if (held || e.pointerType === 'mouse') aim(e); });
for (const n of ['pointerup', 'pointercancel']) gl.addEventListener(n, () => { held = false; });
gl.addEventListener('contextmenu', e => e.preventDefault()); gl.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
addEventListener('keydown', e => { if (!shown || paused) return; if (e.code === 'Space' && G && !G.done) { e.preventDefault(); held = true; } if (e.code === 'ArrowLeft') ax = clamp(ax - 14, 20, 340); if (e.code === 'ArrowRight') ax = clamp(ax + 14, 20, 340); });
addEventListener('keyup', e => { if (e.code === 'Space') held = false; });

/* ---------- one year ---------- */
let paused = false, leave = false, short = 1;
let G = null, W = 0, warp = 1, wT = 1, zoomT = 0, freeze = 0, trauma = 0, punch = 0, zoom = 0, focus = [0, 0], feverK = 0, clock = 0, force = 0, ovS = 0, stage = 0, life = { stars: 0, combo: 0, best: 0, n4: 0, n5: 0, slowN: 0 };
const shake = k => { trauma = Math.min(1, trauma + k * calm); }, bump = (e, k = 1.25) => e.animate([{ transform: `scale(${k})` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
$('#sk').innerHTML = SK.map(s => `<div><i style="background:${s[1]}"></i><span>${s[0]}</span><b>0</b></div>`).join(''); $('#pg').innerHTML = Array.from({ length: 19 }, (_, i) => `<i${ENDS.includes(i) ? ' class="g"' : ''}></i>`).join(''); const skE = [...$('#sk').children];
let st = [0, 0, 0, 0, 0, 0, 0, 0]; const ovr = () => st.reduce((a, b) => a + b, 0) / 8, dot = (i, c) => { const e = $('#pg').children[i]; if (!e) return; e.classList.remove('on', 'fv'); if (c) e.classList.add(c); };
const bar = i => { const v = st[i], e = skE[i]; e.children[2].textContent = v; e.children[0].style.height = Math.min(100, v) + '%'; e.classList.toggle('mx', v > 99); };
const stars = () => { const n = G && G.Y ? G.Y.need : 3; [...$('#st').children].forEach((e, i) => { e.classList.toggle('on', i < life.stars); e.hidden = i >= n; }); };
const missing = () => { const l = G && G.Y && G.Y.line; return l ? Math.max(0, Math.ceil((l.at - .5) * 8) - st.reduce((a, b) => a + b, 0)) : 0; };
// Y: { st, yi (0..18), label, stage (0..4), sk, F, grow, V, money, need, board, last, line: { at, to } | null, gx, gn, gl (the gauge: points in it, its size, times filled) }
// 今日の挑戦 also gives log: the balls let go so far as [x, w], added to here, and onball(), called after each
let court = null; const RED = col(0xc81e08), wantF = col(0xc81e08);
function lay(Y) {
  court = Y.look || null; wantF.set(court && court.frame || 0xc81e08);
  const b = H.board(Y.seed ? H.rng(Y.seed) : rnd, Y.board); VN = Y.V; stage = Y.stage; G = { Y, b, F: Y.F, n: Y.sk.length, sk: Y.sk, rel: 0, nt: W + .17, up: false, zero: 0, end: 0, clutch: 0, balls: [], done: false, gain: [0, 0, 0, 0, 0, 0, 0, 0], top: [0, 0, 0, 0, 0, 0, 0, 0], hits: 0, n4: 0, n5: 0, rxs: [] }; guard2.visible = false;
  b.slots.forEach((q, i) => {
    const h = hoops[i], r = (q.x1 - q.x0) / 200 - .03; h.r = r; h.g.position.set(X(q.x), Y3(RIM), .17); { const q = hoopG(r); h.rim.geometry = q.rim; h.net.geometry = q.net; } h.num.position.set(0, -.49, .3); h.pop = -i * .025; h.sw = 0; hoopLook(h, q.l);
    if (q.l === 5) { const m = G.rxs.length ? guard2 : guard; m.visible = true; m.position.set(X(q.x), Y3(RIM - H.GY), .17); guard.r0 = b.gr / 6; G.rxs.push(q.x); G.rx = q.x; } if (i) put(posts, i - 1, X(q.x0), Y3(RIM), .17);
  }); posts.instanceMatrix.needsUpdate = true;
  gates.forEach((g, i) => { g.scale.x = b.gates[i] ? b.gates[i].w / 56 : 1; if (g.tx) { g.tx.userData.k = 1 / g.scale.x; dress(g.tx, b.tri ? 'x3' : 'x2', .2); } g.visible = !!b.gates[i]; if (b.gates[i]) g.position.set(X(b.gates[i].x), Y3(b.gates[i].y), 0); }); const p = PINS[b.star]; star.position.set(X(p[0]), Y3(p[1]), .24);
  PINS.forEach((q, i) => put(pins, i, X(q[0]), Y3(q[1]), 0, i === b.star ? .001 : 1)); pins.instanceMatrix.needsUpdate = true;
}
function year(Y) {
  st = Y.st.slice(); lay(Y); skE.forEach((_, i) => bar(i)); if (Y.yi === 0) ovS = ovr(); S.fv = Y.F ? 1 : 0; S.play = 1; S.key = Y.stage;
  if (Y.grow) { title('grow', { d: .7, rays: 1 }); S.file('fan_gold', .7, 1.1, 1); shake(.4); boom(0xff60d0, .3); G.nt = W + .75; }
  if (Y.gn) { $('#gg').hidden = false; $('#gg').classList.remove('full'); $('#gc').textContent = ''; $('#gb').style.width = Y.gx / Y.gn * 100 + '%'; } else $('#gg').hidden = true;
  if (Y.gear !== life.gear) { life.gear = Y.gear; $('#gr').innerHTML = (Y.gear || '').split(' ').filter(Boolean).map(k => `<img src="img/gear/${k}.webp" alt="" width="30" height="30">`).join(''); size(); }
  $('#yr').textContent = Y.label; bump($('#yr'), 1.3); for (let i = 0; i < 19; i++) if (i >= Y.yi) dot(i, i === Y.yi ? Y.F ? 'fv' : 'on' : ''); stars();
  if (Y.log && Y.log.length) recall(Y.log);
  return new Promise((r, no) => { G.res = r; G.no = no; if (leave) { leave = false; G.done = true; no(quitErr()); } });
}
const golden = i => i >= G.n - (G.Y.mn || 1);
// the i-th ball of the year let go at x at the time w: its path (and its twins'); the same x and w fall the same way in 今日の挑戦
function pour(i, x, w, single) {
  const sd = G.Y.seed; let all = H.drop(G.b, x, sd ? H.rng(sd * 31 + i + 1) : rnd, null, w), twin = false;
  if (G.Y.spl && !single) { const sr = sd ? H.rng(sd * 67 + i + 1) : rnd; if (sr() < G.Y.spl) { twin = true; all = all.concat(H.drop(G.b, x + (sr() < .5 ? -9 : 9), sr, null, w)); } }
  return { all, twin };
}
// 今日の挑戦 taken up again in the middle of a year: the balls already let go ([x, w], ...) count where they fell, and only the rest is poured
function recall(log) {
  const q = []; let end = W;
  log.slice(0, G.n).forEach(([x, w], i) => { G.rel = i + 1; end = Math.max(end, w); for (const p of pour(i, x, w).all) { for (const h of p.hits) if (h.kind === 'star') q.push([w + h.t]); q.push([w + p.t1, p.slot, G.sk[i], golden(i)]); } });
  for (const [, slot, k, m] of q.sort((a, b) => a[0] - b[0])) {
    if (slot === undefined) { if (++life.stars >= G.Y.need) { life.stars = 0; if (!G.up) { G.up = true; hoops.forEach(h => hoopLook(h, H.up(h.l))); } } continue; }
    const l = hoops[slot].l, v = VN[l] * (m ? G.Y.money : 1); G.hits++; G.top[k] = Math.max(G.top[k], l); st[k] += v; G.gain[k] += v; if (v) gaugeUp(v);
    if (l) { life.combo++; life.best = Math.max(life.best, life.combo); G.cmax = Math.max(G.cmax || 0, life.combo); } else { life.combo = 0; G.zero++; }
    if (l === 4) { G.n4++; life.n4++; } if (l === 5) { G.n5++; life.n5++; }
  }
  W = end; G.nt = W + .4; skE.forEach((_, i) => bar(i)); ovS = ovr(); stars();
}
function release() {
  if (G.Y.last && G.rel === G.n - 1 && !G.clutch) { // wait for the others only when it can still matter
    const miss = missing(), can = miss > 0 && miss <= G.Y.V[5] * G.Y.money + 12; if (can && G.balls.some(b => !b.done)) return; G.clutch = -1;
    if (miss > 0 && miss <= G.Y.V[5] * G.Y.money) { G.clutch = miss; title('last', { p: 1, d: .5 }); bq = []; S.file('kyuin', .5, .8, 1); S.kick(); shake(.25); G.nt = W + .75; return; }
  }
  const i = G.rel++, m = golden(i), k = G.sk[i], d = pour(i, axS, W, force); let all = d.all; if (d.twin) { spark(X(axS), Y3(34), .3, 14, 0x9fe8ff, 1.8, 0, .08, .35); S.file('coin', .25, 1.5); }
  if (G.Y.log) { G.Y.log.push([axS, W]); G.Y.onball?.(); }
  if (force) { for (let q = 0; q < 6000; q++) { all = H.drop(G.b, G.rx + (rnd() - .5) * 90, rnd, null, W); if (all.some(p => G.b.slots[p.slot].l === force)) break; } force = 0; } // tests only
  all.forEach(p => G.balls.push({ p, t0: W, k, m, h: 0, q: new THREE.Quaternion() })); G.nt = W + (G.F ? RULE.feverGap : RULE.gap); noz.k = 1; if (m) S.file('hint', .35);
}
function land(b) {
  const h = hoops[b.p.slot], l = h.l, mul = b.m ? G.Y.money : 1, v = VN[l] * mul, x = h.g.position.x, y = Y3(RIM), c = SK[b.k][1], cb = $('#cb');
  b.done = W; h.sw = 1; G.hits++; G.top[b.k] = Math.max(G.top[b.k], l); if (l) { life.combo++; life.best = Math.max(life.best, life.combo); G.cmax = Math.max(G.cmax || 0, life.combo); } else { life.combo = 0; G.zero++; }
  if (v) { const was = st[b.k]; st[b.k] += v; G.gain[b.k] += v; gauge(v); if (was < 100 && st[b.k] > 99 && !life.lim) { life.lim = 1; title('lim', { d: .8, rays: 1 }); S.file('kakutei', .6, 1, 1); shake(.5); } bar(b.k); bump(skE[b.k], 1 + Math.min(.45, .1 + v * .03)); }
  S.land(l, life.combo); if (life.combo > 2) { cb.textContent = life.combo + ' コンボ'; cb.style.opacity = 1; bump(cb, 1.4); } else cb.style.opacity = 0;
  if (l) {
    pop(`p${l}_${v}`, x, y + .2, [0, .2, .25, .33, .5, .8][l] * (mul > 1 ? 1.25 : 1));
    spark(x, y - .1, .3, [0, 5, 9, 16, 46, 200][l], l > 3 ? HC[4] : c, [0, 1.2, 1.6, 2.2, 4, 7][l], 1.2, l > 3 ? .11 : .07, l > 3 ? .9 : .45); if (l > 1) ring(x, y, l > 3 ? 0xffc040 : c, l > 2 ? 1 : .55);
  }
  if (l === 3) { shake(.12); punch = Math.max(punch, .25); }
  if (l === 4) { G.n4++; life.n4++; S.file('fan_gold', .55, 1, 1); S.kick(); navigator.vibrate?.(35); shake(.42); punch = 1; boom(0xffb020, .22); coins(x, y, 34, true, 5); if (b.m || life.n4 % 4 === 1) title('gd', { d: .55 }); }
  if (l === 5) {
    life.n5++; const first = !G.F && !G.n5; G.n5++; title('rb', { p: 1, d: 1, rays: 1 }); bq = first ? [{ n: 'fv', d: .8, y: .35, w: .86, rays: 1, t: 0 }] : []; G.hit5 = 1;
    freeze = .16; S.slow(false); S.file('fan_rb', .9, 1, 1); S.file('kakutei', .5, 1, 1); S.file('boom', .8, 1, 1); S.file('crowd', .7, 1, 1); S.kick(1); shake(1); punch = 2.2; boom(0xffffff, .6); navigator.vibrate?.([60, 40, 160]); coins(x, y, 150, false, 7.5);
    for (let i = 0; i < 3; i++) setTimeout(() => ring(x, y, [0xff5a36, 0xffe24a, 0x3fa2ff][i], 4.5, .8), i * 90); for (const q of SK) spark(x, y, .4, 24, q[1], 8, 2, .12, 1.1);
  }
}
// ギア: the gauge under the skills fills with what the hoops pay
function gaugeUp(v) { const Y = G.Y; if (!Y.gn) return 0; Y.gx += v; let up = 0; while (Y.gx >= Y.gn) { Y.gx -= Y.gn; Y.gn = window.HoopGear.need(++Y.gl); up++; } $('#gb').style.width = Math.min(100, Y.gx / Y.gn * 100) + '%'; if (up) { G.lv = (G.lv || 0) + up; $('#gc').textContent = '×' + G.lv; $('#gg').classList.add('full'); } return up; }
function gauge(v) { if (gaugeUp(v)) { title('gear', { d: .55, y: .05, w: .5 }); S.file('kyuin', .6, 1.2, 1); S.kick(.7); shake(.2); bump($('#gg'), 1.12); } }
function starHit(x, y) {
  life.stars++; S.file('star', .5, 1 + life.stars * .12, 1); spark(X(x), Y3(y), .35, 26, 0xffd23c, 2.6, .5, .09, .5); ring(X(x), Y3(y), 0xffd23c, .9); star.k = 1;
  if (life.stars >= G.Y.need) {
    life.stars = 0; if (!G.up) {
      G.up = true; title('up', { d: .6, y: .1 }); S.file('kyuin', .7, 1, 1); shake(.3); punch = .8; const g = G;
      hoops.forEach((h, i) => { const l = H.up(h.l); if (l !== h.l) { h.l = l; setTimeout(() => { if (G !== g) return; hoopLook(h, l); h.pop = 0; spark(h.g.position.x, Y3(RIM), .3, 12, HC[l], 2, 1); ring(h.g.position.x, Y3(RIM), HC[l], .6, .3); }, i * 28); } });
    }
  }
  stars(); bump($('#st'), 1.4);
}

// 中断: the board stands still under its own two buttons
const quitErr = () => Object.assign(new Error('left'), { left: 1 });
function finish() { const g = G; g.done = true; S.fv = 0; g.res({ gain: g.gain, top: g.top, miss: g.zero, balls: g.hits, up: g.up, gold: g.n4, rainbow: g.n5, combo: life.best, cy: G.cmax || 0, st: st.slice() }); }

/* ---------- one frame ---------- */
const qd = new THREE.Quaternion(), axv = new THREE.Vector3(), M4 = new THREE.Matrix4(), pos = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1); let slowOn = 0, bobA = 0;
function at(b, T) { const f = Math.max(0, (T - b.t0 - b.p.t0) * 120), a = b.p.path, n = a.length / 2 - 1; if (f >= n) return [a[n * 2], a[n * 2 + 1] + (f - n) * 4.6]; const i = Math.floor(f), k = f - i; return [lerp(a[i * 2], a[i * 2 + 2], k), lerp(a[i * 2 + 1], a[i * 2 + 3], k)]; }
function touch(b, q) {
  if (q.kind === 'pin') { pinHot[q.id] = 1; S.pin(PINS[q.id][2] + (b.k & 1), q.v); if (q.v > 170) spark(X(q.x), Y3(q.y), .3, 3, SK[b.k][1], .9, 0, .05, .22); b.zv = .9; }
  else if (q.kind === 'star') { pinHot[q.id] = 1; S.pin(8, q.v); starHit(q.x, q.y); }
  else if (q.kind === 'gate') { S.file('coin', .32, 1.15); gates[q.id].k = 1; spark(X(q.x), Y3(q.y), .3, 18, 0xffb030, 2.2, .4, .08, .4); ring(X(q.x), Y3(q.y), 0xffb030, .6, .3); }
  else if (q.kind === 'rub') { const h = hoops[q.id]; h.sw = 1; S.file('bounce1', .7, .8); S.kick(.35); spark(X(q.x), Y3(q.y), .3, 16, 0xff5fc0, 2.4, 1.4, .08, .4); ring(X(q.x), Y3(q.y), 0xff5fc0, .7, .3); }
  else { S.pin(8, q.v); if (q.kind === 'guard') { S.file('bounce1', .4, 1.5); guard.k = 1; shake(.08); } }
}
function play(real, dt) { // the game itself: pour, follow the balls, score them, turn the year; returns where they are and whether to slow down
  const o = { x: 0, y: 0, n: 0, want: 0 }; if (!G || G.done) return o;
  if (held && G.rel < G.n && W >= G.nt) release();
  for (const b of G.balls) {
    const T = W - b.t0; if (T < b.p.t0) continue;
    for (; b.h < b.p.hits.length && b.p.hits[b.h].t <= T; b.h++) touch(b, b.p.hits[b.h]);
    if (!b.done && T >= b.p.t1) land(b);
    if (!b.done) { const [x, y] = at(b, W); o.x += X(x); o.y += Y3(y); o.n++; const win = G.b.slots[b.p.slot].l === 5, rx = G.rxs.length > 1 && Math.abs(x - G.rxs[0]) < Math.abs(x - G.rxs[1]) ? G.rxs[0] : G.rxs[G.rxs.length - 1]; if (y > RIM - 74 && Math.abs(x - rx) < 30 && (win || (b.p.near && (b.slow ??= life.slowN++ % 3 === 0)))) { o.want = Math.max(o.want, win ? 2 : 1); G.rx = rx; } else if (G.clutch > 0 && b.m && !b.p.split && y > 96) { o.want = Math.max(o.want, 3); o.fx = X(x); o.fy = Y3(y); } }
  }
  G.balls = G.balls.filter(b => !(b.done && W - b.done > .16));
  if (G.rel >= G.n && !G.end && G.balls.every(b => b.done)) { G.end = W + (G.hit5 ? .75 : .02); G.hit5 = 0; if (!G.zero) { title('full', { d: .5 }); S.file('coin', .5, 1, 1); } }
  if (G.end && W >= G.end) finish();
  return o;
}
function tick(real) {
  clock += real; let dt = real; if (freeze > 0) { freeze -= real; dt = real * .03; } warp += (wT - warp) * Math.min(1, real * (wT < warp ? 22 : 9)); dt *= warp * 1.08 * (G && G.Y.rate || 1); W += dt; axS += (ax - axS) * Math.min(1, real * 28);
  const o = play(real, dt), want = o.want;
  if (want && !slowOn) { slowOn = want; S.slow(true, want === 3 ? 2 : want > 1 ? .95 : .7); } else if (!want && slowOn) { if (slowOn === 1) { title('nc', { d: .4, y: -.6, w: .45 }); S.file('miss', .35, 1, 1); } slowOn = 0; S.slow(false); }
  wT = want === 3 ? .5 : want ? .13 : 1; zoomT = want === 3 ? .36 : want ? 1 : 0; zoom += (zoomT - zoom) * Math.min(1, real * (want ? 9 : 5)); if (want === 3) focus = [lerp(focus[0], o.fx, Math.min(1, real * 9)), lerp(focus[1], lerp(o.fy, -1.7, .55), Math.min(1, real * 9))]; else if (want) focus = [X(G.rx), Y3(RIM - 8)];
  /* balls and trails */
  let bi = 0, mi = 0, si = PINS.length, ti = 0;
  if (G) for (const b of G.balls) {
    if (W - b.t0 < b.p.t0) continue; const [x, y] = at(b, W), vx = x - (b.x ?? x), vy = y - (b.y ?? y); b.x = x; b.y = y;
    b.zv = ((b.zv || 0) - (b.z || 0) * 60 * dt) * Math.max(0, 1 - 6 * dt); b.z = clamp((b.z || 0) + b.zv * dt, -.05, .1);
    axv.set(vy, vx, 0); const d = axv.length(); if (d > .001) { qd.setFromAxisAngle(axv.divideScalar(d), d / 13); b.q.premultiply(qd); }
    const px = X(x), py = Y3(y), sc = b.done ? clamp(1 - (W - b.done) / .16, 0, 1) ** .4 : 1; pos.set(px, py, .17 + b.z); M4.compose(pos, b.q, ONE).scale(axv.setScalar(Math.max(.001, sc)));
    if (b.m) { if (mi < 8) bM.setMatrixAt(mi++, M4); } else if (bi < MAXB) bN.setMatrixAt(bi++, M4); if (si < PINS.length + 64) put(shad, si++, px + .07, py - .1, .008, sc);
    C.set(b.m ? 0xffb020 : SK[b.k][1]);
    for (let j = 0; j < TR && ti < tn; j++, ti++) { const [tx, ty] = at(b, Math.max(b.t0 + b.p.t0, W - (j + 1) * .011)), f = (1 - j / TR) ** 1.6 * (b.m ? 1.5 : .8) * sc; tp[ti * 3] = X(tx); tp[ti * 3 + 1] = Y3(ty); tp[ti * 3 + 2] = .12; tc[ti * 3] = C.r * f; tc[ti * 3 + 1] = C.g * f; tc[ti * 3 + 2] = C.b * f; ts[ti] = .2 * (1 - j / TR * .6); }
  }
  bN.count = bi; bM.count = mi; bN.instanceMatrix.needsUpdate = bM.instanceMatrix.needsUpdate = true; shad.count = si; shad.instanceMatrix.needsUpdate = true; tg.setDrawRange(0, ti); for (const k of ['position', 'tint', 'size']) tg.attributes[k].needsUpdate = true;
  /* pins, bulbs, board */
  for (let i = 0; i < PINS.length; i++) { pinHot[i] *= Math.exp(-real * 9); const k = pinHot[i]; pins.setColorAt(i, C.setRGB(1 + k * 4, 1 + k * 3, 1 + k * 1.6)); } pins.instanceColor.needsUpdate = true;
  const F = G && G.F ? 1 : 0, bt = S.beatPos(); feverK += (F - feverK) * Math.min(1, real * 5);
  for (let i = 0; i < BULB.length; i++) { const w = (Math.sin(i * .56 - clock * (F ? 13 : 5)) + 1) / 2, e = .35 + w * w * (2 + zoom); if (feverK > .5) C.setHSL((i / BULB.length * 2 + clock * .9) % 1, 1, .5).multiplyScalar(.5 + e * 1.4); else C.setRGB(1.3 * e, .8 * e, .34 * e); bulbs.setColorAt(i, C); } bulbs.instanceColor.needsUpdate = true;
  HOT.setHSL((.86 + Math.sin(clock * 1.3) * .1) % 1, 1, .42); TEAL.lerp(C.set(court && court.board || TINT[stage]), Math.min(1, real * 3)); frameM.color.lerp(wantF, Math.min(1, real * 4)); if (court && court.board) C.set(TINT[stage]), TEAL.lerp(C, .012); boardM.color.copy(TEAL).lerp(HOT, feverK); boardM.emissive.copy(boardM.color); boardM.emissiveIntensity = .55 + feverK * .7 * (1 - bt) ** 2 - zoom * .3; back.material.color.setScalar(1 + feverK * 1.2 - zoom * .6); fill.color.setHSL(feverK > .5 ? (clock * .5) % 1 : .05, 1, .6); fill.intensity = 4 + feverK * 7;
  /* star, gate, guard, hoops */
  if (G && G.b.env && G.b.env.mv) gates.forEach((g, i) => { if (G.b.gates[i]) g.position.x = X(H.gateX(G.b, G.b.gates[i], W)); });
  wind(real, dt);
  star.k = (star.k || 0) * Math.exp(-real * 6); star.rotation.y = Math.sin(clock * 2.6) * .7; star.scale.setScalar(1 + star.k * 1.1 + Math.sin(clock * 5) * .06); starM.emissiveIntensity = 1 + star.k * 7;
  for (const g of gates) { g.k *= Math.exp(-real * 7); if (g.tx) { const q = .2 * (1 + g.k * .7 + Math.sin(clock * 6) * .05); g.tx.scale.set(q * g.tx.userData.a * (g.tx.userData.k || 1), q, 1); } g.gl.material.opacity = .45 + g.k * .9; }
  guard.k = (guard.k || 0) * Math.exp(-real * 8); guard.scale.setScalar((guard.r0 || 1) * (1 + guard.k * .5)); guard2.scale.copy(guard.scale); guard.material.emissive.setHSL((clock * .6) % 1, 1, .55); guard.material.emissiveIntensity = .8 + guard.k * 5;
  for (const h of hoops) {
    if (h.pop < 1) h.pop = Math.min(1, h.pop + real * 4.2); const k = clamp(h.pop, 0, 1) - 1, w = Math.sin(h.sw * 16) * h.sw; h.g.scale.setScalar(Math.max(.001, 1 + 2.4 * k ** 3 + 1.4 * k ** 2)); h.sw *= Math.exp(-real * 5);
    if (h.r) h.net.scale.set(1 - w * .35, 1 + w * .4, 1 - w * .35); if (h.nh) { const q = h.nh * (1 + h.sw * .7 + (h.l > 3 ? Math.sin(clock * 6) * .06 : 0)); h.num.scale.set(q * h.num.userData.a, q, 1); }
    if (h.l === 5) { h.rm.color.setHSL((clock * .7) % 1, 1, .55); h.rm.emissive.copy(h.rm.color); h.gl.material.color.copy(h.rm.color); }
    h.gl.scale.setScalar((h.r || .2) * 4.6 * (1 + h.sw + (h.l > 3 ? .12 * Math.sin(clock * 7) : 0))); h.rm.emissiveIntensity = [0, .1, .35, .7, 1.4, 2.2][h.l] + h.sw * 3;
  }
  bits(real, dt); letters(real); camera(real, o, bt); board();
}
// the side wind, as streaks across the board
const WN = 22, streaks = Array.from({ length: WN }, () => { const m = glow(0xbfe0ff, 1, 0, 0, .3, machine); m.scale.set(.5, .016, 1); m.visible = false; m.p = [rnd() * 3.4 - 1.7, rnd() * 4.6 - 2.1, .6 + rnd() * .8]; return m; });
function wind(real, dt) { const w = G && G.b.env ? G.b.env.wind : 0; for (const m of streaks) { m.visible = !!w; if (!w) continue; m.p[0] += Math.sign(w) * m.p[2] * dt * 3.4; if (Math.abs(m.p[0]) > 1.75) m.p[0] = -Math.sign(w) * 1.74; m.position.set(m.p[0], m.p[1], .34); m.material.opacity = .5 * (1 - (m.p[0] / 1.75) ** 2); } $('#wd').textContent = w ? (w > 0 ? '風 →' : '← 風') : ''; }
function bits(real, dt) {
  for (let i = 0; i < PN; i++) if (pl[i] > 0) { pl[i] -= dt; const k = Math.max(0, pl[i] / pm[i]), j = i * 3; pv[j + 1] -= 5 * dt; for (let q = 0; q < 3; q++) { pp[j + q] += pv[j + q] * dt; pc[j + q] = pb[j + q] * k; } if (!k) ps[i] = 0; }
  for (const k of ['position', 'tint', 'size']) pg.attributes[k].needsUpdate = true;
  cd.forEach((c, i) => {
    if (c.t > 0) { c.t -= dt; c.vy -= 9.5 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.r[0] += c.w[0] * dt; c.r[1] += c.w[1] * dt; dm.position.set(c.x, c.y, c.z); dm.rotation.set(c.r[0], c.r[1], 0); dm.scale.setScalar(clamp(c.t * 3, .0001, 1)); } else dm.scale.setScalar(.0001);
    dm.updateMatrix(); conf.setMatrixAt(i, dm.matrix);
  }); conf.instanceMatrix.needsUpdate = true;
  for (const r of rings) if (r.visible) { r.t += real / r.d; if (r.t >= 1) r.visible = false; else { r.scale.setScalar(.05 + r.s * (1 - (1 - r.t) ** 3)); r.material.opacity = (1 - r.t) * .9; } }
  for (const m of pops) if (m.visible) { m.t += real; const k = m.t / .75; if (k >= 1) { m.visible = false; continue; } const s = m.h * (m.t < .09 ? .4 + m.t / .09 * .95 : 1 + .35 * Math.exp(-(m.t - .09) * 16)); m.scale.set(s * m.userData.a, s, 1); m.position.set(m.x, m.y + .62 * (1 - (1 - k) ** 2.4), .55); m.material.opacity = k > .7 ? (1 - k) / .3 : 1; }
}
function letters(real) {
  const vh = 10 * Math.tan(cam.fov * PI / 360), vw = Math.min(vh * cam.aspect, 2.1); let on = 0;
  if (bg) {
    bg.t += real; const t = bg.t; dress(big, bg.n, 1); const w = vw * bg.w, s = t < .11 ? lerp(3.4, 1, (t / .11) ** 2) : 1 + .13 * Math.exp(-(t - .11) * 13) * Math.cos((t - .11) * 40) + t * .03;
    big.visible = true; big.scale.set(w * s, w / big.userData.a * s, 1); big.position.set(0, bg.y * vh / 2.7, .01); big.rotation.z = -.05 + .02 * Math.sin(t * 9); big.material.opacity = t < .05 ? t / .05 : clamp(1 - (t - bg.d) / .16, 0, 1);
    if (!bg.hit && t > .11) { bg.hit = 1; shake(.3); S.kick(.6); } rays.position.y = big.position.y; if (bg.rays) { rays.material.color.setHSL((clock * .5) % 1, .8, .5); if (t < bg.d) on = .55; }
    if (t >= bg.d + .16) { bg = bq.shift() || null; if (!bg) big.visible = false; }
  }
  rays.material.opacity = lerp(rays.material.opacity, on, Math.min(1, real * 10)); rays.visible = rays.material.opacity > .01; rays.rotation.z = clock * .5; flK *= Math.exp(-real * 12); flash.material.opacity = flK; flash.visible = flK > .01;
}
function camera(real, o, bt) {
  noz.k = (noz.k || 0) * Math.exp(-real * 14); noz.position.set(X(axS), Y3(24) - noz.k * .05, 0); beam.position.x = X(axS); beam.position.y = Y3(34) - 2.05; beam.material.opacity = held ? .5 : .28; noz.visible = beam.visible = !!G;
  trauma = Math.max(0, trauma - real * 1.7); punch *= Math.exp(-real * 6);
  const sh = trauma * trauma * .16, n = (a, b) => Math.sin(clock * a + b) * .6 + Math.sin(clock * a * 1.73 + b * 2) * .4, fy = o.n ? o.y / o.n * .02 : 0, bob = feverK * (1 - bt) ** 3 * .09 * calm;
  bobA = lerp(bobA, o.n ? o.x / o.n * .1 : 0, Math.min(1, real * 5)); const z = zoom * zoom * (3 - 2 * zoom), D = dist * lerp(1, .4, z) - punch * .32 - bob, tx = lerp(bobA, focus[0] * .85, z), ty = lerp(offY + fy, focus[1] + .35 + offY * .3, z);
  cam.position.set(tx + n(47, 1) * sh + bobA * 1.6 + Math.sin(clock * .5) * .12, ty + lerp(.55, .95, z) + n(53, 4) * sh, D); cam.lookAt(tx, ty, .1); cam.rotation.z += n(41, 7) * sh * .25 + z * .05 * Math.sign(focus[0] || 1);
  aimCam.aspect = cam.aspect; aimCam.position.set(0, offY + .55, dist); aimCam.lookAt(0, offY, .1); aimCam.updateProjectionMatrix(); aimCam.updateMatrixWorld(); ptM.uniforms.k.value = innerHeight * pr / (2 * Math.tan(cam.fov * PI / 360));
}
function board() {
  if (!G) return; const o = ovr(), Y = G.Y, d = Y.line ? Y.line.at - Math.round(o) : 0; ovS += (o - ovS) * .2; const t = String(Math.round(ovS)), cl = !G.done && G.clutch > 0 ? `+${Math.ceil(G.clutch / Y.money)} 以上のリングで${Y.line.to}` : '', s = Y.score != null ? `スコア ${Y.score + G.gain.reduce((a, b) => a + b, 0)}` : !Y.line ? '最後の舞台' : d > 0 ? `${Y.line.nm}まであと${d}` : `${Y.line.nm}に届いた`;
  if ($('#cl').textContent !== cl) { $('#cl').textContent = cl; if (cl) bump($('#cl'), 1.5); }
  if ($('#on').textContent !== t) { $('#ov').classList.toggle('w3', t.length > 2); $('#on').textContent = t; bump($('#ov'), 1.08); } if ($('#ln').textContent !== s) $('#ln').textContent = s;
}
// a slow phone first loses sharpness, then the bloom
// nobody is pressing and balls are waiting: after a moment, say how to play (sooner for someone who never has)
let idle = 0, played = false; const hint = real => { const w = !!G && !G.done && !held && G.rel < G.n; if (held) played = true; idle = w ? idle + real : 0; const on = w && idle > (played ? 4 : .9); if ($('#ht').hidden === on) $('#ht').hidden = !on; };
// Picture quality. A slow picture is first tried once at the lowest setting: when that is no faster, the phone itself holds the frame rate
// (iPhone 省電力モード gives 30 a second) and the full picture stays; otherwise it steps down only as far as it helps. Before v2.0.4 such a
// phone was led to the roughest picture for nothing. The edges stay smoothed at every setting: only the glow and the resolution go
const PR0 = pr, QL = [[2, 1], [1.5, 1], [1.5, 0], [1.25, 0], [1, 0]], Q = { ms: 0, step: 0, probe: 0, from: 0, goal: 21, lock: false };
let last = 0, acc = 0, fr = 0, bad = 0, useB = true;
function quality(n) { Q.step = n; pr = Math.min(PR0, QL[n][0]); useB = bloom.enabled = !!QL[n][1]; size(); acc = 0; fr = -8; }
function judge() {
  Q.ms = acc * 1000 / fr; acc = fr = 0;
  if (Q.probe) { Q.probe = 0; if (Q.ms > Q.from * .85) { Q.lock = true; quality(0); } else { Q.goal = Math.max(21, Q.ms * 1.12); quality(1); } return; }
  bad = !Q.lock && !document.hidden && G && G.Y.yi > 0 && Q.ms > Q.goal ? bad + 1 : 0;
  if (bad > 1 && Q.step < 4) { bad = 0; if (Q.step) quality(Q.step + 1); else { Q.probe = 1; Q.from = Q.ms; quality(4); } }
}
function frame(now) {
  if (!shown) { last = 0; return; } requestAnimationFrame(frame); if (!last) last = now - 16; if (paused) { last = now; return; } const real = clamp((now - last) / 1000, .001, .05); last = now; tick(real); hint(real); comp.render();
  if (fr >= 0) acc += real; if (++fr === (Q.probe ? 24 : 50)) judge();
}
/* ---------- what the game calls ---------- */
const PLAIN = { st: [10, 10, 10, 10, 10, 10, 10, 10], yi: 0, label: '小1', stage: 0, sk: [0, 1, 2, 3, 4, 5, 6, 7], F: false, V: [0, 1, 2, 3, 6, 15], money: 2, need: 3, board: {}, last: false, line: null };
const sleep = ms => new Promise(r => setTimeout(r, ms));
// the time of a word on the screen: it stands still with 中断, and ホームに戻る ends it at once
const rest = ms => new Promise((r, no) => { let t = 0, l = performance.now(); const id = setInterval(() => { const n = performance.now(); if (!paused) t += n - l; l = n; if (leave) { leave = false; clearInterval(id); no(quitErr()); } else if (t >= ms) { clearInterval(id); r(); } }, 16); });
// a word over the board between two years: the next school, holding on, giving up, the talent of this life
const MOMENT = { ms: [1, 650], hs: [2, 800], col: [3, 950], nba: [4, 1100], stay: [0, 700], quit: [0, 900], tal5: [2, 950], tal6: [3, 1050] };
const api = {
  ready: load.then(async () => {
    for (const g of gates) { g.tx = flat('x2', .2, .3, g); g.tx.position.y = .13; g.tx.renderOrder = 5; }
    size(); lay(PLAIN); G.done = true;
    for (const o of [big, rays, flash, noz, beam, ...rings, ...pops]) o.visible = true; dress(big, 'rb', 1); await breath();
    try { // the shaders are built in the background, for the target the board is really drawn to, then the glow's own
      const quads = new THREE.Scene(), geo = new THREE.PlaneGeometry(1, 1), soft = [bloom.materialHighPassFilter, ...bloom.separableBlurMaterials, bloom.compositeMaterial, bloom.blendMaterial].filter(Boolean); soft.forEach(m => quads.add(new THREE.Mesh(geo, m)));
      R.setRenderTarget(comp.readBuffer); const a = R.compileAsync(scene, cam), b = R.compileAsync(quads, cam); R.setRenderTarget(null); await Promise.race([Promise.all([a, b]), sleep(6000)]);
    } catch { } await breath(); comp.render(); for (const o of [big, rays, flash, ...rings, ...pops]) o.visible = false; // build every shader before the first ball
    return api;
  }),
  onpress: null, get on() { return shown; }, get top() { return $('#hud').offsetHeight; },
  // a new life, or the same one taken up again
  begin(o) { leave = false; if (!o.resume) { life = { stars: 0, combo: 0, best: 0, n4: 0, n5: 0, slowN: 0 }; for (let i = 0; i < 19; i++) dot(i); $('#cb').style.opacity = 0; } if (o.carry) Object.assign(life, o.carry); calm = o.calm ? .25 : 1; flashy = o.flash ? .3 : 1; short = o.short ? .6 : 1; api.talent(o.talent); st = o.st.slice(); skE.forEach((_, i) => bar(i)); ovS = ovr(); bg = null; bq = []; big.visible = false; $('#fc').src = o.face || ''; $('#fc').hidden = !o.face; },
  talent(t) { $('#ta').textContent = '素質' + t; $('#ta').dataset.t = t; },
  show() { if (shown) return; shown = true; root.hidden = false; size(); last = 0; requestAnimationFrame(frame); },
  pause() { if (!shown || paused) return; paused = true; held = false; S.play = 0; $('#ps').hidden = false; }, resume() { paused = false; S.play = 1; $('#ps').hidden = true; },
  // back home: the year, or the word between two years, ends here and says so to the game
  quit() { api.resume(); S.play = 0; if (G && !G.done) { G.done = true; G.no(quitErr()); } else leave = true; },
  get carry() { const { stars, combo, best } = life; return { stars, combo, best }; },
  get paused() { return paused; },
  hide() { paused = false; $('#ps').hidden = true; shown = false; held = false; root.hidden = true; S.play = 0; S.fv = 0; R.setSize(4, 4, false); comp.setSize(4, 4); /* v2.7.0: a phone gets the memory of the hidden board back; show() sizes it again */ },
  year,
  // solid: nothing is left to stop or leave (the last word of 今日の挑戦)
  async moment(k, solid) {
    const n = MOMENT[k][0], d = MOMENT[k][1] * short; S.play = 0; if (solid) $('#qt').hidden = true;
    if (k === 'stay' || k === 'quit') { title(k, { p: 1, d: d / 1000 - .1 }); bq = []; S.file(k === 'quit' ? 'miss' : 'impact', .7, 1, 1); shake(.5); }
    else { title(k, { p: 1, d: d / 1000 - .05, rays: n > 1 }); bq = []; S.file(n > 2 ? 'fan_rb' : 'fan_gold', .8, 1, 1); if (n) S.file('crowd', .6, 1, 1); S.kick(1); shake(.3 + n * .15); boom(0xffffff, .1 + n * .1); coins(-1, -1.5, 20 + n * 25, n < 3, 6 + n * .5); coins(1, -1.5, 20 + n * 25, n < 3, 6 + n * .5); }
    try { await rest(d); } finally { $('#qt').hidden = false; }
  },
  qa: { get g() { return G; }, get life() { return life; }, Q, hold: v => { held = v; }, aim: x => { ax = x; }, force: l => { force = l; }, get info() { return { pr, useB, step: Q.step, ms: Q.ms, warp, zoom, slowOn }; } }
};
export default api;
