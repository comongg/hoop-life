import * as THREE from '../../vendor/three-0.180.0/three.module.min.js';
import { mergeGeometries } from '../../vendor/three-0.180.0/utils/BufferGeometryUtils.js';
import { EffectComposer } from '../../vendor/three-0.180.0/postprocessing/EffectComposer.js';
import { RenderPass } from '../../vendor/three-0.180.0/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../../vendor/three-0.180.0/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../../vendor/three-0.180.0/postprocessing/OutputPass.js';
import { makeMoves, HZ, HY, SL, TR } from './moves.js?v=1';

/* HOOP LIFE 試合 (v2.9.0): the court a match is shown on. Ten badges with the faces of the players, ringed in the colour of their team, run, pass, shoot and
   dunk over a floor of light. The game has worked out the match before; this file only shows the plays it is told, one after the other, and calls back
   when a ball goes in. It knows nothing of points, prizes or saves. Units are metres: x across the court, z along it; the own team attacks z = -HZ.
   v3.3.0 (owner: the badges should move with care): where everybody runs, jumps and passes is worked out in moves.js; here it is drawn. */
const canvas = document.querySelector('#mz'), S = window.DropSnd, PI = Math.PI, rnd = Math.random, col = h => new THREE.Color(h), lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), outC = k => 1 - (1 - k) ** 3;
const FLOOR = { '': 0x0c3040, street: 0x30343c, ice: 0x3b86a8, neon: 0x3a0f70, gold: 0x6a4608 };

/* ---------- renderer ---------- */
if (window.gpuFree) await window.gpuFree();
const R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.1;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .5, 160); scene.background = col(0x04070d); scene.add(cam);
{ const p = new THREE.PMREMGenerator(R), e = new THREE.Scene(), pan = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; e.background = col(0x0a1420); pan(0xffffff, 5, 6, 2, 0, 7, 2); pan(0xffc890, 3, 2, 6, 7, 2, 2); pan(0x90c0ff, 3, 2, 6, -7, 2, 2); scene.environment = p.fromScene(e, .03).texture; p.dispose(); }
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), comp = new EffectComposer(R, rt), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .5, .4, 1);
bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace('texture2D( tDiffuse, vUv )', 'min( texture2D( tDiffuse, vUv ), vec4( 3.0 ) )');
comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass());
const breath = () => new Promise(r => setTimeout(r, 24)); await breath();

