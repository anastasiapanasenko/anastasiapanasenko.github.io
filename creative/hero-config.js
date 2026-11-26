/* Single config for the hero scene. Sizes are for the 1400 px wide mockup; the SVG scales them with the scene.
 * Character modules keep their own DEFAULTS (leopard-anim.js, carrier-anim.js, suitcase-anim.js,
 * filebox-anim.js); put overrides for them under `modules`.
 */
window.HERO_CONFIG = {
  speed: 1,                          // tempo of every animation (0.25 = slow motion)

  belt: {
    speed: 35,                       // px/s
    direction: -1,                   // -1 = right to left
    loop: 2087,                      // px between two appearances of the same case (all six + 50 px gaps, as in the layout)
    stopTime: 0.6,                   // s to slow down / start again on hover or focus
    exitX: 0,                        // left edge of the frame: a case is gone once it is fully past it
    wrapPad: 12                      // px of margin before a gone case is moved to the far end of the line
  },
  // local x-extent of every case, overhangs included (tail, tag on a string)
  cases: {
    files: [-100, 263], carrier: [0, 279], leopard: [0, 254], suitcase: [0, 321], safe: [0, 276], roll: [0, 556]
  },

  director: {                        // keeps the noticeable events apart
    minGap: 1.8,                     // s between the starts of two of them
    zone: [320, 1220]                // a case plays its trick only while its middle is inside this x range
  },

  sound: {                         // sounds on hover; off until the «Звук» button
    volume: 0.45, cooldown: 0.5,
    files: {},                       // name -> url of a recorded sound; «маха-пака» for the mascot is embedded in hero-sound-data.js
    fileGain: { carrier: 0.9 }
  },

  hover: { scale: 1.06, time: 0.25 },   // a case under the pointer or keyboard focus grows this much, s to grow

  clouds: {
    speed: 5,                        // px/s, the same for every cloud, so they keep their spacing
    stepMin: 0, stepMax: 0,          // 0 = smooth drift; e.g. 0.7–1.0 = jerky jumps every that many seconds
    sway: 10,                        // px each cloud wanders back and forth around its place
    swayPeriodMin: 14, swayPeriodMax: 24,
    pad: 12                          // px past the frame edge before a cloud comes back on the other side
  },

  plane: {
    from: [-170, 360], via: [876, 331], to: [1490, 150],   // rising curve (quadratic); passes the mockup position mid-way
    center: [72, 36],                // middle of the plane drawing
    duration: 10, pause: 2.5,        // s of flight, s out of the frame before the next one
    tilt: 1                          // how much the nose follows the curve (1 = fully)
  },

  roll: {
    out: 1.5, hold: 2, back: 1.4,    // s: rolled up -> paper out -> rolled up (both states are drawn)
    pauseMin: 5, pauseMax: 9         // s between events
  },

  safe: {
    length: 0.13,                    // rays get this much longer / shorter (share of their length)
    angle: 4,                        // degrees
    periodMin: 2.2, periodMax: 3.8   // s per swing, every ray its own (the inside stays lit as drawn)
  },

  modules: {                         // overrides for the character modules (see their DEFAULTS)
    leopard: {}, carrier: {}, suitcase: {}, files: {}
  }
};

/* Phone (340 × 970 mockup): only what differs from the desktop. The belt and the cases are drawn at 85 %,
 * so their sizes and the loop are 85 % of the desktop ones. The visitor can stop the belt (play / pause
 * button), flip with the arrows or swipe; the belt then settles with one case in the middle. */
window.HERO_CONFIG_MOBILE = {
  width: 340,
  belt: {
    speed: 30, loop: 1774,
    snap: true,                      // after a swipe the belt stops and settles with a case in the middle
    stopOnStep: true                 // the arrows stop the belt too; the play button starts it again
  },
  cases: {
    files: [-85, 224], carrier: [0, 237], leopard: [0, 216], suitcase: [0, 273], safe: [0, 235], roll: [0, 473]
  },
  director: { zone: [10, 330] },
  clouds: { speed: 4, sway: 6 },
  plane: { from: [-60, 410], via: [264, 350], to: [420, 250], center: [44, 22], duration: 7, pause: 3 }
};
