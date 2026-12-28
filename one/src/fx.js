// effects in the world: dust, hits, splashes, ribbons, paper. They exaggerate what the bodies do: big at once, then eaten up or broken to pieces. Nothing fades, nothing glows.
// Every piece is one quad of one instanced mesh; its outline is worked out from distances in the fragment shader, so it is crisp at every size. All effects together: 1 draw call, 1 shader program
import * as THREE from 'three'; import { PAL, SUN, ink } from './look.js?v=0a29e8927b';
// what a quad can show. 0-6 face the eye, 7-10 run between two ends, 11-12 lie on the floor
const PUFF = 0, STAR = 1, BURST = 2, RING = 3, BANG = 4, BIRD = 5, PAPER = 6, LINE = 7, CAP = 8, DROP = 9, FLAME = 10, WAVE = 11, MARK = 12;
// with its own line | only the line (all ink, a little bigger) | only the paint | only the part in the light. First the lines of all pieces, then all paint, then all light: pieces that touch become one shape with one line round it and one shade
const WHOLE = 0, LINED = 1, PAINT = 2, LIGHT = 3;
const CREAM = 0xfff8e8, MIST = 0xcfc0ee, WHITE = 0xffffff, SUNNY = PAL.sun, AMBER = 0xffa51f, WATER = 0x9fd6f5, HOT = [0xff5d17, 0xffc61f, 0xfff6cf], PAPERS = [[PAL.you.main, 0xf0600c, 0xc94a10], [PAL.rival.main, 0x2458e6, 0x1b43b8], [PAL.sun, 0xf7bd2a, 0xe0962a], [PAL.floor.arc, 0x3cb8a5, 0x2b9a94], [CREAM, 0xe9dcf5, 0xc7b6ea], [0xff8fb0, 0xf5779d, 0xd95c8c]];   // papers: front, its folded half, back
const { sin, cos, exp, min, max, abs, sqrt, atan2, ceil, round, PI } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ramp = (x, a, b) => clamp((x - a) / (b - a), 0, 1), lerp = (a, b, t) => a + (b - a) * t, out = t => 1 - (1 - t) * (1 - t) * (1 - t);

