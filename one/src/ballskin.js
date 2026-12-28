// the skins of the ball. The names are the ones of the shop of HOOP LIFE (BALLS in demo/index.html, where the same colours are drawn). '' is the ball of the game
// c: the leather, l: the seams, b and b2: more colours for `paint`. A colour above 1 looks lit, also in the shade
const F = (r, g, b) => `vec3( ${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)} )`, INK = [.17, .10, .29];
const SKIN = {
  '': { l: INK },
  tri: { c: 0xe8344a, l: [.11, .07, .25], paint: `float k = abs( q.x ); alb = k < .46 + .34 * q.y * q.y ? ( q.x * q.z > 0. ? alb : vec3( .93, .90, 1. ) ) : vec3( .035, .11, .68 );` },
  street: { c: 0xf4f1ff, l: [.02, .012, .06], paint: `if ( q.x * q.y > 0. ) alb = vec3( .030, .022, .075 );` },
  ice: { c: 0xa6e8ff, l: [1.25, 1.3, 1.35], gloss: .7, paint: `alb = mix( alb, vec3( .20, .66, 1. ), smoothstep( .1, .9, .5 + .5 * sin( q.x * 7. + sin( q.y * 6. ) * 1.6 + q.z * 4. ) ) * .55 );` },
  neon: { c: 0x1b1440, l: [.12, 2.3, 2.9], wide: 1.25 },
  lava: { c: 0x2a0f14, l: [3.4, .75, .06], wide: 1.3, paint: `float v = abs( sin( q.x * 9. + sin( q.y * 7. + q.z * 3. ) * 2. ) * .5 + sin( q.z * 8. + sin( q.x * 6. - q.y * 5. ) * 2. ) * .5 ); alb = mix( vec3( 2.2, .32, .03 ), alb, smoothstep( .03, .13, v ) );` },
  gold: { c: 0xffb818, l: [.30, .10, .01], gloss: .9, rim: .9, paint: `alb *= 1.55;` }
};
export const ballSkin = id => {
  const s = SKIN[id] || SKIN[''], w = .034 * (s.wide || 1);
  return { ...(s.c ? { color: s.c } : {}), gloss: s.gloss ?? .25, rim: s.rim ?? .5, body: `vec3 q = normalize( vP ); ${s.paint || ''} float se = min( min( abs( q.x ), abs( q.y ) ), abs( abs( q.x ) - .46 - .34 * q.y * q.y ) ), fs = fwidth( se ); alb = mix( ${F(...s.l)}, alb, smoothstep( ${w.toFixed(4)} - fs, ${w.toFixed(4)} + fs, se ) );` };
};
