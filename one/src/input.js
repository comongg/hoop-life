// Left thumb on a stick, right thumb on buttons; keyboard or gamepad do the same -> one small stream of events. No dependencies, no assets.
// The look of stick and buttons is in hud.css; hud.js draws the buttons and says here where they are.
//
//   const input = createInput(el, { turned })    el = what the player touches (a box round the canvas); turned() = true while the page is drawn turned by 90 degrees (index.html)
//   input.move  { x, y, run }              x right, y up ON THE SCREEN, length 0…1 (0 inside the dead zone), run = pushed past 85 % or Shift
//   input.poll() -> [event, …]             everything since the last call, oldest first; call it once per frame
//   input.held                             true while the big button is down
//   input.touching                         a finger is on the right side, or a button is down
//   input.device                           'touch' | 'keys' | 'pad' (what was used last)
//   input.pads({ on, rest, list })         from the HUD: on = shown, rest = [x, y] where the stick waits, list = [{ k, x, y, r, el }] middle and radius in px of the box; el gets the class 'on' while it is down
//                                          flip = the stick is at the right and the buttons at the left (left-handed); k = how much bigger the touch areas round the buttons are (1)
//   input.role(side)                       0 = he has the ball, 1 = he guards: which buttons the keys and the gamepad mean. What is down is let go of (cancelled) when it changes
//   input.team(on)                         two or three men a side: O, L1 and L2 mean パス ('pass') with the ball and 切り替え ('swap') without it; off (one against one) they do nothing
//   input.enable(on)                       off: everything is let go of without events, fingers still on the glass stay ignored until they lift
//   input.drop()                           everything is let go of, with cancelled events (pause, the page turns)
//   input.place(x, y)                      a point of the window in px of the box, also when it is turned
//   input.watch(fn)                        fn(events, move) at every poll (the hints of the HUD use it); returns a function that stops it
//   input.destroy()
//
// Events, times in ms on the clock of performance.now():
//   { type: 'btn', k, on: true, t }                      k is down: 'shoot' 'cross' 'back' 'go' 'fake' with the ball, 'block' 'stop' 'steal' without it; in team modes also 'pass' and 'swap'
//   { type: 'btn', k, on: false, t, dur, cancelled }     k is up again. Exactly one for every on: true. cancelled: true if the system, a pause or a new role took it away
//   { type: 'down', t }                                  any finger (or the mouse) has landed, wherever it is
//   { type: 'pause', t }                                 Esc, P or the Start button

export const FEEL = {
  ring: 52, dead: .12, run: .85, runOff: .78,         // stick: radius in CSS px, shares of it
  near: 16, corner: 60,                               // a button answers this far outside its drawing; the big one further, because the thumb rests in the corner
  slide: .92,                                         // a thumb that slides has to be inside this share of the next button before that one is pressed
};
const NAMES = [{ big: 'shoot', side: 'cross', back: 'back', go: 'go', trick: 'fake', mate: 'pass' }, { big: 'block', side: 'stop', trick: 'steal', mate: 'swap' }], BIG = k => k === 'shoot' || k === 'block', NONE = Object.freeze([]);
// e.code = the place of the key, so a Japanese input method does not get in the way
const KEYS = { Space: 'big', KeyJ: 'big', KeyK: 'side', KeyL: 'back', KeyI: 'go', KeyU: 'trick', KeyO: 'mate', ArrowLeft: 'side', ArrowRight: 'side', ArrowUp: 'go', ArrowDown: 'back' }, WASD = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1, ShiftLeft: 1, ShiftRight: 1 };
const PADS = { 2: 'big', 0: 'side', 1: 'back', 5: 'go', 7: 'go', 3: 'trick', 4: 'mate', 6: 'mate' };   // X or square, A or cross, B or circle, right shoulder, Y or triangle, left shoulder