const VERT = /* glsl */`
attribute vec4 iP, iA, iK, iC;   // place, size | turn, reach, line  or  half of the way between the ends, line | kind and part, numbers of the shape | three colours, how far it is drawn in front of its place (-99: on a plane parallel to the board)
uniform vec3 uW; uniform vec2 uL; uniform float uDpr;
varying vec4 vQ, vK; varying vec3 vE, v0, v1, v2; varying vec2 vL;   // vQ: place in the shape, device pixels per unit of the shape (0: ask the derivatives), width of the line in device pixels
// how far away the plane z = Z of the court is where this place of the picture looks through it. What stands on it is drawn flat to the eye and is still never cut by the board behind it
float plane( vec2 n, float Z, float far ) { float g = dot( viewMatrix[2].xyz, vec3( ( n.x + projectionMatrix[2][0] ) / projectionMatrix[0][0], ( n.y + projectionMatrix[2][1] ) / projectionMatrix[1][1], - 1. ) ), t = ( Z - cameraPosition.z ) / ( abs( g ) < .05 ? .05 : g ); return t > .3 ? - t : - far; }
vec3 rgb( float h ) { return floor( mod( vec3( h / 65536., h / 256., h ), 256. ) ) / 255.; }
void main() {
  float code = iK.x + .25, kind = floor( code * .25 ), part = floor( code - kind * 4. ), hh = uW.y * .5, f = projectionMatrix[1][1] * hh, a = iA.x, z; vec2 wh = vec2( f / projectionMatrix[0][0], hh ), q = position.xy;
  vec4 c = viewMatrix * vec4( iP.xyz, 1. ); float far = max( - c.z, .01 ), lw = 1.9 * uW.z * clamp( 5. / far, .45, 1.7 );   // the same rule as ink() in look.js
  v0 = rgb( iC.x ); v1 = rgb( iC.y ); v2 = rgb( iC.z ); vK = vec4( kind, part, iK.yz ); vE = vec3( iK.w, iA.yz ); vL = uL; vQ = vec4( 0. ); gl_Position = vec4( 2., 2., 2., 1. );
  if ( kind < 6.5 ) {
    if ( far < .2 ) return; float s = max( iP.w * f / far, .01 ); lw = min( lw * iA.w, s * .24 ); vec2 e = iA.yz;
    if ( kind < .5 ) { vE.y = a; a = 0.; e = vec2( 1.02 ); } else if ( kind > 1.5 && kind < 3.5 ) e = vec2( iA.y + 2.6 * lw / s );
    q *= e + ( lw + 1. ) / s; float ca = cos( a ), sa = sin( a ); vL = vec2( uL.x * ca + uL.y * sa, uL.y * ca - uL.x * sa );
    vec4 h = projectionMatrix * c; vec2 n = h.xy / h.w + vec2( q.x * ca - q.y * sa, q.x * sa + q.y * ca ) * s / wh; z = iC.w < - 50. ? plane( n, iP.z, far ) : - max( far - iC.w, far * .4 ); gl_Position = vec4( n, ( projectionMatrix[2][2] * z + projectionMatrix[3][2] ) / - z, 1. ); vQ = vec4( q, s * uDpr, lw * uDpr );
  } else if ( kind < 10.5 ) {   // all in the plane of the picture: thickness and line stay even, whichever way it points
    vec3 w = ( viewMatrix * vec4( iA.xyz, 0. ) ).xyz, e1 = c.xyz - w, e2 = c.xyz + w; if ( max( e1.z, e2.z ) > - .25 ) return;
    vec4 h1 = projectionMatrix * vec4( e1, 1. ), h2 = projectionMatrix * vec4( e2, 1. ); vec2 s1 = h1.xy / h1.w * wh, u = h2.xy / h2.w * wh - s1; float L = length( u ), r1 = iK.y * f / - e1.z, r2 = iK.z * f / - e2.z; u = L > .01 ? u / L : vec2( 1., 0. ); lw = min( lw * iA.w, max( r1, r2 ) * .5 );
    float R = max( r1, r2 ) + lw + 1., x = q.x > 0. ? L + R : - R, y = q.y * ( R + ( kind > 9.5 ? abs( iK.w ) * L : 0. ) ); vec2 n = ( s1 + u * x + vec2( - u.y, u.x ) * y ) / wh; z = iC.w < - 50. ? plane( n, iP.z, far ) : min( mix( e1.z, e2.z, clamp( x / max( L, .01 ), 0., 1. ) ) + iC.w, - .2 );
    gl_Position = vec4( n, ( projectionMatrix[2][2] * z + projectionMatrix[3][2] ) / - z, 1. ); vQ = vec4( x, y, uDpr, lw * uDpr ); vE = vec3( L, r1, r2 ); vK.z = iK.w; vL = vec2( dot( uL, u ), dot( uL, vec2( - u.y, u.x ) ) );
  } else { q *= ( kind < 11.5 ? iA.yy : iA.yz ) + ( lw + 1.5 ) * far / f * 4. / iP.w; gl_Position = projectionMatrix * ( c + viewMatrix * vec4( q.x * sin( a ) + q.y * cos( a ), 0., q.x * cos( a ) - q.y * sin( a ), 0. ) * iP.w ); vQ = vec4( q, 0., lw * uDpr * iA.w ); }
}`;
const FRAG = /* glsl */`
uniform vec3 uInk; varying vec4 vQ, vK; varying vec3 vE, v0, v1, v2; varying vec2 vL;
#define CUT( x ) clamp( ( x ) * S + .5, 0., 1. )
const float PI = 3.14159265;
float hash( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); }
float melt( float a, float b, float k ) { float h = max( k - abs( a - b ), 0. ) / k; return min( a, b ) - h * h * k * .25; }   // two shapes with a round corner between them
float thin( float a, float b, float w ) { return clamp( - ( a + b ) / ( 3. * w + 1e-4 ), 0., 1. ); }   // what lies in two shapes at once (distances a, b) is about - a - b thick here: a narrow sliver gets a narrow line, else it would be nothing but line
vec2 turn( vec2 p, float a ) { float c = cos( a ), s = sin( a ); return vec2( p.x * c + p.y * s, p.y * c - p.x * s ); }
// two circles and the lines that touch both: at (0,0) with radius a, at (L,0) with radius b
float cap( vec2 p, float L, float a, float b ) { p.y = abs( p.y ); float s = ( a - b ) / max( L, 1e-3 ); if ( abs( s ) >= 1. ) return a > b ? length( p ) - a : length( p - vec2( L, 0. ) ) - b; float c = sqrt( 1. - s * s ), k = p.x * c - p.y * s; return k < 0. ? length( p ) - a : k > c * L ? length( p - vec2( L, 0. ) ) - b : p.x * s + p.y * c - a; }
// one point of a star with equal points. r, t: distance from the middle, angle from the axis of the point; w: half the angle of a point; a: its tip, b: the notch beside it
float spike( float r, float t, float w, float a, float b ) { vec2 A = vec2( a, 0. ), e = b * vec2( cos( w ), sin( w ) ) - A, q = r * vec2( cos( t ), sin( t ) ) - A; return - sign( e.x * q.y - e.y * q.x ) * length( q - e * clamp( dot( q, e ) / dot( e, e ), 0., 1. ) ); }
float star( vec2 p, float a, float b ) { float w = PI / 5.; return spike( length( p ), abs( mod( atan( p.x, p.y + 1e-5 ) + w, 2. * w ) - w ), w, a, b ); }
// comic star: n uneven spikes that run into each other, long and short in turn. Its line runs out into points as well
float spikes( vec2 p, float n, float q ) { float w = 2. * PI / n, k = floor( atan( p.y, p.x + 1e-5 ) / w + .5 ), d = 9.; for ( int i = -1; i < 2; i ++ ) { float m = k + float( i ), j = mod( m, n ), h = hash( j + q ), l = mod( j, 2. ) < .5 ? .84 + .16 * h : .57 + .15 * h, b = .39 * w; vec2 e = turn( p, ( m + ( hash( j * 1.7 + q + 5. ) - .5 ) * .5 ) * w ); d = min( d, ( abs( e.y ) * l - ( l - e.x ) * b ) / sqrt( l * l + b * b ) ); } return d; }
// ring of n arcs that hang on the circle with radius 1: h thick, running out into points, and its line with it (ink). l: half length (above 1 they run into each other)
float arcs( vec2 p, float n, float h, float l, float q, out float ink ) { float w = PI / n, a = atan( p.y, p.x + 1e-5 ) + q + PI, r = length( p ), t = abs( mod( a, 2. * w ) - w ) / w; l = max( l * ( 1. + ( hash( mod( floor( a / ( 2. * w ) ), n ) + q ) - .5 ) * clamp( 1.6 - l, 0., .7 ) ), .01 ); t = min( t / l, 1. ); t *= t; t = 1. - t * t * smoothstep( 1.65, 1.15, l ); ink = sqrt( t ); h *= min( 1., l * 1.6 + .1 ); return t > 0. ? max( r - 1., 1. - h * t - r ) : 9.; }
float brush( float t ) { return 6.75 * t * t * ( 1. - t ); }   // thickness of a stroke: thin start, full towards the head, pointed end
void main() {
  vec2 p = vQ.xy; float see = 1., S = vQ.z, lw = vQ.w, k = vK.x, part = vK.y, a = vK.z, b = vK.w, d = 1., e, seed = floor( vE.x * 16. + .5 ) / 16., many = floor( vE.z + .5 ); vec3 col = v0; bool lit = part > 2.5;   // seed, many: rounded, for on the way from the corners they pick up tiny errors, and hash() makes big ones of them
  if ( k < .5 ) {   // a cloud: circles round a circle. a: how far it is eaten up (from the side vE.y), b: height of its middle over the floor
    float g = min( length( p - turn( vec2( 1.12, 0. ), - vE.y ) ) - a, min( length( p - turn( vec2( 1.02, 0. ), - vE.y - .85 ) ) - a * .74, length( p - turn( vec2( 1.08, 0. ), - vE.y + .8 ) ) - a * .80 ) ); vec2 o = p - vL * .20; d = length( p ) - .60; e = length( o ) - .52;
    for ( int i = 0; i < 5; i ++ ) { float n = float( i ), t = vE.z + n * 1.2566 + ( hash( n + seed ) - .5 ) * .6, r = .29 + .16 * hash( n * 3.1 + seed + 7. ); vec2 m = .55 * vec2( cos( t ), sin( t ) ); d = min( d, length( p - m ) - r ); if ( lit ) e = melt( e, length( o - m ) - r * .86, .2 ); }
    if ( lit ) d = max( d, e ); lw *= thin( d, - g, lw / S ); d = - melt( - max( d, - g ), p.y + b, .22 );
  } else if ( k < 1.5 ) { d = star( p, .86, .47 ) - .12; col = mix( v0, v1, CUT( star( p - vL * .17, .80, .44 ) - .12 ) ); }
  else if ( k < 2.5 ) {   // a: a star that opens in the middle; its points reach the notches, so the spikes come apart. b: 1 = first picture, a flash
    float n = many, w = PI / n; d = spikes( p, n, seed ); e = spikes( p / .60, n, seed ) * .60; col = mix( mix( v1, v0, CUT( e ) ), mix( v1, v2, CUT( e ) ), b ); if ( a > 0. ) { e = - spike( length( p ), abs( mod( atan( p.y, p.x + 1e-5 ), 2. * w ) - w ), w, a, a * .42 ); lw *= thin( d, e, lw / S ); d = max( d, e ); }
  } else if ( k < 3.5 ) { d = arcs( p, many, a, b, seed, e ); lw *= e; }
  else if ( k < 4.5 ) {   // the mark, a cream edge round it, the line round that
    vec2 q = p - vec2( 0., .30 ); q.x = abs( q.x ); float h = .50, r1 = .13, r2 = .33; vec2 m = vec2( r2 - r1, 2. * h ), c1 = vec2( q.x - min( q.x, q.y < 0. ? r1 : r2 ), abs( q.y ) - h ), c2 = q - vec2( r2, h ) + m * clamp( dot( vec2( r2, h ) - q, m ) / dot( m, m ), 0., 1. ); e = ( c2.x < 0. && c1.y < 0. ? - 1. : 1. ) * sqrt( min( dot( c1, c1 ), dot( c2, c2 ) ) ) - .12;
    e = min( e, length( p - vec2( 0., - .68 ) ) - .25 ); col = mix( v0, v1, CUT( p.x - .10 + .1 * p.y ) ); col = mix( v2, col, CUT( - e ) ); d = e - .13;
  } else if ( k < 5.5 ) {   // a round little bird: body, tuft, tail, beak, a wing that beats (a), an eye. b: which way it flies
    p.x *= b; vec2 L = vec2( vL.x * b, vL.y ), m = p - vec2( - .06, - .10 ); float y = length( m ) - .60, l = lw / S * .42, t = min( cap( turn( p - vec2( - .06, .40 ), 2.0 ), .40, .12, .06 ), cap( turn( p - vec2( .02, .42 ), 1.3 ), .30, .11, .06 ) ), n = cap( turn( p - vec2( .42, - .02 ), - .10 ), .50, .19, .03 ), w = cap( turn( p - vec2( - .10, - .22 ), PI - a ), .50, .24, .09 );
    y = min( min( y, t ), cap( turn( p - vec2( - .50, .04 ), 2.6 ), .32, .15, .08 ) ); d = min( min( y, n ), w ); col = mix( v0, v1, CUT( length( m - L * .18 ) - .55 ) * CUT( - y ) ); col = mix( col, v2, CUT( y ) ); col = mix( col, uInk, CUT( l - abs( y ) ) * CUT( - n ) );
    col = mix( col, mix( uInk, v0, CUT( - w - l ) ), CUT( l - w ) ); col = mix( col, uInk, CUT( .105 - length( p - vec2( .22, .13 ) ) ) );
  } else if ( k < 6.5 ) { vec2 q = abs( p ) - vE.yz; d = max( q.x, q.y ); col = mix( v0, v1, CUT( ( p.x * vE.z * a + p.y * vE.y ) / length( vE.yz ) ) ); }   // paper, folded along its diagonal. It tumbles in 2D: the height comes and goes
  else if ( k < 7.5 ) { e = brush( 1. - p.x / vE.x ); d = p.x > 0. && p.x < vE.x ? abs( p.y ) - vE.y * e : 99.; lw *= sqrt( min( e * 2., 1. ) ); }   // a stroke of a brush
  else if ( k < 8.5 ) d = cap( p, vE.x, vE.y, vE.z );
  else if ( k < 9.5 ) { d = cap( p, vE.x, vE.y, vE.z ); col = mix( v0, v1, CUT( cap( p - vL * vE.y * .34, vE.x * .9, vE.y * .92, vE.z ) ) ); col = mix( col, v2, CUT( vE.y * .24 - length( p - vL * vE.y * .46 ) ) ); }
  else if ( k < 10.5 ) { float t = clamp( p.x / vE.x, 0., 1. ); p.y -= a * vE.x * t * t;    // a tongue: its tip bends to one side. End 2 with a radius below 0: a leaf of flame, pointed in front as well
    if ( vE.z < 0. ) {
      float c = .3 * vE.x, u = ( p.x - c ) / ( vE.x - c ), w = 1. - p.x / c, h = u < 0. ? 1. - w * w : 1. - u * u * ( 3. - 2. * u ), g = ( u < 0. ? 2. * w / c : 6. * u * ( 1. - u ) / ( vE.x - c ) ) * vE.y; vec2 q = vec2( p.x, abs( p.y ) ), m = normalize( vec2( c, 2. * vE.y ) );
      d = p.x > vE.x ? length( p - vec2( vE.x, 0. ) ) : p.x > 0. ? ( q.y - vE.y * h ) / sqrt( 1. + g * g ) : dot( q, m ) > 0. ? q.y * m.x - q.x * m.y : length( q ); lw *= 1. - .82 * t * t;   // its line gets thinner towards the tip: no knob of ink there
    }
    else if ( lit ) { p -= vL * vE.y * .30; d = cap( p, vE.x * .94, vE.y * .72, vE.z * .5 ); } else d = cap( p, vE.x, vE.y, vE.z ); }
  else if ( k < 11.5 ) { e = length( p ); S = 1. / max( length( vec2( dFdx( e ), dFdy( e ) ) ), 1e-5 ); col = mix( v1, v0, CUT( e - 1. + a * .52 ) ); d = arcs( p, many, a, b, seed, e ); lw *= e; }   // on the floor a pixel is not the same everywhere
  else { S = 1. / max( length( vec2( dFdx( p.y ), dFdy( p.y ) ) ), 1e-5 ); e = brush( .5 - p.x * .5 ); d = abs( p.x ) < 1. ? abs( p.y ) - a * e : 9.; lw *= sqrt( min( e * 2., 1. ) ); see = 1. - b; }   // b: how much of the floor shows through
  float D = d * S, o = clamp( ( part > 1.5 ? .5 : lw + .5 ) - D, 0., 1. ); if ( o < .01 ) discard;
  gl_FragColor = vec4( part > 1.5 ? col : part > .5 ? uInk : mix( col, uInk, clamp( D + .5, 0., 1. ) ), o * see );
}`;

