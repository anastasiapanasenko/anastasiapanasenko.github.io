/* Carrier with the mascot (GSAP 3).
 * Usage: const ctl = CarrierAnim.init(svgElement, overrides)
 *        ctl.replay(); ctl.shake(); ctl.blink(); ctl.setConfig({...}); ctl.destroy();
 * Coordinates are in the carrier drawing's own space (279 x 287).
 */
(function (global) {
  'use strict';

  var DEFAULTS = {
    gate: null,                       // optional function: may the shake start now? (set by the scene director)
    speed: 1,                         // global tempo multiplier
    blink: {
      pauseMin: 3, pauseMax: 7,       // s between blinks
      durMin: 0.15, durMax: 0.25,     // s for one blink (close + open)
      double: 0.25                    // chance of a double blink
    },
    look: {
      amp: 3,                         // px the pupils glance (stays inside the whites)
      pauseMin: 2, pauseMax: 5        // s between glances
    },
    fur: {
      bend: 11,                       // degrees of sway at rest
      skew: 9,                        // degrees of bend (tip lags behind the base)
      poke: [0.86, 1.1],              // length change from the base: the strand slides in/out of its vent
      durMin: 0.55, durMax: 1.05,     // s per sway
      agitated: 1.7                   // multiplier while the carrier is being shaken
    },
    shake: {
      pauseMin: 8, pauseMax: 14,      // s between bouts
      jolts: [2, 3],                  // short pushes per bout (min, max)
      shift: [2, 4],                  // px sideways per push (the bottom never leaves the belt)
      tilt: [1, 2],                   // degrees per push
      settle: 0.5,                    // s for the body to calm down after the bout
      firstDelay: 2.5                 // s before the first bout
    },
    swing: {
      handle: 4,                      // degrees the handle swings by inertia
      tag: 9,                         // degrees the tag swings
      decay: 2.4                      // s for the tag to stop (longer than the body)
    }
  };

  var PIVOT = {
    body: '140 284',      // middle of the bottom edge: the carrier stands on it
    cornerL: '10 284', cornerR: '276 283',   // bottom corners: it rocks on one, the other lifts
    handle: '146 112',    // where the handle meets the top
    tag: '140 92'         // where the tag's string hangs from the handle
  };

  function merge(a, b) {
    var out = {};
    for (var k in a) {
      if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) out[k] = merge(a[k], (b && b[k]) || {});
      else out[k] = (b && b[k] !== undefined) ? b[k] : a[k];
    }
    return out;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function rndInt(a, b) { return Math.floor(rnd(a, b + 1)); }

  function init(svg, overrides) {
    var gsap = global.gsap;
    if (!gsap) throw new Error('GSAP is not loaded');
    var cfg = merge(DEFAULTS, overrides || {});
    var q = function (s) { return svg.querySelector(s); };
    var qa = function (s) { return Array.prototype.slice.call(svg.querySelectorAll(s)); };
    var el = {
      body: q('#car-body'), handle: q('#car-handle'), tag: q('#car-tag'),
      lids: qa('.car-lid'), pupils: qa('.car-pupil'), fur: qa('.car-fur')
    };
    var lidRest = el.lids.map(function (l) { return { ry: +l.getAttribute('ry'), cy: +l.getAttribute('cy') }; });
    var gen = 0, agitation = { k: 1 };
    var reduceMQ = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function sp(t) { return t / cfg.speed; }
    function alive(g) { return g === gen; }

    function rest() {
      gsap.set(el.body, { x: 0, y: 0, rotation: 0, svgOrigin: PIVOT.body });
      gsap.set(el.handle, { rotation: 0, svgOrigin: PIVOT.handle });
      gsap.set(el.tag, { rotation: 0, svgOrigin: PIVOT.tag });
      gsap.set(el.pupils, { x: 0, y: 0 });
      el.lids.forEach(function (l, i) { gsap.set(l, { attr: { ry: lidRest[i].ry, cy: lidRest[i].cy } }); });
      el.fur.forEach(function (f) { gsap.set(f, { rotation: 0, skewX: 0, scale: 1, svgOrigin: f.getAttribute('data-base') }); });
      agitation.k = 1;
    }

    /* eyes: the lid mask closes toward a point a little below the centre, then opens */
    function blinkTl() {
      var d = sp(rnd(cfg.blink.durMin, cfg.blink.durMax)), tl = gsap.timeline();
      el.lids.forEach(function (l, i) {
        var r = lidRest[i], lag = i * 0.015;   // eyes a hair apart
        tl.to(l, { attr: { ry: 0.5, cy: r.cy + r.ry * 0.25 }, duration: d * 0.42, ease: 'power2.in' }, lag)
          .to(l, { attr: { ry: r.ry, cy: r.cy }, duration: d * 0.58, ease: 'power2.out' }, lag + d * 0.42);
      });
      return tl;
    }
    function blinkLoop(g) {
      gsap.delayedCall(sp(rnd(cfg.blink.pauseMin, cfg.blink.pauseMax)), function () {
        if (!alive(g)) return;
        var tl = blinkTl();
        if (Math.random() < cfg.blink.double) tl.add(blinkTl(), '+=' + sp(0.08));
        tl.eventCallback('onComplete', function () { blinkLoop(g); });
      });
    }
    function lookLoop(g) {
      gsap.delayedCall(sp(rnd(cfg.look.pauseMin, cfg.look.pauseMax)), function () {
        if (!alive(g)) return;
        var a = cfg.look.amp, back = Math.random() < 0.35;
        gsap.to(el.pupils, { x: back ? 0 : rnd(-a, a), y: back ? 0 : rnd(-a, a) * 0.7,
          duration: sp(rnd(0.12, 0.22)), ease: 'power2.out', onComplete: function () { lookLoop(g); } });
      });
    }

    /* fur: every strand sways on its base with its own timing; the tip lags (skew) behind the turn */
    function furLoop(g, f, first) {
      if (!alive(g)) return;
      var F = cfg.fur, k = agitation.k, dir = Math.random() < 0.5 ? -1 : 1;
      var dur = sp(rnd(F.durMin, F.durMax) / Math.sqrt(k));
      var rot = dir * rnd(0.45, 1) * F.bend * k;
      var len = rnd(F.poke[0], F.poke[1]);
      if (k > 1) len = Math.max(len, 1.04);   // pokes further out when shaken
      var tl = gsap.timeline({ delay: first ? rnd(0, 0.8) : rnd(0, 0.25), onComplete: function () { furLoop(g, f); } });
      tl.to(f, { rotation: rot, duration: dur, ease: 'sine.inOut' }, 0)
        .to(f, { skewX: -rot / F.bend * F.skew * 0.5, duration: dur, ease: 'sine.inOut' }, dur * 0.18)
        .to(f, { scale: len, duration: dur * 0.9, ease: 'sine.inOut' }, dur * 0.05);
    }

    /* shake: 2-3 short pushes pivoting on the bottom edge, then a quick settle; handle and tag lag behind */
    function shakeTl() {
      var S = cfg.shake, W = cfg.swing, n = rndInt(S.jolts[0], S.jolts[1]);
      var tl = gsap.timeline(), t = 0, dir = Math.random() < 0.5 ? -1 : 1, lastTilt = 0;
      tl.to(agitation, { k: cfg.fur.agitated, duration: sp(0.15) }, 0);
      for (var i = 0; i < n; i++) {
        // rock on one bottom corner (clockwise tilt lifts the left side: pivot on the right corner)
        var tilt = dir * rnd(S.tilt[0], S.tilt[1]), shift = rnd(S.shift[0], S.shift[1]);
        var up = sp(rnd(0.06, 0.09)), down = sp(rnd(0.1, 0.14));
        tl.set(el.body, { svgOrigin: tilt > 0 ? PIVOT.cornerR : PIVOT.cornerL }, t)
          .to(el.body, { x: dir * shift, rotation: tilt, duration: up, ease: 'power2.out' }, t)
          .to(el.body, { x: -dir * shift * 0.3, rotation: 0, duration: down, ease: 'power2.in' }, t + up);
        lastTilt = tilt;
        t += up + down + sp(rnd(0.03, 0.12));
        dir = -dir;
      }
      // lands and calms down quickly
      tl.to(el.body, { x: 0, duration: sp(S.settle), ease: 'elastic.out(1, 0.4)' }, t);
      // inertia: handle and tag swing the other way and calm down later than the body
      tl.fromTo(el.handle, { rotation: 0 }, { rotation: -Math.sign(lastTilt) * W.handle, duration: sp(0.12), ease: 'power2.out', immediateRender: false }, sp(0.05))
        .to(el.handle, { rotation: 0, duration: sp(W.decay * 0.6), ease: 'elastic.out(1, 0.25)' }, '>')
        .fromTo(el.tag, { rotation: 0 }, { rotation: -Math.sign(lastTilt) * W.tag, duration: sp(0.18), ease: 'power2.out', immediateRender: false }, sp(0.08))
        .to(el.tag, { rotation: 0, duration: sp(W.decay), ease: 'elastic.out(1.1, 0.18)' }, '>');
      tl.to(agitation, { k: 1, duration: sp(1.2), ease: 'power1.out' }, t);
      return tl;
    }
    function shakeLoop(g, delay) {
      gsap.delayedCall(delay, function () {
        if (!alive(g)) return;
        if (cfg.gate && !cfg.gate()) return shakeLoop(g, 0.7);
        shakeTl().eventCallback('onComplete', function () {
          shakeLoop(g, sp(rnd(cfg.shake.pauseMin, cfg.shake.pauseMax)));
        });
      });
    }

    function killAll() {
      gsap.killTweensOf([el.body, el.handle, el.tag, agitation].concat(el.lids, el.pupils, el.fur));
    }
    function start(opts) {
      var g = ++gen;
      killAll(); rest();
      if (reduceMQ && reduceMQ.matches) {   // still; one shake + blink only when asked
        if (opts && opts.once) { shakeTl(); blinkTl(); }
        return;
      }
      blinkLoop(g);
      lookLoop(g);
      el.fur.forEach(function (f) { furLoop(g, f, true); });
      shakeLoop(g, opts && opts.now ? 0.2 : sp(cfg.shake.firstDelay));
    }
    function onReduce() { start(); }
    if (reduceMQ) (reduceMQ.addEventListener ? reduceMQ.addEventListener('change', onReduce) : reduceMQ.addListener(onReduce));

    start();
    return {
      config: function () { return cfg; },
      replay: function () { start({ now: true, once: true }); },
      shake: function () { return shakeTl(); },
      blink: function () { return blinkTl(); },
      setConfig: function (o) { cfg = merge(cfg, o || {}); start(); },
      reducedMotion: function () { return !!(reduceMQ && reduceMQ.matches); },
      destroy: function () {
        gen++; killAll(); rest();
        if (reduceMQ) (reduceMQ.removeEventListener ? reduceMQ.removeEventListener('change', onReduce) : reduceMQ.removeListener(onReduce));
      }
    };
  }

  global.CarrierAnim = { init: init, DEFAULTS: DEFAULTS };
})(window);
