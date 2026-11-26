/* Hero sounds: every sound is synthesised in the browser with Web Audio, no files.
 * Off by default (browsers only allow sound after the visitor has clicked something anyway); the
 * «Звук» button turns it on. A sound plays when the mouse comes onto a case or one of the two buttons.
 *   HeroSound.init(svg, cfg) -> { enabled(), setEnabled(bool), play(name), destroy() }
 * A recorded file can stand in for any of them: cfg.files = { carrier: 'maha-paka.mp3' } (the synthesised
 *   one plays until the file has loaded, or if it fails).
 * Names: click, leopard (growl), files (rat squeak), roll (paper rustle), safe (combination lock),
 *        suitcase (rolling wheels), carrier (mumbling).
 */
(function (global) {
  'use strict';

  var DEFAULTS = { volume: 0.45, cooldown: 0.5 };   // master volume 0..1, s before the same thing sounds again

  function init(svg, over) {
    var cfg = Object.assign({}, DEFAULTS, over || {});
    var ctx = null, master = null, noiseBuf = null, on = false, last = {}, offs = [];
    var samples = {}, loading = {};                       // recorded sounds (cfg.files: name -> url), decoded on demand
    function embedded(name) {                             // window.HERO_SOUND_DATA[name] = base64 mp3
      var d = global.HERO_SOUND_DATA && global.HERO_SOUND_DATA[name]; if (!d) return null;
      var bin = global.atob(d), u = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return Promise.resolve(u.buffer);
    }
    function loadSample(name) {
      var url = cfg.files && cfg.files[name];
      if ((!url && !(global.HERO_SOUND_DATA || {})[name]) || samples[name] || loading[name] || !audio()) return;
      loading[name] = true;
      (embedded(name) || fetch(url).then(function (r) { return r.arrayBuffer(); }))
        .then(function (b) { return new Promise(function (ok, bad) { ctx.decodeAudioData(b, ok, bad); }); })
        .then(function (buf) { samples[name] = buf; })
        .catch(function () { loading[name] = false; });
    }
    function playSample(name, t) {
      var s = ctx.createBufferSource(); s.buffer = samples[name];
      var g = gain((cfg.fileGain && cfg.fileGain[name]) || 1); s.connect(g); s.start(t);
    }

    function audio() {
      if (ctx) return ctx;
      var AC = global.AudioContext || global.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = cfg.volume;
      var comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return ctx;
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function gain(v, to) { var g = ctx.createGain(); g.gain.value = v; g.connect(to || master); return g; }
    function noise(t, dur, to) {
      var s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      s.connect(to); s.start(t, rnd(0, 1.5)); s.stop(t + dur + 0.05); return s;
    }
    function osc(type, f, t, dur, to) {
      var o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
      if (to) o.connect(to); o.start(t); o.stop(t + dur + 0.05); return o;
    }
    function filt(type, f, q, to) { var b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q || 1; b.connect(to); return b; }
    function env(g, t, a, hold, r, peak) {          // attack, hold, release on a gain node
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + a);
      g.gain.setValueAtTime(peak, t + a + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + r);
    }

    // grains: tiny filtered noise ticks, the fine detail ASMR sounds are made of
    function grain(t, f, q, len, peak, to) {
      var g = gain(0, to || master); env(g, t, 0.002, len * 0.3, len * 0.7, peak);
      noise(t, len + 0.02, filt('bandpass', f, q, g));
    }
    // breath: soft airy noise swell
    function breath(t, len, peak, f, to) {
      var g = gain(0, to || master); env(g, t, len * 0.35, len * 0.2, len * 0.45, peak);
      noise(t, len, filt('bandpass', f || 1400, 0.6, g));
    }

    var SOUNDS = {
      // buttons: a fingertip tap on something soft: dull body plus a barely-there crisp tick (ASMR tapping)
      click: function (t) {
        var lp = filt('lowpass', 900, 0.5, gain(1));
        var g = gain(0, lp); env(g, t, 0.004, 0.006, 0.08, 0.8);
        osc('sine', 190, t, 0.1, g).frequency.exponentialRampToValueAtTime(100, t + 0.07);
        grain(t, 2600, 2, 0.015, 0.06);
        grain(t + 0.003, 700, 0.8, 0.03, 0.12);
      },
      // leopard: soft velvety purr with a gentle breath on each phase
      leopard: function (t) {
        [[0, 0.62, 1.1, 25], [0.68, 0.5, 0.65, 23]].forEach(function (br) {
          var s0 = t + br[0], d = br[1];
          var out = gain(0); env(out, s0, 0.14, d - 0.3, 0.16, br[2]);
          var lp = filt('lowpass', 320, 0.6, out);
          var pulse = gain(0.5, lp), lfo = osc('sine', br[3], s0, d), lg = ctx.createGain(); lg.gain.value = 0.5;
          lfo.connect(lg); lg.connect(pulse.gain);
          noise(s0, d, filt('lowpass', 260, 0.8, gain(0.9, pulse)));
          osc('sine', br[3] * 2.2, s0, d, gain(0.35, pulse));
          breath(s0, d, 0.05 * br[2], 1100);
        });
      },
      // rat: tiny soft "pip-pip" and a scurry of little claws on paper
      files: function (t) {
        var n = Math.random() < 0.5 ? 2 : 3, k = t;
        for (var i = 0; i < n; i++) {
          var d = rnd(0.05, 0.07), f = rnd(2100, 2600);
          var g = gain(0); env(g, k, 0.012, d * 0.3, d * 0.7, 0.16);
          var o = osc('sine', f, k, d, filt('lowpass', 3500, 0.5, g));
          o.frequency.linearRampToValueAtTime(f * 1.18, k + d * 0.4); o.frequency.linearRampToValueAtTime(f * 1.05, k + d);
          k += rnd(0.1, 0.14);
        }
        for (var j = 0, u = k; j < 7; j++, u += rnd(0.025, 0.05)) grain(u, rnd(3000, 4500), 1.5, 0.008, rnd(0.03, 0.06));
      },
      // roll: something soft unrolling: long smooth swell with fine, quiet paper grains sprinkled through it
      roll: function (t) {
        var dur = 1.6, out = gain(0);
        out.gain.setValueAtTime(0.0001, t);
        out.gain.exponentialRampToValueAtTime(0.7, t + 0.35);
        out.gain.setValueAtTime(0.7, t + 0.9);
        out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        var lp = filt('lowpass', 500, 0.5, out);
        lp.frequency.setValueAtTime(380, t); lp.frequency.linearRampToValueAtTime(1100, t + 0.7); lp.frequency.linearRampToValueAtTime(450, t + dur);
        var tex = gain(0.8, lp), flut = osc('sine', 7, t, dur), fg = ctx.createGain(); fg.gain.value = 0.2;
        flut.connect(fg); fg.connect(tex.gain);
        noise(t, dur, filt('bandpass', 700, 0.5, tex));
        noise(t, dur, filt('lowpass', 220, 0.7, gain(0.5, lp)));
        for (var u = 0.12; u < dur - 0.25; u += rnd(0.03, 0.09)) {
          var w = Math.sin(Math.PI * u / dur);
          grain(t + u, rnd(2500, 4200), 1.2, rnd(0.006, 0.012), 0.05 * w);
        }
      },
      // safe: soft shimmer, like light glinting on coins, with a couple of tiny coin touches
      safe: function (t) {
        var notes = [1046.5, 1174.7, 1396.9, 1568, 1760, 2093, 2349.3];
        var lp = filt('lowpass', 3400, 0.5, gain(1));
        var n = Math.floor(rnd(6, 9)), k = t;
        for (var i = 0; i < n; i++) {
          var f = notes[Math.min(notes.length - 1, Math.floor(i * notes.length / n + rnd(0, 1.2)))];
          var d = rnd(0.45, 0.8), peak = rnd(0.05, 0.09) * (i === n - 1 ? 1.3 : 1);
          var g = gain(0, lp); env(g, k, 0.008, 0.01, d, peak);
          osc('sine', f, k, d + 0.05, g);
          var g2 = gain(0, lp); env(g2, k, 0.004, 0.005, d * 0.4, peak * 0.2);
          osc('sine', f * 2.76, k, d * 0.5, g2);
          k += rnd(0.06, 0.12);
        }
        grain(t + 0.05, 5200, 4, 0.01, 0.05); grain(t + rnd(0.2, 0.35), 4600, 4, 0.01, 0.04);
      },
      // suitcase: something soft shifting inside, like the card moving, a short shake-shake (two shakes, same rhythm), muffled
      suitcase: function (t) {
        var shakes = [0, 0.24, 0.48];                          // three shakes of the same little pattern
        shakes.forEach(function (st, si) {
          var loud = si === 2 ? 0.6 : 1;                         // the last one settles
          [0, 0.07].forEach(function (off, k) {                  // each shake: the thing knocks one wall, then the other
            var s0 = t + st + off + rnd(-0.008, 0.008);
            var g = gain(0); env(g, s0, 0.004, 0.012, 0.09, 0.5 * loud * (k ? 0.7 : 1));
            var lp = filt('lowpass', 700, 0.6, g);
            var o = osc('sine', rnd(150, 185), s0, 0.12, lp); o.frequency.exponentialRampToValueAtTime(85, s0 + 0.09);
            noise(s0, 0.08, filt('bandpass', rnd(500, 750), 1.1, gain(0.5, lp)));   // a little soft scrape
            grain(s0 + 0.01, rnd(1800, 2600), 1.5, 0.01, 0.03);                    // tiny detail
          });
        });
      },
      // carrier: the mascot talks: tiny, breathy, cute made-up words like «маха-пака», close and quiet
      carrier: function (t) {
        var A = [900, 1450], U = [420, 950], I = [450, 2400], O = [600, 1050];
        var WORDS = [[['m', A], ['h', A]], [['p', A], ['k', A]], [['m', A], ['k', A]], [['p', A], ['h', A]],
                     [['m', U], ['p', I]], [['p', I], ['k', A]], [['n', A], ['m', O]]];
        var count = Math.random() < 0.6 ? 2 : 3, k = t, base = rnd(380, 430), out = gain(1), lp = filt('lowpass', 3000, 0.5, out);
        for (var w = 0; w < count; w++) {
          var word = WORDS[Math.floor(Math.random() * WORDS.length)];
          word.forEach(function (sy, j) {
            var c = sy[0], v = sy[1], p = base * (j === 0 ? 1.08 : 0.92) * rnd(0.97, 1.03), vd = j === 0 ? 0.11 : 0.13;
            var cd = c === 'h' ? 0.06 : c === 'm' || c === 'n' ? 0.05 : 0.015;
            // consonant
            if (c === 'h') breath(k, cd + 0.03, 0.07, 1600, lp);
            else if (c === 'm' || c === 'n') {
              var gm = gain(0, filt('lowpass', 420, 0.7, lp)); env(gm, k, 0.012, cd * 0.5, cd * 0.4, 0.35);
              osc('triangle', p * 0.98, k, cd + 0.02, gm);
            } else grain(k, c === 'p' ? 700 : 2300, c === 'p' ? 0.8 : 1.6, 0.014, c === 'p' ? 0.16 : 0.09, lp);
            // vowel: soft breathy voice through two formants
            var s0 = k + cd, gv = gain(0, lp); env(gv, s0, 0.018, vd * 0.45, vd * 0.55, 0.5);
            var f1 = filt('bandpass', v[0], 3.5, gv), f2 = filt('bandpass', v[1], 4, gv);
            var o = osc('triangle', p, s0, vd); o.connect(f1); o.connect(f2);
            o.frequency.linearRampToValueAtTime(p * (j === 0 ? 1.04 : 0.9), s0 + vd);
            osc('sine', p, s0, vd, gain(0.3, gv));
            var bn = gain(0.12, gv); noise(s0, vd, filt('bandpass', v[1], 1.5, bn));   // breathiness
            k = s0 + vd + (j === 0 ? 0.01 : 0);
          });
          k += rnd(0.08, 0.14);
        }
      }
    };

    function play(name) {
      if (!on || !SOUNDS[name] || !audio()) return;
      var now = ctx.currentTime;
      if (last[name] && now - last[name] < cfg.cooldown) return;
      last[name] = now;
      if (ctx.state === 'suspended') ctx.resume();
      try { if (samples[name]) playSample(name, now + 0.01); else SOUNDS[name](now + 0.01); } catch (e) {}
    }
    function setEnabled(v) {
      on = !!v;
      if (on && audio() && ctx.state === 'suspended') ctx.resume();   // called from the button click, so allowed
      if (on) Object.keys(Object.assign({}, cfg.files || {}, global.HERO_SOUND_DATA || {})).forEach(loadSample);
      if (!on && ctx) ctx.suspend();
    }

    function listen(el, fn) {
      var h = function (e) { if (e.pointerType === 'mouse') fn(); };
      el.addEventListener('pointerenter', h); offs.push(function () { el.removeEventListener('pointerenter', h); });
    }
    Array.prototype.forEach.call(svg.querySelectorAll('.case'), function (c) {
      var id = c.getAttribute('data-case'); listen(c, function () { play(id); });
    });
    ['#link-cases', '#link-contact'].forEach(function (s) { var a = svg.querySelector(s); if (a) listen(a, function () { play('click'); }); });

    return {
      enabled: function () { return on; }, setEnabled: setEnabled, play: play,
      loaded: function (n) { return !!samples[n]; },
      destroy: function () { offs.forEach(function (f) { f(); }); if (ctx) ctx.close(); }
    };
  }

  global.HeroSound = { init: init, DEFAULTS: DEFAULTS };
})(typeof window !== 'undefined' ? window : this);