const MAX = 1100, W = 16, CAPACITY = 240, PTS = 64, LAYERS = 9, FREE = 8;   // rows (quads) in one picture, numbers per row, living pieces, points of a ribbon. Layers: 0 floor, 1-3 clouds, 4-7 ribbons, 8 single things, far ones first
const RIB = { whip: { T: .18, r: .092, tail: .34 }, shot: { T: .46, r: .088, tail: .6 }, fire: { T: .22, r: .112, tail: .3 } }, STRANDS = [[.62, .27, 1, 0], [-.56, .22, .74, 0], [.20, .15, .86, 1], [-.30, .09, .6, 1]];   // T: how long the ball's way is remembered, r: thickness at the ball. Strands: beside the middle, thickness, share of T, 1 = a stripe on the ribbon that starts behind the ball, 0 = a loose one at its edge
const blank = () => ({ how: null, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, drag: 0, fall: 0, dx: 0, dy: 1, dz: 0, t: 0, T: 1, wait: 0, fresh: true, s: 0, len: 0, r: 0, spin: 0, a: 0, b: 0, c: 0, q: 0, c0: 0, c1: 0, c2: 0, pull: 0, k: 0 });

export function createFx(scene, { quality = 'high' } = {}) {
  const few = quality === 'low' ? .65 : 1, group = new THREE.Group(); group.name = 'fx'; scene.add(group);
  // ---- the mesh and its rows
  const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(MAX * W), W, 1).setUsage(THREE.DynamicDrawUsage), geo = new THREE.InstancedBufferGeometry(), range = { start: 0, count: 0 };
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); ['iP', 'iA', 'iK', 'iC'].forEach((n, i) => geo.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, 4, i * 4)));
  const uL = new THREE.Vector2(-.7, .7), uDpr = { value: 1 }, mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FRAG, uniforms: { uW: ink().uniforms.uW, uL: { value: uL }, uDpr, uInk: { value: new THREE.Color(PAL.ink) } } }), mesh = new THREE.Mesh(geo, mat);   // uW is the very number that inkSize() sets: lines here are as thick as on the players
  mesh.frustumCulled = false; mesh.renderOrder = 50; mesh.name = 'fx'; mesh.onBeforeRender = r => { uDpr.value = r.getPixelRatio(); }; group.add(mesh);
  const R = new Float32Array(MAX * W), lay = new Uint8Array(MAX), dep = new Float32Array(MAX), ord = new Uint16Array(MAX), cnt = new Uint16Array(LAYERS + 1); let n = 0, warm = 3;
  // ---- the eye: place, right, up, forward, 1 / tan of half its angle. Bursts spread in the plane of the picture
  const eye = new Float32Array([0, 1.8, 11, 1, 0, 0, 0, 1, 0, 0, 0, -1, 2.67]), across = (x, y, z) => (x - eye[0]) * eye[3] + (y - eye[1]) * eye[4] + (z - eye[2]) * eye[5], above = (x, y, z) => (x - eye[0]) * eye[6] + (y - eye[1]) * eye[7] + (z - eye[2]) * eye[8], depth = (x, y, z) => (x - eye[0]) * eye[9] + (y - eye[1]) * eye[10] + (z - eye[2]) * eye[11];
  function look(cam) { cam.updateMatrixWorld(); const m = cam.matrixWorld.elements; eye[0] = m[12]; eye[1] = m[13]; eye[2] = m[14]; eye[12] = cam.projectionMatrix.elements[5]; for (let i = 0; i < 3; i++) { eye[3 + i] = m[i]; eye[6 + i] = m[4 + i]; eye[9 + i] = -m[8 + i]; } uL.set(SUN.x * eye[3] + SUN.y * eye[4] + SUN.z * eye[5], SUN.x * eye[6] + SUN.y * eye[7] + SUN.z * eye[8]).normalize(); }
  const away = (x, y, z) => clamp(sqrt((x - eye[0]) ** 2 + (y - eye[1]) ** 2 + (z - eye[2]) ** 2) / 6, 1, 1.5);   // things at the hoop are drawn bigger when they are far, so that they can be read
  // one quad: kind, part, layer | place, size | turn, reach (or half of the way between the ends), line | three numbers of the shape | three colours | pulled towards the eye (m)
  const row = (kind, part, layer, x, y, z, s, a, b, c, lw, k1, k2, k3, c0, c1, c2, pull) => { if (n >= MAX) return; const o = n * W; R[o] = x; R[o + 1] = y; R[o + 2] = z; R[o + 3] = s; R[o + 4] = a; R[o + 5] = b; R[o + 6] = c; R[o + 7] = lw; R[o + 8] = kind * 4 + part; R[o + 9] = k1; R[o + 10] = k2; R[o + 11] = k3; R[o + 12] = c0; R[o + 13] = c1; R[o + 14] = c2; R[o + 15] = pull; lay[n] = layer; dep[n] = depth(x, y, z) - (pull < -50 ? 0 : pull); n++; };
  // from an end with radius r1 to an end with radius r2; k: bend
  const two = (kind, part, layer, x, y, z, X, Y, Z, r1, r2, k, lw, c0, c1, c2, pull) => row(kind, part, layer, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, 1, (X - x) / 2, (Y - y) / 2, (Z - z) / 2, lw, r1, r2, k, c0, c1, c2, pull);
  function flush() {   // sorted by layer; the single things by distance as well
    cnt.fill(0); for (let i = 0; i < n; i++) cnt[lay[i] + 1]++; for (let l = 0; l < LAYERS; l++) cnt[l + 1] += cnt[l]; const from = cnt[FREE]; for (let i = 0; i < n; i++) ord[cnt[lay[i]]++] = i;
    for (let i = from + 1; i < n; i++) { const o = ord[i], d = dep[o]; let j = i; while (j > from && dep[ord[j - 1]] < d) { ord[j] = ord[j - 1]; j--; } ord[j] = o; }
    const B = buf.array; for (let i = 0; i < n; i++) { const a = i * W, b = ord[i] * W; for (let k = 0; k < W; k++) B[a + k] = R[b + k]; }
    if (warm > 0) { warm--; if (!n) { B.fill(0, 0, W); B[1] = -99; n = 1; } }   // the first pictures always draw something (far below the floor), so that the shader is ready before the first dust
    mesh.visible = n > 0; geo.instanceCount = n; if (n) { range.start = 0; range.count = n * W; buf.updateRanges.length = 0; buf.updateRanges.push(range); buf.needsUpdate = true; }
  }
  // ---- pieces
  let seed = 1; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, any = (a, b) => a + (b - a) * rnd(), side = () => rnd() < .5 ? -1 : 1;   // always the same row of numbers: pictures can be compared
  const pool = Array.from({ length: CAPACITY }, blank), zero = blank(); let last = 0;
  function add(how, x, y, z, T, s) { let p; for (let i = 0; i < CAPACITY; i++) { last = (last + 1) % CAPACITY; p = pool[last]; if (!p.how) break; } Object.assign(p, zero); p.how = how; p.x = x; p.y = y; p.z = z; p.T = T; p.s = s; p.q = (rnd() * 800 | 0) / 16; p.c0 = CREAM; p.c1 = MIST; p.c2 = WHITE; return p; }
  const go = (p, a, v, r = 0) => { p.dx = eye[3] * cos(a) + eye[6] * sin(a); p.dy = eye[4] * cos(a) + eye[7] * sin(a); p.dz = eye[5] * cos(a) + eye[8] * sin(a); p.vx = p.dx * v; p.vy = p.dy * v; p.vz = p.dz * v; p.x += p.dx * r; p.y += p.dy * r; p.z += p.dz * r; return p; };   // off in the plane of the picture with speed v, from r metres beside its place; a: 0 = right, PI/2 = up

  // how the pieces live. t: seconds, u: 0…1 over the life
  const puff = (p, u) => { if (u > .9) return; const s = p.s * (1.12 - .34 * exp(-p.t * 60)) * (1 - .25 * u * u) * (1 - ramp(u, .80, .95)), eat = ramp(u, .18, 1) * 2.15, lw = ramp(1.95 - eat, 0, .7), h = p.y / s; row(PUFF, LINED, 1, p.x, p.y, p.z, s, p.a, 0, p.r, lw, eat, h, p.q, 0, 0, 0, p.pull); row(PUFF, PAINT, 2, p.x, p.y, p.z, s, p.a, 0, p.r, lw, eat, h, p.q, p.c1, 0, 0, p.pull); row(PUFF, LIGHT, 3, p.x, p.y, p.z, s, p.a, 0, p.r, lw, eat, h, p.q, p.c0, 0, 0, p.pull); };
  const wet = (p, x, y, z, X, Y, Z, s, b, lw) => { two(FLAME, LINED, 1, x, y, z, X, Y, Z, s, s * .10, b, lw, 0, 0, 0, p.pull); two(FLAME, PAINT, 2, x, y, z, X, Y, Z, s, s * .10, b, 0, p.c1, 0, 0, p.pull); two(FLAME, LIGHT, 3, x, y, z, X, Y, Z, s, s * .10, b, 0, p.c0, 0, 0, p.pull); };
  const horn = (p, u) => { const r1 = p.len * (.62 + .38 * out(ramp(p.t, 0, .07))), r0 = r1 * ramp(u, .22, 1) ** .8 * .98, s = p.s * (1 - .55 * u) * (1 - ramp(u, .8, 1)), g = p.fall * p.t * p.t; wet(p, p.x + p.dx * r0, p.y + p.dy * r0 - g, p.z + p.dz * r0, p.x + p.dx * r1, p.y + p.dy * r1 - g, p.z + p.dz * r1, s, p.b * (1 - r0 / r1), 1); };   // a tongue of water: shoots out, then its foot runs after its tip
  const burst = (p, u) => { if (p.b && p.t > p.b) { p.t = p.T; return; } const flash = p.t < .03, s = p.s * (flash ? 1.10 : .98 + .24 * out(ramp(u, .1, 1))), hole = u < .26 ? 0 : .30 + 1.5 * ramp(u, .26, 1) ** .85; row(BURST, WHOLE, FREE, p.x, p.y, p.z, s, p.r, 1.02, p.k, 1, hole, flash ? 1 : 0, p.q + (flash ? 9 : 0), p.c0, p.c1, p.c2, p.pull); };
  const ray = (p, u) => { const l = p.len * (.75 + .25 * ramp(p.t, 0, .03)) * (1 - ramp(u, .30, 1)), w = p.s * (1 - .5 * u); if (l > w * 2) two(LINE, WHOLE, FREE, p.x, p.y, p.z, p.x - p.dx * l, p.y - p.dy * l, p.z - p.dz * l, w, w, 0, p.k || 1, p.c0, p.c1, p.c2, p.pull); };
  const spark = (p, u) => { const v = sqrt(p.vx * p.vx + p.vy * p.vy + p.vz * p.vz) || 1; p.dx = p.vx / v; p.dy = p.vy / v; p.dz = p.vz / v; ray(p, u); };
  const open = (u, from) => 3.4 * (1 - ramp(u, from, 1.04) ** .4);   // half length of the arcs of a ring: closed and round, then broken all at once, then the arcs get shorter
  const ring = (p, u) => { const e = out(u), h = lerp(p.a, .06, e); row(RING, WHOLE, FREE, p.x, p.y, p.z, lerp(p.s, p.len, e), p.r, 1, p.k, .9 - .5 * ramp(u, .6, 1), h, open(u, .22), p.q, p.c0, p.c1, p.c2, p.pull); };
  const spin = (p, u) => { const s = p.s * (ramp(p.t, -.03, .04)) * (1 - ramp(u, .6, 1)); row(STAR, WHOLE, FREE, p.x, p.y, p.z, s, p.r, 1, 1, 1, 0, 0, 0, p.c0, p.c1, p.c2, p.pull); };
  const drip = (p, u) => { const v = sqrt(p.vx * p.vx + p.vy * p.vy + p.vz * p.vz) || 1, s = p.s * (1 - ramp(u, .6, 1) ** 2), l = p.len * clamp(v / 2, .55, 1.5) * (s / p.s), X = p.x - p.vx / v * l, Y = p.y - p.vy / v * l, Z = p.z - p.vz / v * l; if (p.k) wet(p, p.x, p.y, p.z, X, Y, Z, s, 0, 1); else two(DROP, WHOLE, FREE, p.x, p.y, p.z, X, Y, Z, s, s * .08, 0, .9, p.c0, p.c1, p.c2, p.pull); };
  const mark = (p, u) => { const e = ramp(u, .45, 1), l = p.len * (1 - e); if (l > .06) row(MARK, PAINT, 0, p.x + p.dx * p.len * e, .008, p.z + p.dz * p.len * e, l, p.r, 1, p.s / l, 0, p.s / l, .42, 0, p.c0, 0, 0, 0); };   // rubber on the floor: the floor shows through, as in a shadow
  const dash = (p, u) => { const k = 1 - ramp(u, .35, 1), l = p.len * k * .5, s = p.s * k ** .5; if (l > s * 1.4) row(MARK, WHOLE, 0, p.x + p.dx * (p.len - l), .012, p.z + p.dz * (p.len - l), l, p.r, 1, s / l, .8 * k ** .5, s / l, 0, 0, p.c0, 0, 0, 0); };
  const wave = (p, u) => { const e = out(u), r = lerp(p.s, p.len, e); row(WAVE, WHOLE, 0, p.x, .014, p.z, r, 0, 1, p.k, 1 - .4 * ramp(u, .7, 1), p.a * (1 - e * .72) / r, open(u, .14), p.q, p.c0, p.c1, 0, 0); };
  const paper = (p, u) => { const k = cos(p.b), f = abs(k), s = (1 - ramp(u, .93, 1)) * ramp(p.t, -.03, .05), back = k < 0; row(PAPER, WHOLE, FREE, p.x, p.y, p.z, 1, p.r, p.s * s, p.len * max(f, .16) * s, .62, p.k, 0, 0, back ? p.c2 : p.c0, p.c1, 0, 0); };
  const leaf = (p, part, layer, o, l, from, to, r, b, c, pull) => two(FLAME, part, layer, p.x + p.dx * (o + l * from), p.y + p.dy * (o + l * from), p.z + p.dz * (o + l * from), p.x + p.dx * (o + l * to), p.y + p.dy * (o + l * to), p.z + p.dz * (o + l * to), r, -.001, b * to, 1, c, 0, 0, pull);   // the part of a tongue between two places of its length l
  const tongue = (p, u) => {   // gets shorter and thinner and comes off the ball; its yellow and its white heart go out first
    const k = 1 - u, l = p.len * (.4 + .6 * k), s = p.s * k ** .7, b = p.b * (.6 + .6 * u), o = l * .55 * ramp(u, .35, 1), m = o + l / 2, pull = min(0, depth(p.x + p.dx * m, p.y + p.dy * m, p.z + p.dz * m) - fireAt - .15);
    leaf(p, LINED, 4, o, l, 0, 1, s, b, 0, pull); leaf(p, PAINT, 5, o, l, 0, 1, s, b, HOT[0], pull); if (u < .75) leaf(p, PAINT, 6, o, l, .05, .72, s * .60 * (1 - u / .75) ** .5, b, HOT[1], pull); if (u < .32 && p.k) leaf(p, PAINT, 7, o, l, .08, .46, s * .34, b, HOT[2], pull);
  };

  // ---- ribbons. A ribbon remembers where the ball was; every bit of the way is a round line whose thickness comes from its age. In layers (line, shade, light) it is one shape, however the way turns
  const ribbon = kind => ({ kind, on: false, fed: false, off: 0, s0: 0, end: 0, thin: 1, n: 0, i0: 0, len: 0, was: 0, acc: 0, side: 1, X: new Float32Array(PTS * 5) }), ribbons = [ribbon('whip'), ribbon('whip'), ribbon('shot'), ribbon('shot'), ribbon('fire')], at = (r, j) => ((r.i0 + j) % PTS) * 5; let fireAt = 0;
  const point = (r, x, y, z, s) => { if (r.n === PTS) { r.i0 = (r.i0 + 1) % PTS; r.n--; } const o = at(r, r.n++), X = r.X; X[o] = x; X[o + 1] = y; X[o + 2] = z; X[o + 3] = 0; X[o + 4] = s; };
  const thick = (r, age, s, T) => age >= T ? 0 : (1 - age / T) ** .85 * clamp((s - r.s0) / RIB[r.kind].tail, 0, 1) ** .7 * r.thin * (r.end ? clamp((r.len - s) / r.end, 0, 1) ** .6 : 1);   // pointed at its tail; let go, it gets a point in front too, grows thin and is gone at once
  function drawRibbon(r) {
    const X = r.X, K = RIB[r.kind], fire = r.kind === 'fire', o0 = at(r, 0), o1 = at(r, 1), oz = at(r, r.n - 1), lx = eye[3] * uL.x + eye[6] * uL.y, ly = eye[4] * uL.x + eye[7] * uL.y, lz = eye[5] * uL.x + eye[8] * uL.y, ball = depth(X[oz], X[oz + 1], X[oz + 2]) + .15; if (fire) fireAt = ball - .15;
    r.s0 = X[o0 + 3] > K.T && X[o0 + 3] > X[o1 + 3] ? lerp(X[o0 + 4], X[o1 + 4], (X[o0 + 3] - K.T) / (X[o0 + 3] - X[o1 + 3])) : X[o0 + 4]; r.end = r.on ? 0 : .2 + r.off * 12; r.thin = r.on ? 1 : max(0, 1 - r.off / (K.T * .5)); let nx = 0, ny = 0, nz = 0;
    for (let j = 0; j < r.n - 1; j++) {
      const a = at(r, max(j - 1, 0)), b = at(r, j), c = at(r, j + 1), d = at(r, min(j + 2, r.n - 1)); if (X[c + 3] >= K.T) continue;
      const ux = X[c] - X[a], uy = X[c + 1] - X[a + 1], uz = X[c + 2] - X[a + 2], wx = X[d] - X[b], wy = X[d + 1] - X[b + 1], wz = X[d + 2] - X[b + 2], cs = (ux * wx + uy * wy + uz * wz) / (sqrt((ux * ux + uy * uy + uz * uz) * (wx * wx + wy * wy + wz * wz)) || 1), m = clamp(ceil(max(sqrt(max(0, 1 - cs * cs)) * 7, (X[c + 4] - X[b + 4]) / .11)), 1, 4); let x = X[b], y = X[b + 1], z = X[b + 2], age = X[b + 3], s = X[b + 4];
      for (let i = 1; i <= m; i++) {
        const t = i / m, t2 = t * t, t3 = t2 * t, h0 = (-t3 + 2 * t2 - t) / 2, h1 = (3 * t3 - 5 * t2 + 2) / 2, h2 = (-3 * t3 + 4 * t2 + t) / 2, h3 = (t3 - t2) / 2, x1 = X[a] * h0 + X[b] * h1 + X[c] * h2 + X[d] * h3, y1 = X[a + 1] * h0 + X[b + 1] * h1 + X[c + 1] * h2 + X[d + 1] * h3, z1 = X[a + 2] * h0 + X[b + 2] * h1 + X[c + 2] * h2 + X[d + 2] * h3, age1 = lerp(X[b + 3], X[c + 3], t), s1 = lerp(X[b + 4], X[c + 4], t), w = K.r * thick(r, age, s, K.T), w1 = K.r * thick(r, age1, s1, K.T), pull = min(0, depth((x + x1) / 2, (y + y1) / 2, (z + z1) / 2) - ball);   // never in front of the ball
        if (max(w, w1) > .003) { two(CAP, LINED, 4, x, y, z, x1, y1, z1, w, w1, 0, 1, 0, 0, 0, pull); if (fire) { two(CAP, PAINT, 5, x, y, z, x1, y1, z1, w, w1, 0, 0, HOT[0], 0, 0, pull); const c = max(0, w - .036), c1 = max(0, w1 - .036); if (max(c, c1) > .004) two(CAP, PAINT, 6, x, y, z, x1, y1, z1, c, c1, 0, 0, HOT[1], 0, 0, pull); } else { const o = w * .30, p = w1 * .30; two(CAP, PAINT, 5, x, y, z, x1, y1, z1, w, w1, 0, 0, MIST, 0, 0, pull); two(CAP, PAINT, 6, x + lx * o, y + ly * o, z + lz * o, x1 + lx * p, y1 + ly * p, z1 + lz * p, w * .72, w1 * .72, 0, 0, CREAM, 0, 0, pull); } }
        if (!fire) {   // thin strands: at the ball they lie inside, towards the tail the outer ones come loose
          const px = nx, py = ny, pz = nz, tx = x1 - x, ty = y1 - y, tz = z1 - z, ex = eye[0] - x1, ey = eye[1] - y1, ez = eye[2] - z1; let qx = ty * ez - tz * ey, qy = tz * ex - tx * ez, qz = tx * ey - ty * ex; const l = sqrt(qx * qx + qy * qy + qz * qz) || 1, f = (qx * px + qy * py + qz * pz < 0 ? -1 : 1) / l; qx = qx * f * .5 + px * .5; qy = qy * f * .5 + py * .5; qz = qz * f * .5 + pz * .5; const g = sqrt(qx * qx + qy * qy + qz * qz) || 1; nx = qx / g; ny = qy / g; nz = qz / g; const first = px === 0 && py === 0 && pz === 0;
          for (let i2 = 0; i2 < STRANDS.length; i2++) { const q = STRANDS[i2], v = K.r * q[1] * thick(r, age, s, K.T * q[2]) ** .6 * (q[3] ? clamp((r.len - s - .2) / .4, 0, 1) : 1), v1 = K.r * q[1] * thick(r, age1, s1, K.T * q[2]) ** .6 * (q[3] ? clamp((r.len - s1 - .2) / .4, 0, 1) : 1), o = q[0] * K.r; if (max(v, v1) < .003) continue; const X0 = x + (first ? nx : px) * o, Y0 = y + (first ? ny : py) * o, Z0 = z + (first ? nz : pz) * o, X1 = x1 + nx * o, Y1 = y1 + ny * o, Z1 = z1 + nz * o; if (!q[3]) two(CAP, LINED, 4, X0, Y0, Z0, X1, Y1, Z1, v, v1, 0, .85, 0, 0, 0, pull); two(CAP, PAINT, q[3] ? 7 : 6, X0, Y0, Z0, X1, Y1, Z1, v, v1, 0, 0, q[3] ? MIST : CREAM, 0, 0, pull); }
        }
        x = x1; y = y1; z = z1; age = age1; s = s1;
      }
    }
  }
  // flames are born at the ball while it flies: each a tongue that leans out to the left or the right of the way and bends back into the wind, stays behind and goes out
  function burn(r, dt) {
    const X = r.X, o = at(r, r.n - 1), b = at(r, max(0, r.n - 4)); let dx = X[b] - X[o], dy = X[b + 1] - X[o + 1], dz = X[b + 2] - X[o + 2]; const l = sqrt(dx * dx + dy * dy + dz * dz); if (l < .01) return; dx /= l; dy /= l; dz /= l;
    const h = -(dx * eye[3] + dy * eye[4] + dz * eye[5]), k = -(dx * eye[6] + dy * eye[7] + dz * eye[8]), q = sqrt(h * h + k * k), a = -k / (q || 1), c = h / (q || 1), sx = eye[3] * a + eye[6] * c, sy = eye[4] * a + eye[7] * c, sz = eye[5] * a + eye[8] * c;   // the way in the picture and what lies left of it
    r.acc += dt * 14 + 9 * q * (r.len - r.was); r.was = r.len;   // so many flames for every metre of the way in the picture: flying away from the eye there are fewer, or they become a clump
    while (r.acc > 1) {
      r.acc--; const big = rnd() < .62, w = r.side = -r.side, e = w * (big ? any(.0, .05) : any(.07, .12)), lean = w * (big ? any(.04, .42) : any(.35, .75)), back = any(.02, .12), p = add(tongue, X[o] + dx * back + sx * e, X[o + 1] + dy * back + sy * e, X[o + 2] + dz * back + sz * e, big ? any(.20, .30) : any(.24, .34), big ? any(.095, .135) : any(.042, .060));   // the small ones come off at the edge
      p.dx = dx + sx * lean; p.dy = dy + sy * lean; p.dz = dz + sz * lean; p.len = big ? any(.42, .66) : any(.20, .30); p.b = w * any(.12, .26); p.vx = sx * lean * .8; p.vy = .5 + sy * lean * .8; p.vz = sz * lean * .8; p.k = big ? 1 : 0;
    }
  }

  // ---- things that stay while the game wants them
  const wind = { fed: false, x: 0, z: 0, dx: 0, dz: 1, v: 0, acc: 0, i: 0 }, giddy = [0, 1].map(() => ({ on: false, fed: false, k: 0, t: 0, x: 0, y: 0, z: 0 })), calls = [0, 1].map(() => ({ on: false, t: 0, fresh: false, x: 0, y: 0, z: 0, side: 0 })), heads = [0, 1].map(() => ({ x: 0, y: 0, z: 0 })); let told = 0;   // heads: where they are in this picture, as dizzy() was told (the game asks it for every man)
  // would a line from A to B pass over the man in the picture? Six places of it against a box round him
  const covers = (x, z, ax, ay, az, bx, by, bz) => { const d = depth(x, 1, z), c = across(x, 1, z) / d, lo = above(x, -.05, z) / d, hi = above(x, 2.05, z) / d, w = .47 / d; for (let i = 0; i < 6; i++) { const t = i / 5, X = lerp(ax, bx, t), Y = lerp(ay, by, t), Z = lerp(az, bz, t), e = depth(X, Y, Z); if (e < .5) return true; const q = above(X, Y, Z) / e; if (abs(across(X, Y, Z) / e - c) < w && q > lo && q < hi) return true; } return false; };
  function blow(dt) {
    const w = wind; if (!w.fed) { if (dt > 0) w.acc = 4; return; } w.fed = false; w.acc += dt * (30 + 34 * w.v);
    while (w.acc > 1) {
      w.acc--; for (let i = 0; i < 8; i++) {
        const o = (w.i++ % 2 ? 1 : -1) * any(.15, 1.05), back = any(.05, .55), y = any(.10, 1.95), x = w.x - w.dx * back + w.dz * o, z = w.z - w.dz * back - w.dx * o, X = x - eye[0], Y = y - eye[1], Z = z - eye[2], far = depth(x, y, z), to = w.dx * eye[9] + w.dz * eye[11], c = (X * w.dx + Z * w.dz) / (sqrt(X * X + Y * Y + Z * Z) || 1);
        let l = any(.8, 1.6) * (.6 + .4 * w.v) / max(sqrt(max(0, 1 - c * c)), .24); if (to > .05) l = min(l, (far - 1.1) / to); if (l < .5 || covers(w.x, w.z, x, y, z, x - w.dx * l, y, z - w.dz * l)) continue;   // running away from the eye or towards it a line is short in the picture: it is made longer, but it ends before the eye
        const q = add(ray, x, y, z, any(.15, .23), w.i % 4 ? any(.013, .019) : any(.024, .031)); q.dx = w.dx; q.dy = 0; q.dz = w.dz; q.len = l; q.k = .32; q.vx = w.dx * 5 * w.v; q.vz = w.dz * 5 * w.v; break;
      }
    }
  }
  function drawDizzy(g, dt) {
    g.fed = false; g.k = clamp(g.k + (g.on ? dt / .22 : -dt / .16), 0, 1); if (g.k <= 0) return; g.t += dt; const a = g.t * 5.4;
    for (let i = 0; i < 4; i++) { const k = clamp(g.k * 1.9 - i * .3, 0, 1), s = k < 1 ? k * (1 + .5 * sin(k * PI)) : 1, w = a + i * PI / 2, x = g.x + cos(w) * .35, z = g.z + sin(w) * .35, y = g.y + .38 + .08 * cos(w + .6) + .02 * sin(g.t * 9 + i * 2); if (i < 3) row(STAR, WHOLE, FREE, x, y, z, .095 * s, .25 * sin(g.t * 7 + i * 2), 1, 1, 1, 0, 0, 0, SUNNY, AMBER, WHITE, 0); else row(BIRD, WHOLE, FREE, x, y, z, .120 * s, .12 * sin(g.t * 11), 1.1, 1.1, .9, .1 + .9 * sin(g.t * 34), (-sin(w) * eye[3] + cos(w) * eye[5]) > 0 ? 1 : -1, 0, 0xff9db8, 0xe8618f, 0xffb02e, 0); }
  }
  function drawBang(b, dt) {
    if (b.fresh) b.fresh = false; else b.t += dt; const t = b.t, f = max(0, t - .5); if (t > .70) { b.on = false; return; }
    let h = null, o = null, e = .9; for (let i = 0; i < told; i++) { const q = (heads[i].x - b.x) ** 2 + (heads[i].z - b.z) ** 2; if (q < e) { e = q; h = heads[i]; } } for (let i = 0; i < told; i++) if (heads[i] !== h) o = heads[i];
    if (h) { const k = t > 0 ? 1 - exp(-dt * 16) : 1; b.x += (h.x - b.x) * k; b.y += (h.y + .3 - b.y) * k; b.z += (h.z - b.z) * k; }   // it hangs on the head, a little late
    const d = max(depth(b.x, b.y, b.z), .5); if (!b.side) b.side = across(b.x, b.y, b.z) / d < (o ? across(o.x, o.y, o.z) / max(depth(o.x, o.y, o.z), .5) : 0) ? -1 : 1;
    // the score board hangs at the upper edge of the picture (down to 13 %): where that leaves no room over the head, the mark stands beside it, on the side away from the other man
    const low = max(0, above(b.x, b.y + .62, b.z) - d * .70 / eye[12]), k = clamp(low / .22, 0, 1), w = .43 * k * b.side;
    const up = t < .035 ? lerp(.80, 1.32, t / .035) : t < .085 ? lerp(1.32, .90, (t - .035) / .05) : t < .14 ? lerp(.90, 1.05, (t - .085) / .055) : t < .19 ? lerp(1.05, 1, (t - .14) / .05) : 1, s = .27 * (1 - ramp(f, .09, .2)), y = b.y + .06 + .27 * up + .7 * f - 9 * f * f - low;
    row(BANG, WHOLE, FREE, b.x + eye[3] * w, y, b.z + eye[5] * w, s * up, lerp(-.10, -.20 * b.side, k) - f * 5 * (k > .5 ? b.side : 1), .62, 1.0, 1.1, 0, 0, 0, PAL.you.main, 0xe84d05, CREAM, .30);
  }

  const fx = {
    group,
    // puffs at a shoe. The first is the biggest, the others are smaller, lower and quicker on the way they are kicked to. No way given (a landing): two clouds, left and right of the feet
    dust(x, z, { dx = 0, dz = 0, v = .6, n: m = 4 } = {}) {
      const still = dx * dx + dz * dz < .0025, a0 = atan2(dx, dz), ar = atan2(eye[3], eye[5]), c = max(1, round(m * few)); v = clamp(v, 0, 1.3);
      for (let i = 0; i < c; i++) {
        const k = still ? (c > 2 ? (i >> 1) / ((c - 1) >> 1) : 0) : c > 1 ? i / (c - 1) : 0, a = still ? ar + (i % 2 ? PI : 0) + any(-.55, .55) : a0 + (i % 2 ? 1 : -1) * any(.10, .55) * (i ? 1 : .3), s = lerp(.150, .070, k) * (.62 + .50 * v) * any(.9, 1.1), r = (still ? .25 : .04) + .13 * k, p = add(puff, x + sin(a) * r, s * any(.78, .92), z + cos(a) * r, lerp(.44, .30, k) * any(.92, 1.08), s), w = lerp(.8, 2.6, k) * (.45 + .75 * v);
        p.vx = sin(a) * w; p.vz = cos(a) * w; p.vy = any(.10, .40); p.drag = 5.5; p.pull = .12 - .14 * (sin(a) * eye[9] + cos(a) * eye[11]); p.r = rnd() * 6; const ax = p.vx * eye[3] + p.vz * eye[5]; p.a = atan2(any(-.40, .15), abs(ax) < .5 ? (i % 2 ? .6 : -.6) : ax < 0 ? 1 : -1);   // eaten up from behind; what flies towards the eye: from left or right
      }
    },
    // a hard stop or push-off: two marks of the sole behind the shoe, dust in front of it. yaw: the way the shoe slides (as root.rotation.y: 0 = +z)
    skid(x, z, yaw, v = .7) {
      const dx = sin(yaw), dz = cos(yaw), rx = dz, rz = -dx; v = clamp(v, 0, 1.3); for (let i = 0; i < 2; i++) { const o = i ? .040 : -.040, l = (.28 + .28 * v) * (i ? .72 : 1), p = add(mark, x - dx * l * .9 + rx * o, 0, z - dz * l * .9 + rz * o, .5, .022); p.dx = dx; p.dz = dz; p.len = l; p.r = yaw; p.c0 = PAL.ink; }
      fx.dust(x + dx * .10, z + dz * .10, { dx, dz, v, n: 3 + round(2 * v) });
    },
    pop(p, { kind = 'catch', color, v = 1 } = {}) {
      const x = p[0], y = p[1], z = p[2], g = away(x, y, z); let i, q, a; v = clamp(v, 0, 1.4);
      if (kind === 'catch') { q = add(ring, x, y, z, .22, .15); q.len = .28 + .05 * v; q.a = .36; q.k = 3; q.r = rnd() * 6; q.pull = .2; q.c0 = color ?? CREAM; }
      else if (kind === 'release') for (i = 0; i < 6; i++) { const l = (i % 2 ? .11 : .17) * (.8 + .4 * v); q = go(add(ray, x, y, z, .19 * any(.9, 1.1), .021), PI / 2 + (i - 2.5) * .62 + any(-.08, .08), 1.5, .16 + l); q.len = l; q.drag = 4; q.pull = .2; q.c0 = color ?? CREAM; }
      else if (kind === 'hit') {
        q = add(burst, x, y, z, .28, (.19 + .23 * v) * min(g, 1.2)); q.k = 8; q.r = rnd() * 6; q.c0 = color ?? SUNNY; q.pull = .5; q.c1 = CREAM; a = rnd() * 6;
        for (i = 0; i < 4; i++) { q = go(add(ray, x, y, z, any(.18, .24), .024), a + i * 1.571 + any(-.3, .3), any(2.2, 3.4), .42 + .14 * v); q.len = any(.12, .18); q.drag = 7; q.pull = .5; }
      } else if (kind === 'rim') {
        q = add(burst, x, y, z, .15, .16 * g); q.k = 6; q.r = rnd() * 6; q.c0 = color ?? SUNNY; q.c1 = CREAM; q.pull = .22;
        for (i = 0; i < 5; i++) { q = go(add(spark, x, y, z, any(.24, .36), .022 * g), PI / 2 + (i - 2) * .62 + any(-.2, .2), any(2.0, 3.6) * (.65 + .45 * v), .27 * g); q.len = any(.14, .22) * g; q.fall = 9; q.drag = 2; q.pull = .15; q.c0 = i % 2 ? CREAM : color ?? SUNNY; }
      } else if (kind === 'swish') {   // a crown of water that opens downwards, drops from its tips, small stars round it
        q = add(puff, x, y - .02, z, .17, .15 * g); q.a = PI / 2; q.c1 = WATER; q.pull = .1; const k = .8 + .2 * v;
        for (i = 0; i < 7; i++) { const e = i - 3; q = go(add(horn, x, y, z, any(.24, .31), (abs(e) % 2 ? .085 : .068) * g * k), -PI / 2 + e * .47 + any(-.08, .08), 0, 0); q.len = (abs(e) % 2 ? .60 : .42) * any(.92, 1.08) * g * k; q.b = (e < 0 ? 1 : e > 0 ? -1 : 0) * any(.10, .26); q.fall = 2.2; q.c1 = WATER; q.pull = .1; }
        for (i = 0; i < 4; i++) { const e = i - 1.5; q = go(add(drip, x, y, z, any(.34, .46), any(.034, .052) * g), -PI / 2 + e * .47 + any(-.08, .08), any(2.4, 3.2) * g, .38 * g); q.len = any(.10, .16) * g; q.drag = 3; q.fall = 7; q.k = 1; q.c1 = WATER; q.pull = .1; }
        for (i = 0; i < 6; i++) { q = go(add(spin, x, y, z, any(.42, .56), .080 * g * any(.85, 1.15)), PI / 2 + (i - 2.5) * .78 + any(-.12, .12), any(3.4, 4.4) * g, .24 * g); q.drag = 6; q.fall = 2; q.spin = side() * any(4, 8); q.r = rnd() * 6; q.c0 = color ?? SUNNY; q.c1 = AMBER; q.pull = .1; }
      } else if (kind === 'slam') {   // at the hoop everything stands between ring and board: the man stays in front of it
        const hoop = abs(x) < .8 && abs(z) < .8 && y > 2.4, bz = hoop ? z - .30 : z, k = .75 + .3 * v, d = hoop ? -99 : -.3, r = rnd() * 6; q = add(ring, x, y, bz, .34, .80 * k); q.wait = .05; q.len = 1.62 * k; q.a = .20; q.k = 5; q.r = rnd() * 6; q.pull = d;
        q = add(burst, x, y, bz + .01, .30, 1.10 * k); q.k = 12; q.r = r; q.c0 = q.c1 = q.c2 = PAL.ink; q.pull = d; q.b = .05; const id = q.q;   // for the first pictures a dark star behind the bright one: it stands out from the white board
        q = add(burst, x, y, bz + .02, .40, .92 * k); q.k = 12; q.r = r; q.q = id; q.c0 = color ?? SUNNY; q.c1 = CREAM; q.pull = d; a = rnd();
        for (i = 0; i < 10; i++) { const l = (i % 2 ? any(.34, .48) : any(.56, .78)) * k; q = go(add(ray, x, y, bz + .03, any(.18, .26), any(.026, .036)), a + i * .628 + any(-.12, .12), any(3.6, 5.0), .96 * k + l); q.vz *= hoop ? 0 : 1; q.z = hoop ? bz + .03 : q.z; q.len = l; q.drag = 5; q.c0 = i % 3 ? CREAM : color ?? SUNNY; q.pull = d; }
      }
    },
    trail(p, kind = 'shot', on = true) {
      let r = null; for (const q of ribbons) if (q.kind === kind && (!r || q.on || !r.on && q.n < r.n)) r = q; if (!r) return; const x = p?.[0], y = p?.[1], z = p?.[2];
      if (!on || !(abs(x + y + z) < 1e9)) { r.on = false; return; } const X = r.X;
      if (r.on) { const o = at(r, r.n - 1), b = at(r, r.n - 2), dx = x - X[b], dy = y - X[b + 1], dz = z - X[b + 2], d = sqrt(dx * dx + dy * dy + dz * dz); if (d > 1.2) r.on = false; else { r.len = X[b + 4] + d; X[o] = x; X[o + 1] = y; X[o + 2] = z; X[o + 3] = 0; X[o + 4] = r.len; if (d > .06) point(r, x, y, z, r.len); } }
      if (!r.on) { r.n = r.i0 = 0; r.len = r.was = r.off = 0; r.acc = 2; r.on = true; point(r, x, y, z, 0); point(r, x, y, z, 0); } r.fed = true;   // the last point is the ball itself; the one before it stays behind as soon as the ball is 6 cm away
    },
    rush(p, dir, v = 1) { const w = wind, l = sqrt(dir[0] * dir[0] + dir[1] * dir[1]) || 1; w.fed = true; w.x = p[0]; w.z = p.length > 2 ? p[2] : p[1]; w.dx = dir[0] / l; w.dz = dir[1] / l; w.v = clamp(v, 0, 1.2); },
    // p: the middle of the head. Stays until on = false. The game may ask for every man in every picture: a "no" only counts for stars that nobody asked for since the last update()
    dizzy(p, on = true) {
      if (p && told < 2) { const h = heads[told++]; h.x = p[0]; h.y = p[1]; h.z = p[2]; }
      if (!on || !p) { for (const g of giddy) if (!g.fed) g.on = false; return; }
      let b = null, e = 1; for (const g of giddy) if (g.on || g.k > 0) { const d = (g.x - p[0]) ** 2 + (g.z - p[2]) ** 2; if (d < e) { e = d; b = g; } } if (!b) for (const g of giddy) if (!b || b.fed || b.on && !g.on) b = g;
      if (b.k <= 0 && !b.on) b.t = 0; b.on = b.fed = true; b.x = p[0]; b.y = p[1]; b.z = p[2];
    },
    // p: the middle of the head. dir: [x, z] or [x, y, z], the way his head was thrown or he moves
    sweat(p, dir, m = 4) {
      const d2 = dir && dir.length > 2 ? dir[2] : dir?.[1] ?? 0, sx = dir ? clamp(dir[0] * eye[3] + d2 * eye[5], -1, 1) : 0, a0 = PI / 2 - sx * .95, wide = lerp(1.0, .55, abs(sx)) * (1 + .09 * max(0, m - 4));
      for (let i = 0; i < m; i++) { const far = i % 2, q = go(add(drip, p[0], p[1], p[2], any(.40, .52), far ? .040 : .058), a0 + (m > 1 ? (i / (m - 1) * 2 - 1) * wide : 0) + any(-.08, .08), far ? any(2.5, 3.2) : any(1.5, 2.0), far ? .40 : .27); q.drag = .8; q.fall = 8.5; q.len = q.s * 2.3; q.c0 = 0xe6f8ff; q.c1 = 0x86ccf7; q.pull = .15; }   // small ones ahead, big ones behind: many drops never lie in one row
    },
    // p: the place just over the head (middle of the head + .3)
    bang(p) { let b = null; for (const c of calls) if (c.on && c.t < .5 && (c.x - p[0]) ** 2 + (c.z - p[2]) ** 2 < .8) { c.x = p[0]; c.y = p[1]; c.z = p[2]; return; } for (const c of calls) if (!b || !c.on || b.on && c.t > b.t) b = c; b.on = b.fresh = true; b.t = b.side = 0; b.x = p[0]; b.y = p[1]; b.z = p[2]; },   // called again while it stands, it follows the head
    confetti(p, v = 1) { const m = round(60 * few * clamp(v, .3, 1.2)); for (let i = 0; i < m; i++) { const a = rnd() * 2 * PI, w = 5.6 * sqrt(rnd()), c = PAPERS[i % PAPERS.length], q = add(paper, p[0] + sin(a) * .1, p[1] + any(-.1, .1), p[2] + cos(a) * .1, any(1.75, 2.2), any(.044, .062)); q.len = any(.055, .080); q.vx = sin(a) * w; q.vz = cos(a) * w * .8; q.vy = any(-6, 4.5); q.drag = 3.4; q.fall = 5.4; q.b = rnd() * 6; q.r = rnd() * 6; q.spin = side() * any(.6, 2.6); q.c = any(6, 13); q.k = side(); q.c0 = c[0]; q.c1 = c[1]; q.c2 = c[2]; } },
    shock(x, z, v = 1) {
      v = clamp(v, 0, 1.3); let p = add(wave, x, 0, z, .38 + .08 * v, .30); p.len = .85 + 1.05 * v; p.a = .22 + .10 * v; p.k = 7; const m = round(7 + 3 * v), a0 = rnd() * 6;
      for (let i = 0; i < m; i++) { const a = a0 + (i + any(-.2, .2)) / m * 2 * PI, r = .52 + .30 * v; p = add(dash, x + sin(a) * r, 0, z + cos(a) * r, any(.22, .32), any(.024, .034)); p.dx = sin(a); p.dz = cos(a); p.r = a; p.len = any(.32, .56) * (.6 + .5 * v); p.vx = p.dx * (3 + 4 * v); p.vz = p.dz * (3 + 4 * v); p.drag = 5; }
    },
    update(dt, camera) {
      dt = dt > 0 ? min(dt, .1) : 0; if (camera) look(camera); n = 0;
      for (let i = 0; i < ribbons.length; i++) { const r = ribbons[i]; if (!r.n) continue; if (dt > 0) { if (!r.fed) r.on = false; r.fed = false; if (!r.on) r.off += dt; for (let j = 0; j < r.n - (r.on ? 1 : 0); j++) r.X[at(r, j) + 3] += r.on ? dt : dt * 2; const T = RIB[r.kind].T; while (r.n > 2 && r.X[at(r, 1) + 3] > T) { r.i0 = (r.i0 + 1) % PTS; r.n--; } if (!r.on && r.X[at(r, r.n - 1) + 3] > T) { r.n = 0; continue; } } if (r.kind === 'fire' && r.on) burn(r, dt); drawRibbon(r); }
      for (let i = 0; i < CAPACITY; i++) {
        const p = pool[i]; if (!p.how) continue; if (p.fresh) p.fresh = false; else if (p.wait > 0) p.wait -= dt; else { const e = exp(-p.drag * dt); p.t += dt; p.vx *= e; p.vz *= e; if (p.how !== horn) p.vy = p.vy * e - p.fall * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.spin * dt; }   // the first picture shows it as it was born, however long the picture took
        if (p.wait > 0) continue; if (p.t >= p.T) { p.how = null; continue; } if (p.how === puff) p.y = max(p.y, p.s * .7); else if (p.how === paper) { if (p.y > .03) { p.b += p.c * dt; p.x += sin(p.t * 5.5 + p.q) * .55 * dt; p.z += cos(p.t * 4.7 + p.q) * .55 * dt; } else { p.y = .03; p.vx = p.vz = p.vy = p.fall = p.spin = 0; p.b = 1.2; } } p.how(p, p.t / p.T);
      }
      blow(dt); for (let i = 0; i < 2; i++) { drawDizzy(giddy[i], dt); if (calls[i].on) drawBang(calls[i], dt); } told = 0; flush();
    },
    clear() { for (const p of pool) p.how = null; for (const r of ribbons) { r.n = 0; r.on = r.fed = false; r.side = 1; } wind.fed = false; wind.acc = 4; wind.i = 0; for (const g of giddy) { g.on = g.fed = false; g.k = 0; } for (const c of calls) c.on = false; told = 0; seed = 1; last = 0; n = 0; flush(); },
  };
  look(new THREE.PerspectiveCamera()); eye[1] = 1.8; eye[2] = 11; flush(); return fx;
}
