/* HoopLife corner three | optional timing adapter only. No DOM, RNG or save access.
 * Load only if the game does not supply its own corner sound scheduler.
 * csReach still owns the PUSH, initial whoosh, result text, skip and cleanup. */
(function (root) {
  "use strict";
  const fps = 30;
  const events = Object.freeze({
    in:  Object.freeze([[49,"swish"],[60,"result"]].map(Object.freeze)),
    out: Object.freeze([[43,"ring"],[60,"low"]].map(Object.freeze)),
    tip: Object.freeze([[43,"ring"],[59,"hint"],[82,"swish"],[91,"result"]].map(Object.freeze))
  });
  async function play(end, at, SFX, shake, skipping) {
    if (!Object.prototype.hasOwnProperty.call(events, end)) {
      throw new RangeError("Unknown corner-three ending");
    }
    for (const [frame, event] of events[end]) {
      if (skipping()) return;
      await at(frame / fps);
      if (skipping()) return;
      switch (event) {
        case "ring": SFX.rim(); shake(); break;
        case "hint": SFX.hint(); break;
        case "swish": SFX.swish(); break;
        case "low": SFX.low(); break;
        case "result": break; // caller now owns the result
      }
    }
  }
  const api = Object.freeze({fps, events, play});
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.HoopCorner3 = api;
})(globalThis);