export function createInput(el, opt = {}) {
  const F = { ...FEEL, ...opt.feel }, now = opt.now || (() => performance.now()), win = window, doc = document, turned = opt.turned || (() => false);
  const move = { x: 0, y: 0, run: false }, fingers = new Map(), keys = new Set(), held = new Map(), watchers = new Set(), PAD = { m: 0, b: {}, s: 0 };
  let out = [], on = true, side = 0, team = false, stick = null, padOn = false, device = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys', timer = 0, box = null, clock = null, P = { on: false, rest: null, list: NONE, flip: false, k: 1 };

  // the time of the finger, not of the handler. Another time base (old engines) is mapped by the smallest difference seen
  const stamp = e => { const n = now(), t = e.timeStamp; if (!t) return n; const d = n - t; if (d > -5 && d < 1500) return Math.min(n, t); clock = clock === null ? d : Math.min(clock, d); return Math.min(n, t + clock); };
  // the box in the window; turned: its top lies at the right edge of the window, its left side at the top
  const measure = () => { const r = el.getBoundingClientRect(), q = !!turned(), w = r.width || innerWidth, h = r.height || innerHeight; box = { x: r.left, y: r.top, r: r.left + w, q, w: q ? h : w, h: q ? w : h }; };
  const place = (x, y) => box.q ? [y - box.y, box.r - x] : [x - box.x, y - box.y];
  const ui = e => e.target && e.target.closest && e.target.closest('button,a,input,select,textarea,label,[data-ui]');

  const name = w => w === 'mate' && !team ? undefined : NAMES[side][w];                                          // the button a key or a pad button stands for now

  // ---- buttons: who holds what. src = the finger, key or pad button that pressed it; only that one can let it go
  function press(k, src, t) { if (!k || held.has(k)) return false; held.set(k, { src, t }); out.push({ type: 'btn', k, on: true, t }); light(k, true); return true; }
  function release(k, src, t, cancelled) { const h = held.get(k); if (!h || h.src !== src) return; held.delete(k); t = Math.max(t, h.t); const e = { type: 'btn', k, on: false, t, dur: t - h.t }; if (cancelled) e.cancelled = true; out.push(e); light(k, false); }
  const light = (k, v) => { for (const b of P.list) if (b.k === k && b.el) b.el.classList.toggle('on', v); };
  // the nearest button under a finger that lands (between two: the nearer edge), and the one a sliding finger is really on
  function pick(x, y) { let q = null, best = 1e9; for (const b of P.list) { const d = Math.hypot(x - b.x, y - b.y) - b.r; if (d < best && d <= (BIG(b.k) && ((P.flip ? x < b.x : x > b.x) || y > b.y) ? F.corner : F.near) * P.k) { best = d; q = b; } } return q && q.k; }
  function under(x, y) { for (const b of P.list) if (Math.hypot(x - b.x, y - b.y) <= b.r * F.slide) return b.k; return null; }

  // ---- the stick: a ring where the thumb lands, faint in its resting place until then. Only for the eye (class names in hud.css)
  const host = opt.root || (/^(canvas|video|img)$/i.test(el.tagName) ? el.parentElement || doc.body : el), ring = doc.createElement('div');
  ring.className = 'hstick'; ring.setAttribute('aria-hidden', 'true'); ring.innerHTML = '<b></b><i></i>'; host.appendChild(ring); const knob = ring.lastChild, rim = ring.firstChild; let shown = '', at = '';
  const room = (v, r) => Math.min(r, Math.max(26, v - 10));                                                     // less way to the edge of the glass = shorter push on that side
  function steer(x, y) {
    const s = stick; s.x = x; s.y = y;
    let rx = P.flip ? x > s.ox ? room(box.w - s.ox, F.ring) : F.ring : x < s.ox ? room(s.ox, F.ring) : F.ring, ry = y > s.oy ? room(box.h - s.oy, F.ring) : F.ring, nx = (x - s.ox) / rx, ny = (y - s.oy) / ry, m = Math.hypot(nx, ny);
    if (m > 1) { nx /= m; ny /= m; m = 1; s.ox = x - nx * rx; s.oy = y - ny * ry; }                             // the ring follows the thumb
    s.nx = nx; s.ny = ny; const k = m < F.dead ? 0 : (m - F.dead) / (1 - F.dead) / m; move.x = nx * k; move.y = -ny * k; move.run = m >= (move.run ? F.runOff : F.run);
  }
  function draw() {
    const r = F.ring, s = stick, p = s ? [s.ox, s.oy, s.nx * r, s.ny * r] : P.rest ? [...P.rest, 0, 0] : null; if (p) { const key = p.map(v => v.toFixed(1)).join(); if (key !== at) { at = key; ring.style.transform = `translate3d(${(p[0] - r).toFixed(1)}px,${(p[1] - r).toFixed(1)}px,0)`; knob.style.transform = `translate3d(${p[2].toFixed(1)}px,${p[3].toFixed(1)}px,0)`; } if (s && move.run) rim.style.transform = `rotate(${Math.atan2(s.ny, s.nx).toFixed(3)}rad)`; }
    const c = 'hstick' + (s ? ' on' + (move.run ? ' run' : '') : P.on && P.rest && on ? ' rest' : ''); if (c !== shown) ring.className = shown = c;
  }
  const letGo = () => { stick = null; move.x = move.y = 0; move.run = false; };

  // ---- fingers
  function down(e) {
    if (!on || ui(e) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (e.cancelable) e.preventDefault(); measure(); const t = stamp(e), [x, y] = place(e.clientX, e.clientY), rim = Math.min(x, box.w - x, box.h - y); out.push({ type: 'down', t });
    if (e.pointerType === 'mouse') { if (device !== 'touch') return; } else device = 'touch';
    const k = pick(x, y);
    if (!k && (P.flip ? x > box.w * .55 : x < box.w * .45)) { if (stick || rim < 8 || y < box.h * (box.w > box.h ? .3 : .5)) return; stick = { id: e.pointerId, ox: x, oy: y, x, y, nx: 0, ny: 0, touch: e.pointerType === 'touch' }; move.x = move.y = 0; move.run = false; }
    else fingers.set(e.pointerId, { k: press(k, e.pointerId, t) ? k : null, dead: false, touch: e.pointerType === 'touch' });
    draw(); try { el.setPointerCapture(e.pointerId); } catch { }                                                 // made-up events of tests have no real pointer
  }
  function moved(e) {
    const s = stick && e.pointerId === stick.id, f = fingers.get(e.pointerId); if (!s && !f) return; const [x, y] = place(e.clientX, e.clientY); if (s) { steer(x, y); return; }
    if (f.dead) return; const k = under(x, y); if (!k || k === f.k || held.has(k)) return; const t = stamp(e);  // off the button, on to nothing: it stays down. On to another one: that one
    if (f.k) release(f.k, e.pointerId, t); f.k = press(k, e.pointerId, t) ? k : null;
  }
  function gone(id, t, cancelled) { if (stick && id === stick.id) { letGo(); draw(); return; } const f = fingers.get(id); if (!f) return; fingers.delete(id); if (f.k) release(f.k, id, t, cancelled); }
  const up = e => gone(e.pointerId, stamp(e), e.type === 'pointercancel');
  const swept = e => { if (e.touches && !e.touches.length) { const t = stamp(e); if (stick && stick.touch) letGo(); for (const [id, f] of [...fingers]) if (f.touch) gone(id, t, e.type === 'touchcancel'); } }; // iOS may forget a pointerup

  // ---- keyboard
  const pressed = new Map();                                                                                    // key -> the button it holds
  function walk() {
    if (stick) return; const x = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0), y = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0), l = Math.hypot(x, y) || 1;
    move.x = x / l; move.y = y / l; move.run = !!(x || y) && (keys.has('ShiftLeft') || keys.has('ShiftRight'));
  }
  function key(e) {
    if (!on || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || (e.target && /^(input|textarea|select)$/i.test(e.target.tagName))) return; const c = e.code, t = stamp(e);
    if (c === 'Escape' || c === 'KeyP') { if (!e.repeat) out.push({ type: 'pause', t }); return; }
    if (c in KEYS && (team || KEYS[c] !== 'mate')) { if (c === 'Space' && e.target && e.target.closest && e.target.closest('button,a,[data-ui]')) return; e.preventDefault(); device = 'keys'; const k = name(KEYS[c]); if (!e.repeat && !pressed.has(c) && press(k, c, t)) pressed.set(c, k); return; }
    if (c in WASD) { device = 'keys'; keys.add(c); walk(); }
  }
  function rise(e) { const c = e.code; if (pressed.has(c)) { release(pressed.get(c), c, stamp(e)); pressed.delete(c); } else if (keys.delete(c)) walk(); }

  // ---- gamepad: left stick, the four buttons, right shoulder, Start. Read more often than once per frame while one is connected, for the time of the release
  function readPad() {
    if (!on || !navigator.getGamepads) return; let g = null; for (const p of navigator.getGamepads()) if (p && p.connected && p.axes.length >= 2) { g = p; break; } if (!g) return;
    const t = now(), b = i => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > .5)), lx = g.axes[0] || 0, ly = g.axes[1] || 0, m = Math.min(1, Math.hypot(lx, ly));
    if (!stick && !keys.size) {
      if (m > .16) { device = 'pad'; const k = (m - .16) / .84 / (Math.hypot(lx, ly) || 1); move.x = lx * k; move.y = -ly * k; move.run = m >= (move.run ? F.runOff : F.run); PAD.m = m; } else if (PAD.m) { PAD.m = 0; move.x = move.y = 0; move.run = false; }
    }
    for (const i in PADS) { const d = b(i), q = PAD.b[i]; if (d && !q) { device = 'pad'; const k = name(PADS[i]); PAD.b[i] = press(k, 'pad' + i, t) ? k : '-'; } else if (!d && q) { release(q, 'pad' + i, t); PAD.b[i] = null; } }
    if (b(9) && !PAD.s) out.push({ type: 'pause', t }); PAD.s = b(9);
  }
  const plug = () => { padOn = [...(navigator.getGamepads ? navigator.getGamepads() : NONE)].some(p => p && p.connected); clearInterval(timer); if (padOn) timer = setInterval(readPad, 5); };

  // everything that is down goes up. A finger, key or pad button that is still down means nothing until it has been lifted
  function loose() { const t = now(); for (const [k, h] of [...held]) release(k, h.src, t, true); for (const f of fingers.values()) { f.k = null; f.dead = true; } pressed.clear(); }
  function reset(silent) { loose(); fingers.clear(); keys.clear(); letGo(); if (silent) out.length = 0; draw(); }
  const away = () => { if (doc.hidden || !doc.hasFocus()) reset(false); }, stopIt = e => { if (!ui(e) && e.cancelable) e.preventDefault(); }, noZoom = e => { if (e.cancelable) e.preventDefault(); };

  const api = {
    move, get held() { return held.has('shoot') || held.has('block'); }, get device() { return device; }, get touching() { return !!(fingers.size || held.size); }, get stick() { return stick; }, get list() { return P.list; },
    poll() { if (padOn) readPad(); draw(); const list = out.length ? out.splice(0) : NONE; for (const f of watchers) f(list, move); return list; },
    pads(p) { for (const b of P.list) if (b.el) b.el.classList.remove('on'); P = { on: !!p.on, rest: p.rest || null, list: p.list || NONE, flip: !!p.flip, k: p.k || 1 }; for (const k of held.keys()) light(k, true); draw(); },
    role(s) { if (s === side) return; loose(); side = s; }, team(v) { v = !!v; if (v === team) return; loose(); team = v; }, place(x, y) { measure(); return place(x, y); },
    enable(v) { if (!v) reset(true); on = !!v; draw(); }, get on() { return on; }, drop() { reset(false); },
    watch(f) { watchers.add(f); return () => watchers.delete(f); },
    destroy() { for (const [o, k, f, p] of all) o.removeEventListener(k, f, p); clearInterval(timer); reset(true); on = false; ring.remove(); watchers.clear(); },
  };
  // nothing of the browser's own may answer a touch: no scroll, zoom, selection, loupe or menu
  for (const o of [el, host]) { const s = o.style; s.touchAction = 'none'; s.userSelect = s.webkitUserSelect = 'none'; s.webkitTouchCallout = 'none'; s.webkitTapHighlightColor = 'transparent'; }
  doc.documentElement.style.overscrollBehavior = 'none';
  const hard = { passive: false }, all = [
    [el, 'pointerdown', down], [win, 'pointermove', moved], [win, 'pointerup', up], [win, 'pointercancel', up], [win, 'touchend', swept], [win, 'touchcancel', swept],
    [el, 'touchstart', stopIt, hard], [el, 'touchmove', stopIt, hard], [el, 'contextmenu', stopIt], [el, 'selectstart', stopIt], [el, 'dragstart', stopIt], [el, 'dblclick', stopIt], [doc, 'gesturestart', noZoom, hard], [doc, 'gesturechange', noZoom, hard],
    [win, 'keydown', key], [win, 'keyup', rise], [win, 'blur', away], [doc, 'visibilitychange', away], [win, 'pagehide', away], [win, 'gamepadconnected', plug], [win, 'gamepaddisconnected', plug],
  ]; for (const [o, k, f, p] of all) o.addEventListener(k, f, p); measure(); plug();
  return api;
}
