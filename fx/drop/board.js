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
const HC = [0x56646a, 0xdfe9ec, 0x2a86ff, 0xff3a1c, 0xffb21e, 0xffffff];

/* ---------- renderer ---------- */
if (window.gpuFree) await window.gpuFree(); // index.html: a first context made too early holds the page for seconds
const R = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' });
R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.12;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60);
scene.add(cam); scene.background = col(0x03151b);
function studio() {
  // a small studio for the metal to reflect: soft panels, kept dim enough that a highlight never burns the bloom
  const d = new Uint8Array(64 * 64 * 4); for (let i = 0; i < 4096; i++) { const x = (i % 64 - 31.5) / 31.5, y = ((i >> 6) - 31.5) / 31.5, q = Math.max(0, 1 - Math.hypot(x, y)); d.fill(255 * q * q * (3 - 2 * q), i * 4, i * 4 + 3); d[i * 4 + 3] = 255; } const sf = new THREE.DataTexture(d, 64, 64); sf.magFilter = sf.minFilter = THREE.LinearFilter; sf.needsUpdate = true;
  const p = new THREE.PMREMGenerator(R), e = new THREE.Scene(), pan = (c, k, w, h, x, y, z, soft) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide, map: soft ? sf : null, transparent: !!soft, blending: soft ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !soft })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  e.background = col(0x0a2730); pan(0xfff2dc, 5, 5.4, 3, -4, 6, 5); pan(0xffffff, 3.6, 9, 16, 9, 2, -3, 1); pan(0xff7a34, 1.3, 24, 14, 0, -9, 1, 1); pan(0x39c8e0, 2.6, 9, 14, -9, -2, -2, 1); pan(0xffe2b8, 2, 18, 5, 2, 9, -2, 1);
  scene.environment = p.fromScene(e, .03).texture; scene.environmentIntensity = .9; p.dispose();
}
await new Promise(r => setTimeout(r, 30)); studio(); R.domElement.addEventListener('webglcontextrestored', () => { try { studio(); } catch { } }); // after another app was open the reflections are made again
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), comp = new EffectComposer(R, rt);
const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .42, .35, 1);
bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace('texture2D( tDiffuse, vUv )', 'min( texture2D( tDiffuse, vUv ), vec4( 3.0 ) )');
comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass());
let shown = false, pr = Math.min(devicePixelRatio || 1, 2), dist = 11, offY = 0;
// held sideways the player's numbers stand beside the board (drop.css), so the board gets the whole height
const wide = matchMedia('(orientation:landscape) and (min-aspect-ratio:5/4)');
function size() {
  const w = innerWidth, h = innerHeight, top = wide.matches ? h * .012 : $('#hud').offsetHeight + 4, bot = wide.matches ? h * .012 : h < 600 ? 40 : 50;
  R.setPixelRatio(pr); R.setSize(w, h, false); comp.setPixelRatio(pr); comp.setSize(w, h); bloom.setSize(w * pr / 2, h * pr / 2);
  cam.aspect = w / h; cam.updateProjectionMatrix(); for (const e of skE) e.box = 0;
  const t = 2 * Math.tan(cam.fov * PI / 360);
  dist = Math.max(5.42 / t * h / (h - top - bot), 3.86 / t / cam.aspect); offY = dist * t * (top - bot) / (2 * h);
  { const k = (dist + 9) / (dist - .1), vh = t * (dist + 9) * 1.10, vw = Math.max(vh * cam.aspect, vh * .5629); hallU.uV.value.set(0, offY + .55 - .55 * k, vw, vw / .5629); }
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
// soft spots of light are numbers, not a drawn gradient: iOS dithers a gradient on a canvas, and enlarged that is a field of dots
const soft = (n, f) => { const d = new Uint16Array(n * n * 4), h = THREE.DataUtils.toHalfFloat, one = h(1); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, a = (x + .5) / n * 2 - 1, b = (y + .5) / n * 2 - 1, r = Math.hypot(a, b); d[i] = d[i + 1] = d[i + 2] = one; d[i + 3] = h(r >= 1 ? 0 : f(r, a, b)); } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const glowT = soft(64, k => Math.exp(-k * k * 6) * (1 - k ** 3)), ringT = soft(256, k => k > .99 ? 0 : k > .962 ? (.99 - k) / .028 : k > .55 ? ((k - .55) / .412) ** 9 * .75 + ((k - .55) / .412) ** 2 * .06 : 0), sparkT = soft(128, (k, a, b) => Math.min(1, .010 / (Math.abs(a) + .010) * .010 / (Math.abs(b) + .010) * 60) * (1 - k) ** 2);
const rayT = (() => { const n = 512, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, a = x + .5 - n / 2, b = y + .5 - n / 2, r = Math.hypot(a, b), g = (Math.atan2(b, a) / PI + 1) * 12, k = Math.floor(g), w = .22 + (k % 3) * .06, e = 12 / PI / Math.max(r, 1); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = 255 * clamp((w - Math.abs(g - k - .5)) / e + .5, 0, 1) * Math.max(0, 1 - r / (n / 2)); } const t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
await breath();

/* ---------- the machine ---------- */
const key = new THREE.DirectionalLight(0xfff0d8, 1.9); key.position.set(-3, 4, 7); scene.add(key);
const fill = new THREE.PointLight(0xff7a3a, 4, 9); fill.position.set(0, -2.6, 2.2); scene.add(fill);
const machine = new THREE.Group(); scene.add(machine);
const std = o => new THREE.MeshStandardMaterial(o), add = (g, m, x = 0, y = 0, z = 0, p = machine) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
/* the place behind the board: the game's own picture for this stage of the life (the street, the school gyms, the campus, the arena), out of focus. The
   place gets grander with every school, and the people in it wake up with the combo. uV: where the picture lies (centre, size in units) */
const HALL = ['bg_street', 'bg_mid', 'bg_high', 'bg_col', 'bg_final'], CROWD = [0, .25, .7, .55, 1], dark1 = new THREE.DataTexture(new Uint8Array([6, 16, 22, 255]), 1, 1); dark1.needsUpdate = true;
const hallU = { uW: { value: 0 }, uX: { value: 0 }, uF: { value: 0 }, uD: { value: 1 }, uM: { value: 0 }, uP: { value: 0 }, uK: { value: 0 }, uT: { value: col(0xffffff) }, uV: { value: new THREE.Vector4(0, 0, 10, 18) }, uA: { value: dark1 }, uN: { value: dark1 } }, halls = [];
add(new THREE.PlaneGeometry(40, 40), new THREE.ShaderMaterial({ uniforms: hallU, depthWrite: false, vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 vP; uniform sampler2D uA, uN; uniform vec4 uV; uniform float uW, uX, uF, uD, uM, uP, uK; uniform vec3 uT;
float h1(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
vec3 hue(float h) { return clamp(abs(fract(h + vec3(0., .6667, .3333)) * 6. - 3.) - 1., 0., 1.); }
void main() { vec2 u = (vP - uV.xy) / uV.zw + .5; vec3 c = mix(texture2D(uA, u, .9).rgb, texture2D(uN, u, .9).rgb, uM); float g = dot(c, vec3(.3, .55, .15)); c = mix(vec3(g), c, 1.15); c = mix(c, g * uT * 2.2, uK) * (.40 + .30 * uX); if (uF > .01) c = mix(c, g * hue(u.y * .7 + u.x * .3 - uW * .3) * 1.7, uF * .75);
  // the people: phones held up, now and then a camera
  float st = smoothstep(.40, .50, u.y) * smoothstep(.80, .66, u.y) * uP; if (st > .01) { vec2 q = u * vec2(46., 46. * uV.w / uV.z); q.x += mod(floor(q.y), 2.) * .5; vec2 i = floor(q), f = fract(q) - .5; float h = h1(i), on = smoothstep(.86 - .5 * uX, .90 - .5 * uX, h), tw = .5 + .5 * sin(uW * (1.1 + h * 4.) + h * 60.), z = step(.992 - .022 * uX, h1(i + floor(uW * 9.) * .37)) * uX; f += (vec2(h1(i + 2.3), h1(i + 5.1)) - .5) * .4; float r = dot(f, f); c += st * (mix(vec3(1., .86, .66), hue(h + uW * .2), uF) * on * tw * exp(-r * 46.) * (.30 + .9 * uX) + vec3(.9, .95, 1.) * z * (exp(-r * 90.) * 2.6 + exp(-r * 26.) * .35 * smoothstep(.5, .3, max(abs(f.x), abs(f.y))))); }
  for (int i = 0; i < 2; i++) { float s = i > 0 ? 1. : -1., a = s * (.34 + .20 * sin(uW * .5 + s)); vec2 q = vec2((u.x - .5) * uV.z - s * uV.z * .34, uV.w * (.98 - u.y)); float x = q.x * cos(a) + q.y * sin(a), y = q.y * cos(a) - q.x * sin(a), w = .12 + y * .10; c += mix(vec3(1., .92, .8), hue(uW * .2 + s * .2), uF) * exp(-x * x / (w * w)) * smoothstep(0., 1.5, y) * exp(-y * .13) * (.03 + .16 * uX); }
  gl_FragColor = vec4(c * uD * mix(.40, 1., smoothstep(.98, .70, u.y)), 1.); }` }), 0, 0, -9, scene);
// decoded beside the game, made smaller (it is out of focus anyway) and handed to the graphics card before it is needed, so a year never waits for it
const hallPic = i => halls[i] = halls[i] || (async () => { const m = new Image(); m.src = `img/hall/${HALL[i]}.webp`; /* 300 px wide already */ await (m.decode ? m.decode() : new Promise((y, n) => { m.onload = y; m.onerror = n; })); const c = document.createElement('canvas'); c.width = 300; c.height = 533; c.getContext('2d').drawImage(m, 0, 0, 300, 533); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; R.initTexture(t); return t; })().catch(() => { halls[i] = null; return dark1; });
let hallI = -1, hallP = 0; // the place changes slowly from one picture to the other; the next one is fetched ahead
function hallTo(i) { hallP = CROWD[i]; if (i === hallI) return; hallI = i; hallPic(i).then(t => { if (hallI !== i) return; hallU.uA.value = hallU.uM.value > .5 ? hallU.uN.value : hallU.uA.value; hallU.uN.value = t; hallU.uM.value = hallU.uA.value === dark1 ? 1 : 0; if (i < 4) setTimeout(() => hallPic(i + 1), 2500); }); }
const frameM = new THREE.MeshPhysicalMaterial({ color: 0xc81e08, roughness: .42, metalness: .1, clearcoat: 1, clearcoatRoughness: .07, envMapIntensity: 1.15 });
const TEAL = col(0x0887a3), MR = 12;
/* uT the colour of this court, uF fever, uB the beat, uE the heat of the combo (0..1), uZ darker in slow motion, uS where the reflection lies, uP the size of a
   pixel in board px. uR waves: x, y, age, strength; uC their colours. uH hoops: x, half width, steady light, flash; uK their colours */
const courtU = { uT: { value: col(0x0887a3) }, uF: { value: 0 }, uB: { value: 0 }, uE: { value: 0 }, uZ: { value: 0 }, uS: { value: 0 }, uP: { value: 1 }, uW: { value: 0 }, uR: { value: Array.from({ length: MR }, () => new THREE.Vector4(0, 0, 9, 0)) }, uC: { value: Array.from({ length: MR }, () => col(0)) }, uH: { value: Array.from({ length: 9 }, () => new THREE.Vector4(-999, 9, 0, 0)) }, uK: { value: Array.from({ length: 9 }, () => col(0)) } };
/* the light of the dots is worked out once for a dot (60 x 84 of them, into a small picture), not once for a pixel of the screen */
const HUE = 'vec3 hue(float h) { return clamp(abs(fract(h + vec3(0., .6667, .3333)) * 6. - 3.) - 1., 0., 1.); }', fieldRT = new THREE.WebGLRenderTarget(60, 84, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), fieldS = new THREE.Scene(), fieldC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); courtU.uL = { value: fieldRT.texture };
fieldS.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: courtU, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 vU; uniform vec3 uT, uC[${MR}], uK[9]; uniform vec4 uR[${MR}], uH[9]; uniform float uF, uB, uE, uW; ${HUE}
void main() { vec2 m = (floor(vec2(vU.x, 1. - vU.y) * vec2(60., 84.)) + .5) * 6.; vec2 q = (m - vec2(180., 225.)) / vec2(250., 330.); float v = exp(-dot(q, q) * 1.5); vec3 L = uT * (.05 + .13 * v);
  for (int i = 0; i < ${MR}; i++) { float a = uR[i].z, w = uR[i].w; if (a > 1.1) continue; float r = length(m - uR[i].xy), x = (r - a * (110. + 90. * min(w, 2.))) / (6. + a * 18.); L += uC[i] * w * (exp(-x * x) * exp(-a * 4.4) * 1.7 + exp(-r * r / (110. + 160. * w)) * exp(-a * 9.) * 1.5); }
  float hy = 500. - 520. * uE, e = smoothstep(hy - 10., hy + 60., m.y); vec3 heat = mix(vec3(1., .66, .16), vec3(1., .13, .03), clamp(uE * 1.3 - .2, 0., 1.)); L += heat * step(.02, uE) * (e * (.10 + .34 * uE) * (.72 + .28 * sin(m.x * .19 + m.y * .12 - uW * 9.)) + exp(-(m.y - hy) * (m.y - hy) / 64.) * .8);
  if (uF > .01) { vec3 h = hue(m.y / 430. + sin(m.x / 70. + uW * 1.7) * .12 - uW * .5); float bar = .10 + .46 * (.35 + .65 * uB) * abs(sin(floor(m.x / 12.) * 1.93 + floor(uW * 6.) * 2.1)), eq = step(1. - m.y / 500., bar); L = mix(L, L * .75 + h * (.13 + .24 * uB + eq * (.34 + .3 * uB)), uF); }
  for (int i = 0; i < 9; i++) { vec4 h = uH[i]; float x = (m.x - h.x) / h.y, up = 446. - m.y; L += uK[i] * exp(-x * x * 2.4) * (h.z * exp(-up / 80.) + h.w * exp(-up / 300.)) * step(-50., up); }
  gl_FragColor = vec4(L, 1.); }` })));
const boardM = new THREE.ShaderMaterial({ uniforms: courtU, vertexShader: 'varying vec2 vP; void main() { vP = vec2(uv.x * 360., (1. - uv.y) * 500.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 vP; uniform sampler2D uL; uniform vec3 uT, uK[9]; uniform vec4 uH[9]; uniform float uF, uB, uE, uZ, uS, uP, uW; ${HUE}
float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
float court(vec2 p) { float d = abs(p.y - 78.); if (p.y > 78.) d = min(d, abs(length(p - vec2(180., 78.)) - 40.)); d = min(d, p.y < 440. ? abs(length(p - vec2(180., 440.)) - 158.) : abs(abs(p.x - 180.) - 158.)); d = min(d, abs(length(p - vec2(180., 300.)) - 48.)); return min(d, abs(box(p - vec2(180., 380.), vec2(62., 80.)))); }
void main() { vec2 p = vP; vec2 q = (p - vec2(180., 225.)) / vec2(250., 330.); float v = exp(-dot(q, q) * 1.5); vec3 c = uT * (.05 + .24 * v);
  // dots of light under the glass; seen from far away they melt into one another
  vec2 g = p / 6., f = fract(g) - .5; ivec2 cell = ivec2(clamp(floor(g), vec2(0.), vec2(59., 83.))); float aa = uP / 6., d0 = mix(1. - smoothstep(.27 - aa, .27 + aa, length(f)), .23, smoothstep(.3, .6, aa)); vec3 L = texelFetch(uL, ivec2(cell.x, 83 - cell.y), 0).rgb, B = vec3(0.);
  if (uF > .01) c = mix(c, hue(p.y / 430. + sin(p.x / 70. + uW * 1.7) * .12 - uW * .5) * (.018 + .050 * v), uF * .9);
  if (p.y > 386.) { // glass boards over the hoops that pay, and the tray with one field for each hoop
    float tray = step(462., p.y); L *= 1. - tray; c = mix(c, vec3(.0035, .004, .006) + vec3(.9, .55, .2) * .035 * exp(-abs(p.y - 463.) * .5), tray);
    for (int i = 0; i < 9; i++) { vec4 h = uH[i]; float x = abs(p.x - h.x); if (x > h.y + 3.) continue;
      if (tray < .5 && (h.z > .01 || h.w > .01)) { float b = box(p - vec2(h.x, 407.), vec2(h.y - 4., 14.)), s = box(p - vec2(h.x, 412.), vec2(max(2.5, h.y * .30), 6.)); B += uK[i] * ((1. - smoothstep(.8, .8 + uP * 1.4, abs(b))) * (.55 + h.w * 1.4) + (1. - smoothstep(.6, .6 + uP * 1.4, abs(s))) * .4 + step(b, 0.) * (.05 + h.w * .2)); }
      float e2 = h.y - x, t = tray * step(0., e2); c += t * (uK[i] * (.045 + h.w * .55) * (.55 + .45 * smoothstep(500., 462., p.y)) + uK[i] * exp(-abs(p.y - 464.) * .55) * (.5 + h.w * 2.2) + vec3(1., .62, .22) * .30 * (1. - smoothstep(.35, .35 + uP * 1.2, e2))); } }
  c += L * (d0 + .06) + B;
  float d = court(p), ln = 1. - smoothstep(1. - uP * .5, 1. + uP * .9, d), lp = (.36 + uB * .16 + uE * (.40 + uB * .25) + uF * (.10 + uB * .45)) * step(p.y, 462.); vec3 lc = mix(mix(vec3(.72, .93, 1.), uT * 2.4 + .2, .45), vec3(1.), uF); c += lc * (ln + exp(-d * .20) * .16) * lp;
  float s = p.x + p.y * .42 - uS; c += vec3(.6, .8, .9) * (exp(-s * s / 1100.) * .040 + exp(-(s - 52.) * (s - 52.) / 170.) * .028);
  gl_FragColor = vec4(c * (1. - uZ * .4), 1.); }` }), HOT = new THREE.Color();
const draw = () => { R.setRenderTarget(fieldRT); R.render(fieldS, fieldC); R.setRenderTarget(null); comp.render(); };
let wi = 0, wl = -9; // a wave of light in the floor from the board px (x, y)
function wave(x, y, c, w, must) { if (!must && clock - wl < .022) return; wl = clock; wi = (wi + 1) % MR; courtU.uR.value[wi].set(x, y, 0, w); courtU.uC.value[wi].set(c); }
add(new THREE.PlaneGeometry(3.6, 5), boardM);
{
  const red = frameM, br = std({ color: 0xffb545, roughness: .2, metalness: 1 }), wood = std({ color: 0x1a0f0c, roughness: .5, metalness: .4 }), part = new Map(), P = (g, m, x, y, z) => { if (!part.has(m)) part.set(m, []); part.get(m).push((g.index ? g.toNonIndexed() : g).translate(x, y, z)); };
  for (const s of [-1, 1]) {
    P(new RoundedBoxGeometry(.22, 5.36, .55, 5, .09), red, s * 1.80, 0, .1); P(new THREE.CylinderGeometry(.017, .017, 5.0, 10), br, s * 1.683, 0, .375); P(new THREE.CylinderGeometry(.014, .014, 5.3, 10), br, s * 1.905, 0, .30);
    P(new RoundedBoxGeometry(3.82, .22, .55, 5, .09), red, 0, s * 2.58, .1); P(new THREE.CylinderGeometry(.017, .017, 3.38, 10).rotateZ(PI / 2), br, 0, s * 2.463, .375); P(new THREE.CylinderGeometry(.014, .014, 3.72, 10).rotateZ(PI / 2), br, 0, s * 2.685, .30);
    for (const t of [-1, 1]) { P(new THREE.CylinderGeometry(.150, .165, .06, 32).rotateX(PI / 2), br, s * 1.79, t * 2.57, .385); P(new THREE.TorusGeometry(.098, .022, 12, 32), br, s * 1.79, t * 2.57, .42); }
    P(new THREE.BoxGeometry(.02, 5, .36), wood, s * 1.692, 0, .18);
  }
  for (const [m, g] of part) add(mergeGeometries(g), m);
}
/* a tube of light along the inner edge: the light runs faster and hotter with the combo */
const tubeU = { uW: { value: 0 }, uE: { value: 0 }, uF: { value: 0 }, uC: { value: col(0xffb060) } };
{ const m = new THREE.ShaderMaterial({ uniforms: tubeU, vertexShader: 'varying float vS; attribute float along; void main() { vS = along; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float vS; uniform float uW, uE, uF; uniform vec3 uC; vec3 hue(float h) { return clamp(abs(fract(h + vec3(0., .6667, .3333)) * 6. - 3.) - 1., 0., 1.); } void main() { float r = pow(max(0., .5 + .5 * sin(vS * 7.4 - uW)), 6.); vec3 c = mix(uC, vec3(1., .22, .06), uE * .7); c = mix(c, hue(vS * .12 - uW * .06), uF); gl_FragColor = vec4(c * (.45 + uE * .5 + r * (1.1 + uE * 2.2 + uF)), 1.); }' });
  const g = [[-1.655, -2.435, -1.655, 2.435, 0], [-1.655, 2.435, 1.655, 2.435, 4.87], [1.655, 2.435, 1.655, -2.435, 8.18], [1.655, -2.435, -1.655, -2.435, 13.05]].map(([a, b, c, d, o]) => { const l = Math.hypot(c - a, d - b), q = new THREE.CylinderGeometry(.013, .013, l, 8, 24), y = q.attributes.position, k = new Float32Array(y.count); for (let i = 0; i < y.count; i++) k[i] = o + y.getY(i) + l / 2; q.setAttribute('along', new THREE.BufferAttribute(k, 1)); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3((c - a) / l, (d - b) / l, 0))); return q.translate((a + c) / 2, (b + d) / 2, .36); });
  add(mergeGeometries(g), m); }
const dm = new THREE.Object3D(), C = new THREE.Color();
const inst = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; for (let i = 0; i < n; i++) o.setColorAt(i, C.set(0xffffff)); machine.add(o); return o; };
const put = (o, i, x, y, z, s = 1) => { dm.position.set(x, y, z); dm.rotation.set(0, 0, 0); dm.scale.setScalar(s); dm.updateMatrix(); o.setMatrixAt(i, dm.matrix); };
const BULB = [];
for (let i = 0; i < 17; i++) BULB.push([-1.79, 2.4 - i * .3]); for (let i = 0; i < 11; i++) BULB.push([-1.5 + i * .3, -2.57]);
for (let i = 0; i < 17; i++) BULB.push([1.79, -2.4 + i * .3]); for (let i = 0; i < 11; i++) BULB.push([1.5 - i * .3, 2.57]);
const bulbs = inst(new THREE.SphereGeometry(.040, 14, 10), new THREE.MeshBasicMaterial(), BULB.length), socks = inst(new THREE.TorusGeometry(.050, .013, 8, 20), std({ color: 0xffb545, roughness: .22, metalness: 1 }), BULB.length), bhalo = inst(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), BULB.length); BULB.forEach((b, i) => { put(bulbs, i, b[0], b[1], .400); put(socks, i, b[0], b[1], .382); put(bhalo, i, b[0], b[1], .44, .34); });
const boss = inst(new THREE.SphereGeometry(.078, 20, 14), new THREE.MeshBasicMaterial(), 4); [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([a, b], i) => put(boss, i, a * 1.79, b * 2.57, .42));
const pinG = new THREE.LatheGeometry([[0, 0], [.058, 0], [.058, .012], [.044, .022], [.025, .034], [.022, .150], [.037, .166], [.041, .186], [.034, .208], [.018, .221], [0, .225]].map(p => new THREE.Vector2(...p)), 18).rotateX(PI / 2);
const pinM = std({ color: 0xffc46a, roughness: .26, metalness: .92 }); pinM.onBeforeCompile = s => { s.vertexShader = 'varying float vCap;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCap = smoothstep(.158, .178, position.z);'); s.fragmentShader = 'varying float vCap;\n' + s.fragmentShader.replace('#include <color_fragment>', '').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor * (vCap + .12);'); };
const pins = inst(pinG, pinM, PINS.length), pinHot = new Float32Array(PINS.length), pinLit = new Float32Array(PINS.length), pinCol = PINS.map(() => col(0xffb545)), halo = inst(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), PINS.length);
const shad = inst(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: glowT, color: 0x000000, transparent: true, opacity: .42, depthWrite: false }), PINS.length + 64);
PINS.forEach((p, i) => { put(shad, i, X(p[0]) + .05, Y3(p[1]) - .065, .006, .62); put(halo, i, X(p[0]), Y3(p[1]), .20, .40); });

/* ---------- lettering textures (rendered in Blender), star pin, gate ---------- */
const tl = new THREE.TextureLoader(), tex = {}, VALS = [[1], [2], [3, 4], [6, 8], [15, 20]].flatMap((vs, i) => vs.flatMap(v => [1, 2, 4].map(m => `p${i + 1}_${v * m}`))).concat(['p2_3', 'p2_6', 'p2_12', 'p3_5', 'p3_10', 'p3_20', 'p4_10', 'p4_20', 'p4_40', 'p5_120']);
const TN = ['n0', ...VALS, 'x2', 'x3', 'rb', 'gd', 'fv', 'nc', 'full', 'up', 'grow', 'stay', 'quit', 'ms', 'hs', 'col', 'nba', 'lim', 'last', 'tal5', 'tal6', 'gear'];
// v3.2.1: the words of the first years come first and the board waits for them alone; the others follow once it stands. A word that is not here yet is not shown (never another one in its place)
const texGet = n => texGet[n] = texGet[n] || new Promise(r => tl.load(`img/drop/t_${n}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; tex[n] = t; r(true); }, undefined, () => { delete texGet[n]; r(false); }));
const FIRST = ['n0', 'x2', 'rb', 'gd', 'fv', 'nc', 'full', 'up', 'last', 'gear', 'p1_1', 'p1_2', 'p1_4', 'p2_2', 'p2_4', 'p2_8', 'p3_3', 'p3_6', 'p3_12', 'p4_6', 'p4_12', 'p4_24', 'p5_15', 'p5_30', 'p5_60'], load = Promise.all(FIRST.map(texGet));
const dress = (m, n, h) => { const t = tex[n]; if (!t) return m; if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; } m.userData.a = t.image.width / t.image.height; m.scale.set(h * m.userData.a, h, 1); return m; };
const flat = (n, h, z, p = machine) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); m.position.z = z; p.add(m); if (n) dress(m, n, h); return m; };
const glow = (c, s, x, y, z, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowT, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); m.scale.set(s, s, 1); p.add(m); return m; };
const starS = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .052 : .115, a = PI / 2 + i * PI / 5; starS[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); }
const starM = std({ color: 0xffd23c, emissive: 0xffa800, emissiveIntensity: 1.1, roughness: .25, metalness: .6 });
const star = add(new THREE.ExtrudeGeometry(starS, { depth: .05, bevelEnabled: true, bevelSize: .014, bevelThickness: .016, bevelSegments: 3 }), starM, 0, 0, .25), starG = glow(0xffb020, .8, 0, 0, .19, machine), starX = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sparkT, color: col(0xfff0c0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); machine.add(starX);
const gates = [0, 1].map(() => {
  const g = new THREE.Group(); machine.add(g); g.k = 0; for (const q of [-1, 1]) add(new THREE.SphereGeometry(.05, 16, 12), std({ color: 0xffb545, metalness: 1, roughness: .2 }), q * .29, 0, .16, g);
  g.u = { uW: hallU.uW, uK: { value: 0 } }; const film = add(new THREE.PlaneGeometry(.56, .20), new THREE.ShaderMaterial({ uniforms: g.u, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vU; uniform float uW, uK; void main() { float y = abs(vU.y - .5) * 2., x = abs(vU.x - .5) * 2.; float core = exp(-y * y * 90.), veil = exp(-y * y * 5.) * (.55 + .45 * sin(vU.x * 42. - uW * 14.)) * (.55 + .45 * sin(vU.x * 23. + uW * 9.)); float w = x - fract(uW * 1.1); w = exp(-w * w * 81.); vec3 c = vec3(1., .50, .10) * (core * (1.3 + w * 1.2) + veil * .42) + vec3(1., .8, .5) * uK * (core * 2.4 + veil * 1.6); gl_FragColor = vec4(c * smoothstep(1., .9, x), 1.); }' }), 0, 0, .165, g); film.renderOrder = 3;
  for (const q of [-1, 1]) { add(new THREE.TorusGeometry(.052, .012, 10, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, .75, .15) }), q * .29, 0, .185, g); }
  g.gl = glow(0xff8a18, .95, 0, 0, .1, g); g.gl.scale.y = .42; return g;
});

/* ---------- hoops ---------- */
// v2.0.4 (owner: the hoops looked rough): each hoop is built at its own width, so the cords keep one thickness (a narrow hoop has fewer)
// and the rim is round; both are kept shallow, or the back of a wide rim sinks into the board and looks broken.
// v3.3.14: the net is knotted. Two families of cords leave the rim at the same N places and meet in M rows; every meeting has a knot, and
// the last row closes, so no cord ends in the air. The colour of each point says how deep it lies: the back of the net is darker
const HZ = .15, geos = new Map(), hoopG = r => {
  const k = Math.round(r * 100); if (geos.has(k)) return geos.get(k);
  // written point by point: with the tools of three.js nine new nets held a slow phone for a third of a second at the start of a year
  const N = clamp(Math.round(r * 30), 5, 9), M = 4, S = 18, Q = 6, z = Math.min(1, HZ / r), wide = f => r * (.98 - .47 * f ** .78 + .05 * f ** 6), nv = 2 * N * (S + 1) * (Q + 1) + N * M * 5 * 7, P = new Float32Array(nv * 3), D = new Float32Array(nv * 3), U = new Float32Array(nv * 2), L = new Float32Array(nv * 3), I = new Uint16Array((2 * N * S * Q + N * M * 24) * 6); let v = 0, n = 0;
  const point = (x, y, w, a, b, c, s, t) => { const f = clamp(-y / .365, 0, 1), d = clamp(w / (wide(f) * z) * .75 + .5, 0, 1), l = (.40 + .60 * d * d * (3 - 2 * d)) * (.62 + .38 * Math.min(1, f * 3.2)); P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = w; D[v * 3] = a; D[v * 3 + 1] = b; D[v * 3 + 2] = c; U[v * 2] = s; U[v * 2 + 1] = t; L[v * 3] = L[v * 3 + 1] = L[v * 3 + 2] = l; v++; };
  const faces = (o, rows, cols) => { for (let i = 0; i < rows; i++) for (let q = 0; q < cols; q++) { const a = o + i * (cols + 1) + q, b = a + cols + 1; I[n++] = a; I[n++] = a + 1; I[n++] = b; I[n++] = a + 1; I[n++] = b + 1; I[n++] = b; } };
  for (const d of [-1, 1]) for (let j = 0; j < N; j++) { const o = v, t0 = (j + .25) / N * 2 * PI, turn = d * M * PI / N; for (let i = 0; i <= S; i++) { const f = i / S, t = t0 + turn * f, c = Math.cos(t), s = Math.sin(t), w = wide(f), e = .01, wa = wide(Math.max(0, f - e)), wb = wide(f + e), ta = t - turn * Math.min(f, e), tb = t + turn * e;
    let x = wb * Math.cos(tb) - wa * Math.cos(ta), y = -.365 * (e + Math.min(f, e)), q = (wb * Math.sin(tb) - wa * Math.sin(ta)) * z; const m = Math.hypot(x, y, q); x /= m; y /= m; q /= m; const h = c * x + s * q; let ax = c - h * x, ay = -h * y, az = s - h * q; const g = Math.hypot(ax, ay, az); ax /= g; ay /= g; az /= g; const bx = y * az - q * ay, by = q * ax - x * az, bz = x * ay - y * ax;
    for (let u = 0; u <= Q; u++) { const p = u / Q * 2 * PI, k = Math.cos(p), l = Math.sin(p), nx = k * ax + l * bx, ny = k * ay + l * by, nz = k * az + l * bz; point(w * c + nx * .0068, -.365 * f + ny * .0068, w * s * z + nz * .0068, nx, ny, nz, f, u / Q); } } faces(o, S, Q); }
  for (let m = 1; m <= M; m++) for (let j = 0; j < N; j++) { const o = v, t = (j + .25) / N * 2 * PI + m * PI / N, f = m / M, w = wide(f), b = m === M ? .0115 : .0104; for (let i = 0; i <= 4; i++) for (let u = 0; u <= 6; u++) { const a = i / 4 * PI, p = u / 6 * 2 * PI, x = Math.sin(a) * Math.cos(p), y = Math.cos(a), q = Math.sin(a) * Math.sin(p); point(w * Math.cos(t) + x * b, -.365 * f + y * b * 1.25, w * Math.sin(t) * z + q * b, x, y, q, 0, 0); } faces(o, 4, 6); }
  const net = new THREE.BufferGeometry(); for (const [q, a, w] of [['position', P, 3], ['normal', D, 3], ['uv', U, 2], ['color', L, 3]]) net.setAttribute(q, new THREE.BufferAttribute(a, w)); net.setIndex(new THREE.BufferAttribute(I, 1)); net.computeBoundingSphere();
  const o = { net, rim: new THREE.TorusGeometry(r, Math.min(.024, .010 + r * .060), 14, 64).rotateX(PI / 2).scale(1, 1, z) }; geos.set(k, o); return o;
};
const hoops = [];
for (let i = 0; i < 9; i++) {
  const g = new THREE.Group(); machine.add(g);
  const rm = std({ roughness: .2, metalness: .5 }), rim = add(hoopG(.2).rim, rm, 0, 0, 0, g);
  const uS = { value: 9 }, nm = std({ color: 0xffffff, roughness: .8, vertexColors: true, emissive: 0xffffff, emissiveIntensity: .12 }); // uS: seconds since a ball went through
  nm.onBeforeCompile = s => { s.uniforms.uS = uS; s.vertexShader = 'uniform float uS; varying vec2 vRp;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vRp = uv;
float nk = -position.y / .36, nw = exp(-uS * 5.2), nb = exp(-(nk - uS * 4.6) * (nk - uS * 4.6) / .0576) * nw; transformed.xz *= 1. + nb * .55 - .22 * nw * nk * step(uS * 4.6, nk + .2); transformed.y += sin(uS * 27.) * nw * nk * .085; transformed.x += sin(uS * 19. + nk * 3.) * nw * nk * .025;`);
    /* the twist of the cord, seen only from near; the light of its own follows the depth too */
    s.fragmentShader = `varying vec2 vRp;
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float rq = vRp.x * 40. + vRp.y * 2.; diffuseColor.rgb *= 1. - .42 * (.5 + .5 * sin(rq * 6.2832)) * (1. - smoothstep(.18, .5, fwidth(rq)));`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance *= vColor;`); };
  const net = add(hoopG(.2).net, nm, 0, 0, 0, g);
  const num = flat(null, 0, .3, g), gl = glow(0xffffff, 1, 0, -.1, -.1, g); num.renderOrder = 4;
  hoops.push({ g, rim, net, num, gl, rm, nm, uS, l: 0, sw: 0, pop: 0, fl: 0 });
}
const posts = inst(new THREE.SphereGeometry(.036, 14, 10), std({ color: 0xffc98a, roughness: .2, metalness: 1 }), 8);
const guard = add(new THREE.SphereGeometry(.06, 20, 14), std({ color: 0xffffff, roughness: .1, metalness: 1, emissive: 0xffffff, emissiveIntensity: .6 }), 0, 0, .17), guard2 = add(guard.geometry, guard.material, 0, 0, .17); guard2.visible = false; // the 伝説のコート has two rainbows
let VN = [0, 1, 2, 3, 6, 15]; // what the hoops pay this year
function hoopLook(h, l) {
  h.l = l; const i = hoops.indexOf(h); courtU.uK.value[i].set(l ? HC[l] : 0).multiplyScalar(l === 1 ? .55 : 1); courtU.uH.value[i].z = [0, .10, .16, .24, .55, .95][l]; h.rm.color.set(HC[l]); h.rm.emissive.set(HC[l]); h.nm.color.set(l ? 0xffffff : 0x5d6a70); h.nm.emissiveIntensity = l ? .22 : .02;
  h.gl.material.color.set(HC[l]); h.gl.material.opacity = [0, .04, .10, .18, .34, .5][l]; { const q = l ? `p${l}_${VN[l]}` : 'n0'; h.num.visible = !!tex[q]; if (tex[q]) dress(h.num, q, [.15, .15, .17, .19, .23, .27][l]); else texGet(q).then(ok => { if (ok && h.want === q) { dress(h.num, q, [.15, .15, .17, .19, .23, .27][l]); h.nh = h.num.scale.y; h.num.visible = true; spread(); } }); h.want = q; } h.nh = h.num.scale.y; h.num.position.z = .3 + l * .012;
}

