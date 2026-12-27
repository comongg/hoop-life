// the drawn look, in one place: colours, light, shade and ink lines. Everything on the court uses these materials
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;   // colours are used as they are written: what stands here is what is seen
export const PAL = {
  ink: 0x2b1a4a,                                            // lines: dark violet, never black
  sky: [0x4fa8f0, 0x8fd0fa, 0xd6f0fb, 0xfff3d8],            // from the top to the horizon
  floor: { out: 0x239c98, arc: 0x4fcbb8, key: 0xffcb4d, line: 0xfffaf0 },
  you: { main: 0xff7415, dark: 0xd94f08, light: 0xfff3e0 }, rival: { main: 0x2f6bff, dark: 0x1a45c8, light: 0xffffff },
  house: [0xffc9a3, 0xf7a98f, 0xf3dcb4, 0xffe3c2, 0xd9c5ee, 0xb9dcec], window: [0x7fbfe6, 0xfff0ad], tree: 0x6cc56a, treeDark: 0x3d9a62, wire: 0xd8d0f2, post: 0x5b4b9a, wood: 0xe0935a, ball: 0xf0772a,
  sun: 0xffd23f, white: 0xffffff, red: 0xff4a3d, green: 0x35d07f,
};
// the sun stands behind the left shoulder of the camera (the camera of the game looks to -z, to the hoop): what faces us is lit, shadows fall to the hoop and to the right
export const SUN = new THREE.Vector3(-.50, .74, .52).normalize(), RIM = new THREE.Vector3(.65, .45, -.62).normalize();
export function setup(renderer) { renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
// one lamp for the shadows of men, ball and hoop; follow() keeps its small field over the players
export function lamp(size = 7, map = 2048) { const l = new THREE.DirectionalLight(0xffffff, 1); l.castShadow = true; l.shadow.mapSize.set(map, map); const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = 34; l.shadow.bias = -.0006; l.shadow.normalBias = .022; l.shadow.radius = 1.6; const g = new THREE.Group(); g.add(l, l.target); g.follow = (x, z) => { const k = size * 2 / map, X = Math.round(x / k) * k, Z = Math.round(z / k) * k; l.target.position.set(X, .8, Z); l.position.set(X, .8, Z).addScaledVector(SUN, 16); }; g.follow(0, 5); g.lamp = l; return g; }
// two tones with a clean edge. a: colour, N: normal, V: way to the eye, sh: shadow 0..1, gloss 0..1, skin 0..1 (its shade is warmer), rim 0..1
export const TOON = /* glsl */`
uniform vec3 uSun, uRimD, uRimE, uSky, uGround, uLit, uDim, uDimS, uRimK; uniform vec4 uRimC;
vec3 toon( vec3 a, vec3 N, vec3 V, float sh, float gloss, float skin, float rim ) {
  float nl = dot( N, uSun ), w = fwidth( nl ) * 1.2 + .012, lit = smoothstep( .04 - w, .04 + w, nl ) * smoothstep( .30, .62, sh );
  vec3 s = a * mix( uDim, uDimS, skin ); s += a * ( uSky * max( N.y, 0. ) + uGround * max( -N.y, 0. ) );
  vec3 c = mix( s, a * uLit, lit );
  float nv = 1. - max( dot( N, V ), 0. ), r = smoothstep( uRimK.y, uRimK.z, nv ) * smoothstep( .05, .25, max( dot( N, uRimD ), dot( N, uRimE ) ) ); c = mix( c, c * uRimK.x + uRimC.rgb, min( 1., r * rim * uRimC.a ) );
  vec3 H = normalize( uSun + V ); float g = dot( N, H ), k = mix( .995, .955, gloss ); c = mix( c, vec3( 1., .99, .95 ), smoothstep( k - .006, k + .006, g ) * lit * min( 1., gloss * 1.6 ) );
  return c;
}`;
// the light of the place, shared by all materials. A hall calls setLight({ … }) with what is different there: sun, rim, rim2: directions [x, y, z]; lit, shade, shadeSkin: what a colour is multiplied with in the light, in the shade, in the shade of skin; rimCol: light of the bright edge, rimPow: how strong, rimEdge: [share of the thing's own colour in it, where it begins, where it is full] (1 = the outline); sky, ground: light from above and below in the shade.
// What is left out goes back to the sunny day; setLight() alone is the sunny day
const DAY = { sun: SUN.toArray(), rim: RIM.toArray(), lit: [1.03, 1, .95], shade: [.60, .54, .84], shadeSkin: [.76, .53, .58], rimCol: [.5, .48, .43], rimPow: 1, rimEdge: [.6, .60, .68], sky: [.08, .11, .16], ground: [.10, .13, .10] };
const LIGHT = { uSun: { value: SUN }, uRimD: { value: RIM }, uRimE: { value: RIM.clone() }, uLit: { value: new THREE.Vector3() }, uDim: { value: new THREE.Vector3() }, uDimS: { value: new THREE.Vector3() }, uRimC: { value: new THREE.Vector4() }, uRimK: { value: new THREE.Vector3() }, uSky: { value: new THREE.Vector3() }, uGround: { value: new THREE.Vector3() } };
let now = null; export const lightNow = () => now;   // the light that was set last: whoever leaves takes only his own away
export function setLight(o = {}) { now = o;
  const l = { ...DAY, ...o }, L = LIGHT; if (o.sun) SUN.fromArray(l.sun).normalize(); else SUN.fromArray(DAY.sun); if (o.rim) RIM.fromArray(l.rim).normalize(); else RIM.fromArray(DAY.rim); if (l.rim2) L.uRimE.value.fromArray(l.rim2).normalize(); else L.uRimE.value.copy(RIM);
  L.uLit.value.fromArray(l.lit); L.uDim.value.fromArray(l.shade); L.uDimS.value.fromArray(l.shadeSkin); L.uRimC.value.set(...l.rimCol, l.rimPow); L.uRimK.value.fromArray(l.rimEdge); L.uSky.value.fromArray(l.sky); L.uGround.value.fromArray(l.ground);
}
setLight();
const U = () => ({ ...LIGHT, uHaze: { value: new THREE.Vector4(.86, .94, 1., 0) } });
// the material. color, or colours of the vertices (vertex: true); map: picture; skin, gloss, rim; haze: share of the sky colour that is mixed in with the distance (per 100 m)
// vhead, vbody (vertex: may change `transformed`, `objectNormal`), head, body (fragment: may change `alb`, `N`, `gl`, `sk`, `rm`, `al`): more GLSL. uniforms, defines: to it
// shadowIf: GLSL condition (made from vW and head): only where it is true the shadow is looked up, elsewhere there is none
// material: true: the geometry has an attribute aM (vec3): gloss, skin, rim of every vertex
export function toon({ color = 0xffffff, vertex = false, map = null, gloss = 0, skin = 0, rim = .6, receive = true, material = false, haze = 0, side = THREE.FrontSide, transparent = false, alphaTest = 0, vhead = '', vbody = '', head = '', body = '', uniforms = {}, defines = {}, shadowIf = '' } = {}) {
  const m = new THREE.ShaderMaterial({ side, transparent, lights: true, vertexColors: vertex, defines: { ...(map ? { TOON_MAP: 1 } : {}), ...(material ? { TOON_M: 1 } : {}), ...(receive ? { TOON_SH: 1 } : {}), ...defines }, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...U(), uCol: { value: new THREE.Color(color) }, uMap: { value: map }, uGl: { value: new THREE.Vector3(gloss, skin, rim) }, ...uniforms },
    vertexShader: /* glsl */`
#include <common>
#include <shadowmap_pars_vertex>
#include <skinning_pars_vertex>
varying vec3 vN, vW, vC; varying vec2 vU; varying vec3 vM;
#ifdef TOON_M
attribute vec3 aM;
#endif
${vhead}
void main() {
#include <beginnormal_vertex>
#include <begin_vertex>
${vbody}
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <skinning_vertex>
#ifdef USE_INSTANCING
  mat3 im = mat3( instanceMatrix ); vN = normalize( mat3( modelMatrix ) * im * objectNormal );
#else
  vN = normalize( mat3( modelMatrix ) * objectNormal );
#endif
#include <project_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
  vec4 wp = vec4( transformed, 1. );
#ifdef USE_INSTANCING
  wp = instanceMatrix * wp;
#endif
  vW = ( modelMatrix * wp ).xyz; vC = vec3( 1. ); vU = uv;
#ifdef USE_COLOR
  vC = color;
#endif
#ifdef USE_INSTANCING_COLOR
  vC *= instanceColor;
#endif
#ifdef TOON_M
  vM = aM;
#endif
}`, fragmentShader: /* glsl */`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${TOON}
uniform vec3 uCol, uGl; uniform vec4 uHaze; uniform sampler2D uMap; varying vec3 vN, vW, vC; varying vec2 vU; varying vec3 vM;
${head}
void main() {
  vec3 alb = uCol * vC, N = normalize( vN ) * ( gl_FrontFacing ? 1. : -1. ), V = normalize( cameraPosition - vW ); float al = 1., gl = uGl.x, sk = uGl.y, rm = uGl.z, sh = 1.;
#ifdef TOON_M
  gl = vM.x; sk = vM.y; rm = vM.z;
#endif
#ifdef TOON_MAP
  vec4 tx = texture2D( uMap, vU ); alb *= tx.rgb; al = tx.a;
#endif
#ifdef TOON_SH
  ${shadowIf ? `if ( ${shadowIf} ) ` : ''}sh = getShadowMask();
#endif
${body}
  ${alphaTest ? `if ( al < ${alphaTest.toFixed(3)} ) discard;` : ''}
  vec3 c = toon( alb, N, V, sh, gl, sk, rm ); c = mix( c, uHaze.rgb, clamp( uHaze.a * distance( cameraPosition, vW ) * .01, 0., .85 ) );
  gl_FragColor = vec4( c, al );
}` }); m.uniforms.uHaze.value.w = haze; return m;
}
// ink lines: the same body once more, turned inside out and a little bigger. px: width in css pixels at `near` metres from the camera (thinner further away), dark: how far the line goes from the colour of the thing to ink
const INK = { value: new THREE.Vector3(844, 390, 1) };   // width and height in css pixels, all lines thicker or thinner
export const inkSize = (w, h, k = 1) => INK.value.set(w, h, k);
export function ink({ px = 2, near = 5, vertex = false, color = 0xffffff, dark = .88, vhead = '', vbody = '', uniforms = {}, defines = {}, material = false } = {}) {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, vertexColors: vertex, defines: { ...(material ? { TOON_M: 1 } : {}), ...defines }, uniforms: { uInk: { value: new THREE.Color(PAL.ink) }, uCol: { value: new THREE.Color(color) }, uW: INK, uPx: { value: new THREE.Vector3(px, near, dark) }, ...uniforms }, vertexShader: /* glsl */`
#include <common>
#include <skinning_pars_vertex>
uniform vec3 uW, uPx; varying vec3 vC;
#ifdef TOON_M
attribute vec3 aM;
#endif
${vhead}
void main() { float wide = 1.;
#include <beginnormal_vertex>
#include <begin_vertex>
${vbody}
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
  vec4 p = vec4( transformed, 1. ); vec3 n = objectNormal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3( instanceMatrix ) * n;
#endif
  p = modelViewMatrix * p; n = normalize( normalMatrix * n ); gl_Position = projectionMatrix * p; vec2 d = n.xy / max( length( n.xy ), 1e-4 ) * min( 1., length( n.xy ) * 3. );
  gl_Position.xy += d * uPx.x * uW.z * wide * clamp( uPx.y / max( -p.z, .1 ), .45, 1.7 ) * 2. / uW.xy * gl_Position.w; vC = vec3( 1. );
#ifdef USE_COLOR
  vC = color;
#endif
}`, fragmentShader: 'uniform vec3 uInk, uCol, uPx; varying vec3 vC; void main() { gl_FragColor = vec4( mix( uCol * vC * vec3( .42, .30, .50 ), uInk, uPx.z ), 1. ); }' });
}
// gives a mesh its lines; shares geometry (and skeleton)
export function lined(mesh, o = {}) { const m = ink({ vertex: !!mesh.geometry.attributes.color, ...o }), l = mesh.isSkinnedMesh ? new THREE.SkinnedMesh(mesh.geometry, m) : mesh.isInstancedMesh ? Object.assign(new THREE.InstancedMesh(mesh.geometry, m, mesh.count), { instanceMatrix: mesh.instanceMatrix }) : new THREE.Mesh(mesh.geometry, m); if (mesh.isSkinnedMesh) l.bind(mesh.skeleton, mesh.bindMatrix); l.frustumCulled = mesh.frustumCulled; l.castShadow = l.receiveShadow = false; l.name = mesh.name + ' line'; mesh.add(l); return l; }
