/* Leopard box animation (GSAP 3).
 * Usage: const ctl = LeopardAnim.init(svgElement, overrides)
 *        ctl.replay(); ctl.setConfig({...}); ctl.destroy();
 * All coordinates are in the leopard composite's own space (254 x 286).
 */
(function (global) {
  'use strict';

  var DEFAULTS = {
    gate: null,                     // optional function: may the peek start now? (set by the scene director)
    speed: 1,                       // global tempo multiplier (2 = twice as fast)
    tongue: {
      amp: 1,                       // how far toward each drawn pose: 0 = still, 1 = all the way
      chain: 0.35,                  // with several idle poses: chance to go pose → pose without straightening
      durMin: 0.8, durMax: 1.5,     // s per move
      holdMin: 0.1, holdMax: 0.8,   // s of stillness between moves
      retract: 0.55,                // s to pull the tongue fully into the box when the head rises
      emerge: 0.7                   // s to stick it out again once the head is back down
    },
    ears: {
      amp: 7,                       // degrees
      intervalMin: 1.6, intervalMax: 4.2   // s between twitches (each ear has its own timer)
    },
    peek: {
      lift: 20,                     // px the head rises
      lidLift: 26,                  // px the lid rises
      lidTilt: 4,                   // degrees (max), toward the right corner
      look: 2.5,                    // px pupil glance
      holdMin: 0.9, holdMax: 2.2    // s the leopard stays up
    },
    hide: {                         // the CLOSED box is the home state (offsets from the drawn pose)
      depth: 84,                    // px the head sits below the drawn pose (deep enough to take the ears in)
      lidDrop: 38,                  // px the lid sits lower (closed on the box)
      lidLevel: 5.1,                // degrees: the drawn lid is tilted; closed, it lies flat on the box
      pauseMin: 0.4, pauseMax: 1.1  // s after closing before the tongue comes out again
    },
    cycle: {
      firstDelay: 0.8,              // s before the first peek
      pauseMin: 2.5, pauseMax: 6    // s between cycles (irregular)
    }
  };

  // pivots in composite coordinates
  var PIVOT = {
    earL: '84 70', earR: '184 64', head: '128 210', lidClose: '22 105',
    lidL: '30 95', lidR: '226 90'
  };

  function merge(a, b) {
    var out = {};
    for (var k in a) {
      if (a[k] && typeof a[k] === 'object') out[k] = merge(a[k], (b && b[k]) || {});
      else out[k] = (b && b[k] !== undefined) ? b[k] : a[k];
    }
    return out;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function init(svg, overrides) {
    var gsap = global.gsap;
    if (!gsap) throw new Error('GSAP is not loaded');
    var cfg = merge(DEFAULTS, overrides || {});
    var q = function (sel) { return svg.querySelector(sel); };
    var el = {
      head: q('#leo-head'), lid: q('#leo-lid'), lidTilt: q('#leo-lid-tilt'),
      earL: q('#leo-ear-l'), earR: q('#leo-ear-r'),
      earFollow: Array.prototype.slice.call(svg.querySelectorAll('.leo-ear-follow')),
      pupils: svg.querySelectorAll('.leo-pupil'),
      tongue: Array.prototype.slice.call(svg.querySelectorAll('[data-pts-0]'))
    };
    var gen = 0, tongueState = { pose: 0 }, tongueMove = null;
    var reduceMQ = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;

    /* Tongue poses. Pose 0 is the tongue as drawn in the box, poses 1.. are the extra drawings.
       Each pose comes with point lists resampled the same way for every part (same count, same
       start at the slot corner, same direction), so outline, fill and centre line stay together
       while blending. At rest a part shows its exact original path. */
    function readPts(str) { return str.trim().split(/\s+/).map(function (pr) { var a = pr.split(','); return [+a[0], +a[1]]; }); }
    var paths = el.tongue.map(function (p) {
      var pts = [], ds = [p.getAttribute('d')];
      for (var i = 0; p.hasAttribute('data-pts-' + i); i++) {
        pts.push(readPts(p.getAttribute('data-pts-' + i)));
        if (i) ds.push(p.getAttribute('data-d-' + i));
      }
      return { el: p, d: ds[0], ds: ds, poses: pts, open: p.hasAttribute('data-open'), cur: pts[0].map(function (q) { return q.slice(); }) };
    });
    // pose roles (order is set in build.py): 0 rest, 1 idle bend, 2-3 retracting steps, 4 fully inside the box
    var POSE = { rest: 0, idle: [1], steps: [2, 3], inside: 4 };
    // tongue + its root in the slot: both disappear when the tongue is fully inside (slot as in the empty box drawing)
    var tongueGroup = [q('#leo-tongue'), q('#leo-tongue-root')];

    function smooth(P, open) {                 // Catmull-Rom through the points, as cubic Béziers
      var n = P.length, f = function (v) { return v.toFixed(2); };
      var get = function (i) { return open ? P[Math.max(0, Math.min(n - 1, i))] : P[(i + n) % n]; };
      var d = 'M' + f(P[0][0]) + ' ' + f(P[0][1]);
      for (var i = 0; i < (open ? n - 1 : n); i++) {
        var p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
        d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
                   f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
      }
      return open ? d : d + 'Z';
    }
    // returns a controller whose .t (0..1) blends the current shape toward pose n
    function moveTo(n) {
      var from = paths.map(function (p) { return p.cur.map(function (q) { return q.slice(); }); });
      var m = { t: 0 };
      m.render = function () {
        var t = m.t;
        paths.forEach(function (p, k) {
          var A = from[k], B = p.poses[n];
          if (t >= 1) { p.cur = B.map(function (q) { return q.slice(); }); p.el.setAttribute('d', p.ds[n] || smooth(B, p.open)); return; }
          for (var i = 0; i < A.length; i++) { p.cur[i][0] = A[i][0] + (B[i][0] - A[i][0]) * t; p.cur[i][1] = A[i][1] + (B[i][1] - A[i][1]) * t; }
          p.el.setAttribute('d', smooth(p.cur, p.open));
        });
      };
      return m;
    }
    function poseTween(n, dur, ease) {
      var proxy = { t: 0 }, m;
      return gsap.to(proxy, { t: 1, duration: dur, ease: ease,
        onStart: function () { m = moveTo(n); },
        onUpdate: function () { if (!m) m = moveTo(n); m.t = proxy.t; m.render(); },
        onComplete: function () { tongueState.pose = n; } });
    }
    // pull in: rest/idle -> medium -> short -> squashed into the slot, then hidden
    function retractTl() {
      var d = sp(cfg.tongue.retract);
      return gsap.timeline()
        .add(function () { if (tongueMove) tongueMove.kill(); })
        .add(poseTween(POSE.steps[0], d * 0.32, 'sine.in'))
        .add(poseTween(POSE.steps[1], d * 0.3, 'none'))
        .add(poseTween(POSE.inside, d * 0.38, 'power2.in'))
        .set(tongueGroup, { visibility: 'hidden' });
    }
    // stick out: from inside the slot -> short -> medium -> resting tongue
    function emergeTl() {
      var d = sp(cfg.tongue.emerge);
      return gsap.timeline()
        .set(tongueGroup, { visibility: 'visible' })
        .add(poseTween(POSE.steps[1], d * 0.28, 'power2.out'))
        .add(poseTween(POSE.steps[0], d * 0.24, 'none'))
        .add(poseTween(POSE.rest, d * 0.48, 'back.out(1.5)'));
    }
    function setPose(n) {           // jump straight to a pose (used for checking)
      if (tongueMove) tongueMove.kill();
      var m = moveTo(n); m.t = 1; m.render(); tongueState.pose = n;
    }
    // home state: box closed, head inside, tongue out
    function rest() {
      var H = cfg.hide;
      gsap.set(el.head, { x: 0, y: H.depth, rotation: 0 });
      gsap.set(el.lid, { x: 0, y: H.lidDrop, rotation: H.lidLevel, svgOrigin: PIVOT.lidClose });
      gsap.set(el.lidTilt, { rotation: 0 });
      gsap.set([el.earL, el.earR], { rotation: 0 });
      gsap.set(el.pupils, { x: 0 });
      if (tongueMove) tongueMove.kill();
      tongueState.pose = 0;
      gsap.set(tongueGroup, { visibility: 'visible' });
      paths.forEach(function (p) { p.el.setAttribute('d', p.d); p.cur = p.poses[0].map(function (q) { return q.slice(); }); });
      syncEars();
    }
    function sp(t) { return t / cfg.speed; }
    // ears follow the head; their mask's lid part follows the lid (both in the rig's coordinates)
    var rig = q('#leo-rig'), lidMask = Array.prototype.slice.call(svg.querySelectorAll('.leo-lidmask-follow'));
    function rel(node) {
      var r = rig.getCTM(), n = node.getCTM();
      if (!r || !n) return null;
      var m = r.inverse().multiply(n);
      return 'matrix(' + [m.a, m.b, m.c, m.d, m.e, m.f].map(function (v) { return +v.toFixed(4); }).join(' ') + ')';
    }
    function syncEars() {
      var h = rel(el.head), l = rel(el.lidTilt);
      if (h) el.earFollow.forEach(function (n) { n.setAttribute('transform', h); });
      if (l) lidMask.forEach(function (n) { n.setAttribute('transform', l); });
    }
    gsap.ticker.add(syncEars);

    /* one peek → hide → return cycle */
    function cycleTl() {
      var P = cfg.peek, H = cfg.hide, side = Math.random() < 0.5 ? -1 : 1;
      var tl = gsap.timeline(), L = sp(0.12);
      // 1. the head starts pushing up: the tongue is pulled into the box
      tl.add(retractTl(), 0);
      // 2. lid opens, head rises a beat later, ears pop out of the lid
      tl.to(el.lid, { y: -P.lidLift, rotation: 0, duration: sp(0.6), ease: 'power2.out' }, L)
        // the lid always tips toward its right corner (tipping the other way lets the top of the head show);
        // the amount varies, the head turns either way
        .fromTo(el.lidTilt, { rotation: 0, svgOrigin: PIVOT.lidL },
                { rotation: P.lidTilt * rnd(0.55, 1), duration: sp(0.6), ease: 'power2.out', immediateRender: false }, L)
        .to(el.head, { y: -P.lift, duration: sp(0.7), ease: 'power2.out' }, L + sp(0.07))
        // ears rise with the head; they perk up once out of the lid
        .to([el.earL, el.earR], { rotation: function (i) { return (i === 0 ? -1 : 1) * cfg.ears.amp * 0.6; },
              svgOrigin: function (i) { return i === 0 ? PIVOT.earL : PIVOT.earR; },
              duration: sp(0.3), ease: 'back.out(3)' }, L + sp(0.62))
        .to([el.earL, el.earR], { rotation: 0, duration: sp(0.5), ease: 'sine.inOut' }, '>');
      var B = L + sp(0.1);   // shift the look-around after the lift
      // look around
      var hold = rnd(P.holdMin, P.holdMax), look = sp(Math.max(0.6, hold));
      tl.to(el.pupils, { x: -P.look, duration: sp(0.25), ease: 'power1.inOut' }, B + sp(0.55))
        .to(el.head, { rotation: -side * 1.4, svgOrigin: PIVOT.head, duration: look * 0.45, ease: 'sine.inOut' }, B + sp(0.6))
        .to(el.pupils, { x: P.look, duration: sp(0.3), ease: 'power1.inOut' }, B + sp(0.55) + look * 0.5)
        .to(el.head, { rotation: side * 0.8, svgOrigin: PIVOT.head, duration: look * 0.45, ease: 'sine.inOut' }, B + sp(0.6) + look * 0.45)
        .to(el.pupils, { x: 0, duration: sp(0.2) }, B + sp(0.6) + look);
      // 3. hide: quick duck, lid closes, ears sink into the lid
      var hideAt = B + sp(0.6) + look + sp(0.1);
      // the head (and its ears) ducks first and faster than the lid, so the lid never catches the ears
      tl.to([el.earL, el.earR], { rotation: 0, duration: sp(0.12), ease: 'power1.out' }, hideAt - sp(0.12))
        .to(el.head, { y: H.depth, rotation: 0, duration: sp(0.34), ease: 'power2.in' }, hideAt)
        .to(el.lid, { y: H.lidDrop, rotation: H.lidLevel, duration: sp(0.36), ease: 'power2.in' }, hideAt + sp(0.1))
        .to(el.lidTilt, { rotation: 0, duration: sp(0.3), ease: 'power2.in' }, hideAt + sp(0.1))
        .fromTo(el.lid, { y: H.lidDrop }, { y: H.lidDrop - 2.5, duration: sp(0.08), ease: 'power1.out', yoyo: true, repeat: 1, immediateRender: false }, hideAt + sp(0.46));
      // 4. box closed again: after a short pause the tongue comes back out
      tl.add(emergeTl(), '>+' + sp(rnd(H.pauseMin, H.pauseMax)));
      return tl;
    }

    function alive(g) { return g === gen; }
    function tongueLoop(g) {
      if (!alive(g) || busy || !paths.length) return;
      var T = cfg.tongue, amp = Math.max(0, Math.min(1, T.amp));
      if (amp === 0) return;
      var cur = tongueState.pose, idle = POSE.idle, next;
      var pick = function () { return idle[Math.floor(Math.random() * idle.length)]; };
      if (cur === POSE.rest) next = pick();
      else if (Math.random() > T.chain) next = POSE.rest;
      else { do { next = pick(); } while (next === cur && idle.length > 1); }
      var m = moveTo(next);
      tongueMove = gsap.to(m, { t: next === 0 ? 1 : amp, onUpdate: m.render, duration: sp(rnd(T.durMin, T.durMax)), ease: 'sine.inOut',
        delay: sp(rnd(T.holdMin, T.holdMax)),
        onComplete: function () { tongueState.pose = next; tongueLoop(g); } });
    }
    function earLoop(g, mates, sign, pivot) {
      gsap.delayedCall(sp(rnd(cfg.ears.intervalMin, cfg.ears.intervalMax)), function () {
        if (!alive(g)) return;
        if (busy) return earLoop(g, mates, sign, pivot);
        var a = cfg.ears.amp * rnd(0.6, 1) * sign, dbl = Math.random() < 0.3;
        var tl = gsap.timeline({ onComplete: function () { if (alive(g)) earLoop(g, mates, sign, pivot); } });
        tl.to(mates, { rotation: a, svgOrigin: pivot, duration: sp(0.12), ease: 'power2.out' })
          .to(mates, { rotation: 0, duration: sp(0.45), ease: 'elastic.out(1, 0.45)' });
        if (dbl) tl.to(mates, { rotation: a * 0.6, duration: sp(0.1), ease: 'power2.out' }, '>-0.15')
                   .to(mates, { rotation: 0, duration: sp(0.4), ease: 'elastic.out(1, 0.5)' });
      });
    }
    var busy = false, current = null;   // current = running peek cycle   // ears don't twitch on their own while the head is moving
    function runCycle(g, then) {
      busy = true;
      if (current) current.kill();
      current = cycleTl();
      current.eventCallback('onComplete', function () {
        busy = false;
        if (!alive(g)) return;
        if (!(reduceMQ && reduceMQ.matches)) tongueLoop(g);   // resume idle tongue
        if (then) then();
      });
    }
    function mainLoop(g, delay) {
      gsap.delayedCall(delay, function () {
        if (!alive(g)) return;
        if (cfg.gate && !cfg.gate()) return mainLoop(g, 0.7);
        runCycle(g, function () { mainLoop(g, sp(rnd(cfg.cycle.pauseMin, cfg.cycle.pauseMax))); });
      });
    }
    function killAll() {
      if (tongueMove) tongueMove.kill();
      if (current) { current.kill(); current = null; }
      gsap.killTweensOf([el.head, el.lid, el.lidTilt, el.earL, el.earR].concat(Array.prototype.slice.call(el.pupils)));
      busy = false;
    }

    function start(opts) {
      var g = ++gen;
      killAll(); rest();
      var reduce = reduceMQ && reduceMQ.matches;
      if (reduce) {                       // still pose; one cycle only when asked
        if (opts && opts.once) runCycle(g);
        return;
      }
      tongueLoop(g);
      earLoop(g, [el.earL], -1, PIVOT.earL);
      earLoop(g, [el.earR], 1, PIVOT.earR);
      mainLoop(g, opts && opts.now ? 0.15 : sp(cfg.cycle.firstDelay));
    }
    function onReduce() { start(); }
    if (reduceMQ) (reduceMQ.addEventListener ? reduceMQ.addEventListener('change', onReduce) : reduceMQ.addListener(onReduce));

    start();
    return {
      config: function () { return cfg; },
      scrubTongue: function (from, to, t) { gen++; setPose(from); var m = moveTo(to); m.t = t; m.render(); },
      setTongue: function (n) { gen++; gsap.set(tongueGroup, { visibility: 'visible' }); setPose(n); },   // for checking: 0 rest, 1 bent, 2 medium, 3 short, 4 inside (stops the loops; replay() restarts)
      replay: function () { start({ now: true, once: true }); },
      setConfig: function (o) { cfg = merge(cfg, o || {}); start(); },
      reducedMotion: function () { return !!(reduceMQ && reduceMQ.matches); },
      destroy: function () {
        gen++; killAll(); rest(); gsap.ticker.remove(syncEars);
        if (reduceMQ) (reduceMQ.removeEventListener ? reduceMQ.removeEventListener('change', onReduce) : reduceMQ.removeListener(onReduce));
      }
    };
  }

  global.LeopardAnim = { init: init, DEFAULTS: DEFAULTS };
})(window);
