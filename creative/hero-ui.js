/* Hero UI wiring: pause, step buttons, case panel, list of cases, developer panel.
 * The markup lives in the page (ids: scene, pause, prev, next, dev, case-panel, case-title, list-panel, case-list, d-*).
 * const ui = HeroUI.init(document, { dev: true, config: overrides }); ui.hero is the scene engine; ui.destroy().
 */
(function (global) {
  'use strict';
  function init(doc, opts) {
    opts = opts || {};
    var $ = function (id) { return doc.getElementById(id); };
    var offs = [];
    function on(el, ev, fn) { if (!el) return; el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
    function show(d) { if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', ''); }
    function hide(d) { if (d.close) { if (d.open) d.close(); } else d.removeAttribute('open'); }

    // One handler opens a case; replace its body with real navigation when the case pages exist.
    try { global.sessionStorage.setItem('pf-from', 'creative'); } catch (e) {}
    var CASE_URL = { suitcase: '../skypro-brand.html', leopard: '../creative.html', carrier: '../mascot.html',
                     files: '../smm.html', roll: '../skypro-landings.html', safe: '../lations.html' };
    function openCase(id, label) {
      var url = CASE_URL[id];
      if (url) { global.location.href = url; return; }
      hide($('list-panel'));
      $('case-title').textContent = label;
      show($('case-panel'));
    }
    // phone scene: the desktop config with the phone overrides on top
    function merge(a, b) {
      var o = {}, k;
      for (k in a) o[k] = a[k];
      for (k in b) o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') ? merge(a[k], b[k]) : b[k];
      return o;
    }
    var scene = $('scene'), mobile = scene && scene.classList.contains('scene-mobile');
    var cfg = opts.config || global.HERO_CONFIG;
    if (mobile && global.HERO_CONFIG_MOBILE) cfg = merge(cfg, global.HERO_CONFIG_MOBILE);

    function showBeltState(stopped) {    // the round button shows what pressing it will do
      var t = $('belt-toggle'); if (!t) return;
      $('icon-play').setAttribute('display', stopped ? 'inline' : 'none');
      $('icon-pause').setAttribute('display', stopped ? 'none' : 'inline');
      t.setAttribute('aria-pressed', String(stopped));
      t.setAttribute('aria-label', stopped ? 'Запустить ленту' : 'Остановить ленту');
    }
    var hero = global.HeroScene.init(scene, cfg, {
      onOpenCase: openCase,
      onOpenList: function () { show($('list-panel')); },
      onBeltState: showBeltState
    });
    function press(el, fn) {             // an SVG button: click, Enter or Space
      on(el, 'click', fn);
      on(el, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
    }
    press($('belt-toggle'), function () { hero.setBeltStopped(!hero.beltStopped()); });
    press($('arrow-prev'), function () { hero.step(-1); });
    press($('arrow-next'), function () { hero.step(1); });

    on($('pause'), 'click', function () {
      var p = !hero.paused(); hero.setPaused(p);
      this.textContent = p ? 'Продолжить' : 'Пауза'; this.setAttribute('aria-pressed', p);
    });
    // sound: off until the visitor turns it on (the choice is remembered in this browser)
    var sound = hero.sound = global.HeroSound ? global.HeroSound.init($('scene'), (opts.config || global.HERO_CONFIG || {}).sound) : null;
    function setSound(v) {
      if (!sound) return; sound.setEnabled(v);
      var b = $('sound'); if (b) { b.setAttribute('aria-pressed', String(v)); b.textContent = v ? 'Звук: вкл' : 'Звук: выкл'; }
      try { global.localStorage.setItem('hero-sound', v ? '1' : '0'); } catch (e) {}
    }
    if (!sound && $('sound')) $('sound').hidden = true;
    on($('sound'), 'click', function () { setSound(!sound.enabled()); });
    var saved = null; try { saved = global.localStorage.getItem('hero-sound'); } catch (e) {}
    if (sound && saved === '1') {       // turned on last time: sound starts after the first click on the page
      setSound(true);
      on(doc, 'pointerdown', function () { if (sound.enabled()) sound.setEnabled(true); });
    }
    // «Связаться» открывает окошко с телеграмом и почтой, «Просто посмотреть кейсы» ведёт в обычное портфолио
    on(doc, 'click', function (e) {
      var t = e.target && e.target.closest ? e.target : null; if (!t) return;
      if (t.closest('#link-contact')) { e.preventDefault(); show($('contact-panel')); return; }
      if (t.closest('#link-cases')) { try { global.sessionStorage.removeItem('pf-from'); } catch (x) {} }
    });
    on($('prev'), 'click', function () { hero.step(-1); });
    on($('next'), 'click', function () { hero.step(1); });
    on($('list-btn'), 'click', function () { show($('list-panel')); });
    Array.prototype.forEach.call(doc.querySelectorAll('#case-list [data-case]'), function (b) {
      on(b, 'click', function () { openCase(b.getAttribute('data-case'), b.textContent); });
    });

    // developer panel (hidden in normal viewing)
    function setDev(v) { var d = $('dev'); if (d) d.hidden = !v; }
    setDev(!!opts.dev);
    function bind(id, out, fn) { on($(id), 'input', function () { $(out).textContent = this.value; fn(+this.value); }); }
    bind('d-time', 'o-time', function (v) { hero.setTimeScale(v); });
    bind('d-belt', 'o-belt', function (v) { hero.setBeltSpeed(v); });
    bind('d-tail', 'o-tail', function (v) { if (hero.modules.files) hero.modules.files.setConfig({ tail: { amp: v } }); });
    bind('d-shake', 'o-shake', function (v) { if (hero.modules.carrier) hero.modules.carrier.setConfig({ shake: { shift: [2 * v, 4 * v], tilt: [1 * v, 2 * v] } }); });
    on($('d-anchors'), 'change', function () { hero.showAnchors(this.checked); });
    Array.prototype.forEach.call(doc.querySelectorAll('#dev [data-ev]'), function (b) {
      on(b, 'click', function () { hero.trigger(b.getAttribute('data-ev')); });
    });

    return { hero: hero, setDev: setDev, openCase: openCase,
             destroy: function () { offs.forEach(function (f) { f(); }); if (sound) sound.destroy(); hero.destroy(); } };
  }
  global.HeroUI = { init: init };
})(window);
