/* Hero scene engine (GSAP 3): conveyor, clouds, plane, roll, safe light, event director, pointer /
 * keyboard / touch interaction. The four character modules (leopard, carrier, suitcase, file box) are
 * started from here with a gate that keeps their noticeable events apart.
 *
 * const hero = HeroScene.init(svgElement, window.HERO_CONFIG, { onOpenCase(id, label), onOpenList() });
 * hero.setPaused(bool) · hero.setTimeScale(n) · hero.setBeltSpeed(px) · hero.step(±1) · hero.trigger(name)
 * hero.showAnchors(bool) · hero.modules · hero.destroy()
 */
(function (global) {
  'use strict';

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function polyline(pts) {            // arc-length helper for a list of [x, y]
    var acc = [0];
    for (var i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return {
      length: acc[acc.length - 1],
      at: function (s) {
        s = clamp(s, 0, acc[acc.length - 1]);
        var i = 1; while (i < acc.length - 1 && acc[i] < s) i++;
        var t = (s - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1);
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
      },
      nearest: function (p) {         // arc length of the point of the line nearest to p
        var best = [1e9, 0];
        for (var s = 0; s <= acc[acc.length - 1]; s += 2) {
          var q = this.at(s), d = (q[0] - p[0]) * (q[0] - p[0]) + (q[1] - p[1]) * (q[1] - p[1]);
          if (d < best[0]) best = [d, s];
        }
        return best[1];
      }
    };
  }

  function init(svg, cfg, hooks) {
    var gsap = global.gsap;
    if (!gsap) throw new Error('GSAP is not loaded');
    hooks = hooks || {};
    var q = function (s) { return svg.querySelector(s); };
    var qa = function (s) { return Array.prototype.slice.call(svg.querySelectorAll(s)); };
    var reduceMQ = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var reduced = function () { return !!(reduceMQ && reduceMQ.matches); };
    var alive = true, gen = 0, userPaused = false, timeScale = cfg.speed || 1;
    var cleanups = [];
    function on(el, ev, fn, opt) { el.addEventListener(ev, fn, opt); cleanups.push(function () { el.removeEventListener(ev, fn, opt); }); }
    gsap.globalTimeline.timeScale(timeScale);

    /* ------------------------------------------------------------ belt + cases */
    var W = cfg.width || 1400;                            // frame width in scene units (1400 desktop, 340 phone)
    var B = cfg.belt;
    var belt = { offset: 0, factor: 1, holds: 0, stopped: false };   // stopped: the visitor stopped the belt       // holds: hover / focus / touch currently stopping the belt
    var cases = qa('.case').map(function (el) {
      var id = el.getAttribute('data-case'), ext = cfg.cases[id];
      return { el: el, id: id, label: el.getAttribute('data-label'), x0: +el.getAttribute('data-x'), y: +el.getAttribute('data-y'),
               ext: ext, min: (B.exitX || 38) - ext[1] - B.wrapPad, x: 0 };
    });
    // belt surface: every plank moves with the cases at its near (bottom) edge and a little slower at its far
    // (top) edge, so the perspective holds; two copies of the straight run tile it
    var plankRoot = q('#belt-planks');
    var PERIOD = plankRoot ? +plankRoot.getAttribute('data-period') : 1, TOP = plankRoot ? +plankRoot.getAttribute('data-top-ratio') : 1;
    var copies = qa('.belt-copy').map(function (c) {
      return Array.prototype.slice.call(c.querySelectorAll('.plank')).map(function (p) {
        return { el: p, yb: +p.getAttribute('data-yb'), yt: +p.getAttribute('data-yt') };
      });
    });
    function xAt(c, offset) {
      var x = c.x0 + offset;
      if ((B.direction || 1) < 0) return c.min + ((((x - c.min) % B.loop) + B.loop) % B.loop);   // into [min, min + loop)
      var mx = W - c.ext[0] + B.wrapPad; return mx - ((((mx - x) % B.loop) + B.loop) % B.loop);
    }
    function mid(c) { return (c.ext[0] + c.ext[1]) / 2; }
    function placeBelt() {
      for (var i = 0; i < cases.length; i++) {
        var c = cases[i], x = xAt(c, belt.offset);
        c.x = x;
        c.el.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + c.y + ')');
      }
      var s = ((belt.offset % PERIOD) + PERIOD) % PERIOD;
      for (var j = 0; j < copies.length; j++) {
        var sj = s - j * PERIOD;
        for (var k = 0; k < copies[j].length; k++) {
          var pl = copies[j][k], c = sj * (1 - TOP) / (pl.yb - pl.yt);
          pl.el.setAttribute('transform', 'matrix(1 0 ' + c.toFixed(5) + ' 1 ' + (sj - c * pl.yb).toFixed(3) + ' 0)');
        }
      }
    }
    function setHold(delta) {
      belt.holds = Math.max(0, belt.holds + delta);
      updateFactor();
    }
    function updateFactor() {
      gsap.to(belt, { factor: belt.holds || belt.stopped || reduced() ? 0 : 1, duration: B.stopTime, ease: 'power2.out', overwrite: 'auto' });
    }
    function setStopped(v) {
      v = !!v; if (v === belt.stopped) return;
      belt.stopped = v; updateFactor();
      if (hooks.onBeltState) hooks.onBeltState(v);
    }
    var glide = null;
    function glideTo(to, dur) {           // move the belt by hand to a given offset
      if (glide) glide.kill();
      if (reduced()) { belt.offset = to; placeBelt(); return; }
      glide = gsap.to(belt, { offset: to, duration: dur || 0.9, ease: 'power2.inOut' });
    }
    // the case whose middle comes closest to the middle of the frame at a given belt offset -> offset that centres it
    function snapOffset(offset) {
      var best = null;
      cases.forEach(function (c) {
        var d = W / 2 - (xAt(c, offset) + mid(c));
        if (!best || Math.abs(d) < Math.abs(best)) best = d;
      });
      return offset + (best || 0);
    }

    /* ------------------------------------------------------------ clouds */
    // All clouds ride one loop at the same speed, so the gaps from the mockup stay and they never bunch up;
    // each one only sways a little around its place. The picture moves in small jumps, not smoothly.
    var C = cfg.clouds, cloudDist = 0, cloudTime = 0;
    function mod(a, n) { return ((a % n) + n) % n; }
    var clouds = qa('.cloud').map(function (el) {
      var bb = el.getBBox(), x0 = +el.getAttribute('data-x');
      return { el: el, y: +el.getAttribute('data-y'), left: bb.x, w: bb.width, X0: x0 + bb.x,
               ph: rnd(0, Math.PI * 2), per: rnd(C.swayPeriodMin, C.swayPeriodMax),
               step: rnd(C.stepMin, C.stepMax), next: 0, shown: null };
    });
    var maxW = clouds.reduce(function (m, c) { return Math.max(m, c.w); }, 0);
    var ringStart = -C.pad - maxW, ringLen = W + 2 * C.pad + maxW;
    function cloudX(c) {
      var X = ringStart + mod(c.X0 - ringStart + cloudDist, ringLen);
      return X + C.sway * (Math.sin(c.ph + cloudTime * Math.PI * 2 / c.per) - Math.sin(c.ph)) - c.left;   // starts at the mockup position
    }
    function placeCloud(c) {
      c.shown = cloudX(c);
      if (C.stepMax > 0) c.shown = Math.round(c.shown);            // jerky mode snaps to whole pixels
      c.el.setAttribute('transform', 'translate(' + c.shown.toFixed(2) + ' ' + c.y + ')');
    }
    function moveClouds(dt) {
      cloudDist += C.speed * dt; cloudTime += dt;
      clouds.forEach(function (c) {
        c.next -= dt;
        if (C.stepMax > 0 && c.next > 0 && c.shown !== null) return;             // hold the frame until the next jump
        c.next += c.step; if (c.next < 0) c.next = c.step;
        placeCloud(c);
      });
    }
    clouds.forEach(placeCloud);

    /* ------------------------------------------------------------ plane */
    var P = cfg.plane, planeEl = q('#plane-body'), plane = { u: 0.5 };
    function bez(u) {
      var a = P.from, b = P.via, c = P.to, m = 1 - u;
      return { x: m * m * a[0] + 2 * m * u * b[0] + u * u * c[0], y: m * m * a[1] + 2 * m * u * b[1] + u * u * c[1],
               ang: Math.atan2(2 * m * (b[1] - a[1]) + 2 * u * (c[1] - b[1]), 2 * m * (b[0] - a[0]) + 2 * u * (c[0] - b[0])) };
    }
    var planeBase = bez(0.5).ang;      // at the mockup position the plane is exactly as drawn
    function drawPlane() {
      var p = bez(plane.u), deg = (p.ang - planeBase) * 180 / Math.PI * P.tilt;
      planeEl.setAttribute('transform', 'translate(' + (p.x - P.center[0]).toFixed(2) + ' ' + (p.y - P.center[1]).toFixed(2) + ') rotate(' +
        deg.toFixed(2) + ' ' + P.center[0] + ' ' + P.center[1] + ')');
    }
    var planeTween = null;
    function flyPlane(from, g) {
      if (!alive || g !== gen || reduced()) return;
      plane.u = from;
      planeTween = gsap.to(plane, { u: 1, duration: P.duration * (1 - from), ease: 'none', onUpdate: drawPlane,
        onComplete: function () { planeTween = gsap.delayedCall(P.pause, function () { flyPlane(0, g); }); } });
    }

    /* ------------------------------------------------------------ director */
    var D = cfg.director, lastBig = -1e9;
    function caseById(id) { for (var i = 0; i < cases.length; i++) if (cases[i].id === id) return cases[i]; }
    function gate(id) {                // may this case start its noticeable event now?
      var c = caseById(id), now = gsap.globalTimeline.time();
      if (!c) return true;
      var mid = c.x + (c.ext[0] + c.ext[1]) / 2;
      if (mid < D.zone[0] || mid > D.zone[1]) return false;
      if (now - lastBig < D.minGap) return false;
      lastBig = now; return true;
    }

    /* ------------------------------------------------------------ roll */
    // two drawn states (rolled up = 0, paper out = 1); every element blends between its two shapes
    var R = cfg.roll, roll = { t: 0 }, rollTween = null;
    function nums(sv) { return sv.trim().split(/\s+/).map(Number); }
    var rollEls = qa('.roll-m').map(function (el) {
      var o = { el: el };
      if (el.hasAttribute('data-ca')) { o.kind = 'circle'; o.a = nums(el.getAttribute('data-ca')); o.b = nums(el.getAttribute('data-cb')); }
      else if (el.hasAttribute('data-fade')) { o.kind = 'fade'; }
      else if (el.hasAttribute('data-tpl')) { o.kind = 'nums'; o.tpl = el.getAttribute('data-tpl'); o.a = nums(el.getAttribute('data-na')); o.b = nums(el.getAttribute('data-nb')); }
      else { o.kind = 'pts'; o.a = nums(el.getAttribute('data-pa')); o.b = nums(el.getAttribute('data-pb')); o.da = el.getAttribute('data-da'); o.db = el.getAttribute('data-db'); o.closed = el.getAttribute('data-closed') === '1'; }
      return o;
    });
    function smoothPts(P, closed) {
      var n = P.length / 2, f = function (v) { return v.toFixed(2); };
      var X = function (i) { i = closed ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i)); return P[2 * i]; };
      var Y = function (i) { i = closed ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i)); return P[2 * i + 1]; };
      var d = 'M' + f(X(0)) + ' ' + f(Y(0));
      for (var i = 0; i < (closed ? n : n - 1); i++) {
        d += 'C' + f(X(i) + (X(i + 1) - X(i - 1)) / 6) + ' ' + f(Y(i) + (Y(i + 1) - Y(i - 1)) / 6) + ' ' +
             f(X(i + 1) - (X(i + 2) - X(i)) / 6) + ' ' + f(Y(i + 1) - (Y(i + 2) - Y(i)) / 6) + ' ' + f(X(i + 1)) + ' ' + f(Y(i + 1));
      }
      return closed ? d + 'Z' : d;
    }
    function drawRoll() {
      var t = clamp(roll.t, 0, 1);
      rollEls.forEach(function (o) {
        if (o.kind === 'fade') { o.el.setAttribute('opacity', clamp((t - 0.55) / 0.4, 0, 1).toFixed(3)); return; }
        if (o.kind === 'circle') {
          o.el.setAttribute('cx', (o.a[0] + (o.b[0] - o.a[0]) * t).toFixed(3)); o.el.setAttribute('cy', (o.a[1] + (o.b[1] - o.a[1]) * t).toFixed(3)); return;
        }
        var v = o.a.map(function (x, i) { return x + (o.b[i] - x) * t; });
        if (o.kind === 'nums') {
          var d = '', k = 0;
          for (var c = 0; c < o.tpl.length; c++) {
            var ch = o.tpl[c]; if (ch === 'Z') { d += 'Z'; continue; }
            var n = ch === 'C' ? 6 : 2; d += ch;
            for (var j = 0; j < n; j++) d += (j ? ' ' : '') + v[k++].toFixed(3);
          }
          o.el.setAttribute('d', d);
        } else o.el.setAttribute('d', t <= 0.001 ? o.da : t >= 0.999 ? o.db : smoothPts(v, o.closed));
      });
    }
    function unroll() {
      if (rollTween) rollTween.kill();
      rollTween = gsap.timeline()
        .to(roll, { t: 1, duration: R.out, ease: 'power2.inOut', onUpdate: drawRoll })
        .to(roll, { t: 0, duration: R.back, ease: 'power2.inOut', onUpdate: drawRoll }, '+=' + R.hold);
      return rollTween;
    }
    function rollLoop(delay, g) {
      gsap.delayedCall(delay, function () {
        if (!alive || g !== gen || reduced()) return;
        if (rollTween && rollTween.isActive()) return rollLoop(0.8, g);   // a manual trigger is still playing
        if (!gate('roll')) return rollLoop(0.8, g);
        unroll().eventCallback('onComplete', function () { rollLoop(rnd(R.pauseMin, R.pauseMax), g); });
      });
    }

    /* ------------------------------------------------------------ safe light */
    var S = cfg.safe, rays = qa('.safe-ray'), safeTweens = [];   // only the rays move; the lit inside stays as drawn
    function startSafe(g) {
      rays.forEach(function (ray, i) {
        gsap.set(ray, { rotation: 0, scaleX: 1, svgOrigin: '0 0' });
        var swing = function () {
          if (!alive || g !== gen) return;
          safeTweens[i] = gsap.to(ray, { rotation: rnd(-S.angle, S.angle), scaleX: 1 + rnd(-S.length, S.length),
            duration: rnd(S.periodMin, S.periodMax) / 2, ease: 'sine.inOut', onComplete: swing });
        };
        gsap.delayedCall(i * 0.45, swing);      // shifted phases: the light seems to wander
      });
    }

    /* ------------------------------------------------------------ character modules */
    var modules = {}, M = cfg.modules || {};
    function start(name, fn) { try { return fn(); } catch (e) { if (global.console) console.error('[hero] ' + name + ' failed to start', e); return null; } }
    function withGate(o, id) { var c = {}; for (var k in o) c[k] = o[k]; c.gate = function () { return gate(id); }; return c; }
    if (global.LeopardAnim) modules.leopard = start('leopard', function () { return global.LeopardAnim.init(svg, withGate(M.leopard || {}, 'leopard')); });
    if (global.CarrierAnim) modules.carrier = start('carrier', function () { return global.CarrierAnim.init(svg, withGate(M.carrier || {}, 'carrier')); });
    if (global.SuitcaseAnim) modules.suitcase = start('suitcase', function () { return global.SuitcaseAnim.init(svg, M.suitcase || {}); });
    if (global.FileboxAnim) modules.files = start('file box', function () { return global.FileboxAnim.init(svg, M.files || {}); });

    /* ------------------------------------------------------------ frame update */
    function tick() {
      if (!alive) return;
      var dt = gsap.globalTimeline.paused() ? 0 : Math.min(0.1, gsap.ticker.deltaRatio(60) / 60) * gsap.globalTimeline.timeScale();
      if (dt && !reduced()) {
        belt.offset += (B.direction || 1) * B.speed * belt.factor * dt;
        moveClouds(dt);
      }
      placeBelt();
    }
    gsap.ticker.add(tick);

    /* ------------------------------------------------------------ interaction */
    var drag = null, suppressClick = false;
    function unit() { var m = svg.getScreenCTM(); return m ? 1 / m.a : 1; }
    // hover / keyboard focus: the case grows a little, evenly, standing on the belt (scaled from its bottom middle)
    var HV = cfg.hover || { scale: 1.06, time: 0.25 };
    function lift(c, on_) {
      var inner = c.el.querySelector('.case-inner'); if (!inner) return;
      if (on_ && !c.origin) { var b = inner.getBBox(); c.origin = (b.x + b.width / 2) + ' ' + (b.y + b.height); }
      gsap.to(inner, { scale: on_ ? HV.scale : 1, svgOrigin: c.origin, duration: reduced() ? 0 : HV.time,
                       ease: on_ ? 'power2.out' : 'power2.inOut', overwrite: 'auto' });
    }
    // the two buttons («Просто посмотреть кейсы», «Связаться») grow the same way, from their middle
    ['#link-cases', '#link-contact'].forEach(function (sel) {
      var a = q(sel); if (!a) return;
      var hov = false, foc = false, origin = null;
      function sync() {
        if (!origin) { var b = a.getBBox(); origin = (b.x + b.width / 2) + ' ' + (b.y + b.height / 2); }
        gsap.to(a, { scale: hov || foc ? HV.scale : 1, svgOrigin: origin, duration: reduced() ? 0 : HV.time,
                     ease: hov || foc ? 'power2.out' : 'power2.inOut', overwrite: 'auto' });
      }
      on(a, 'pointerenter', function (e) { if (e.pointerType === 'mouse') { hov = true; sync(); } });
      on(a, 'pointerleave', function () { hov = false; sync(); });
      on(a, 'focus', function () { var kb = true; try { kb = a.matches(':focus-visible'); } catch (e) {} if (kb) { foc = true; sync(); } });
      on(a, 'blur', function () { foc = false; sync(); });
    });
    cases.forEach(function (c) {
      var hovering = false, focused = false;
      function sync() { lift(c, hovering || focused); }
      on(c.el, 'pointerenter', function (e) { if (e.pointerType === 'mouse' && !hovering) { hovering = true; setHold(1); sync(); } });
      on(c.el, 'pointerleave', function () { if (hovering) { hovering = false; setHold(-1); sync(); } });
      on(c.el, 'focus', function () {     // keyboard focus only: a mouse click must not leave the belt stopped
        var kb = true; try { kb = c.el.matches(':focus-visible'); } catch (e) {}
        if (kb && !focused) { focused = true; setHold(1); sync(); }
      });
      on(c.el, 'blur', function () { if (focused) { focused = false; setHold(-1); sync(); } });
      on(c.el, 'click', function () { if (suppressClick) return; if (hooks.onOpenCase) hooks.onOpenCase(c.id, c.label); });
      on(c.el, 'keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (hooks.onOpenCase) hooks.onOpenCase(c.id, c.label); }
      });
    });
    var listLink = q('#link-cases');
    // «Просто посмотреть кейсы» — обычная ссылка в портфолио (href в разметке), список кейсов не открываем
    // touch / pen: swipe moves the belt by hand, a tap opens the case; auto-movement waits meanwhile
    on(svg, 'pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      if (glide) glide.kill();
      drag = { id: e.pointerId, x: e.clientX, moved: 0, start: belt.offset, lastX: e.clientX, lastT: e.timeStamp, v: 0 }; setHold(1);
    });
    on(svg, 'pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = (e.clientX - drag.x) * unit();
      drag.moved = Math.max(drag.moved, Math.abs(dx));
      if (drag.moved > 8) belt.offset = drag.start + dx;
      var dt = (e.timeStamp - drag.lastT) / 1000;
      if (dt > 0.01) { drag.v = 0.6 * drag.v + 0.4 * (e.clientX - drag.lastX) * unit() / dt; drag.lastX = e.clientX; drag.lastT = e.timeStamp; }
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      suppressClick = drag.moved > 8;                     // a swipe is not a tap
      if (suppressClick) setTimeout(function () { suppressClick = false; }, 350);
      if (suppressClick && B.snap) {                      // phone: the belt stops and settles with a case in the middle
        setStopped(true);
        glideTo(snapOffset(belt.offset + clamp(drag.v, -1500, 1500) * 0.25), 0.55);
      }
      drag = null; setHold(-1);
    }
    on(svg, 'pointerup', endDrag); on(svg, 'pointercancel', endDrag);
    svg.style.touchAction = 'pan-y';

    function onVisibility() {            // hidden tab: stop updating
      if (document.hidden) gsap.globalTimeline.pause(); else if (!userPaused) gsap.globalTimeline.resume();
    }
    on(document, 'visibilitychange', onVisibility);

    /* ------------------------------------------------------------ start */
    function startMotion() {
      var g = ++gen;
      drawRoll(); drawPlane(); placeBelt();
      if (reduced()) {                   // static scene: the cases are chosen by hand (step / click / list)
        belt.factor = 0; roll.t = 1; drawRoll(); return;
      }
      belt.factor = belt.holds ? 0 : 1;
      flyPlane(0.5, g); startSafe(g); rollLoop(rnd(2, 4), g);
    }
    function stopMotion() {
      if (planeTween) planeTween.kill();
      if (rollTween) rollTween.kill();
      safeTweens.forEach(function (t) { if (t) t.kill(); });
      gsap.killTweensOf([roll, plane, belt].concat(rays));
    }
    function onReduce() { stopMotion(); roll.t = 0; plane.u = 0.5; startMotion(); }
    if (reduceMQ) { if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', onReduce); else reduceMQ.addListener(onReduce); }
    startMotion();

    var api = {
      modules: modules, config: cfg,
      reducedMotion: reduced,
      setPaused: function (p) { userPaused = !!p; if (userPaused) gsap.globalTimeline.pause(); else gsap.globalTimeline.resume(); },
      paused: function () { return userPaused; },
      setTimeScale: function (v) { timeScale = v; gsap.globalTimeline.timeScale(v); },
      setBeltSpeed: function (v) { B.speed = v; },
      setOffset: function (v) { belt.offset = v; placeBelt(); },          // for checking: put the belt at a given position
      // bring the next (dir = 1) or previous case to the middle of the frame
      step: function (dir) {
        var sgn = B.direction || 1, best = null, from = glide && glide.isActive() ? glide.vars.offset : belt.offset;
        cases.forEach(function (c) {
          var d = (W / 2 - (xAt(c, from) + mid(c))) * sgn * dir;   // how far the belt must travel
          d = ((d % B.loop) + B.loop) % B.loop;
          if (d > 40 && (!best || d < best)) best = d;
        });
        if (!best) return;
        if (B.stopOnStep) setStopped(true);
        glideTo(from + best * sgn * dir, B.snap ? 0.6 : 0.9);
      },
      setBeltStopped: setStopped,
      beltStopped: function () { return belt.stopped; },
      trigger: function (name) {
        if (name === 'leopard' && modules.leopard) modules.leopard.replay();
        else if (name === 'carrier' && modules.carrier) modules.carrier.shake();
        else if (name === 'tail' && modules.files) modules.files.flick();
        else if (name === 'papers' && modules.files) modules.files.rustle(4);
        else if (name === 'card' && modules.suitcase) modules.suitcase.replay();
        else if (name === 'roll') unroll();
        else if (name === 'plane') { if (planeTween) planeTween.kill(); plane.u = 0; alive && gsap.to(plane, { u: 1, duration: P.duration, ease: 'none', onUpdate: drawPlane, onComplete: function () { flyPlane(0, gen); } }); }
      },
      showAnchors: function (show) { qa('.anchor-marks').forEach(function (g) { g.setAttribute('display', show ? 'inline' : 'none'); }); },
      state: function () { return { offset: belt.offset, factor: belt.factor, holds: belt.holds, cases: cases.map(function (c) { return [c.id, Math.round(c.x)]; }) }; },
      destroy: function () {
        alive = false; gen++; gsap.ticker.remove(tick); stopMotion();
        cleanups.forEach(function (f) { f(); });
        if (reduceMQ) { if (reduceMQ.removeEventListener) reduceMQ.removeEventListener('change', onReduce); else reduceMQ.removeListener(onReduce); }
        for (var k in modules) if (modules[k] && modules[k].destroy) modules[k].destroy();
        gsap.globalTimeline.timeScale(1); gsap.globalTimeline.resume();
      }
    };
    return api;
  }

  global.HeroScene = { init: init };
})(window);
