/* File box "SMM SKYPRO" (GSAP 3). The rat is never shown: its tail does the talking.
 * The tail blends between the designer's three drawn poses (same points, so thickness, outline and the
 * rings are kept). The base stays between the folders; motion starts in the middle and travels to the tip.
 * Usage: const ctl = FileboxAnim.init(svgElement, overrides); ctl.replay(); ctl.flick(); ctl.destroy();
 */
(function (global) {
  'use strict';

  var DEFAULTS = {
    speed: 1,                         // global tempo multiplier
    tail: {
      amp: 1,                         // 1 = reach the drawn poses; less = smaller swings
      move: [1.3, 2.3],               // s per move between poses
      hold: [0.7, 2.6],               // s of stillness between moves (pauses)
      partial: 0.35,                  // chance a move stops part-way (a small change of direction)
      lag: 0.55,                      // how far the tip trails the middle (0 = all together)
      firstDelay: 0.8                 // s before the first move
    },
    flick: {
      pauseMin: 3, pauseMax: 7,       // s between quick tip flicks (rare)
      amount: 0.45,                   // how far the tip goes toward another pose
      dur: 0.28                       // s, out and back
    },
    papers: {
      lift: [1, 2.6],                 // px a sheet jumps up
      tilt: 1.1,                      // degrees (max) it tips, on the middle of its bottom edge
      shivers: [2, 4],                // quick back-and-forth steps per rustle
      settle: 0.55,                   // s to come to rest
      withMove: [2, 4],               // sheets that rustle when the tail starts a move
      withFlick: [1, 2],              // ... when the tip flicks
      idleMin: 5, idleMax: 10         // s between rustles on their own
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
  function nums(s) { return s.trim().split(/\s+/).map(Number); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(t) { return t * t * (3 - 2 * t); }

  function init(svg, overrides) {
    var gsap = global.gsap;
    if (!gsap) throw new Error('GSAP is not loaded');
    var cfg = merge(DEFAULTS, overrides || {});
    /* tail: one outline resampled the same way in every pose (base -> tip along one side, back along
       the other), so any two neighbouring poses blend point for point; the rings of each pose are pinned
       to the outline and cross-fade when the pose changes */
    var outlineEl = svg.querySelector('#fb-tail-outline');
    var SIDE = +outlineEl.getAttribute('data-side');
    var poses = [];
    for (var pi = 0; outlineEl.hasAttribute('data-pose-' + pi); pi++) poses.push(nums(outlineEl.getAttribute('data-pose-' + pi)));
    var poseCount = poses.length, NP = poses[0].length / 2;
    var graph = outlineEl.getAttribute('data-graph').split(';').map(function (g) { return g ? g.split(',').map(Number) : []; });
    var U = [], W = [];               // per point: when it starts moving (middle first), flick weight (tip)
    for (var q = 0; q < NP; q++) {
      var sv = q < SIDE ? q / (SIDE - 1) : (NP - 1 - q) / (SIDE - 1);
      var uu = clamp((sv - 0.35) / 0.65), ww = Math.pow(clamp((sv - 0.7) / 0.3), 2);
      U.push(uu, uu); W.push(ww, ww);
    }
    // rings per pose and side, in order from the base: [{k, local:[x,y,...]}]
    var ringPoses = poses.map(function (_, p) {
      return outlineEl.getAttribute('data-rings-' + p).split('/').map(function (side) {
        return side ? side.split('|').map(function (r) {
          var kv = r.split(':'); return { k: +kv[0], local: kv[1].split(',').map(Number) };
        }) : [];
      });
    });
    var ringEls = [[], []];
    Array.prototype.slice.call(svg.querySelectorAll('.fb-ring')).forEach(function (el) {
      ringEls[+el.getAttribute('data-side')][+el.getAttribute('data-slot')] = el;
    });
    /* Blending is done like a rope, not point by point: each pose is split into a centre line (as
       segment angles from the base, unwrapped, and lengths) and the half-width at each point (in the
       local frame of the centre line). Angles blend from the base to the tip, so a tail bends and
       unbends instead of folding over itself; widths are kept. Rebuilding a pose gives it back exactly. */
    var NS = SIDE;                     // points per side (index SIDE-1 is the tip)
    function decompose(P) {
      var C = [], H = [], th = [], len = [], hl = [];
      for (var i = 0; i < NS; i++) {
        var a = i, b = NP - 1 - i;
        var cx = (P[2 * a] + P[2 * b]) / 2, cy = (P[2 * a + 1] + P[2 * b + 1]) / 2;
        C.push([cx, cy]); H.push([P[2 * a] - cx, P[2 * a + 1] - cy]);
      }
      var prev = null;
      for (i = 0; i < NS - 1; i++) {
        var t = Math.atan2(C[i + 1][1] - C[i][1], C[i + 1][0] - C[i][0]);
        if (prev !== null) { while (t - prev > Math.PI) t -= 2 * Math.PI; while (t - prev < -Math.PI) t += 2 * Math.PI; }
        th.push(t); len.push(Math.hypot(C[i + 1][0] - C[i][0], C[i + 1][1] - C[i][1])); prev = t;
      }
      for (i = 0; i < NS; i++) {
        var f = th[Math.min(i, NS - 2)], c = Math.cos(-f), sn = Math.sin(-f);
        hl.push(c * H[i][0] - sn * H[i][1], sn * H[i][0] + c * H[i][1]);
      }
      return { c0: C[0].slice(), th: th, len: len, hl: hl };
    }
    var decs = poses.map(decompose);
    // all poses on the same angle branch as the first one (no spinning the long way round)
    decs.forEach(function (d) {
      var k = Math.round((decs[0].th[0] - d.th[0]) / (2 * Math.PI));
      if (k) for (var i = 0; i < d.th.length; i++) d.th[i] += 2 * Math.PI * k;
    });
    function rebuild(d, out) {
      var x = d.c0[0], y = d.c0[1];
      for (var i = 0; i < NS; i++) {
        var f = d.th[Math.min(i, NS - 2)], c = Math.cos(f), sn = Math.sin(f);
        var hx = c * d.hl[2 * i] - sn * d.hl[2 * i + 1], hy = sn * d.hl[2 * i] + c * d.hl[2 * i + 1];
        out[2 * i] = x + hx; out[2 * i + 1] = y + hy;                       // first side
        var b = NP - 1 - i; out[2 * b] = x - hx; out[2 * b + 1] = y - hy;   // other side
        if (i < NS - 1) { x += d.len[i] * Math.cos(d.th[i]); y += d.len[i] * Math.sin(d.th[i]); }
      }
      return out;
    }
    function copyDec(d) { return { c0: d.c0.slice(), th: d.th.slice(), len: d.len.slice(), hl: d.hl.slice() }; }
    // per centre-line point: when it starts moving (middle first, tip last) and the tip-flick weight
    var UC = [], WC = [];
    for (var ci = 0; ci < NS; ci++) {
      var sv2 = ci / (NS - 1);
      UC.push(clamp((sv2 - 0.35) / 0.65)); WC.push(Math.pow(clamp((sv2 - 0.7) / 0.3), 2));
    }
    function mix(a, b, wOf, out) {     // out = a + (b - a) * w(i), per centre-line index
      out.c0[0] = a.c0[0] + (b.c0[0] - a.c0[0]) * wOf(0); out.c0[1] = a.c0[1] + (b.c0[1] - a.c0[1]) * wOf(0);
      for (var i = 0; i < NS; i++) {
        var w = wOf(i);
        if (i < NS - 1) { out.th[i] = a.th[i] + (b.th[i] - a.th[i]) * w; out.len[i] = a.len[i] + (b.len[i] - a.len[i]) * w; }
        out.hl[2 * i] = a.hl[2 * i] + (b.hl[2 * i] - a.hl[2 * i]) * w;
        out.hl[2 * i + 1] = a.hl[2 * i + 1] + (b.hl[2 * i + 1] - a.hl[2 * i + 1]) * w;
      }
      return out;
    }
    var tail = { cur: copyDec(decs[0]), from: null, to: null, work: copyDec(decs[0]), out: poses[0].slice() };
    var move = { t: 1 }, flick = { f: 0, alt: 1 }, at = 0, gen = 0;

    /* papers: each sheet (with its tabs, which stay painted over all the sheets) rustles about the
       middle of its bottom edge */
    var sheets = {};
    Array.prototype.slice.call(svg.querySelectorAll('.fb-paper')).forEach(function (el) {
      sheets[el.getAttribute('data-paper')] = { els: [el], pivot: el.getAttribute('data-pivot') };
    });
    Array.prototype.slice.call(svg.querySelectorAll('.fb-tab')).forEach(function (el) {
      var sh = sheets[el.getAttribute('data-paper')]; if (sh) sh.els.push(el);
    });
    var sheetIds = Object.keys(sheets), sheetEls = [];
    sheetIds.forEach(function (k) { sheetEls = sheetEls.concat(sheets[k].els); });
    function rustleSheet(sh, delay) {
      var P = cfg.papers, n = Math.round(rnd(P.shivers)), tl = gsap.timeline({ delay: delay });
      var dir = Math.random() < 0.5 ? -1 : 1, lift = rnd(P.lift);
      for (var i = 0; i < n; i++) {
        var k = 1 - i / (n + 1);
        tl.to(sh.els, { y: -lift * k, rotation: dir * P.tilt * k * rnd([0.5, 1]), svgOrigin: sh.pivot,
          duration: sp(rnd([0.05, 0.08])), ease: 'power1.out' })
          .to(sh.els, { y: -lift * k * 0.3, rotation: -dir * P.tilt * k * 0.4, duration: sp(rnd([0.05, 0.08])), ease: 'power1.inOut' });
        dir = -dir;
      }
      tl.to(sh.els, { y: 0, rotation: 0, duration: sp(P.settle), ease: 'elastic.out(1, 0.5)' });
      return tl;
    }
    // several sheets, each a moment apart: sounds like rummaging under the papers
    function rustle(count) {
      var ids = sheetIds.slice().sort(function () { return Math.random() - 0.5; }).slice(0, Math.round(rnd(count)));
      ids.forEach(function (id, i) { rustleSheet(sheets[id], sp(i * rnd([0.04, 0.12]))); });
    }
    function idleRustle(g) {
      gsap.delayedCall(sp(cfg.papers.idleMin + Math.random() * (cfg.papers.idleMax - cfg.papers.idleMin)), function () {
        if (g !== gen) return; rustle([1, 2]); idleRustle(g);
      });
    }
    var reduceMQ = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function sp(t) { return t / cfg.speed; }

    function write(p) {
      var a = p.out, i = 0, d = '';
      for (var c = 0; c < p.tpl.length; c++) {
        var k = p.tpl[c];
        if (k === 'Z') { d += 'Z'; continue; }
        var n = k === 'C' ? 6 : 2;
        d += k;
        for (var j = 0; j < n; j++) d += (j ? ' ' : '') + a[i++].toFixed(2);
      }
      p.el.setAttribute('d', d);
    }

    var ringFrom = 0, ringTo = 0;      // ring sets fading out / in

    function smoothPath(P) {
      var n = P.length / 2, d = '';
      function X(i) { return P[((i % n) + n) % n * 2]; } function Y(i) { return P[((i % n) + n) % n * 2 + 1]; }
      d = 'M' + X(0).toFixed(2) + ' ' + Y(0).toFixed(2);
      for (var i = 0; i < n; i++) {
        d += 'C' + (X(i) + (X(i + 1) - X(i - 1)) / 6).toFixed(2) + ' ' + (Y(i) + (Y(i + 1) - Y(i - 1)) / 6).toFixed(2) + ' ' +
             (X(i + 1) - (X(i + 2) - X(i)) / 6).toFixed(2) + ' ' + (Y(i + 1) - (Y(i + 2) - Y(i)) / 6).toFixed(2) + ' ' +
             X(i + 1).toFixed(2) + ' ' + Y(i + 1).toFixed(2);
      }
      return d + 'Z';
    }
    // frame (point + edge direction) at a fractional outline index
    function frameAt(P, k) {
      var k0 = Math.floor(k), f = k - k0, k1 = Math.min(NP - 1, k0 + 1);
      var x = P[2 * k0] + (P[2 * k1] - P[2 * k0]) * f, y = P[2 * k0 + 1] + (P[2 * k1 + 1] - P[2 * k0 + 1]) * f;
      var a = Math.max(0, k0 - 1), b = Math.min(NP - 1, k1 + 1);
      return { x: x, y: y, ang: Math.atan2(P[2 * b + 1] - P[2 * a + 1], P[2 * b] - P[2 * a]) };
    }
    function openPath(pts) {
      var n = pts.length / 2, d = '';
      function X(i) { return pts[2 * Math.max(0, Math.min(n - 1, i))]; } function Y(i) { return pts[2 * Math.max(0, Math.min(n - 1, i)) + 1]; }
      d = 'M' + X(0).toFixed(2) + ' ' + Y(0).toFixed(2);
      for (var i = 0; i < n - 1; i++) {
        d += 'C' + (X(i) + (X(i + 1) - X(i - 1)) / 6).toFixed(2) + ' ' + (Y(i) + (Y(i + 1) - Y(i - 1)) / 6).toFixed(2) + ' ' +
             (X(i + 1) - (X(i + 2) - X(i)) / 6).toFixed(2) + ' ' + (Y(i + 1) - (Y(i + 2) - Y(i)) / 6).toFixed(2) + ' ' +
             X(i + 1).toFixed(2) + ' ' + Y(i + 1).toFixed(2);
      }
      return d;
    }
    function drawRing(el, P, k, local, opacity) {
      if (opacity <= 0.001) { el.setAttribute('opacity', '0'); return; }
      var F = frameAt(P, k), c = Math.cos(F.ang), sn = Math.sin(F.ang), pts = [];
      for (var i = 0; i < local.length; i += 2) pts.push(F.x + c * local[i] - sn * local[i + 1], F.y + sn * local[i] + c * local[i + 1]);
      el.setAttribute('d', openPath(pts));
      el.setAttribute('opacity', opacity >= 0.999 ? '1' : opacity.toFixed(3));
    }
    // middle moves first, the tip follows (each point has its own progress), plus the tip flick on top
    function render() {
      var L = cfg.tail.lag, T = move.t, f = flick.f, P = tail.out, D = tail.work;
      if (tail.from) mix(tail.from, tail.to, function (i) { return smooth(clamp(T * (1 + L) - L * UC[i])); }, D);
      else mix(tail.cur, tail.cur, function () { return 0; }, D);
      if (f) mix(D, decs[flick.alt], function (i) { return f * WC[i] * cfg.flick.amount; }, D);
      rebuild(D, P);
      outlineEl.setAttribute('d', smoothPath(P));
      // rings slide slot by slot from the old pose's places to the new pose's; unmatched ones fade
      var tr = ringFrom === ringTo ? 0 : smooth(clamp(T));
      for (var sd = 0; sd < 2; sd++) {
        var A = ringPoses[ringFrom][sd], B = ringPoses[ringTo][sd];
        for (var j = 0; j < ringEls[sd].length; j++) {
          var a = A[j], b = B[j], el = ringEls[sd][j];
          if (a && b) {
            var loc = a.local.map(function (v, i) { return v + (b.local[i] - v) * tr; });
            drawRing(el, P, a.k + (b.k - a.k) * tr, loc, 1);
          } else if (a) drawRing(el, P, a.k, a.local, 1 - tr);
          else if (b) drawRing(el, P, b.k, b.local, tr);
          else el.setAttribute('opacity', '0');
        }
      }
    }
    function snapshot() { tail.cur = copyDec(tail.work); tail.from = null; ringFrom = ringTo; }

    // full move to a neighbouring pose, or part-way there and back (a small change of direction)
    function moveTo(target, amount) {
      snapshot();
      tail.from = copyDec(tail.cur);
      tail.to = mix(tail.from, decs[target], function () { return amount; }, copyDec(tail.from));
      ringTo = amount >= 1 ? target : ringFrom;
      move.t = 0;
      return gsap.to(move, { t: 1, duration: sp(rnd(cfg.tail.move) * (amount < 1 ? 0.6 : 1)), ease: 'sine.inOut', onUpdate: render });
    }
    function tailLoop(g, delay) {
      gsap.delayedCall(delay, function () {
        if (g !== gen) return;
        var nb = graph[at], next = nb[Math.floor(Math.random() * nb.length)];
        var amp = clamp(cfg.tail.amp), partial = amp < 1 || Math.random() < cfg.tail.partial;
        rustle(cfg.papers.withMove);
        if (partial) {
          var back = at;
          moveTo(next, amp < 1 ? amp : rnd([0.3, 0.6])).eventCallback('onComplete', function () {
            if (g !== gen) return;
            moveTo(back, 1).eventCallback('onComplete', function () { snapshot(); tailLoop(g, sp(rnd(cfg.tail.hold))); });
          });
        } else {
          at = next;
          moveTo(next, 1).eventCallback('onComplete', function () { snapshot(); tailLoop(g, sp(rnd(cfg.tail.hold))); });
        }
      });
    }
    function flickLoop(g) {
      gsap.delayedCall(sp(cfg.flick.pauseMin + Math.random() * (cfg.flick.pauseMax - cfg.flick.pauseMin)), function () {
        if (g !== gen) return;
        rustle(cfg.papers.withFlick);
        doFlick().eventCallback('onComplete', function () { flickLoop(g); });
      });
    }
    function doFlick() {
      var nb = graph[at]; flick.alt = nb[Math.floor(Math.random() * nb.length)];   // the tip flicks toward a neighbour
      return gsap.timeline()
        .to(flick, { f: 1, duration: sp(cfg.flick.dur * 0.4), ease: 'power2.out', onUpdate: render })
        .to(flick, { f: 0, duration: sp(cfg.flick.dur * 0.6), ease: 'power2.inOut', onUpdate: render });
    }

    function rest() {
      move.t = 1; flick.f = 0; at = 0; ringFrom = ringTo = 0;
      sheetIds.forEach(function (k) { gsap.set(sheets[k].els, { y: 0, rotation: 0, svgOrigin: sheets[k].pivot }); });
      tail.cur = copyDec(decs[0]); tail.work = copyDec(decs[0]); tail.from = null;
      render();
    }
    function start(opts) {
      var g = ++gen;
      gsap.killTweensOf([move, flick].concat(sheetEls)); rest();
      if (reduceMQ && reduceMQ.matches) {
        if (opts && opts.once) moveTo(graph[0][0], 1).eventCallback('onComplete', function () { snapshot(); moveTo(0, 1); });
        return;
      }
      tailLoop(g, opts && opts.now ? 0.15 : sp(cfg.tail.firstDelay));
      flickLoop(g);
      idleRustle(g);
    }
    function onReduce() { start(); }
    if (reduceMQ) (reduceMQ.addEventListener ? reduceMQ.addEventListener('change', onReduce) : reduceMQ.addListener(onReduce));

    start();
    return {
      config: function () { return cfg; },
      replay: function () { start({ now: true, once: true }); },
      flick: function () { doFlick(); },
      rustle: function (n) { rustle([n || 3, n || 3]); },
      // for checking: show pose n, or part-way (t) from pose `from`
      showPose: function (n, t, from) {
        gen++; gsap.killTweensOf([move, flick].concat(sheetEls)); rest();
        tail.cur = copyDec(decs[from || 0]); tail.work = copyDec(decs[from || 0]); ringFrom = ringTo = from || 0;
        moveTo(n, 1).kill(); move.t = t === undefined ? 1 : t; render();
      },
      poses: function () { return poseCount; },
      setConfig: function (o) { cfg = merge(cfg, o || {}); start(); },
      destroy: function () {
        gen++; gsap.killTweensOf([move, flick].concat(sheetEls)); rest();
        if (reduceMQ) (reduceMQ.removeEventListener ? reduceMQ.removeEventListener('change', onReduce) : reduceMQ.removeListener(onReduce));
      }
    };
  }

  global.FileboxAnim = { init: init, DEFAULTS: DEFAULTS };
})(window);
