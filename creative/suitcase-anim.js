/* Suitcase (GSAP 3): the card sticking out of the top swings, in a loop, between its two drawn
 * positions (Group 2087333806 and 2087333821). It turns about its own centre, which barely moves,
 * so the part inside the case stays hidden. Stickers and labels stay fixed; the case never bounces.
 * Usage: const ctl = SuitcaseAnim.init(svgElement, overrides); ctl.replay(); ctl.destroy();
 */
(function (global) {
  'use strict';

  var DEFAULTS = {
    speed: 1,                        // global tempo multiplier
    card: {
      swing: [0.9, 1.3],             // s to move from one position to the other
      hold: [1.2, 2.6],              // s resting in a position (varies every time)
      settle: 1.5,                   // overshoot on arrival (0 = none)
      firstDelay: 0.6                // s before the first swing
    }
  };

  function merge(a, b) {
    var out = {};
    for (var k in a) {
      if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) out[k] = merge(a[k], (b && b[k]) || {});
      else out[k] = (b && b[k] !== undefined) ? b[k] : a[k];
    }
    return out;
  }
  function rnd(r) { return r[0] + Math.random() * (r[1] - r[0]); }
  function pose(str) { var v = str.trim().split(/\s+/).map(Number); return { x: v[0], y: v[1], a: v[2] }; }

  function init(svg, overrides) {
    var gsap = global.gsap;
    if (!gsap) throw new Error('GSAP is not loaded');
    var cfg = merge(DEFAULTS, overrides || {});
    var card = svg.querySelector('#sc-card');
    var inner = card.querySelector('.sc-card-inner');
    var A = pose(card.getAttribute('data-pose-a')), B = pose(card.getAttribute('data-pose-b'));
    var state = { x: A.x, y: A.y, a: A.a }, at = 'a', gen = 0, tw = null;
    var reduceMQ = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function sp(t) { return t / cfg.speed; }

    // the transform is written directly, so it does not depend on any transform-origin handling
    function draw() {
      inner.setAttribute('transform', 'translate(' + state.x.toFixed(3) + ' ' + state.y.toFixed(3) + ') rotate(' +
        state.a.toFixed(3) + ') translate(-41.1 -41.1)');
    }
    function rest() { state.x = A.x; state.y = A.y; state.a = A.a; at = 'a'; draw(); }
    function swingTo(target) {
      var C = cfg.card, P = target === 'a' ? A : B;
      var ease = C.settle > 0 ? 'back.inOut(' + C.settle + ')' : 'sine.inOut';
      at = target;
      return gsap.to(state, { x: P.x, y: P.y, a: P.a, duration: sp(rnd(C.swing)), ease: ease, onUpdate: draw });
    }
    function loop(g, delay) {
      tw = gsap.delayedCall(delay, function () {
        if (g !== gen) return;
        tw = swingTo(at === 'a' ? 'b' : 'a');
        tw.eventCallback('onComplete', function () { loop(g, sp(rnd(cfg.card.hold))); });
      });
    }
    function stop() { gen++; if (tw) tw.kill(); gsap.killTweensOf(state); }
    function start(opts) {
      stop(); var g = gen; rest();
      if (reduceMQ && reduceMQ.matches) {               // still; one swing there and back when asked
        if (opts && opts.once) swingTo('b').eventCallback('onComplete', function () { swingTo('a'); });
        return;
      }
      loop(g, opts && opts.now ? 0.2 : sp(cfg.card.firstDelay));
    }
    function onReduce() { start(); }
    if (reduceMQ) (reduceMQ.addEventListener ? reduceMQ.addEventListener('change', onReduce) : reduceMQ.addListener(onReduce));

    start();
    return {
      config: function () { return cfg; },
      replay: function () { start({ now: true, once: true }); },
      setConfig: function (o) { cfg = merge(cfg, o || {}); start(); },
      destroy: function () {
        stop(); rest();
        if (reduceMQ) (reduceMQ.removeEventListener ? reduceMQ.removeEventListener('change', onReduce) : reduceMQ.removeListener(onReduce));
      }
    };
  }

  global.SuitcaseAnim = { init: init, DEFAULTS: DEFAULTS };
})(window);
