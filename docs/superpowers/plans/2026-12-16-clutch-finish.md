# Last possession

Approved direction: dramatize the score, the gap, a pause, then a single synced horn and score. Keep the game's own overlay and existing artwork instead of layering a second victory movie over the score. This is a compressed highlight, not a possession clock in the simulator.

- [x] Test real match navigation with a synthetic team in qa/mobile-clutch.mjs. Control only the margin draw. Check both winners, tie-breaks, comeback, already-ahead finishes, ordinary games, timing, short/reduced motion, skip, final score and one saved result.
- [x] In index.html showMatch, use only the last actual scoring qStep of Q4 if it beats the other team from behind or tied. Do not touch simMatch, qSteps, persistence or awards. Score first, sound the Q4 horn exactly once in the same task. Use the native wait/skip, sound and motion settings. Restore the base UI and scoreboard without a stale clock.
- [x] Style the mobile arena in fx/hl-clutch.css using the existing ball, hoop and arena. Read screenshots for score, team, and player on 320x568, 390x844 and 568x320. No additional effects on reduced motion. Verify with node qa/mobile-clutch.mjs [webkit], node qa/mobile-match-results.mjs [webkit] and node --test test/fusion.test.cjs.