/* ---------- textures: soft light as numbers (iOS dithers a drawn gradient), a ball, small labels ---------- */
const soft = (n, f) => { const d = new Uint16Array(n * n * 4), h = THREE.DataUtils.toHalfFloat, one = h(1); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, r = Math.hypot((x + .5) / n * 2 - 1, (y + .5) / n * 2 - 1); d[i] = d[i + 1] = d[i + 2] = one; d[i + 3] = h(r >= 1 ? 0 : f(r)); } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const glowT = soft(64, k => Math.exp(-k * k * 6) * (1 - k ** 3)), ringT = soft(128, k => k > .98 ? 0 : k > .92 ? (.98 - k) / .06 : k > .6 ? ((k - .6) / .32) ** 5 : 0);
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const ballT = cv(256, 128, (g, w, h) => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = x / w * 2 * PI, b = y / h * PI, nx = -Math.cos(a) * Math.sin(b), ny = Math.cos(b), nz = Math.sin(a) * Math.sin(b), q = Math.atan2(nz, ny), seam = Math.min(Math.abs(nx), Math.abs(ny), Math.abs(Math.abs(nx) - .64 - .13 * Math.cos(2 * q))) < .05, c = seam ? [30, 12, 6] : [246, 104, 28], i = (y * w + x) * 4; for (let k = 0; k < 3; k++) d.data[i + k] = c[k]; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); });
const text = (t, c) => cv(512, 256, g => { g.font = (t.length > 3 ? 104 : 190) + 'px "Dela Gothic One",Anton,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = '#0a0a12'; g.strokeText(t, 256, 136); g.fillStyle = c; g.fillText(t, 256, 136); });

/* ---------- the floor: glass over dots of light; the light of the two teams meets on it and is pushed to and fro by the score ---------- */
const world = new THREE.Group(); scene.add(world); const MR = 10, FX = 60, FZ = 108; // the dots: 60 x 108 of 0.3 m
const U = { uTr: { value: null }, uW: { value: 0 }, uA: { value: col(0xff8a2a) }, uB: { value: col(0x3f8cff) }, uF: { value: col(FLOOR['']) }, uM: { value: 0 }, uX: { value: 0 }, uD: { value: 1 }, uP: { value: .02 }, uSp: { value: new THREE.Vector4(0, 0, 3, 0) }, uR: { value: Array.from({ length: MR }, () => new THREE.Vector4(0, 0, 9, 0)) }, uC: { value: Array.from({ length: MR }, () => col(0)) }, uL: { value: null } };
const fieldRT = new THREE.WebGLRenderTarget(FX, FZ, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), fieldS = new THREE.Scene(), fieldC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
fieldS.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 vU; uniform sampler2D uTr; uniform vec3 uA, uB, uC[${MR}]; uniform vec4 uR[${MR}]; uniform float uW, uM, uX;
void main() { vec2 m = (floor(vU * vec2(${FX}., ${FZ}.)) + .5) * .3 - vec2(${(FX * .15).toFixed(2)}, ${(FZ * .15).toFixed(2)}); float edge = -uM * 9. + sin(m.x * .8 + uW * 2.1) * .35 + sin(m.x * .37 - uW * 1.3) * .4, s = smoothstep(edge - .5, edge + .5, m.y), a = abs(m.y - edge); vec3 t = mix(uB, uA, s); vec3 L = t * (.060 + .05 * sin(m.y * (s > .5 ? 1. : -1.) * 1.6 + uW * 5.) + .55 * exp(-a * a * 5.) + .12 * exp(-a * .55));
  vec3 tr = texture2D(uTr, vU).rgb; L += uA * tr.r + uB * tr.g + vec3(1., .80, .50) * tr.b;
  for (int i = 0; i < ${MR}; i++) { float g = uR[i].z, w = uR[i].w; if (g > 1.2) continue; float r = length(m - uR[i].xy), x = (r - g * (7. + 5. * min(w, 2.))) / (.45 + g * 1.1); L += uC[i] * w * (exp(-x * x) * exp(-g * 3.6) * 1.5 + exp(-r * r / (.8 + 1.6 * w)) * exp(-g * 7.) * 1.3); }
  gl_FragColor = vec4(L * (1. + uX * .5), 1.); }` })));
const floorU = Object.assign({}, U, { uL: { value: fieldRT.texture } }), floorM = new THREE.ShaderMaterial({ uniforms: floorU, vertexShader: 'varying vec2 vP; void main() { vP = vec2(position.x, -position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 vP; uniform sampler2D uL; uniform vec3 uA, uB, uF; uniform vec4 uSp; uniform float uW, uM, uX, uD, uP;
float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
float court(vec2 p) { vec2 a = abs(p); float d = abs(box(p, vec2(7.5, 14.))); if (a.x < 7.5) d = min(d, a.y); d = min(d, abs(length(p) - 1.8)); d = min(d, abs(box(a - vec2(0., 11.1), vec2(2.45, 2.9)))); d = min(d, abs(length(a - vec2(0., 8.2)) - 1.8)); float r = length(a - vec2(0., 12.42)); if (a.y < 14.) d = min(d, a.y < 11.01 ? abs(r - 6.75) : abs(a.x - 6.6)); if (a.y < 12.5) d = min(d, abs(r - 1.25)); return d; }
void main() { vec2 p = vP; float e = length(p / vec2(11., 19.)); vec3 c = uF * (.10 + .30 * exp(-e * e * 1.6)); float in_ = step(abs(p.x), 7.5) * step(abs(p.y), 14.); vec2 a = abs(p); float key = step(a.x, 2.45) * step(8.2, a.y) * in_; c += mix(uB, uA, step(p.y, 0.)) * key * .045;
  vec2 g = (p + vec2(${(FX * .15).toFixed(2)}, ${(FZ * .15).toFixed(2)})) / .3, f = fract(g) - .5; float aa = uP / .3, d0 = mix(1. - smoothstep(.28 - aa, .28 + aa, length(f)), .24, smoothstep(.3, .6, aa)); vec3 L = texelFetch(uL, ivec2(clamp(floor(g), vec2(0.), vec2(${FX - 1}., ${FZ - 1}.))), 0).rgb; c += L * (d0 + .07) * (.35 + .65 * in_);
  float d = court(p), ln = 1. - smoothstep(.045, .045 + uP * 1.5, d); c += vec3(.80, .93, 1.) * (ln * .85 + exp(-d * 5.) * .10);
  float sp = exp(-dot(p - uSp.xy, p - uSp.xy) / (uSp.z * uSp.z + .01)); c = mix(c, c * (.18 + 1.5 * sp) + vec3(1., .92, .75) * sp * .10, uSp.w); gl_FragColor = vec4(c * uD * smoothstep(1.62, 1.05, e), 1.); }` });
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(FX * .3, FZ * .3), floorM); m.rotation.x = -PI / 2; world.add(m); }
let wi = 0; function wave(x, z, c, w) { wi = (wi + 1) % MR; U.uR.value[wi].set(x, z, 0, w); U.uC.value[wi].copy(c); }
/* the dots under a runner stay lit for a moment: a second small picture, each time the last one a little darker with the way of this moment added */
const TN = 11, TU = { uP: { value: null }, uK: { value: .9 }, uS: { value: Array.from({ length: TN }, () => new THREE.Vector4()) }, uV: { value: Array.from({ length: TN }, () => new THREE.Vector4(0, 0, 0, 1)) } }, trS = new THREE.Scene(), tr = [0, 1].map(() => new THREE.WebGLRenderTarget(FX, FZ, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }));
trS.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: TU, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 vU; uniform sampler2D uP; uniform float uK; uniform vec4 uS[${TN}], uV[${TN}];
void main() { vec2 m = (floor(vU * vec2(${FX}., ${FZ}.)) + .5) * .3 - vec2(${(FX * .15).toFixed(2)}, ${(FZ * .15).toFixed(2)}); vec3 L = max(texture2D(uP, vU).rgb * uK - .004, 0.);
  for (int i = 0; i < ${TN}; i++) { vec2 a = m - uS[i].xy, b = uS[i].zw - uS[i].xy; a -= b * clamp(dot(a, b) / max(dot(b, b), 1e-4), 0., 1.); L = max(L, uV[i].xyz * exp(-dot(a, a) / uV[i].w)); }
  gl_FragColor = vec4(L, 1.); }` })));

/* ---------- the arena behind ---------- */
const HU = { uT: { value: null }, uW: U.uW, uX: U.uX, uD: U.uD }, hall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: HU, depthWrite: false, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 vU; uniform sampler2D uT; uniform float uW, uX, uD; float h1(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
void main() { vec2 u = vU; vec3 c = texture2D(uT, vec2(1. - abs(u.x * 2. - 1.) * .98, mix(.44, .98, u.y))).rgb; c = c * (.42 + .3 * uX); float st = smoothstep(.02, .10, u.y) * smoothstep(.62, .40, u.y); vec2 k = u * vec2(120., 60.); k.x += mod(floor(k.y), 2.) * .5; vec2 i = floor(k), f = fract(k) - .5; float h = h1(i), on = smoothstep(.93 - .45 * uX, .97 - .45 * uX, h), tw = .5 + .5 * sin(uW * (1.2 + h * 4.) + h * 60.), z = step(.993 - .02 * uX, h1(i + floor(uW * 9.) * .37)) * uX, r = dot(f, f); c += st * (vec3(1., .88, .7) * on * tw * exp(-r * 40.) * .55 + vec3(.9, .95, 1.) * z * exp(-r * 40.) * 1.8); gl_FragColor = vec4(c * uD * smoothstep(1., .75, u.y), 1.); }` })); scene.add(hall);
const wings = [-1, 1].map(s => { const m = new THREE.Mesh(hall.geometry, hall.material); m.rotation.y = -s * PI / 2; m.s = s; scene.add(m); return m; });
const tl = new THREE.TextureLoader(), hallLoad = new Promise(r => tl.load('img/bg_final.webp', t => { t.colorSpace = THREE.SRGBColorSpace; HU.uT.value = t; r(); }, undefined, r));