/* the numbers under narrow hoops make room for each other: the smaller one moves more, and none leaves the board */
function spread() {
  const L = hoops.filter(h => h.num.visible && h.nh).sort((a, b) => a.g.position.x - b.g.position.x), n = L.length; if (n < 2 || !G) return; const w = L.map(h => h.nh * h.num.userData.a * .93), p = L.map(h => h.g.position.x), lo = X(G.b.slots[0].x0) + .03, hi = X(G.b.slots[8].x1) - .03;
  for (let k = 0; k < 24; k++) { for (let i = 1; i < n; i++) { const d = (w[i - 1] + w[i]) / 2 - (p[i] - p[i - 1]); if (d > 0) { const a = w[i] ** 2 / (w[i] ** 2 + w[i - 1] ** 2); p[i - 1] -= d * a; p[i] += d * (1 - a); } } p[0] = Math.max(p[0], lo + w[0] / 2); p[n - 1] = Math.min(p[n - 1], hi - w[n - 1] / 2); }
  L.forEach((h, i) => { h.num.position.x = p[i] - h.g.position.x; });
}

await breath();

/* ---------- balls, trails, sparks, coins, rings, numbers ---------- */
const edge = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor * pow(max(0., 1. - abs(dot(normalize(vViewPosition), normal))), 1.8) * 1.5;'); }; return m; };
const MAXB = 64, ballG = new THREE.SphereGeometry(H.BR / 100 * 1.1, 28, 18), bN = inst(ballG, edge(std({ map: ballTex(false), roughness: .38, emissive: 0xff5a10, emissiveIntensity: .20 })), MAXB), bM = inst(ballG, edge(std({ map: ballTex(true), roughness: .2, metalness: .4, emissive: 0xff9a00, emissiveIntensity: .55 })), 8);
const TR = 10, tn = MAXB * TR, tg = new THREE.BufferGeometry(), tp = new Float32Array(tn * 3), tc = new Float32Array(tn * 3), ts = new Float32Array(tn);
const PN = 1400, pg = new THREE.BufferGeometry(), pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 3), ps = new Float32Array(PN), pv = new Float32Array(PN * 3), pb = new Float32Array(PN * 3), pl = new Float32Array(PN), pm = new Float32Array(PN);
const ptM = new THREE.ShaderMaterial({
  uniforms: { k: { value: 1 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  vertexShader: 'attribute float size;attribute vec3 tint;varying vec3 c;uniform float k;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*k/-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(c*exp(-r*r*5.)*(1.-r*r*r),1.);}' });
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
const rings = Array.from({ length: 8 }, () => { const m = add(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: ringT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, .4); m.visible = false; return m; }); let ri = 0;
function ring(x, y, c, s = 1.2, t = .45) { const r = rings[ri = (ri + 1) % 8]; r.position.set(x, y, .42); r.material.color.set(c).multiplyScalar(2.2); r.t = 0; r.d = t; r.s = s; r.visible = true; }
const pops = Array.from({ length: 18 }, () => { const m = flat(null, 0, .55); m.visible = false; m.renderOrder = 8; return m; }); let po = 0;
function pop(n, x, y, h) { if (!tex[n]) { texGet(n); return; } const m = pops[po = (po + 1) % 18]; dress(m, n, h); m.h = h; m.x = clamp(x, -1.45, 1.45); m.y = y; m.t = 0; m.visible = true; }

const ORB = 26, orbs = [], orbM = inst(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), ORB), nd = new THREE.Vector3(); orbM.renderOrder = 7; for (let i = 0; i < ORB; i++) put(orbM, i, 0, 0, 0, 1e-5);
function orb(x, y, k, v, l) { if (orbs.length >= ORB) orbs.shift(); orbs.push({ x, y, k, v, l, t: 0, s: rnd() < .5 ? -1 : 1 }); }
// where the number of the skill k is on the screen, as a point of the plane the lights fly in
function cellAt(k) { const e = skE[k], b = e.box || (e.box = e.getBoundingClientRect()); nd.set((b.left + b.width / 2) / innerWidth * 2 - 1, 1 - (b.top + b.height * .62) / innerHeight * 2, .5).unproject(cam).sub(cam.position); return nd.multiplyScalar((.6 - cam.position.z) / nd.z).add(cam.position); }
function fly(real) {
  for (let i = orbs.length; i--;) { const o = orbs[i]; o.t += real / .30; if (o.t < 1) continue; orbs.splice(i, 1); const e = skE[o.k]; bar(o.k); e.style.setProperty('--h', Math.min(1, .35 + o.v * .08)); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); bump(e, 1 + Math.min(.5, .14 + o.v * .035)); S.cell(o.k, o.v, life.combo); }
  orbM.visible = orbs.length > 0; if (!orbs.length) return; for (let i = 0; i < ORB; i++) { const o = orbs[i]; if (!o) { put(orbM, i, 0, 0, 0, 1e-5); continue; } const t = o.t * o.t * (1.6 - .6 * o.t), q = cellAt(o.k), mx = (o.x + q.x) / 2 + o.s * .55, my = o.y + (q.y - o.y) * .35, u = 1 - t, x = u * u * o.x + 2 * u * t * mx + t * t * q.x, y = u * u * o.y + 2 * u * t * my + t * t * q.y; put(orbM, i, x, y, .6, (.20 + Math.min(.42, o.v * .028)) * (1 - .35 * t)); orbM.setColorAt(i, C.set(SK[o.k][1]).multiplyScalar(2.4)); if ((o.w = !o.w)) spark(x, y, .6, 1, SK[o.k][1], .25, 0, .06 + Math.min(.06, o.v * .005), .26); }
  orbM.instanceMatrix.needsUpdate = orbM.instanceColor.needsUpdate = true;
}

