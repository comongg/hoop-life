// the icons of the body, as SVG text: bodyIcon(id, size). id: strong, light, wing, hand, leg (TRAITS in body.js); anything else gives ''. No imports, no other exports: tools/host.mjs puts the same thing into the page of HOOP LIFE
// a rounded square, so that it is not taken for a mark of the equipment or a position (six corners) or a rank (round). Few big shapes: on a card it is 14 to 30 px wide. No gold, blue, orange or mint: those mean something in HOOP LIFE
export function bodyIcon(id, size) {
  const INK = '#251546', CREAM = '#fffaf0', both = (d, w, c = CREAM) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 6}"/><path d="${d}" stroke="${c}" stroke-width="${w}"/>`, solid = (d, c = CREAM) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="6" paint-order="stroke"/>`;
  const I = {
    // a broad man puts his shoulder in, and it bursts there
    strong: ['#f2304a', '#b3163a', () => solid('M35 3L37.5 11L45 6.5L43.5 15L50 17.5L44.5 23L49 31L40.5 30L37 38L32 31L24 33V6L31.5 10Z', '#ffe14a') + solid('M8 47L2 41Q-1 26 9 20Q20 14 31 17Q39 19.5 38 27Q37 33 30 34.5L31 47Z') + `<circle cx="22" cy="10.5" r="7" fill="${CREAM}" stroke="${INK}" stroke-width="6" paint-order="stroke"/><path d="M12 47Q10 38 15 33Q21 35 29 34.5" stroke="${INK}" stroke-width="3.2"/>`],
    // a feather
    light: ['#22c3dc', '#0f8aa8', () => solid('M8 41Q6 31 11 25L12 29Q12 19 20 13L20 18Q26 7 42 3.5Q45 15 39 23L34.5 23L37 26Q33 32 26 34L23 31.5L23.5 35.5Q17 39 11.5 38Z') + `<path d="M4.5 45L32 14" stroke="${INK}" stroke-width="3.4"/>`],
    // arms as wide as the picture and wider: an arrow at each end
    wing: ['#8d43f5', '#5a1fb8', () => both('M24 24V31M24 31L18.5 43.5M24 31L29.5 43.5', 7) + both('M12 20H36', 5.5) + solid('M0 20L8 12.5V27.5ZM48 20L40 12.5V27.5Z', '#ffe14a') + `<path d="M12 20H36" stroke="${CREAM}" stroke-width="5.5"/><path d="M24 22V31" stroke="${CREAM}" stroke-width="10"/><circle cx="24" cy="8.5" r="6" fill="${CREAM}" stroke="${INK}" stroke-width="6" paint-order="stroke"/>`],
    // an open hand
    hand: ['#ff62b0', '#c92a7c', () => both('M14.5 24V11M22.5 22V5.5M30.5 23V8M38.5 26V14.5M7 26L15 35', 5.8) + solid('M11.6 23H41.4V31Q41 43.5 27 44Q19 44 14 37L8 29Z') + `<path d="M14.5 26V11M22.5 25V5.5M30.5 25V8M38.5 27V14.5M7 26L15 35" stroke="${CREAM}" stroke-width="5.8"/><path d="M18.5 22V25M26.5 22V25M34.5 22V25" stroke="${INK}" stroke-width="2.4"/>`],
    // two long legs in one wide step
    leg: ['#8ed32b', '#4f9a12', () => both('M20.5 9L9.5 37M27.5 9L38.5 37', 6) + solid('M3.5 37H12.5V44H.5Q0 39 3.5 37ZM35.5 37H44.5Q48 39 47.5 44H35.5Z') + `<path d="M20.5 9L9.5 37M27.5 9L38.5 37" stroke="${CREAM}" stroke-width="6"/>` + solid('M15.5 1H32.5L35.5 12L27 13.5L24 8.5L21 13.5L12.5 12Z', '#ff4d5e')],
  }[id]; if (!I) return '';
  return `<svg class="hbi" viewBox="-6 -6 60 60"${size ? ` width="${size}" height="${size}"` : ''} fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="-5.5" y="-5.5" width="59" height="59" rx="17" fill="${CREAM}"/><rect x="-3" y="-3" width="54" height="54" rx="14.5" fill="${INK}"/><rect x="1" y="1" width="46" height="46" rx="11" fill="${I[1]}"/><path d="M12 1H36Q47 1 47 12V32Q47 42 36 42H12Q1 42 1 32V12Q1 1 12 1Z" fill="${I[0]}"/>${I[2]()}<rect x="-1" y="-1" width="50" height="50" rx="12.8" stroke="${INK}" stroke-width="4"/><rect x="-4.2" y="-4.2" width="56.4" height="56.4" rx="15.8" stroke="${CREAM}" stroke-width="2.6"/></svg>`;   // the frame once more on top: what stands out of the picture is cut by it
}