/* ---------- hoops ---------- */
scene.add(new THREE.HemisphereLight(0xffffff, 0x203040, 1.1)); const key = new THREE.DirectionalLight(0xfff2e0, 1.6); key.position.set(4, 18, 9); scene.add(key);
const std = o => new THREE.MeshStandardMaterial(o), add = (g, m, x = 0, y = 0, z = 0, p = world) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
const netG = (() => { const a = [], N = 10; for (const d of [-1, 1]) for (let j = 0; j < N; j++) { const p = []; for (let q = 0; q <= 8; q++) { const f = q / 8, t = (j + .25) / N * 2 * PI + d * f * 1.2, w = .72 * (1 - .42 * f ** .8); p.push(V3(w * Math.cos(t), -1.15 * f, w * Math.sin(t))); } a.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 12, .024, 5)); } return mergeGeometries(a); })();
const hoops = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, HY, s * HZ); world.add(g); const uS = { value: 9 }, rm = std({ color: 0xff5a1c, roughness: .3, metalness: .4, emissive: 0xff4a10, emissiveIntensity: .5 }), nm = std({ color: 0xffffff, roughness: .8, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: .25 });
  nm.onBeforeCompile = q => { q.uniforms.uS = uS; q.vertexShader = 'uniform float uS;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat nk = -position.y / 1.15, nw = exp(-uS * 4.5), nb = exp(-(nk - uS * 4.) * (nk - uS * 4.) / .0676) * nw; transformed.xz *= 1. + nb * .6 - .2 * nw * nk; transformed.y += sin(uS * 24.) * nw * nk * .3;'); };
  add(new THREE.TorusGeometry(.72, .055, 12, 40).rotateX(PI / 2), rm, 0, 0, 0, g); add(netG, nm, 0, 0, 0, g);
  const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: col(0xffffff) }, uK: { value: 0 } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vU; uniform vec3 uC; uniform float uK; float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); } void main() { vec2 p = (vU - .5) * vec2(3.2, 1.9); float o = abs(box(p, vec2(1.5, .86))), i = abs(box(p - vec2(0., -.28), vec2(.42, .32))), l = 1. - smoothstep(.03, .06, min(o, i)); vec3 c = mix(vec3(.9, .96, 1.), uC, .35 + .65 * min(1., uK)); gl_FragColor = vec4(c * (l * (.9 + uK * 2.) + exp(-o * 9.) * uK * .8 + .05), clamp(l * .9 + .10 + uK * .3 + exp(-o * 9.) * uK * .5, 0., 1.)); }' });
  add(new THREE.PlaneGeometry(3.2, 1.9), bm, 0, .62, s * .95, g); add(new THREE.BoxGeometry(.16, .10, .5), rm, 0, 0, s * .82, g); const iron = std({ color: 0x20242c, roughness: .4, metalness: .8 }), arm = add(new THREE.CylinderGeometry(.09, .13, 2.6, 10), iron, 0, .1, s * 2.0, g); arm.rotation.x = s * 1.05; add(new THREE.CylinderGeometry(.16, .22, 3, 12), iron, 0, -1.6, s * 3.0, g); return { g, uS, bm, rm, k: 0 }; });