/* ---------- lettering, rays and flash in front of the camera ---------- */
const front = new THREE.Group(); cam.add(front); front.position.z = -5;
const rays = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: rayT, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false })); rays.renderOrder = 18; front.add(rays);
const flash = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false })); flash.renderOrder = 17; front.add(flash);
let flK = 0; const boom = (c, k) => { flash.material.color.set(c); flK = Math.max(flK, k * flashy); };
const big = flat(null, 0, 0, front); big.material.depthTest = false; big.renderOrder = 20; big.visible = false; let bg = null, bq = [];
// p:1 cuts in at once, anything else waits its turn (two at most)
function title(n, o = {}) { if (!tex[n]) { texGet(n); if (!o.p) return; } const t = { n, d: .9, y: .35, w: .84, ...o, t: 0 }; if (bg && !t.p) { if (bq.length < 2) bq.push(t); return; } bg = t; }

/* ---------- aiming ---------- */
const beamU = { uW: hallU.uW, uK: { value: .5 }, uC: { value: col(0xffc27a) } };
const beam = add(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: beamU, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vU; uniform float uW, uK; uniform vec3 uC; void main() { float x = abs(vU.x - .5) * 2., y = 1. - vU.y, f = pow(max(0., 1. - y), 1.15); float a = smoothstep(.72, .98, fract(y * 15. + x * .55 - uW * 3.2)) * smoothstep(.62, .42, x); gl_FragColor = vec4(uC * f * (exp(-x * x * 260.) * (.55 + .5 * uK) + exp(-x * x * 7.) * .11 * (.5 + uK) + a * .42 * uK), 1.); }' }), 0, 0, .022); beam.scale.set(.30, 4.1, 1);
const noz = new THREE.Group(); machine.add(noz);
const nozL = new THREE.MeshBasicMaterial({ color: 0xffb060 }); { const g = std({ color: 0xffb545, metalness: 1, roughness: .2 }), k = std({ color: 0x23262e, metalness: .8, roughness: .32 }), r = new THREE.MeshPhysicalMaterial({ color: 0xc81e08, roughness: .4, clearcoat: 1, clearcoatRoughness: .08 });
  add(new RoundedBoxGeometry(.40, .13, .22, 4, .05), r, 0, .115, .12, noz); add(new RoundedBoxGeometry(.24, .05, .25, 3, .02), k, 0, .045, .13, noz); add(new THREE.BoxGeometry(.26, .018, .01), nozL, 0, .118, .235, noz); for (const q of [-1, 1]) add(new THREE.SphereGeometry(.030, 14, 10), g, q * .175, .115, .215, noz);
  add(new THREE.TorusGeometry(.118, .024, 12, 36).rotateX(PI / 2 - .3), g, 0, 0, .17, noz); add(new THREE.TorusGeometry(.101, .008, 8, 36).rotateX(PI / 2 - .3), nozL, 0, -.004, .172, noz); }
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
$('#sk').innerHTML = SK.map(s => `<div style="--c:${s[1]}"><i style="background:${s[1]}"></i><span>${s[0]}</span><b>0</b></div>`).join(''); $('#pg').innerHTML = Array.from({ length: 19 }, (_, i) => `<i${ENDS.includes(i) ? ' class="g"' : ''}></i>`).join(''); const skE = [...$('#sk').children];
let st = [0, 0, 0, 0, 0, 0, 0, 0]; const ovr = () => st.reduce((a, b) => a + b, 0) / 8, dot = (i, c) => { const e = $('#pg').children[i]; if (!e) return; e.classList.remove('on', 'fv'); if (c) e.classList.add(c); };
const bar = i => { const v = st[i], e = skE[i]; e.children[2].textContent = v; e.children[0].style.height = Math.min(100, v) + '%'; e.classList.toggle('mx', v > 99); };
const stars = () => { const n = G && G.Y ? G.Y.need : 3; [...$('#st').children].forEach((e, i) => { e.classList.toggle('on', i < life.stars); e.hidden = i >= n; }); };
const missing = () => { const l = G && G.Y && G.Y.line; return l ? Math.max(0, Math.ceil((l.at - .5) * 8) - st.reduce((a, b) => a + b, 0)) : 0; };
// Y: { st, yi (0..18), label, stage (0..4), sk, F, grow, V, money, need, board, last, line: { at, to } | null, gx, gn, gl (the gauge: points in it, its size, times filled) }
// 今日の挑戦 also gives log: the balls let go so far as [x, w], added to here, and onball(), called after each
let court = null; const RED = col(0xc81e08), wantF = col(0xc81e08);
function lay(Y) {
  court = Y.look || null; hallTo(Y.stage); wantF.set(court && court.frame || 0xc81e08);
  const b = H.board(Y.seed ? H.rng(Y.seed) : rnd, Y.board); VN = Y.V; stage = Y.stage; G = { Y, b, F: Y.F, n: Y.sk.length, sk: Y.sk, rel: 0, nt: W + .17, up: false, zero: 0, end: 0, clutch: 0, balls: [], done: false, gain: [0, 0, 0, 0, 0, 0, 0, 0], top: [0, 0, 0, 0, 0, 0, 0, 0], hits: 0, n4: 0, n5: 0, rxs: [] }; guard2.visible = false;
  b.slots.forEach((q, i) => {
    const h = hoops[i], r = (q.x1 - q.x0) / 200 - .03; h.r = r; h.uS.value = 9; h.fl = 0; courtU.uH.value[i].set(q.x, (q.x1 - q.x0) / 2, 0, 0); h.g.position.set(X(q.x), Y3(RIM), .17); { const q = hoopG(r); h.rim.geometry = q.rim; h.net.geometry = q.net; } h.num.position.set(0, -.49, .3); h.pop = -i * .025; h.sw = 0; hoopLook(h, q.l);
    if (q.l === 5) { const m = G.rxs.length ? guard2 : guard; m.visible = true; m.position.set(X(q.x), Y3(RIM - H.GY), .17); guard.r0 = b.gr / 6; G.rxs.push(q.x); G.rx = q.x; } if (i) put(posts, i - 1, X(q.x0), Y3(RIM), .17);
  }); posts.instanceMatrix.needsUpdate = true; spread();
  gates.forEach((g, i) => { g.scale.x = b.gates[i] ? b.gates[i].w / 56 : 1; if (g.tx) { g.tx.userData.k = 1 / g.scale.x; dress(g.tx, b.tri ? 'x3' : 'x2', .2); } g.visible = !!b.gates[i]; if (b.gates[i]) g.position.set(X(b.gates[i].x), Y3(b.gates[i].y), 0); }); const p = PINS[b.star]; star.position.set(X(p[0]), Y3(p[1]), .24); starG.position.set(X(p[0]), Y3(p[1]), .16); starX.position.set(X(p[0]), Y3(p[1]), .32);
  PINS.forEach((q, i) => { const on = i === b.star ? .001 : 1; put(pins, i, X(q[0]), Y3(q[1]), 0, on); put(halo, i, X(q[0]), Y3(q[1]), .20, .42 * on); }); pins.instanceMatrix.needsUpdate = halo.instanceMatrix.needsUpdate = true;
}
function year(Y) {
  st = Y.st.slice(); lay(Y); skE.forEach((_, i) => bar(i)); if (Y.yi === 0) { ovS = ovr(); skE.forEach((e, i) => setTimeout(() => { e.style.setProperty('--h', .55); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }, 60 + i * 45)); } S.fv = Y.F ? 1 : 0; S.play = 1; S.key = Y.stage;
  if (Y.grow) { title('grow', { d: .7, rays: 1 }); S.file('fan_gold', .7, 1.1, 1); shake(.4); boom(0xff60d0, .3); G.nt = W + .75; }
  if (Y.gn) { $('#gg').hidden = false; $('#gg').classList.remove('full'); $('#gc').textContent = ''; $('#gb').style.width = Y.gx / Y.gn * 100 + '%'; } else $('#gg').hidden = true;
  if (Y.gear !== life.gear) { life.gear = Y.gear; $('#gr').innerHTML = (Y.gear || '').split(' ').filter(Boolean).map(k => `<img src="img/gear/${k}.webp" alt="" width="30" height="30">`).join(''); size(); }
  $('#yr').textContent = Y.label; if (Y.cm) { const c = document.createElement('small'); c.textContent = Y.cm + 'cm'; $('#yr').append(c); } bump($('#yr'), 1.3); for (let i = 0; i < 19; i++) if (i >= Y.yi) dot(i, i === Y.yi ? Y.F ? 'fv' : 'on' : ''); stars();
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
  all.forEach(p => G.balls.push({ p, t0: W, k, m, h: 0, q: new THREE.Quaternion() })); G.nt = W + (G.F ? RULE.feverGap : RULE.gap); noz.k = 1; S.pop(); spark(X(axS), Y3(36), .22, 4, m ? 0xffd050 : 0xffa040, 1.1, -.8, .05, .22); if (m) S.file('hint', .35);
}
let landAt = 0; /* when the last ball came down, by the real clock */
function land(b) {
  const h = hoops[b.p.slot], l = h.l, mul = b.m ? G.Y.money : 1, v = VN[l] * mul, x = h.g.position.x, y = Y3(RIM), c = SK[b.k][1], cb = $('#cb');
  landAt = performance.now(); b.done = W; h.sw = 1; h.uS.value = 0; h.fl = [.30, .55, .8, 1.2, 2, 3.2][l]; wave(G.b.slots[b.p.slot].x, RIM, l ? HC[l] : 0x44525a, [.30, .5, .7, 1, 1.9, 3.2][l], l > 1); hitK = Math.max(hitK, [0, .08, .14, .25, .6, 1][l] * flashy); G.hits++; G.top[b.k] = Math.max(G.top[b.k], l); if (l) { life.combo++; life.best = Math.max(life.best, life.combo); G.cmax = Math.max(G.cmax || 0, life.combo); } else { if (life.combo > 4) S.own('cool', .5); life.combo = 0; G.zero++; }
  { const q = life.combo; if (l && (q === 5 || q === 10 || q === 15 || q === 20)) { S.own('heat', .55, 1 + q * .02); S.own('cheer' + Math.min(3, q / 5), [0, .45, .55, .65, .7][q / 5], 1, false, true); hitK = Math.max(hitK, .5 * flashy); } }
  if (v) { const was = st[b.k]; st[b.k] += v; G.gain[b.k] += v; gauge(v); if (was < 100 && st[b.k] > 99 && !life.lim) { life.lim = 1; title('lim', { d: .8, rays: 1 }); S.file('kakutei', .6, 1, 1); shake(.5); } orb(x, y + .12, b.k, v, l); }
  S.land(l, life.combo); if (life.combo > 2) { const q = life.combo; cb.innerHTML = `<b>${q}</b>コンボ`; cb.dataset.t = q >= 20 ? 4 : q >= 15 ? 3 : q >= 10 ? 2 : q >= 5 ? 1 : 0; cb.style.opacity = 1; bump(cb, 1.25 + Math.min(.5, q * .03)); } else cb.style.opacity = 0;
  if (l) {
    pop(`p${l}_${v}`, x, y + .2, [0, .2, .25, .33, .5, .8][l] * (mul > 1 ? 1.25 : 1));
    spark(x, y - .1, .3, [0, 5, 9, 16, 46, 200][l], l > 3 ? HC[4] : c, [0, 1.2, 1.6, 2.2, 4, 7][l], 1.2, l > 3 ? .11 : .07, l > 3 ? .9 : .45); if (l > 1) ring(x, y, l > 3 ? 0xffc040 : c, l > 2 ? 1 : .55);
  }
  if (l === 3) { shake(.12); punch = Math.max(punch, .25); }
  if (l === 4) { G.n4++; life.n4++; S.own('gold', .6, 1, false, true); S.file('fan_gold', .45, 1, 1); S.kick(); navigator.vibrate?.(35); shake(.42); punch = 1; boom(0xff9a20, .13); coins(x, y, 34, true, 5); if (b.m || life.n4 % 4 === 1) title('gd', { d: .55 }); }
  if (l === 5) {
    life.n5++; const first = !G.F && !G.n5; G.n5++; title('rb', { p: 1, d: 1, rays: 1 }); bq = first ? [{ n: 'fv', d: .8, y: .35, w: .86, rays: 1, t: 0 }] : []; G.hit5 = 1;
    freeze = .16; S.slow(false); S.file('fan_rb', .9, 1, 1); S.file('kakutei', .5, 1, 1); S.file('boom', .8, 1, 1); S.file('crowd', .7, 1, 1); S.kick(1); shake(1); punch = 2.2; boom(0xffffff, .5); navigator.vibrate?.([60, 40, 160]); coins(x, y, 150, false, 7.5);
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
let heatV = 0, hitK = 0, runA = 0; // heat: the combo as warmth, hitK: what the hall has just seen, runA: how far the running lights are
const qd = new THREE.Quaternion(), axv = new THREE.Vector3(), M4 = new THREE.Matrix4(), pos = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1); let slowOn = 0, bobA = 0;
function at(b, T) { const f = Math.max(0, (T - b.t0 - b.p.t0) * 120), a = b.p.path, n = a.length / 2 - 1; if (f >= n) return [a[n * 2], a[n * 2 + 1] + (f - n) * 4.6]; const i = Math.floor(f), k = f - i; return [lerp(a[i * 2], a[i * 2 + 2], k), lerp(a[i * 2 + 1], a[i * 2 + 3], k)]; }
function touch(b, q) {
  if (q.kind === 'pin') { pinHot[q.id] = 1; pinLit[q.id] = Math.min(1, pinLit[q.id] + .5); pinCol[q.id].set(b.m ? 0xffc040 : SK[b.k][1]); wave(q.x, q.y, b.m ? 0xffb030 : SK[b.k][1], .16 + Math.min(.34, q.v / 1400)); S.pin(PINS[q.id][2] + (b.k & 1), q.v); if (q.v > 170) spark(X(q.x), Y3(q.y), .3, 3, SK[b.k][1], .9, 0, .05, .22); b.zv = .9; }
  else if (q.kind === 'star') { pinHot[q.id] = 1; S.pin(8, q.v); starHit(q.x, q.y); wave(q.x, q.y, 0xffc830, 1.2, 1); }
  else if (q.kind === 'gate') { S.own('gate', .5, 1, true) || S.file('coin', .32, 1.15); gates[q.id].k = 1; wave(q.x, q.y, 0xff9a28, 1, 1); spark(X(q.x), Y3(q.y), .3, 18, 0xffb030, 2.2, .4, .08, .4); ring(X(q.x), Y3(q.y), 0xffb030, .6, .3); }
  else if (q.kind === 'rub') { const h = hoops[q.id]; h.sw = 1; h.uS.value = 0; wave(q.x, q.y, 0xff5fc0, 1, 1); S.own('bump', .7) || S.file('bounce1', .7, .8); S.kick(.35); spark(X(q.x), Y3(q.y), .3, 16, 0xff5fc0, 2.4, 1.4, .08, .4); ring(X(q.x), Y3(q.y), 0xff5fc0, .7, .3); }
  else { S.pin(8, q.v); if (q.kind === 'guard') { S.own('bump', .42, 1.35) || S.file('bounce1', .4, 1.5); guard.k = 1; shake(.08); wave(q.x, q.y, 0xff7ad0, .8, 1); } }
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
    C.set(b.m ? 0xffc040 : SK[b.k][1]); if (b.m) { if (mi < 8) { bM.setColorAt(mi, C); bM.setMatrixAt(mi++, M4); } } else if (bi < MAXB) { bN.setColorAt(bi, C); bN.setMatrixAt(bi++, M4); } if (si < PINS.length + 64) put(shad, si++, px + .07, py - .1, .008, sc);
    C.set(b.m ? 0xffb020 : SK[b.k][1]);
    for (let j = 0; j < TR && ti < tn; j++, ti++) { const [tx, ty] = at(b, Math.max(b.t0 + b.p.t0, W - (j + 1) * .011)), f = (1 - j / TR) ** 1.6 * (b.m ? 1.5 : .8) * sc; tp[ti * 3] = X(tx); tp[ti * 3 + 1] = Y3(ty); tp[ti * 3 + 2] = .12; tc[ti * 3] = C.r * f; tc[ti * 3 + 1] = C.g * f; tc[ti * 3 + 2] = C.b * f; ts[ti] = .2 * (1 - j / TR * .6); }
  }
  bN.count = bi; bM.count = mi; bN.instanceMatrix.needsUpdate = bM.instanceMatrix.needsUpdate = bN.instanceColor.needsUpdate = bM.instanceColor.needsUpdate = true; shad.count = si; shad.instanceMatrix.needsUpdate = true; tg.setDrawRange(0, ti); for (const k of ['position', 'tint', 'size']) tg.attributes[k].needsUpdate = true;
  /* pins, bulbs, board */
  const cool = Math.exp(-real * 9), dim = Math.exp(-real * .8); for (let i = 0; i < PINS.length; i++) { pinHot[i] *= cool; pinLit[i] *= dim; const k = pinHot[i], q = pinLit[i], c = pinCol[i]; pins.setColorAt(i, C.setRGB(.20 + c.r * q * 1.5 + k * 2.6, .12 + c.g * q * 1.5 + k * 2.3, .045 + c.b * q * 1.5 + k * 1.9)); halo.setColorAt(i, C.copy(c).multiplyScalar(q * .34 + k * 1.5)); } pins.instanceColor.needsUpdate = halo.instanceColor.needsUpdate = true;
  const F = G && G.F ? 1 : 0, bt = S.beatPos(); feverK += (F - feverK) * Math.min(1, real * 5);
  const goal = G && !G.done || heatV > .02 ? clamp((life.combo - 1) / 13, 0, 1) : 0; heatV += (goal - heatV) * (1 - Math.exp(-real * (goal < heatV ? 8 : 5))); hitK *= Math.exp(-real * 1.6); runA += real * (4.6 + heatV * 9 + F * 7);
  for (let i = 0; i < BULB.length; i++) { const w = (Math.sin(i * .56 - runA) + 1) / 2, e = .30 + w * w * w * (2 + zoom + heatV) + hitK * .8; if (feverK > .5) C.setHSL((i / BULB.length * 2 + clock * .9) % 1, 1, .5).multiplyScalar(.5 + e * 1.4); else C.setRGB(1.35 * e, (.84 - heatV * .34) * e, (.36 - heatV * .24) * e); bulbs.setColorAt(i, C); bhalo.setColorAt(i, C.multiplyScalar(.13)); } bulbs.instanceColor.needsUpdate = bhalo.instanceColor.needsUpdate = true;
  for (let i = 0; i < 4; i++) { if (feverK > .5) C.setHSL((clock * .7 + i * .25) % 1, 1, .55).multiplyScalar(1.7); else C.setRGB(1.5, .95 - heatV * .5, .38 - heatV * .3).multiplyScalar(.75 + heatV * .6 + hitK + .2 * Math.sin(clock * 3 + i * 1.57)); boss.setColorAt(i, C); } boss.instanceColor.needsUpdate = true;
  HOT.setHSL((.86 + Math.sin(clock * 1.3) * .1) % 1, 1, .42); TEAL.lerp(C.set(court && court.board || TINT[stage]), Math.min(1, real * 3)); frameM.color.lerp(wantF, Math.min(1, real * 4)); if (court && court.board) C.set(TINT[stage]), TEAL.lerp(C, .012); fill.color.setHSL(feverK > .5 ? (clock * .5) % 1 : .05, 1, .6); fill.intensity = 4 + feverK * 7;
  const pulse = (1 - bt) ** 2 * flashy; courtU.uW.value = hallU.uW.value = clock; courtU.uT.value.copy(TEAL); courtU.uF.value = feverK; courtU.uB.value = pulse; courtU.uE.value = heatV; courtU.uZ.value = zoom; courtU.uS.value = 210 + cam.position.x * 190 + Math.sin(clock * .33) * 150; for (const r of courtU.uR.value) r.z += real * (.35 + .65 * warp);
  hallU.uX.value += (clamp(heatV * .75 + hitK + feverK * .5, 0, 1) - hallU.uX.value) * Math.min(1, real * 7); hallU.uF.value = feverK; hallU.uD.value = 1 - zoom * .55; hallU.uM.value = Math.min(1, hallU.uM.value + real * 1.6); hallU.uP.value += (hallP - hallU.uP.value) * Math.min(1, real * 3); hallU.uK.value += ((court && court.back ? .55 : 0) - hallU.uK.value) * Math.min(1, real * 3); if (court && court.back) hallU.uT.value.lerp(C.set(court.back), Math.min(1, real * 3)); tubeU.uW.value = runA * 1.1; tubeU.uE.value = Math.min(1, heatV + hitK * .5); tubeU.uF.value = feverK;
  /* star, gate, guard, hoops */
  if (G && G.b.env && G.b.env.mv) gates.forEach((g, i) => { if (G.b.gates[i]) g.position.x = X(H.gateX(G.b, G.b.gates[i], W)); });
  wind(real, dt);
  star.k = (star.k || 0) * Math.exp(-real * 6); star.rotation.y = Math.sin(clock * 2.6) * .7; star.scale.setScalar(1 + star.k * 1.1 + Math.sin(clock * 5) * .06); starM.emissiveIntensity = 1 + star.k * 7; starG.scale.setScalar(.56 + star.k * 1.3 + Math.sin(clock * 5) * .05); starG.material.opacity = .20 + star.k; starX.rotation.z = clock * .9; starX.scale.setScalar(.46 + star.k * 1.7 + .12 * Math.sin(clock * 3.7)); starX.visible = starG.visible = !!G;
  for (const g of gates) { g.k *= Math.exp(-real * 7); if (g.tx) { const q = .2 * (1 + g.k * .7 + Math.sin(clock * 6) * .05); g.tx.scale.set(q * g.tx.userData.a * (g.tx.userData.k || 1), q, 1); } g.gl.material.opacity = .26 + g.k * .9; g.u.uK.value = g.k; }
  guard.k = (guard.k || 0) * Math.exp(-real * 8); guard.scale.setScalar((guard.r0 || 1) * (1 + guard.k * .5)); guard2.scale.copy(guard.scale); guard.material.emissive.setHSL((clock * .6) % 1, 1, .55); guard.material.emissiveIntensity = .8 + guard.k * 5;
  hoops.forEach((h, i) => { const u = courtU.uH.value[i], k = courtU.uK.value[i]; h.fl *= Math.exp(-real * 5.5); u.w = h.fl * Math.min(1, h.pop * 4); u.z = [0, .10, .16, .24, .55, .95][h.l] * (h.l > 3 ? .84 + .16 * Math.sin(clock * 5 + i) : 1) * clamp(h.pop, 0, 1); h.uS.value += dt; if (h.l === 5) k.setHSL((clock * .7) % 1, 1, .55); });
  for (const h of hoops) {
    if (h.pop < 1) h.pop = Math.min(1, h.pop + real * 4.2); const k = clamp(h.pop, 0, 1) - 1, w = Math.sin(h.sw * 16) * h.sw; h.g.scale.setScalar(Math.max(.001, 1 + 2.4 * k ** 3 + 1.4 * k ** 2)); h.sw *= Math.exp(-real * 5);
    if (h.r) h.net.scale.set(1 - w * .10, 1 + w * .10, 1 - w * .10); if (h.nh) { const q = h.nh * (1 + h.sw * .7 + (h.l > 3 ? Math.sin(clock * 6) * .06 : 0)); h.num.scale.set(q * h.num.userData.a, q, 1); }
    if (h.l === 5) { h.rm.color.setHSL((clock * .7) % 1, 1, .5); h.rm.emissive.copy(h.rm.color); h.gl.material.color.copy(h.rm.color); }
    h.gl.scale.setScalar((h.r || .2) * 4.6 * (1 + h.sw + (h.l > 3 ? .12 * Math.sin(clock * 7) : 0))); h.rm.emissiveIntensity = [.04, .22, .5, .8, .95, 1.05][h.l] + h.sw * 3;
  }
  bits(real, dt); letters(real); camera(real, o, bt); fly(real); board();
}
// the side wind, as streaks across the board
const WN = 22, streaks = Array.from({ length: WN }, () => { const m = glow(0xbfe0ff, 1, 0, 0, .3, machine); m.scale.set(.5, .016, 1); m.visible = false; m.p = [rnd() * 3.4 - 1.7, rnd() * 4.6 - 2.1, .6 + rnd() * .8]; return m; });
function wind(real, dt) { const w = G && G.b.env ? G.b.env.wind : 0; for (const m of streaks) { m.visible = !!w; if (!w) continue; m.p[0] += Math.sign(w) * m.p[2] * dt * 3.4; if (Math.abs(m.p[0]) > 1.75) m.p[0] = -Math.sign(w) * 1.74; m.position.set(m.p[0], m.p[1], .34); m.material.opacity = .5 * (1 - (m.p[0] / 1.75) ** 2); } $('#wd').textContent = w ? (w > 0 ? '風 →' : '← 風') : ''; }
function bits(real, dt) {
  for (let i = 0; i < PN; i++) if (pl[i] > 0) { pl[i] -= dt; const k = Math.max(0, pl[i] / pm[i]), j = i * 3; pv[j + 1] -= 5 * dt; for (let q = 0; q < 3; q++) { pp[j + q] += pv[j + q] * dt; pc[j + q] = pb[j + q] * k; } if (!k) ps[i] = 0; }
  for (const k of ['position', 'tint', 'size']) pg.attributes[k].needsUpdate = true;
  const air = cd.some(c => c.t > 0); conf.visible = air || conf.was; conf.was = air; if (conf.visible) cd.forEach((c, i) => {
    if (c.t > 0) { c.t -= dt; c.vy -= 9.5 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.r[0] += c.w[0] * dt; c.r[1] += c.w[1] * dt; dm.position.set(c.x, c.y, c.z); dm.rotation.set(c.r[0], c.r[1], 0); dm.scale.setScalar(clamp(c.t * 3, .0001, 1)); } else dm.scale.setScalar(.0001);
    dm.updateMatrix(); conf.setMatrixAt(i, dm.matrix);
  }); if (conf.visible) conf.instanceMatrix.needsUpdate = true;
  for (const r of rings) if (r.visible) { r.t += real / r.d; if (r.t >= 1) r.visible = false; else { r.scale.setScalar(.05 + r.s * (1 - (1 - r.t) ** 3)); r.material.opacity = (1 - r.t) ** 1.5 * .55; } }
  for (const m of pops) if (m.visible) { m.t += real; const k = m.t / .75; if (k >= 1) { m.visible = false; continue; } const s = m.h * (m.t < .09 ? .4 + m.t / .09 * .95 : 1 + .35 * Math.exp(-(m.t - .09) * 16)); m.scale.set(s * m.userData.a, s, 1); m.position.set(m.x, m.y + .62 * (1 - (1 - k) ** 2.4), .55); m.material.opacity = k > .7 ? (1 - k) / .3 : 1; }
}
function letters(real) {
  const vh = 10 * Math.tan(cam.fov * PI / 360), vw = Math.min(vh * cam.aspect, 2.1); let on = 0;
  if (bg) {
    bg.t += real; const t = bg.t; big.visible = !!tex[bg.n]; dress(big, bg.n, 1); const w = vw * bg.w, s = t < .11 ? lerp(3.4, 1, (t / .11) ** 2) : 1 + .13 * Math.exp(-(t - .11) * 13) * Math.cos((t - .11) * 40) + t * .03;
    big.scale.set(w * s, w / big.userData.a * s, 1); big.position.set(0, bg.y * vh / 2.7, .01); big.rotation.z = -.05 + .02 * Math.sin(t * 9); big.material.opacity = t < .05 ? t / .05 : clamp(1 - (t - bg.d) / .16, 0, 1);
    if (!bg.hit && t > .11) { bg.hit = 1; shake(.3); S.kick(.6); } rays.position.y = big.position.y; if (bg.rays) { rays.material.color.setHSL((clock * .5) % 1, .8, .5); if (t < bg.d) on = .55; }
    if (t >= bg.d + .16) { bg = bq.shift() || null; if (!bg) big.visible = false; }
  }
  rays.material.opacity = lerp(rays.material.opacity, on, Math.min(1, real * 10)); rays.visible = rays.material.opacity > .01; rays.rotation.z = clock * .5; flK *= Math.exp(-real * 12); flash.material.opacity = flK; flash.visible = flK > .01;
}
function camera(real, o, bt) {
  noz.k = (noz.k || 0) * Math.exp(-real * 14); noz.position.set(X(axS), Y3(24) - noz.k * .05, 0); beam.position.x = X(axS); beam.position.y = Y3(34) - 2.05; beamU.uK.value += ((held ? 1 : .35) - beamU.uK.value) * Math.min(1, real * 14); beamU.uC.value.setRGB(1, .56 - heatV * .30, .20 - heatV * .14); nozL.color.setRGB(1.5 + noz.k * 3, .8 - heatV * .4 + noz.k * 2.4, .28 - heatV * .2 + noz.k * 1.6); noz.visible = beam.visible = !!G;
  trauma = Math.max(0, trauma - real * 1.7); punch *= Math.exp(-real * 6);
  const sh = trauma * trauma * .16, n = (a, b) => Math.sin(clock * a + b) * .6 + Math.sin(clock * a * 1.73 + b * 2) * .4, fy = o.n ? o.y / o.n * .02 : 0, bob = feverK * (1 - bt) ** 3 * .09 * calm;
  bobA = lerp(bobA, o.n ? o.x / o.n * .1 : 0, Math.min(1, real * 5)); const z = zoom * zoom * (3 - 2 * zoom), D = dist * lerp(1, .4, z) - punch * .32 - bob, tx = lerp(bobA, focus[0] * .85, z), ty = lerp(offY + fy, focus[1] + .35 + offY * .3, z);
  cam.position.set(tx + n(47, 1) * sh + bobA * 1.6 + Math.sin(clock * .5) * .12, ty + lerp(.55, .95, z) + n(53, 4) * sh, D); cam.lookAt(tx, ty, .1); cam.rotation.z += n(41, 7) * sh * .25 + z * .05 * Math.sign(focus[0] || 1);
  aimCam.aspect = cam.aspect; aimCam.position.set(0, offY + .55, dist); aimCam.lookAt(0, offY, .1); aimCam.updateProjectionMatrix(); aimCam.updateMatrixWorld(); ptM.uniforms.k.value = innerHeight * pr / (2 * Math.tan(cam.fov * PI / 360)); courtU.uP.value = 200 * Math.tan(cam.fov * PI / 360) * cam.position.z / (innerHeight * pr);
}
function board() {
  if (!G) return; const o = ovr(), Y = G.Y, d = Y.line ? Y.line.at - Math.round(o) : 0; ovS += (o - ovS) * .2; const t = String(Math.round(ovS)), cl = !G.done && G.clutch > 0 ? `+${Math.ceil(G.clutch / Y.money)} 以上のリングで${Y.line.to}` : '', s = Y.score != null ? `スコア ${Y.score + G.gain.reduce((a, b) => a + b, 0)}` : !Y.line ? '最後の舞台' : d > 0 ? `${Y.line.nm}まであと${d}` : `${Y.line.nm}に届いた`;
  if ($('#cl').textContent !== cl) { $('#cl').textContent = cl; if (cl) bump($('#cl'), 1.5); }
  if ($('#on').textContent !== t) { $('#ov').classList.toggle('w3', t.length > 2); const was = +$('#on').textContent; $('#on').textContent = t; const o2 = $('#ov'); bump(o2, +t > was ? 1.2 : 1.05); if (+t > was) { o2.classList.remove('up'); void o2.offsetWidth; o2.classList.add('up'); } } const e = $('#ln'), ok = !!Y.line && d <= 0; if (e.textContent !== s) e.textContent = s; if (ok !== e.classList.contains('ok')) { e.classList.toggle('ok', ok); if (ok && G.rel) { S.own('cheer2', .6, 1, false, true); S.own('heat', .6); hitK = Math.max(hitK, .9 * flashy); shake(.15); bump(e, 1.5); } }
}
// a slow phone first loses sharpness, then the bloom
// nobody is pressing and balls are waiting: after a moment, say how to play (sooner for someone who never has)
let idle = 0, played = false; const hint = real => { const w = !!G && !G.done && !held && G.rel < G.n; if (held) played = true; idle = w ? idle + real : 0; const on = w && idle > (played ? 4 : .9); if ($('#ht').hidden === on) $('#ht').hidden = !on; };
// Picture quality. A slow picture is first tried once at the lowest setting: when that is no faster, the phone itself holds the frame rate
// (iPhone 省電力モード gives 30 a second) and the full picture stays; otherwise it steps down only as far as it helps. Before v2.0.4 such a
// phone was led to the roughest picture for nothing. The edges stay smoothed at every setting: only the glow and the resolution go
const PR0 = pr, QL = [[2, 1], [1.5, 1], [1.5, 0], [1.25, 0], [1, 0]], Q = { ms: 0, step: 0, probe: 0, from: 0, goal: 21, lock: false };
let last = 0, acc = 0, fr = 0, bad = 0, useB = true, asleep = false;
function quality(n) { Q.step = n; pr = Math.min(PR0, QL[n][0]); useB = bloom.enabled = !!QL[n][1]; size(); acc = 0; fr = -8; }
function judge() {
  Q.ms = acc * 1000 / fr; acc = fr = 0;
  if (Q.probe) { Q.probe = 0; if (Q.ms > Q.from * .85) { Q.lock = true; quality(0); } else { Q.goal = Math.max(21, Q.ms * 1.12); quality(1); } return; }
  bad = !Q.lock && !document.hidden && G && G.Y.yi > 0 && Q.ms > Q.goal ? bad + 1 : 0;
  if (bad > 1 && Q.step < 4) { bad = 0; if (Q.step) quality(Q.step + 1); else { Q.probe = 1; Q.from = Q.ms; quality(4); } }
}
function frame(now) {
  if (!shown) { last = 0; return; } requestAnimationFrame(frame); if (!last) last = now - 16; if (paused || asleep) { last = now; return; } const real = clamp((now - last) / 1000, .001, .05); last = now; tick(real); hint(real); draw();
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
    size(); lay(PLAIN); G.done = true; await Promise.race([hallPic(0), sleep(4000)]); hallU.uM.value = 1;
    for (const o of [big, rays, flash, noz, beam, ...rings, ...pops]) o.visible = true; dress(big, 'rb', 1); await breath();
    try { // the shaders are built in the background, for the target the board is really drawn to, then the glow's own
      const quads = new THREE.Scene(), geo = new THREE.PlaneGeometry(1, 1), soft = [bloom.materialHighPassFilter, ...bloom.separableBlurMaterials, bloom.compositeMaterial, bloom.blendMaterial].filter(Boolean); soft.forEach(m => quads.add(new THREE.Mesh(geo, m)));
      R.setRenderTarget(fieldRT); const f = R.compileAsync(fieldS, fieldC); R.setRenderTarget(comp.readBuffer); const a = R.compileAsync(scene, cam), b = R.compileAsync(quads, cam); R.setRenderTarget(null); await Promise.race([Promise.all([a, b, f]), sleep(6000)]);
    } catch { } await breath(); draw(); for (const o of [big, rays, flash, ...rings, ...pops]) o.visible = false; // build every shader before the first ball
    setTimeout(() => TN.forEach(texGet), 50); return api;
  }),
  onpress: null, get on() { return shown; }, get top() { return wide.matches ? 8 : $('#hud').offsetHeight; },
  // v3.1.0: a line of news covers the gauge for a moment: over the board it stood on the combo and the big words
  get news() { const g = $('#gg'); return wide.matches ? 0 : $('#hud').offsetHeight - (g.hidden ? 8 : 21); },
  // a picture lies over everything: nothing is drawn under it
  still(v) { asleep = !!v; },
  // a new life, or the same one taken up again
  begin(o) { leave = false; if (!o.resume) { life = { stars: 0, combo: 0, best: 0, n4: 0, n5: 0, slowN: 0 }; for (let i = 0; i < 19; i++) dot(i); $('#cb').style.opacity = 0; } if (o.carry) Object.assign(life, o.carry); calm = o.calm ? .25 : 1; flashy = o.flash ? .3 : 1; short = o.short ? .6 : 1; api.talent(o.talent); st = o.st.slice(); skE.forEach((_, i) => bar(i)); ovS = ovr(); bg = null; bq = []; big.visible = false; if (!o.resume) { heatV = hitK = 0; pinLit.fill(0); } orbs.length = 0; $('#fc').src = o.face || ''; $('#fc').hidden = !o.face; },
  talent(t) { $('#ta').textContent = '素質' + t; $('#ta').dataset.t = t; },
  show() { if (shown) return; shown = true; root.hidden = false; size(); last = 0; requestAnimationFrame(frame); },
  pause() { if (!shown || paused) return; paused = true; held = false; S.play = 0; $('#ps').hidden = false; }, resume() { paused = false; S.play = 1; $('#ps').hidden = true; },
  // back home: the year, or the word between two years, ends here and says so to the game
  /* v3.3.13: how long (s) a page that would cover the board still has to wait: .42 after the last ball came down, .62 after a big word came */
  rest() { return Math.max(0, .42 - (performance.now() - landAt) / 1000, bg ? .62 - bg.t : 0); },
  quit() { api.resume(); S.play = 0; if (G && !G.done) { G.done = true; G.no(quitErr()); } else leave = true; },
  get carry() { const { stars, combo, best } = life; return { stars, combo, best }; },
  get paused() { return paused; },
  hide() { paused = asleep = false; $('#ps').hidden = true; shown = false; held = false; root.hidden = true; S.play = 0; S.fv = 0; R.setSize(4, 4, false); comp.setSize(4, 4); /* v2.7.0: a phone gets the memory of the hidden board back; show() sizes it again */ },
  year,
  // solid: nothing is left to stop or leave (the last word of 今日の挑戦)
  async moment(k, solid) {
    const n = MOMENT[k][0], d = MOMENT[k][1] * short; S.play = 0; if (solid) $('#qt').hidden = true;
    if (k === 'stay' || k === 'quit') { title(k, { p: 1, d: d / 1000 - .1 }); bq = []; S.file(k === 'quit' ? 'miss' : 'impact', .7, 1, 1); shake(.5); }
    else { title(k, { p: 1, d: d / 1000 - .05, rays: n > 1 }); bq = []; S.file(n > 2 ? 'fan_rb' : 'fan_gold', .8, 1, 1); if (n) S.file('crowd', .6, 1, 1); S.kick(1); shake(.3 + n * .15); boom(0xffffff, .1 + n * .1); coins(-1, -1.5, 20 + n * 25, n < 3, 6 + n * .5); coins(1, -1.5, 20 + n * 25, n < 3, 6 + n * .5); }
    try { await rest(d); } finally { $('#qt').hidden = false; }
  },
  qa: { get g() { return G; }, get life() { return life; }, Q, hold: v => { held = v; }, aim: x => { ax = x; }, force: l => { force = l; }, get info() { return { pr, useB, step: Q.step, ms: Q.ms, warp, zoom, slowOn, heat: heatV }; }, frame(dt) { tick(dt); draw(); } }
};
export default api;
