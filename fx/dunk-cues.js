// HoopLife one-hand dunk. Optional effect adapter, not an integration or gameplay patch.
(function (root) {
  "use strict";
  const fps = 30;
  const cues = Object.freeze([
    [23, "takeoff"], [45, "swish"], [53, "landing"], [64, "ball"],
    [73, "result"],
  ].map(Object.freeze));
  function optional(SFX, ...keys) {
    for (const key of keys) {
      if (typeof SFX?.[key] === "function") {
        SFX[key]();
        return;
      }
    }
  }
  async function play(at, SFX, shake, skipping) {
    for (const [frame, event] of cues) {
      if (skipping()) return;
      await at(frame / fps);
      if (skipping()) return;
      switch (event) {
        case "takeoff": optional(SFX, "sneaker"); break;

        case "swish": optional(SFX, "swish"); break;
        case "ball": optional(SFX, "bounce", "dribble"); break;
        case "landing": optional(SFX, "land", "sneaker"); break;
      }
    }
  }
  const api = Object.freeze({ fps, cues, play });
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.HoopDunk = api;
})(globalThis);