/* ---------- badges ---------- */
const faces = new Map(), faceT = u => { if (!faces.has(u)) faces.set(u, new Promise(r => tl.load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; r(t); }, undefined, () => r(null)))); return faces.get(u); }, blank = cv(4, 4, g => { g.fillStyle = '#223'; g.fillRect(0, 0, 4, 4); });
const discG = new THREE.PlaneGeometry(2, 2), flatG = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2);
const VW = [0, 1].flatMap(side => SL.map(k => {
  const u = { uT: { value: blank }, uA: { value: 1 }, uC: { value: col(0xffffff) }, uG: { value: 0 }, uD: { value: 1 }, uW: U.uW, uL: { value: 0 }, uH: { value: 0 }, uE: { value: V3() } };
  const m = new THREE.Mesh(discG, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; uniform vec3 uE; void main() { vU = position.xy; vec2 q = position.xy; q = q * (1. - uE.z * .5) + uE.xy * dot(q, uE.xy) * uE.z * 1.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 0., 1.); }', fragmentShader: `varying vec2 vU; uniform sampler2D uT; uniform vec3 uC; uniform float uG, uD, uW, uL, uH, uA; vec3 hue(float h) { return clamp(abs(fract(h + vec3(0., .6667, .3333)) * 6. - 3.) - 1., 0., 1.); }
void main() { float r = length(vU), aa = fwidth(r) * 1.2, a = atan(vU.y, vU.x); if (r > 1.) discard; float al = 1. - smoothstep(.94 - aa, .94, r); vec3 f = texture2D(uT, vec2(vU.x * .56 + .5, vU.y * .56 * uA + 1. - .50 * uA)).rgb; if (!gl_FrontFacing) f = uC * (.16 + .30 * smoothstep(.62, .60, abs(r - .36)) * smoothstep(.10, .06, abs(r - .40))) + .02; f *= 1. - .35 * smoothstep(.45, .82, r); vec3 rc = mix(uC, hue(a / 6.283 + uW * .35), uH); if (uL > 0.) rc = mix(rc, vec3(1., .82, .35) * (1. + .7 * pow(max(0., .5 + .5 * sin(a * 3. - uW * 5.)), 4.)), uL * .75);
  float ring = smoothstep(.80 - aa, .80, r), lip = 1. - smoothstep(0., .025 + aa, abs(r - .80)); vec3 c = mix(f, rc * (.72 + .40 * vU.y + uG * .9), ring); c = mix(c, vec3(.02, .02, .04), lip * .85); c += rc * uG * .35 * smoothstep(.55, .80, r) * (1. - ring); gl_FragColor = vec4(c * uD, al); }` })); m.renderOrder = 10; world.add(m);
  const sh = new THREE.Mesh(flatG, new THREE.MeshBasicMaterial({ map: glowT, color: 0x000000, transparent: true, opacity: .62, depthWrite: false })); sh.renderOrder = 2; world.add(sh);
  const rg = new THREE.Mesh(flatG, new THREE.MeshBasicMaterial({ map: ringT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); rg.renderOrder = 3; world.add(rg);
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(1.75, .62), new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, depthTest: false })); lb.renderOrder = 12; world.add(lb);
  return { side, k, u, m, sh, rg, lb, x: 0, z: 0, d: 1 };
}));
function label(t, d) { if (t.lb.material.map !== blank) t.lb.material.map.dispose(); t.lb.material.map = cv(254, 90, g => { g.fillStyle = '#070a14f5'; g.beginPath(); g.roundRect(4, 4, 246, 82, 41); g.fill(); g.lineWidth = 7; g.strokeStyle = '#' + t.u.uC.value.getHexString(); g.stroke(); g.textBaseline = 'middle'; g.fillStyle = '#d5deee'; g.font = '42px Anton,sans-serif'; g.textAlign = 'left'; g.fillText(t.k, 26, 49); g.fillStyle = '#fff'; g.font = '62px Anton,sans-serif'; g.textAlign = 'right'; g.fillText(String(d.ovr), 230, 49); }); t.lb.material.needsUpdate = true; }

/* ---------- ball, sparks, points ---------- */
const ball = add(new THREE.SphereGeometry(.42, 24, 16), std({ map: ballT, roughness: .5, emissive: 0xff5a10, emissiveIntensity: .25 }), 0, 1, 0), ballS = add(flatG, new THREE.MeshBasicMaterial({ map: glowT, color: 0, transparent: true, opacity: .55, depthWrite: false })), ballG = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowT, color: 0xff8a30, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); ball.renderOrder = 14; ballG.renderOrder = 13; ballS.renderOrder = 2;
const PN = 700, pg = new THREE.BufferGeometry(), pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 3), ps = new Float32Array(PN), P = Array.from({ length: PN }, () => ({ t: 0, T: 1 })), pk = { value: 1 }; let pi = 0;
for (const [n, a, k] of [['position', pp, 3], ['tint', pc, 3], ['size', ps, 1]]) pg.setAttribute(n, new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage));
{ const o = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: { k: pk }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, vertexShader: 'attribute float size; attribute vec3 tint; varying vec3 c; uniform float k; void main() { c = tint; vec4 p = modelViewMatrix * vec4(position, 1.); gl_PointSize = size * k / -p.z; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 c; void main() { float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; gl_FragColor = vec4(c * exp(-r * r * 5.) * (1. - r * r * r), 1.); }' })); o.frustumCulled = false; o.renderOrder = 15; world.add(o); }
/* the way of the ball through the air: a band of light that gets thin */
const RN = 22, rbP = new Float32Array(RN * 6), rbA = new Float32Array(RN * 2), rbG = new THREE.BufferGeometry(); rbG.setAttribute('position', new THREE.BufferAttribute(rbP, 3).setUsage(THREE.DynamicDrawUsage)); rbG.setAttribute('al', new THREE.BufferAttribute(rbA, 1).setUsage(THREE.DynamicDrawUsage));
rbG.setAttribute('sd', new THREE.BufferAttribute(new Float32Array(RN * 2).map((_, i) => i % 2 ? -1 : 1), 1));
{ const ix = []; for (let i = 0; i < RN - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } rbG.setIndex(ix); }
const rb = new THREE.Mesh(rbG, new THREE.ShaderMaterial({ uniforms: { uC: { value: col(0xff8a30) } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, side: THREE.DoubleSide, vertexShader: 'attribute float al, sd; varying float a, e; void main() { a = al; e = sd; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float a, e; uniform vec3 uC; void main() { float w = 1. - e * e; gl_FragColor = vec4((uC + .25 * w) * a * a * w * 1.5, 1.); }' })); rb.frustumCulled = false; rb.renderOrder = 13; world.add(rb);
const spark = (x, y, z, n, c, sp, sz = .5, life = .6, up = 0, gr = 9) => { n = Math.ceil(n * calm); for (let i = 0; i < n; i++) { const a = rnd() * 2 * PI, b = rnd() * 2 - 1, r = Math.sqrt(1 - b * b), v = sp * (.35 + rnd() * .65); Object.assign(P[pi = (pi + 1) % PN], { t: life * (.5 + rnd() * .6), T: life, x, y, z, vx: Math.cos(a) * r * v, vy: b * v + up, vz: Math.sin(a) * r * v, g: gr, s: sz * (.6 + rnd() * .8), c, k: 1 + rnd() }); } };
const pops = Array.from({ length: 6 }, () => { const m = add(new THREE.PlaneGeometry(4.4, 2.2), new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, depthTest: false })); m.visible = false; m.renderOrder = 20; m.t = 9; return m; }), words = new Map(); let po = 0;
function pop(t, side, x, y, z, big = 1) { const k = t + side; if (!words.has(k)) words.set(k, text(t, '#' + tint[side].clone().lerp(col(0xffffff), .25).getHexString())); const m = pops[po = (po + 1) % 6]; m.material.map = words.get(k); m.position.set(x, y, z); m.y0 = y; m.big = big; m.t = 0; m.visible = true; }

/* ---------- the running picture ---------- */
let shown = false, last = 0, pr = Math.min(devicePixelRatio || 1, 2), port = true, calm = 1, flashy = 1, tint = [col(0xff8a2a), col(0x3f8cff)], shakeA = 0, exc = 0, rest = 0, mo = 0, moT = 0, dimT = 1, rigs = [], pitch = .98, now = { d: 40, z: 0, oy: 0 }, aim = { d: 40, z: 0, oy: 0 }, view = [-1, 1], spot = 0, hue = 0, tempo = 0, lastHop = 0, sway = 0;
const q0 = new THREE.Quaternion(), qz = new THREE.Quaternion(), qy = new THREE.Quaternion(), ZA = V3(0, 0, 1), YA = V3(0, 1, 0), rx = V3(), tmp = V3(), tm2 = V3(), Q = { step: 0, probe: 0, from: 0, goal: 22, lock: false }, QL = [[2, 1], [1.5, 1], [1.5, 0], [1.1, 0]], PR0 = pr;
const flash = (c, a) => { const e = document.querySelector('.mzf'); if (!e) return; e.style.background = c; e.style.transition = 'none'; e.style.opacity = a * flashy; void e.offsetWidth; e.style.transition = 'opacity .32s ease-out'; e.style.opacity = 0; }, shake = a => { shakeA = Math.max(shakeA, a * calm); }, hex = side => '#' + tint[side].getHexString();

/* ---------- what the plays of moves.js let us see and hear ---------- */
const SFX = {
  pass: () => S?.file('bounce1', .20, 1.6), dribble: t => { if (rest - lastHop < .07) return; lastHop = rest; S?.file('bounce1', t.hot ? .26 : .09, .95 + rnd() * .1); }, floor: v => S?.file('bounce2', Math.min(.24, v * .018), 1.1),
  release: () => S?.own('pop1', .45), cut: () => S?.file('kyuin', .13, 2.3), rise: () => S?.file('kyuin', .35, 1.5), glass: () => S?.own('bump', .32), poke: () => S?.own('bump', .7), buzz: () => { S?.kick(.7); S?.slow(true, 1); }
};
const E = {
  get port() { return port; }, sfx(n, a) { if (!M.skip) SFX[n]?.(a); },
  /* the camera goes over to the half where it happens, and nearer when it counts. z: 1 the half court, less is nearer */
  cam(side, z) { view = [side, z]; aimAt(); },
  wave(x, z, side, w) { wave(x, z, tint[side], w); }, spark(x, y, z, n, side, sp) { spark(x, y, z, n, tint[side], sp, .6, .42); },
  /* through the net: light in the floor, the board and the hall */
  basket(side, big, o) { const h = hoops[side], z = side ? HZ : -HZ, c = tint[side]; h.uS.value = 0; h.k = 1 + big; if (M.skip) return; S?.own('net' + (1 + Math.floor(rnd() * 3)), .85) || S?.file('swish1', .6); if (big) { S?.own('gold', .5, 1, false, true); S?.kick(.9); } wave(0, z, c, 1.4 + big); spark(0, HY - .6, z, 26 + big * 50, c, 5 + big * 4, .7, .7, 1); exc = Math.min(1.3, exc + .45 + big * .4); shake(.14 + big * .5); if (big) flash('#fff', .13); { const a = !big ? 0 : port ? (rnd() < .5 ? -3.4 : 3.4) : side ? -3.6 : 3.6; pop('+' + o.pts, side, port ? a : 0, HY + (big ? .6 : 1.6), z + (port ? 0 : a), big ? 1.35 : 1); } },
  rim(side) { const s = side ? 1 : -1, g = hoops[side].g; M.way(.5, k => { g.rotation.x = s * .13 * (1 - k) * Math.cos(k * 17); }); },
  block(me, x, y, z) { if (M.skip) return; S?.own('bump', .9) || S?.file('impact', .5); S?.kick(.8); shake(.5); exc += .5; flash(hex(me.side), .20); wave(x, z, tint[me.side], 1.8); spark(x, y, z, 44, tint[me.side], 9, .7, .55); pop('BLOCK', me.side, x * .5, 4.8, z, 1.15); },
  steal(me) { if (M.skip) return; S?.file('kyuin', .3, 1.7); flash(hex(me.side), .14); wave(me.q.x, me.q.z, tint[me.side], 1.3); spark(me.q.x, 1.2, me.q.z, 22, tint[me.side], 5, .6, .4); },
  trail(me) { if (rnd() < .6) spark(me.q.x, .4 + rnd(), me.q.z, 1, tint[me.side], 1, .8, .36, 0, 0); },
  dark(on) { spot = on ? 1 : 0; dimT = on ? .55 : 1; if (on && !M.skip) S?.file('hint', .5); if (!on) { S?.slow(false); exc = 1.4; } }, light(me) { U.uSp.value.set(me.q.x, me.q.z, 3.2, U.uSp.value.w); },
  last(side) { E.cam(side, 1.1); if (M.skip) return; const g = side ? HZ : -HZ; flash('#fff', .5); shake(1); for (const c of [tint[side], col(0xffffff), col(0xffd060)]) spark(0, HY + 1, g, 50, c, 11, .8, 1.1, 3); wave(0, 0, tint[side], 3); },
  win(s, x, z) { exc = 1.5; wave(x, z, tint[s], 3); shake(.4); for (const c of [tint[s], col(0xffffff), col(0xffd060)]) spark(x, 4, z, 60, c, 12, .8, 1.2, 4); }
};
const M = makeMoves(E), T = M.T, B = M.ball; T.forEach((t, i) => { t.vw = VW[i]; });

/* three places for the camera: over the whole court and over each half. From each of them everything that matters is in the free part of the screen (between the score and the
   card of the play), whatever the shape of the screen: the distance is looked for */
function rig(L, z, hoop) {
  const w = innerWidth, h = innerHeight, top = port ? .185 : .17, bot = port ? .215 : .14, cx = port ? 0 : -z, cz = port ? z : 0; let lo = 12, hi = 140, y0 = 0, y1 = 0;
  const see = d => { cam.position.set(cx, Math.sin(pitch) * d, cz + Math.cos(pitch) * d); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld(); let ok = true; y0 = 9; y1 = -9; for (const [a, b] of L) { if (port) tmp.set(a, 0, b); else tmp.set(-b, 0, a); tmp.project(cam); if (Math.abs(tmp.x) > (port ? 1.03 : .97)) ok = false; y0 = Math.min(y0, tmp.y); y1 = Math.max(y1, tmp.y); } if (port) tmp.set(0, HY + 1.2, hoop); else tmp.set(-hoop, HY + 1.6, -1.4); tmp.project(cam); y1 = Math.max(y1, tmp.y); return ok && (y1 - y0) / 2 <= 1 - top - bot; };
  for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; if (see(d)) hi = d; else lo = d; } see(hi); return { d: hi, z, oy: ((y1 + y0) / 2 - (bot - top)) / 2 }; // the middle goes to the middle of the free part
}
function aimAt() { const [s, z] = view, a = rigs[2]; if (s === 'at') { aim.z = z; aim.d = a.d * (port ? .60 : .66); aim.oy = a.oy; return; } const b = s < 0 ? a : rigs[s], close = z === 'close', dunk = z === 'dunk', k = s < 0 ? 0 : close ? 1 : .86; aim.z = lerp(a.z, b.z, k) + (close ? (s ? 1.6 : -1.6) : dunk && port ? (s ? .8 : -5) : dunk ? (s ? 1.2 : -1.2) : 0); aim.oy = lerp(a.oy, b.oy, k); aim.d = lerp(a.d, b.d, k) * (close ? .82 : dunk ? .92 : s < 0 ? z : 1 - (1 - z) * 1.1); }
function size() {
  const w = innerWidth, h = innerHeight; port = h > w * 1.05; world.rotation.y = port ? 0 : -PI / 2; R.setPixelRatio(pr); R.setSize(w, h, false); comp.setPixelRatio(pr); comp.setSize(w, h); bloom.setSize(w * pr / 2, h * pr / 2);
  pitch = port ? .98 : .86; cam.clearViewOffset(); cam.fov = port ? 34 : 30; cam.aspect = w / h; cam.updateProjectionMatrix(); const half = s => [[8, s * 14.6], [-8, s * 14.6], [6.6, -s * 2.6], [-6.6, -s * 2.6]];
  rigs = [rig(half(-1), -6, -HZ - 1), rig(half(1), 6, HZ), rig([[8, 14.6], [-8, 14.6], [8, -14.6], [-8, -14.6]], 0, -HZ - 1)]; aimAt(); const d = rigs[2].d;
  const hw = 2 * Math.tan(cam.fov * PI / 360) * (d + (port ? 20 : 13)) * cam.aspect * 1.25; hall.scale.set(Math.max(hw, 46), Math.max(hw, 46) * .42, 1); hall.position.set(0, hall.scale.y / 2 - 1.5, port ? -20 : -13.5); for (const m of wings) { m.scale.set(46, 17, 1); m.position.set(m.s * (port ? 12.5 : 21), 6.5, port ? 2 : 8); } pk.value = h * pr / (2 * Math.tan(cam.fov * PI / 360)); U.uP.value = 2 * Math.tan(cam.fov * PI / 360) * d / (h * pr);
}
addEventListener('resize', () => { if (shown) size(); });
function tick(real) {
  const dt = M.tick(real); rest += real;
  const e = (a, b, k) => a + (b - a) * (1 - Math.exp(-real * k)); mo = e(mo, moT, 4); exc = Math.max(0, exc - real * .55); { const k = 6.2; now.z = e(now.z, aim.z, k); now.d = e(now.d, aim.d, k); now.oy = e(now.oy, aim.oy, k); } shakeA = Math.max(0, shakeA - real * 2.6); if (hue) tint[0].setHSL((rest * .25) % 1, 1, .58);
  U.uW.value = rest; U.uM.value = mo; U.uX.value = e(U.uX.value, Math.min(1, exc), 6); U.uD.value = e(U.uD.value, dimT, 6); U.uSp.value.w = e(U.uSp.value.w, spot, 7); for (const r of U.uR.value) r.z += dt;
  q0.copy(world.quaternion).invert().multiply(cam.quaternion); rx.set(1, 0, 0).applyQuaternion(q0); TU.uK.value = Math.exp(-dt * 5.2);
  // nearer ones are drawn over farther ones, each with its own label
  const near = [...T].sort((a, b) => (port ? a.q.z - b.q.z : a.q.x - b.q.x) + (a.y - b.y) * .8);
  near.forEach((t, i) => { t.vw.m.renderOrder = 10 + i * .1; t.vw.lb.renderOrder = 10.05 + i * .1; });
  T.forEach((t, i) => {
    const v = t.vw, S = t.S, w = 1 - t.sq * .6, h = 1 + t.sq, le = t.lean * (.4 + .6 * calm), r = TR * S, c = Math.cos(le), n = Math.sin(le), y = r * h + .10 + t.y + t.hop;
    v.m.position.set(t.q.x, y, t.q.z).addScaledVector(rx, -n * r * .8); qz.setFromAxisAngle(ZA, le); qy.setFromAxisAngle(YA, t.yaw + t.spin); v.m.quaternion.copy(q0).multiply(qz).multiply(qy); v.m.scale.set(r * w, r * h, r); v.u.uE.value.set(t.ex * c + t.ey * n, t.ey * c - t.ex * n, t.e * (.4 + .6 * calm));
    v.u.uG.value = t.glow; v.u.uC.value.copy(tint[t.side]); v.u.uH.value = hue && !t.side ? 1 : 0; v.d = e(v.d, spot && !t.hot ? .45 : 1, 7); v.u.uD.value = v.d * t.dim;
    v.sh.position.set(t.q.x, .02, t.q.z + .1); v.sh.scale.setScalar(2.3 * S * (1 - Math.min(.5, t.y * .14))); v.sh.material.opacity = .62 * (1 - Math.min(.45, t.y * .13)); v.rg.position.set(t.q.x, .03, t.q.z); v.rg.scale.setScalar(2.7 * S * (1 + t.glow * .4)); v.rg.material.color.copy(tint[t.side]).multiplyScalar((.6 + t.glow * 1.9) * t.dim);
    const o = Math.max(t.hot ? .95 : 0, clamp(1.35 - t.sp / 15, 0, 1)) * (1 - clamp((t.y - .9) / .8, 0, 1)); v.lb.visible = o > .02; v.lb.material.opacity = o * (.35 + .65 * t.dim); qz.setFromAxisAngle(ZA, le); v.lb.quaternion.copy(q0).multiply(qz); tmp.set(0, -r * h * .96, .02).applyQuaternion(v.lb.quaternion); v.lb.position.copy(v.m.position).add(tmp); v.lb.scale.setScalar(.92 * Math.max(1, S * .85));
    const g = clamp((t.sp - 3) / 24, 0, 1) * (t.y > .6 ? .25 : 1) * (.34 + .56 * t.glow); TU.uS.value[i].set(v.x, v.z, t.q.x, t.q.z); TU.uV.value[i].set(t.side ? 0 : g, t.side ? g : 0, 0, .22 + .22 * t.glow); v.x = t.q.x; v.z = t.q.z;
  });
  ball.position.set(B.x, B.y, B.z); const bv = Math.hypot(B.x - tm2.x, B.y - tm2.y, B.z - tm2.z) / Math.max(real, .001); TU.uS.value[10].set(tm2.x, tm2.z, B.x, B.z); TU.uV.value[10].set(0, 0, B.fly || !B.by ? Math.min(.5, bv * .02) : B.y < .6 ? .28 : 0, .10); tm2.copy(ball.position);
  ball.rotation.x += dt * 11; ball.rotation.z += dt * 4; ballS.position.set(B.x, .025, B.z); ballS.scale.setScalar(1.25 + B.y * .12); ballS.material.opacity = .55 / (1 + B.y * .35); ballG.position.copy(ball.position); ballG.quaternion.copy(q0); ballG.scale.setScalar(B.fly ? 2.6 : 1.5); ballG.material.opacity = B.fly ? .8 : .3;
  if (B.fly) rb.material.uniforms.uC.value.copy(B.fly > 2 ? col(0xffffff) : tint[B.fly - 1]);
  cam.getWorldDirection(tmp); world.worldToLocal(tmp.add(world.position)); { const H = M.path, n = H.length; for (let i = 0; i < RN; i++) { if (!n) { rbA[i * 2] = rbA[i * 2 + 1] = 0; continue; } const p = H[Math.min(i, n - 1)], q = H[Math.min(i + 1, n - 1)], f = Math.max(0, 1 - (M.W - p[3]) / .36), a = i < n - 1 && q[4] ? p[4] * f : 0, d = tm3.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]).cross(tmp), l = d.length(); if (l > 1e-4) d.multiplyScalar(.46 * (.25 + .75 * f) / l); else d.set(0, 0, 0); rbP.set([p[0] + d.x, p[1] + d.y, p[2] + d.z, p[0] - d.x, p[1] - d.y, p[2] - d.z], i * 6); rbA[i * 2] = rbA[i * 2 + 1] = a; } } rbG.attributes.position.needsUpdate = rbG.attributes.al.needsUpdate = true;
  hoops.forEach(h => { h.uS.value += dt; h.k *= Math.exp(-real * 2.8); h.bm.uniforms.uK.value = h.k; h.rm.emissiveIntensity = .5 + h.k * 2.5; });
  for (let i = 0; i < PN; i++) { const p = P[i], j = i * 3; if (p.t > 0) { p.t -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .05 && p.g) { p.y = .05; p.vy *= -.4; } const k = Math.max(0, p.t / p.T) * p.k; pp[j] = p.x; pp[j + 1] = p.y; pp[j + 2] = p.z; pc[j] = p.c.r * k; pc[j + 1] = p.c.g * k; pc[j + 2] = p.c.b * k; ps[i] = p.s; } else ps[i] = 0; } for (const k of ['position', 'tint', 'size']) pg.attributes[k].needsUpdate = true;
  for (const m of pops) if (m.visible) { m.t += real; const k = m.t / .62; if (k >= 1) { m.visible = false; continue; } const s = m.big * (m.t < .1 ? .4 + m.t * 8 : 1 + .25 * Math.exp(-(m.t - .1) * 14)); m.quaternion.copy(q0); m.position.y = m.y0 + 1.7 * outC(k); m.scale.setScalar(s); m.material.opacity = k > .7 ? (1 - k) / .3 : 1; }
  // the camera leans toward the end where it happens and a little after the ball
  sway = e(sway, clamp(B.x, -7, 7) * (port ? .07 : 0), 3.5); const d = now.d, sx = (Math.sin(rest * 47) * .6 + Math.sin(rest * 81) * .4) * shakeA * .6, sy = (Math.sin(rest * 53 + 2) * .6 + Math.sin(rest * 91) * .4) * shakeA * .6, lx = (port ? 0 : -now.z) + sway, lz = port ? now.z : 0; cam.position.set(lx + sx + Math.sin(rest * .4) * .3, Math.sin(pitch) * d + sy, lz + Math.cos(pitch) * d); cam.lookAt(lx + sx, 0, lz); cam.setViewOffset(innerWidth, innerHeight, 0, -now.oy * innerHeight, innerWidth, innerHeight);
}
const tm3 = V3();
const draw = () => { TU.uP.value = tr[0].texture; R.setRenderTarget(tr[1]); R.render(trS, fieldC); tr.reverse(); U.uTr.value = tr[0].texture; R.setRenderTarget(fieldRT); R.render(fieldS, fieldC); R.setRenderTarget(null); comp.render(); };
// a slow phone loses sharpness first, then the glow; when the lowest setting is no faster the phone itself holds the rate (省電力モード) and the full picture stays
let jt = 0, jn = 0, jb = 0; function quality(n) { Q.step = n; pr = Math.min(PR0, QL[n][0]); bloom.enabled = !!QL[n][1]; size(); jt = 0; jn = -8; }
function judge(dt) { if (Q.lock || document.hidden) return; if (jn >= 0) jt += dt; if (++jn < (Q.probe ? 24 : 50)) return; const ms = jt * 1000 / jn; jt = jn = 0; if (Q.probe) { Q.probe = 0; if (ms > Q.from * .85) { Q.lock = true; quality(0); } else { Q.goal = Math.max(22, ms * 1.12); quality(1); } return; } jb = ms > Q.goal ? jb + 1 : 0; if (jb > 1 && Q.step < 3) { jb = 0; if (Q.step) quality(Q.step + 1); else { Q.probe = 1; Q.from = ms; quality(3); } } }
function frame(now) { if (!shown) { last = 0; return; } requestAnimationFrame(frame); if (!last) last = now - 16; const dt = clamp((now - last) / 1000, .001, .05); last = now; tick(dt); draw(); judge(dt); }

const api = {
  dead: false, onlost: null,
  ready: hallLoad.then(async () => { size(); for (const m of pops) m.visible = true; try { const quads = new THREE.Scene(), geo = new THREE.PlaneGeometry(1, 1), jobs = []; [bloom.materialHighPassFilter, ...bloom.separableBlurMaterials, bloom.compositeMaterial, bloom.blendMaterial].filter(Boolean).forEach(m => quads.add(new THREE.Mesh(geo, m)));
    for (const [t, s, c] of [[tr[1], trS, fieldC], [fieldRT, fieldS, fieldC], [comp.readBuffer, scene, cam], [comp.readBuffer, quads, cam]]) { R.setRenderTarget(t); jobs.push(R.compileAsync(s, c)); } R.setRenderTarget(null); await Promise.race([Promise.all(jobs), new Promise(r => setTimeout(r, 6000))]); } catch { } await breath(); tick(.016); for (const m of pops) m.visible = true; draw(); for (const m of pops) m.visible = false; return api; }),
  /* o: { teams: [[{ k, ovr, face, lg }], ...], colors: [own, other], rainbow, floor, calm, flash, short } */
  async open(o) { M.skip = false; tint = o.colors.map(c => col(c)); hue = o.rainbow ? 1 : 0; words.forEach(t => t.dispose()); words.clear(); U.uA.value = tint[0]; U.uB.value = tint[1]; floorU.uA.value = tint[0]; floorU.uB.value = tint[1]; U.uF.value.set(FLOOR[o.floor] ?? FLOOR['']); calm = o.calm ? .35 : 1; flashy = o.flash ? .25 : 1; M.pace = o.short ? 1.5 : 1.17; spot = 0; dimT = U.uD.value = 1; mo = moT = exc = 0; view = [-1, 1]; sway = 0;
    hoops.forEach((h, i) => { h.bm.uniforms.uC.value = tint[i]; h.k = 0; h.uS.value = 9; h.g.rotation.x = 0; });
    await Promise.race([Promise.all(o.teams.flatMap((L, s) => L.map(async d => { const t = VW[s * 5 + Math.max(0, SL.indexOf(d.k))]; t.u.uL.value = d.lg ? 1 : 0; t.u.uC.value.copy(tint[s]); label(t, d); const f = await faceT(d.face); if (f) { t.u.uT.value = f; t.u.uA.value = Math.min(1, f.image.width / f.image.height); } }))), new Promise(r => setTimeout(r, 1500))]);
    M.enter(); T.forEach(t => { t.vw.x = t.q.x; t.vw.z = t.q.z; t.vw.d = 1; }); tm2.set(B.x, B.y, B.z); shown = true; canvas.hidden = false; size(); Object.assign(now, aim); now.d *= 1.2; last = 0; requestAnimationFrame(frame); },
  /* one play. o: { side, t, k, pts, clutch, pre: [functions, one for each small basket on the way], done, clock } */
  async play(o) { if (!shown) { o.pre?.forEach(f => f()); o.done?.(); return; } let n = 0; const done = () => { if (!n++) o.done?.(); }; try { await M.play({ ...o, done }); } catch (e) { console.warn('match', e); } done(); }, // whatever happens on the court, the points are counted once
  /* a basket that is only counted: its hoop lights up for a moment */
  small(side) { if (!shown || M.skip) return; const h = hoops[side]; h.k = Math.max(h.k, .55); wave((rnd() - .5) * 4, side ? HZ : -HZ, tint[side], .7); if (++tempo % 2) S?.own('net' + (1 + tempo % 3), .28); },
  lead(d) { moT = clamp(d / 16, -1, 1); },
  async quarter(n) { if (!M.skip) wave(0, 0, col(0xffffff), 1.6); await M.quarter(n); },
  finish: (win, k) => M.finish(win, k),
  skip() { M.skip = true; }, close() { shown = false; M.skip = true; canvas.hidden = true; M.clear(); R.setSize(4, 4, false); comp.setSize(4, 4); }, get on() { return shown; },
  qa: { get s() { return { port, d: now.d, z: now.z, oy: now.oy, pr, q: Q.step, W: M.W, tris: R.info.render.triangles }; }, get T() { return T; }, get ball() { return ball; }, frame(dt) { tick(dt); draw(); } }
};
canvas.addEventListener('webglcontextlost', () => { api.dead = true; api.close(); api.onlost?.(); });
export default api;
