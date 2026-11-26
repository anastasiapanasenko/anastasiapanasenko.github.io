/*
 * Логика промостраницы. Сцена собирается из координат Figma-макета (SCENE_DATA + LAYOUT)
 * и масштабируется целиком. Компоненты: сцена, гирлянда, постер, холодильник, подарки,
 * поп-ап (обзор / предложение с формой / результат).
 * Состояния: fridge — closed | opening | open | closing; view — null | overview | offer.
 */
(function () {
  'use strict';

  var C = window.PROMO_CONFIG, S = window.SCENE_DATA;
  var track = window.PromoAnalytics.track, api = window.PromoApi;
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Геометрия из макета (Figma), в пикселях макета ---------- */
  var LAYOUT = {
    desktop: {
      w: 1400, h: 750,
      poster: {
        w: 500, h: 720, m: [0.9986, -0.0523, 0.0523, 0.9986, 120, 32], bgW: 500,
        logo: [27.5, 30.4, 200], year: [422.5, 31.4, 47, 22],
        title: [27.5, 108.2, 436, 151.46], text: [27.5, 477.2, 22 * 0 + 18], textW: { closed: 339, open: 399.6 },
        btn: [30, 610.4, 440, 80, 22]
      },
      closed: { img: 'fridgeClosedDesktop', w: 715, h: 750, m: [1, 0, 0, 1, 550, 15], toOpen: 'translate(137.1px, 2.36px) scale(0.862)' },
      handle: [646, 232, 70, 230],
      door: [1205, 60, 260, 640],
      hits: {
        discount10: { box: [985, 197, 174, 108], origin: [1072, 251] },
        skyeng5: { box: [902, 471.7, 250.9, 132.8], origin: [1027, 538], clip: 'polygon(5.5px 0, 250.9px 0, 250.9px 81.8px, 129.5px 81.8px, 129.5px 132.8px, 0 132.8px, 0 18.3px, 5.5px 18.3px)' },
        second_course: { box: [865, 553, 233, 159], origin: [981, 632] }
      },
      hitOrder: ['second_course', 'discount10', 'skyeng5'],
      pop: {
        frame: [1400, 750], close: [1315, 30, 45, 45, 3, 60],
        panelX: 120, panelY: 163, panelW: 1160,
        minH: { discount10: 424, skyeng5: 450, second_course: 424 },
        blockTop: { discount10: 43, skyeng5: 56, second_course: 43 },
        title: { x: 40, y: 40, fs: 120, w: { discount10: 475, skyeng5: 482, second_course: 581 } },
        desc: { x: 40, y: 331, fs: 22, w: { discount10: 465, skyeng5: 427, second_course: 465 }, terms: 15 },
        block: { x: 698.4, w: 422, pad: [22.6, 20, 20, 20], titleFs: 26, titleLh: 1.25, gapTitle: 22.6, inputH: 45, inputFs: 17.1, gap: 7, btnH: 50, btnFs: 18, small: 13 },
        ball: { discount10: [501.4, -101.5], skyeng5: [473.5, -103], second_course: [499.4, -98.5], w: 242, h: 334, m: [0.9781, 0.208, -0.208, 0.9781] },
        snowTop: { discount10: [328.1, -84], skyeng5: [299.1, -85], second_course: [403.1, -80], w: 174.9, h: 159.8, m: [0.8826, 0.47, -0.47, 0.8826] },
        snowBottom: { xy: [542, 251], w: 225, h: 205, m: [0.9577, 0.2879, -0.2879, 0.9577] }
      }
    },
    mobile: {
      w: 340, h: 671,
      poster: {
        w: 310, h: 293, m: [0.9986, -0.0523, 0.0523, 0.9986, 7.5, 23.3], bgW: 310,
        logo: [16.5, 13.4, 100], year: [265.5, 12.4, 28, 13],
        title: [16.5, 57.3, 221, 56], text: [16.5, 157.3, 13], textW: { closed: 270, open: 221 },
        btn: [15.3, 233, 280, 45, 13]
      },
      // записки и стрелка «Открывай» — отдельные слои из мобильного макета
      closed: {
        fromData: true, toOpen: 'translate(-7.48px, -5.17px) scale(0.9985)',  // сдвиг в положение открытого из макета (размер тот же)
        overlays: [
          { src: 'note-discount.webp', w: 192, h: 138, x: 95, y: 332 },
          { src: 'note-skyeng.webp', w: 194, h: 148, x: 79, y: 399 },
          { src: 'note-plus.webp', w: 185.7, h: 117.7, x: 87, y: 505 },
          { src: 'arrow-open.svg', w: 171, h: 103, x: 50, y: 567 }
        ]
      },
      handle: [48, 438, 40, 132],
      door: [318, 330, 40, 240],
      hits: {
        discount10: { box: [166.0, 370.67, 134.0, 79.67], origin: [233.0, 410.5], clip: 'polygon(0.3px 10.3px, 47.0px 8.7px, 47.7px -0.3px, 89.7px -0.3px, 89.7px 9.7px, 134.3px 9.7px, 135.0px 67.0px, 89.7px 67.0px, 89.7px 79.0px, 4.7px 79.0px, 4.7px 60.3px, 0.3px 60.3px)' },
        skyeng5: { box: [48.67, 533.67, 173.67, 70.67], origin: [135.5, 569.0], clip: 'polygon(-0.3px 10.7px, 67.7px 10.7px, 67.7px -1.3px, 108.3px -1.3px, 108.3px 10.7px, 172.3px 10.7px, 173.0px 40.7px, 81.0px 40.7px, 81.0px 70.0px, -0.3px 70.0px)' },
        second_course: { box: [138.0, 574.33, 146.33, 87.33], origin: [211.2, 618.0], clip: 'polygon(2.7px 0.3px, 146.3px 0.3px, 147.0px 72.0px, 92.3px 72.0px, 92.3px 86.7px, 0.3px 86.7px, 0.3px 33.3px, 55.0px 33.3px, 55.0px 34.3px, 2.7px 34.3px)' }
      },
      // открытый холодильник: картинка из мобильного макета (340 px по ширине кадра, как в Figma) + подарки слоями
      openImage: { src: 'm-fridge-open.webp', x: 6.33, y: 297, w: 340, h: 379, gifts: ['discount10', 'second_course', 'skyeng5'] },
      hitOrder: ['second_course', 'discount10', 'skyeng5'],
      pop: {
        frame: [340, 671], close: [305, 15, 20.5, 20.2, 2, 26.6],
        panelX: 15, panelY: 87, panelW: 310,
        minH: { discount10: 477, skyeng5: 510, second_course: 510 },
        blockTop: { discount10: 188, skyeng5: 221, second_course: 221 },
        title: { x: 16, y: 16, fs: 56, w: { discount10: 237, skyeng5: 269, second_course: 269 } },
        desc: { x: 16, fs: 13, y: { discount10: 111, skyeng5: 154, second_course: 154 }, w: { discount10: 193, skyeng5: 251, second_course: 207 }, terms: 11 },
        block: { x: 15, w: 280, pad: [16.7, 15, 15, 15], titleFs: 16, titleLh: 1.15, gapTitle: 16.7, inputH: 40, inputFs: 13, gap: 7, btnH: 50, btnFs: 16, small: 10.5 },
        ball: { discount10: [233.8, -17], skyeng5: [223, -47], second_course: [223, -45], w: 135, h: 186.5, m: [0.9781, 0.208, -0.208, 0.9781] }
      }
    }
  };

  var state = {
    bp: null, scale: 1, fridge: 'closed', view: null, giftId: null, trigger: null,
    forms: {}, formStarted: {}, submitting: false, showErrors: {}, result: null
  };

  /* ---------- Утилиты ---------- */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'style') node.setAttribute('style', v);
      else if (k.indexOf('on') === 0) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    });
    (children || []).forEach(function (c) { if (c != null && c !== false) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return node;
  }
  function px(v) { return v + 'px'; }
  function matrix(m) { return 'matrix(' + m.join(',') + ')'; }
  function box(node, x, y, w, h) { node.style.left = px(x); node.style.top = px(y); if (w != null) node.style.width = px(w); if (h != null) node.style.height = px(h); return node; }
  function layer(src, w, h, m, cls) {
    var i = el('img', { class: 'L' + (cls ? ' ' + cls : ''), src: src, alt: '', draggable: 'false', decoding: 'async' });
    i.style.width = px(w); i.style.height = px(h); i.style.transform = matrix(m);
    return i;
  }
  function imgPath(name) { return C.images.dir + name + '.webp'; }
  function offerById(id) { return C.offers.filter(function (o) { return o.id === id; })[0]; }
  function fmt(str, data) { return str.replace(/\{(\w+)\}/g, function (_, k) { return data[k] != null ? data[k] : ''; }); }
  function fridgeMs() { return reduceMotion.matches ? 160 : 700; }
  function isOpen() { return state.fridge === 'open' || state.fridge === 'opening'; }

  function promoEnded() {
    var p = C.promo;
    if (!p.enforceEndDate || !p.endDate) return false;
    try {
      var parts = new Intl.DateTimeFormat('en-CA', { timeZone: p.timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).reduce(function (a, x) { a[x.type] = x.value; return a; }, {});
      return (parts.year + '-' + parts.month + '-' + parts.day + 'T' + parts.hour + ':' + parts.minute + ':' + parts.second) > p.endDate;
    } catch (e) { return false; }
  }

  /* ---------- Брейкпоинт и масштаб ---------- */
  function pickBp() {
    var w = window.innerWidth, h = window.innerHeight;
    return (w < 768 || w / h < 0.9) ? 'mobile' : 'desktop';
  }
  function computeScale(bp) {
    var w = window.innerWidth, h = window.innerHeight;
    if (bp === 'desktop') return Math.min(w / 1240, h / 750);
    return Math.min(w / 340, 1.5);
  }
  function applyScale() {
    var L = LAYOUT[state.bp], s = computeScale(state.bp);
    state.scale = s;
    var board = $('board');
    board.style.width = px(L.w); board.style.height = px(L.h);
    board.style.marginLeft = px(-L.w / 2);
    board.style.transform = 'scale(' + s + ')';
    if (state.bp === 'mobile') {
      // низ картинки открытого холодильника — на 676 px; если экран выше, лишнее место уходит наверх
      var vh = window.innerHeight, contentH = 676 * s;
      $('scene').style.height = px(Math.max(L.h * s, vh));
      board.style.top = px(vh > contentH ? vh - contentH : 0);
    } else { $('scene').style.height = ''; board.style.top = ''; }
    layoutPop();
  }

  /* ---------- Построение сцены ---------- */
  function buildBoard() {
    var bp = state.bp, L = LAYOUT[bp], D = S[bp];
    var board = $('board');
    board.innerHTML = '';
    board.removeAttribute('data-hover');
    $('scene').setAttribute('data-bp', bp);
    var wall = document.querySelector('.scene__wall');
    wall.style.backgroundColor = C.images.background || '';
    wall.style.backgroundImage = C.images.wallpaper ? 'url("' + C.images.wallpaper + '")' : 'none';
    document.body.style.backgroundColor = C.images.background || '';

    // Гирлянда: провод и лампочки — векторы из макета, огоньки мягко мерцают
    board.appendChild(buildGarland(D.garland, L));

    // На мобильном холодильник на переднем плане — постер под ним
    if (bp === 'mobile') board.appendChild(buildPoster(L.poster));

    // Открытый холодильник (пустой корпус + продукты + подарки отдельными слоями)
    var openWrap = el('div', { class: 'open-layer', 'aria-hidden': 'true' });
    if (L.openImage) {
      var oi = L.openImage;
      openWrap.appendChild(layer(C.images.dir + oi.src, oi.w, oi.h, [1, 0, 0, 1, oi.x, oi.y]));
      oi.gifts.forEach(function (id) {
        var hb = L.hits[id], wrap = el('div', { class: 'gp', 'data-gift': id });
        wrap.style.transformOrigin = px(hb.origin[0]) + ' ' + px(hb.origin[1]);
        wrap.appendChild(layer(C.images.dir + 'm-gift-' + id + '.webp', hb.box[2], hb.box[3], [1, 0, 0, 1, hb.box[0], hb.box[1]]));
        openWrap.appendChild(wrap);
      });
      board.appendChild(openWrap);
    } else {
    var of = D.openFridge;
    if (D.fridgeClip) {
      var clip = box(el('div', { class: 'products' }), D.fridgeClip.x, D.fridgeClip.y, D.fridgeClip.w, D.fridgeClip.h);
      var m = of.m.slice(); m[4] -= D.fridgeClip.x; m[5] -= D.fridgeClip.y;
      clip.appendChild(layer(imgPath(of.img), of.w, of.h, m));
      openWrap.appendChild(clip);
    } else openWrap.appendChild(layer(imgPath(of.img), of.w, of.h, of.m));
    var grp = box(el('div', { class: 'products' }), D.group.x, D.group.y, D.group.w, D.group.h);
    D.group.layers.forEach(function (l) { grp.appendChild(renderLayer(l, L, D.group)); });
    openWrap.appendChild(grp);
    board.appendChild(openWrap);
    }

    // Закрытый холодильник
    var cl;
    if (L.closed.fromData) cl = layer(imgPath(D.closedFridge.img), D.closedFridge.w, D.closedFridge.h, D.closedFridge.m, 'fridge-closed');
    else cl = layer(C.images[L.closed.img], L.closed.w, L.closed.h, L.closed.m, 'fridge-closed');
    var baseT = cl.style.transform;
    cl.style.setProperty('--to-open', L.closed.toOpen + ' ' + baseT);
    board.appendChild(cl);
    (L.closed.overlays || []).forEach(function (o) {
      var ov = layer(C.images.dir + o.src, o.w, o.h, [1, 0, 0, 1, o.x, o.y], 'fridge-closed');
      ov.style.setProperty('--to-open', L.closed.toOpen + ' ' + ov.style.transform);
      board.appendChild(ov);
    });

    // Постер
    if (bp !== 'mobile') board.appendChild(buildPoster(L.poster));

    // Снежинки
    D.snowClosed.forEach(function (sn) { board.appendChild(layer(imgPath(sn.img), sn.w, sn.h, sn.m, 'snow snow-closed')); });
    D.snowOpen.forEach(function (sn) { board.appendChild(layer(imgPath(sn.img), sn.w, sn.h, sn.m, 'snow snow-open')); });

    // Кликабельные области
    var h = L.handle;
    var handle = box(el('button', { type: 'button', class: 'hit hit--handle', id: 'fridge-handle', 'aria-label': C.poster.handleLabel }, [el('span', { class: 'hint', 'aria-hidden': 'true', text: C.poster.handleHint })]), h[0], h[1], h[2], h[3]);
    handle.addEventListener('click', function () { openFridge('handle'); });
    board.appendChild(handle);

    L.hitOrder.forEach(function (id) {
      var o = offerById(id), hb = L.hits[id];
      var b = box(el('button', { type: 'button', class: 'hit hit--gift', 'data-gift': id, 'aria-label': o.tag + ': ' + o.name }), hb.box[0], hb.box[1], hb.box[2], hb.box[3]);
      if (hb.clip) b.style.clipPath = hb.clip;
      var on = function () { board.setAttribute('data-hover', id); };
      var off = function () { if (board.getAttribute('data-hover') === id && state.giftId !== id) board.removeAttribute('data-hover'); };
      b.addEventListener('mouseenter', on); b.addEventListener('focus', on);
      b.addEventListener('mouseleave', off); b.addEventListener('blur', off);
      b.addEventListener('click', function () { if (state.fridge === 'open') openOffer(id, b, 'fridge'); });
      board.appendChild(b);
    });
    var d = L.door;
    var door = box(el('button', { type: 'button', class: 'hit hit--door', 'aria-label': C.poster.doorLabel }), d[0], d[1], d[2], d[3]);
    door.addEventListener('click', closeFridge);
    board.appendChild(door);

    $('scene').setAttribute('data-fridge', state.fridge === 'opening' ? 'open' : state.fridge === 'closing' ? 'closed' : state.fridge);
    renderPoster(false);
  }

  function buildGarland(G, L) {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'garland'); svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', L.w); svg.setAttribute('height', L.h); svg.setAttribute('viewBox', '0 0 ' + L.w + ' ' + L.h);
    var defs = document.createElementNS(NS, 'defs'); svg.appendChild(defs);
    var grads = {};
    function grad(color) {
      if (grads[color]) return grads[color];
      var id = 'gl' + color.slice(1);
      var rg = document.createElementNS(NS, 'radialGradient'); rg.setAttribute('id', id);
      [[0, 0.95], [0.35, 0.6], [0.65, 0.18], [1, 0]].forEach(function (st) {
        var s = document.createElementNS(NS, 'stop'); s.setAttribute('offset', st[0]); s.setAttribute('stop-color', color); s.setAttribute('stop-opacity', st[1]); rg.appendChild(s);
      });
      defs.appendChild(rg);
      var cid = 'gc' + color.slice(1);
      var cg = document.createElementNS(NS, 'radialGradient'); cg.setAttribute('id', cid); cg.setAttribute('cx', '40%'); cg.setAttribute('cy', '38%');
      [[0, '#ffffff', 0.9], [0.45, color, 1], [1, color, 1]].forEach(function (st) {
        var s = document.createElementNS(NS, 'stop'); s.setAttribute('offset', st[0]); s.setAttribute('stop-color', st[1]); s.setAttribute('stop-opacity', st[2]); cg.appendChild(s);
      });
      defs.appendChild(cg);
      return (grads[color] = [id, cid]);
    }
    G.wires.forEach(function (w) {
      var p = document.createElementNS(NS, 'path'); p.setAttribute('d', w.d);
      p.setAttribute('transform', 'matrix(' + w.m.join(' ') + ')'); p.setAttribute('fill', '#fff'); p.setAttribute('fill-opacity', w.op);
      svg.appendChild(p);
    });
    G.bulbs.forEach(function (b, i) {
      var ids = grad(b[2]);
      var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'bulb');
      g.style.animationDuration = (2.6 + ((i * 37) % 27) / 10).toFixed(2) + 's';
      g.style.animationDelay = (-((i * 53) % 47) / 10).toFixed(2) + 's';
      var glow = document.createElementNS(NS, 'circle'); glow.setAttribute('class', 'bulb__glow');
      glow.setAttribute('cx', b[0]); glow.setAttribute('cy', b[1] + b[3] * 0.1); glow.setAttribute('r', b[3] * 2.1); glow.setAttribute('fill', 'url(#' + ids[0] + ')');
      var core = document.createElementNS(NS, 'circle'); core.setAttribute('class', 'bulb__core');
      core.setAttribute('cx', b[0]); core.setAttribute('cy', b[1]); core.setAttribute('r', b[4]); core.setAttribute('fill', 'url(#' + ids[1] + ')');
      g.appendChild(glow); g.appendChild(core); svg.appendChild(g);
    });
    return svg;
  }

  function renderLayer(l, L, grp) {
    var hit = l.gift ? L.hits[l.gift] : null;
    var node;
    if (l.mask) {
      node = box(el('div', { class: 'gmask' }), l.x, l.y, l.w, l.h);
      node.style.clipPath = "path('" + l.mask + "')";
      l.children.forEach(function (c) { node.appendChild(layer(imgPath(c.img), c.w, c.h, c.m)); });
    } else node = layer(imgPath(l.img), l.w, l.h, l.m);
    if (!l.gift) return node;
    var wrap = el('div', { class: 'gp', 'data-gift': l.gift });
    wrap.style.transformOrigin = px(hit.origin[0] - grp.x) + ' ' + px(hit.origin[1] - grp.y);
    wrap.appendChild(node);
    return wrap;
  }

  function buildPoster(P) {
    var p = el('section', { class: 'poster', id: 'poster', 'aria-labelledby': 'poster-title' });
    p.style.width = px(P.w); p.style.height = px(P.h); p.style.transform = matrix(P.m);
    p.style.backgroundImage = 'url("' + C.images.posterPaper + '")';
    p.style.backgroundSize = px(P.bgW) + ' auto';
    var logo = box(el('img', { class: 'poster__logo', src: C.images.logo, alt: C.images.logoAlt }), P.logo[0], P.logo[1], P.logo[2]);
    var year = box(el('p', { class: 'poster__year', text: C.promo.yearLabel || '' }), P.year[0], P.year[1], P.year[2]);
    year.style.fontSize = px(P.year[3]);
    var title = box(el('h1', { class: 'poster__title', id: 'poster-title', text: C.poster.title }), P.title[0], P.title[1], P.title[2]);
    title.style.fontSize = px(P.title[3]);
    var text = box(el('p', { class: 'poster__text', id: 'poster-text' }), P.text[0], P.text[1]);
    text.style.fontSize = px(P.text[2]);
    var btn = box(el('button', { type: 'button', class: 'poster__btn', id: 'poster-cta' }, [el('span', { id: 'poster-cta-label' })]), P.btn[0], P.btn[1], P.btn[2], P.btn[3]);
    btn.style.fontSize = px(P.btn[4]);
    btn.style.clipPath = "path('" + S[state.bp].buttonPath + "')";
    btn.addEventListener('click', function () {
      if (state.fridge === 'closed') openFridge('poster_button');
      else if (state.fridge === 'open') openOverview(btn);
    });
    [logo, year, title, text, btn].forEach(function (n) { p.appendChild(n); });
    return p;
  }

  function renderPoster(animated) {
    var P = LAYOUT[state.bp].poster, key = isOpen() ? 'open' : 'closed', t = C.poster[key];
    var apply = function () {
      var text = $('poster-text'); if (!text) return;
      text.textContent = t.text; text.style.width = px(P.textW[key]);
      $('poster-cta-label').textContent = state.bp === 'mobile' ? t.buttonMobile : t.button;
    };
    var poster = $('poster');
    if (!animated || reduceMotion.matches) { apply(); poster && poster.classList.remove('is-swapping'); return; }
    poster.classList.add('is-swapping');
    clearTimeout(renderPoster._t);
    renderPoster._t = setTimeout(function () { apply(); requestAnimationFrame(function () { poster.classList.remove('is-swapping'); }); }, 220);
  }

  /* ---------- Холодильник ---------- */
  var fridgeTimer = null;
  function setFridge(s) { state.fridge = s; $('scene').setAttribute('data-fridge', s); }
  function openFridge(source) {
    if (state.fridge !== 'closed') return;
    var fromHandle = document.activeElement && document.activeElement.id === 'fridge-handle';
    setFridge('opening'); renderPoster(true);
    track('fridge_open', { source: source });
    clearTimeout(fridgeTimer);
    fridgeTimer = setTimeout(function () {
      setFridge('open');
      if (fromHandle) { var g = document.querySelector('.hit--gift[data-gift="discount10"]'); if (g) g.focus({ preventScroll: true }); }
    }, fridgeMs());
  }
  function closeFridge() {
    if (state.fridge !== 'open') return;
    setFridge('closing'); renderPoster(true);
    $('board').removeAttribute('data-hover');
    clearTimeout(fridgeTimer);
    fridgeTimer = setTimeout(function () { setFridge('closed'); var h = $('fridge-handle'); if (h) h.focus({ preventScroll: true }); }, fridgeMs());
  }

  /* ---------- Поп-ап ---------- */
  var pop, frame, panel, sizer, scroller, popCloseTimer = null;
  function initPop() {
    pop = $('pop'); frame = $('pop-frame'); panel = $('pop-panel'); sizer = $('pop-sizer'); scroller = $('pop-scroll');
    $('pop-close-label').textContent = C.popup.close;
    $('pop-close').addEventListener('click', closePop);
    $('pop-backdrop').addEventListener('click', closePop);
    scroller.addEventListener('click', function (e) { if (e.target === scroller || e.target === sizer || e.target === frame) closePop(); });
    pop.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closePop(); }
      else if (e.key === 'Tab') trapFocus(e);
    });
    if (window.ResizeObserver) new ResizeObserver(layoutPop).observe(panel);
  }
  function layoutPop() {
    if (!pop || pop.hidden) return;
    var P = LAYOUT[state.bp].pop, s = state.scale, vw = window.innerWidth, vh = window.innerHeight;
    frame.style.width = px(P.frame[0]); frame.style.height = px(P.frame[1]);
    // Крестик — в углу экрана, размер как в макете с учётом масштаба
    var c = P.close, close = $('pop-close'), k = Math.max(s, state.bp === 'mobile' ? 1.4 : 0.8);
    close.style.width = px(Math.max(44, c[2] * k)); close.style.height = px(Math.max(44, c[3] * k));
    close.style.top = px((P.frame[1] === 671 ? 10 : 22)); close.style.right = px(state.bp === 'mobile' ? 10 : 24);
    close.style.setProperty('--bar-w', px(c[4] * k)); close.style.setProperty('--bar-h', px(c[5] * k));
    box(panel, P.panelX, P.panelY, P.panelW);
    var contentH = P.panelY + panel.offsetHeight + (state.bp === 'mobile' ? 24 : 40);
    var frameH = Math.max(P.frame[1], contentH);
    var left = (vw - P.frame[0] * s) / 2;
    var top = state.bp === 'mobile' ? 0 : Math.max(0, (vh - P.frame[1] * s) / 2);
    frame.style.transform = 'translate(' + px(left) + ',' + px(top) + ') scale(' + s + ')';
    sizer.style.height = px(Math.max(vh, top + frameH * s));
  }
  function focusables() {
    return Array.prototype.filter.call(pop.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), summary'), function (n) { return n.offsetParent !== null; });
  }
  function trapFocus(e) {
    var list = focusables(); if (!list.length) return;
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && (document.activeElement === first || !pop.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function showPop(trigger) {
    clearTimeout(popCloseTimer);
    if (trigger) state.trigger = trigger;
    if (pop.hidden) {
      pop.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(function () { requestAnimationFrame(function () { pop.classList.add('is-open'); }); });
    } else pop.classList.add('is-open');
  }
  function setView(view) {
    state.view = view;
    panel.innerHTML = '';
    panel.appendChild(view === 'overview' ? renderOverview() : renderOffer(offerById(state.giftId)));
    layoutPop();
    scroller.scrollTop = 0;
    var t = $('pop-title'); (t || panel).focus({ preventScroll: true });
  }
  function closePop() {
    if (pop.hidden || state.submitting) return;
    pop.classList.remove('is-open');
    var trigger = state.trigger;
    state.view = null; state.result = null; state.giftId = null;
    $('board').removeAttribute('data-hover');
    popCloseTimer = setTimeout(function () {
      pop.hidden = true; panel.innerHTML = '';
      document.documentElement.style.overflow = '';
      if (trigger && document.contains(trigger) && trigger.offsetParent !== null) trigger.focus({ preventScroll: true });
      else { var b = $('poster-cta'); if (b) b.focus({ preventScroll: true }); }
    }, reduceMotion.matches ? 120 : 260);
  }

  /* ---------- Обзор подарков ---------- */
  function openOverview(trigger) { track('all_gifts_open'); showPop(trigger); setView('overview'); }
  function renderOverview() {
    var mob = state.bp === 'mobile', P = LAYOUT[state.bp].pop;
    var wrap = el('div', { class: 'overview' });
    wrap.style.backgroundImage = 'url("' + C.images.posterPaper + '")';
    wrap.style.padding = mob ? '18px 16px 16px' : '40px 40px 40px';
    var title = el('h2', { class: 'overview__title', id: 'pop-title', tabindex: '-1', text: C.overview.title });
    title.style.fontSize = px(mob ? 56 : 110);
    var text = el('p', { class: 'overview__text', text: C.overview.text });
    text.style.cssText = 'font-size:' + px(mob ? 13 : 20) + ';margin:' + (mob ? '8px 0 16px' : '14px 0 28px');
    var list = el('ul', { class: 'overview__list' });
    list.style.gap = px(mob ? 8 : 12);
    C.offers.forEach(function (o) {
      var item = el('button', { type: 'button', class: 'overview__item', onclick: function () { openOffer(o.id, null, 'overview'); } }, [
        el('img', { class: 'overview__ball', src: o.ball.image, alt: '' }),
        el('span', { class: 'overview__name', text: o.title.replace(/\n/g, ' ') }),
        el('span', { class: 'overview__go', 'aria-hidden': 'true', text: C.overview.choose })
      ]);
      item.style.setProperty('--item-bg', o.color);
      item.style.cssText += ';padding:' + (mob ? '8px 10px' : '12px 20px') + ';gap:' + px(mob ? 10 : 20);
      item.querySelector('.overview__ball').style.width = px(mob ? 44 : 72);
      item.querySelector('.overview__name').style.fontSize = px(mob ? 26 : 44);
      var go = item.querySelector('.overview__go'); go.style.cssText = 'font-size:' + px(mob ? 12 : 17) + ';height:' + px(mob ? 32 : 44) + ';padding:0 ' + px(mob ? 12 : 22);
      if (mob) { item.style.gridTemplateColumns = 'auto 1fr'; go.style.gridColumn = '2'; go.style.justifySelf = 'start'; }
      list.appendChild(el('li', null, [item]));
    });
    wrap.appendChild(title); wrap.appendChild(text); wrap.appendChild(list);
    return wrap;
  }

  /* ---------- Поп-ап предложения ---------- */
  function openOffer(id, trigger, source) {
    state.giftId = id; state.result = null;
    track('gift_open', { gift_id: id, source: source });
    $('board').setAttribute('data-hover', id);
    showPop(trigger); setView('offer');
  }
  function deco(src, x, y, w, h, m) {
    var i = el('img', { class: 'offer__deco', src: src, alt: '' });
    i.style.width = px(w); i.style.height = px(h);
    i.style.transform = matrix([m[0], m[1], m[2], m[3], x, y]);
    return i;
  }
  function renderTerms(o, fs) {
    var bodyNode = (o.terms && o.terms.length) ? el('ul', null, o.terms.map(function (t) { return el('li', { text: t }); })) : el('p', { text: C.popup.termsPending });
    var d = el('details', { class: 'terms' }, [el('summary', { text: C.popup.termsTitle }), el('div', { class: 'terms__body' }, [bodyNode])]);
    d.style.fontSize = px(fs);
    return d;
  }
  function renderOffer(o) {
    var bp = state.bp, P = LAYOUT[bp].pop, id = o.id, B = P.block;
    var root = el('article', { class: 'offer' });
    root.style.setProperty('--offer-bg', o.color);
    root.style.minHeight = px(P.minH[id]);
    root.style.paddingTop = px(P.blockTop[id]);
    root.style.paddingBottom = px(P.minH[id] - P.blockTop[id] - (bp === 'mobile' ? 275.4 : 337.2));

    var info = box(el('div', { class: 'offer__info' }), P.title.x, P.title.y, P.title.w[id]);
    var title = el('h2', { class: 'offer__title', id: 'pop-title', tabindex: '-1', text: o.title });
    title.style.fontSize = px(P.title.fs);
    info.appendChild(title);
    var dy = typeof P.desc.y === 'object' ? P.desc.y[id] : P.desc.y;
    var desc = box(el('div', { class: 'offer__descwrap' }), P.desc.x, dy, P.desc.w[id]);
    var p = el('p', { class: 'offer__text', text: o.description }); p.style.fontSize = px(P.desc.fs);
    desc.appendChild(p);
    var terms = renderTerms(o, P.desc.terms);
    if (bp === 'desktop') desc.appendChild(terms);

    var blockEl = el('div', { class: 'offer__block', id: 'offer-block' });
    blockEl.style.marginLeft = px(B.x); blockEl.style.width = px(B.w);
    blockEl.style.padding = B.pad.map(px).join(' ');
    blockEl.appendChild(state.result && state.result.giftId === id ? renderResult(o, state.result) : renderForm(o));

    root.appendChild(info); root.appendChild(desc); root.appendChild(blockEl);
    if (bp === 'mobile') { terms.style.margin = '10px 0 0 ' + px(B.x); terms.style.position = 'relative'; terms.style.zIndex = 2; root.appendChild(terms); }
    var b = P.ball, bxy = b[id];
    root.appendChild(deco(o.ball.image, bxy[0], bxy[1], b.w, b.h, b.m));
    if (P.snowTop) {
      var st = P.snowTop[id];
      root.appendChild(deco(imgPath('snow-classic'), st[0], st[1], P.snowTop.w, P.snowTop.h, P.snowTop.m));
      root.appendChild(deco(imgPath('snow-star'), P.snowBottom.xy[0], P.snowBottom.xy[1], P.snowBottom.w, P.snowBottom.h, P.snowBottom.m));
    }
    return root;
  }

  /* ---------- Форма ---------- */
  function formData(id) {
    if (!state.forms[id]) {
      var prev = Object.keys(state.forms).map(function (k) { return state.forms[k]; })[0];
      state.forms[id] = { name: prev ? prev.name : '', phone: prev ? prev.phone : '', email: prev ? prev.email : '', consent: false };
    }
    return state.forms[id];
  }
  function validate(d) {
    var E = C.form.errors, errs = {};
    var name = d.name.trim();
    if (!name) errs.name = E.nameRequired; else if (name.length < 2) errs.name = E.nameShort;
    var digits = d.phone.replace(/\D/g, '');
    if (!d.phone.trim()) errs.phone = E.phoneRequired;
    else if (digits.length < 10 || digits.length > 15 || /[^\d\s()+\-]/.test(d.phone)) errs.phone = E.phoneInvalid;
    var email = d.email.trim();
    if (!email) errs.email = E.emailRequired; else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errs.email = E.emailInvalid;
    if (!d.consent) errs.consent = E.consentRequired;
    return errs;
  }
  function consentNodes() {
    var cfg = C.form.consent, out = [], re = /\{link:(\w+)\}/g, last = 0, m;
    while ((m = re.exec(cfg.text))) {
      if (m.index > last) out.push(cfg.text.slice(last, m.index));
      var l = cfg.links[m[1]]; if (l) out.push(el('a', { href: l.href, target: '_blank', rel: 'noopener', text: l.label }));
      last = re.lastIndex;
    }
    if (last < cfg.text.length) out.push(cfg.text.slice(last));
    return out;
  }
  function renderForm(o) {
    var B = LAYOUT[state.bp].pop.block, d = formData(o.id), F = C.form.fields;
    var shown = state.showErrors[o.id] || (state.showErrors[o.id] = {});
    function onStart() { if (!state.formStarted[o.id]) { state.formStarted[o.id] = true; track('form_start', { gift_id: o.id }); } }
    function field(key, type, extra) {
      var id = 'f-' + key;
      var input = el('input', Object.assign({ id: id, name: key, type: type, class: 'pill__input', placeholder: ' ', autocomplete: F[key].autocomplete, 'aria-describedby': id + '-err', required: true }, extra || {}));
      input.style.height = px(B.inputH); input.style.fontSize = px(B.inputFs);
      input.style.padding = '0 ' + px(B.inputH / 3);
      input.style.paddingTop = px(B.inputH * 0.28);
      input.value = d[key];
      input.addEventListener('focus', onStart);
      input.addEventListener('input', function () { d[key] = input.value; if (shown[key]) updateErrors(key); });
      input.addEventListener('blur', function () { if (input.value.trim()) { shown[key] = true; updateErrors(key); } });
      var label = el('label', { class: 'pill__label', for: id, text: key === 'phone' ? '+7 900 000-00-00' : F[key].label });
      if (key === 'phone') label.setAttribute('aria-label', F.phone.label);
      label.style.left = px(B.inputH / 3); label.style.fontSize = px(B.inputFs);
      var err = el('p', { class: 'pill__error', id: id + '-err' }); err.style.fontSize = px(B.small); err.style.paddingLeft = px(B.inputH / 3);
      return el('div', { class: 'pill' }, [input, label, err]);
    }
    var consent = el('input', { id: 'f-consent', type: 'checkbox', name: 'consent', 'aria-describedby': 'f-consent-err' });
    consent.checked = !!d.consent; consent.style.width = consent.style.height = px(B.small * 1.45);
    consent.addEventListener('change', function () { d.consent = consent.checked; onStart(); shown.consent = true; updateErrors('consent'); });
    var submit = el('button', { type: 'submit', class: 'btn-pill', id: 'f-submit' });
    submit.style.height = px(B.btnH); submit.style.fontSize = px(B.btnFs);
    var submitErr = el('p', { class: 'submit-error', role: 'alert', hidden: true }, [el('strong', { text: C.form.submitError.title + '. ' }), C.form.submitError.text]);
    submitErr.style.fontSize = px(B.small);
    var consentRow = el('div', { class: 'consent' }, [consent, el('label', { for: 'f-consent' }, consentNodes()), el('p', { class: 'pill__error', id: 'f-consent-err' })]);
    consentRow.style.fontSize = px(B.small); consentRow.style.gap = '4px ' + px(B.small * 0.7);
    var form = el('form', { class: 'form', novalidate: true }, [
      field('name', 'text', { autocapitalize: 'words', maxlength: '80' }),
      field('phone', 'tel', { inputmode: 'tel', maxlength: '24' }),
      field('email', 'email', { inputmode: 'email', autocapitalize: 'off', spellcheck: 'false', maxlength: '120' }),
      submitErr, submit, consentRow
    ]);
    form.style.gap = px(B.gap);
    form.querySelector('.consent').style.marginTop = px(B.gap);

    function updateErrors(only) {
      var errs = validate(d);
      ['name', 'phone', 'email', 'consent'].forEach(function (k) {
        if (only && only !== k) return;
        var show = shown[k] && errs[k];
        form.querySelector('#f-' + k).setAttribute('aria-invalid', show ? 'true' : 'false');
        form.querySelector('#f-' + k + '-err').textContent = show ? errs[k] : '';
      });
      return errs;
    }
    function setSubmitting(on) {
      state.submitting = on; submit.disabled = on; submit.setAttribute('aria-busy', on ? 'true' : 'false');
      submit.innerHTML = '';
      if (on) { submit.appendChild(el('span', { class: 'spinner', 'aria-hidden': 'true' })); submit.appendChild(document.createTextNode(C.form.submitting)); }
      else submit.textContent = submitErr.hidden ? C.form.submit : C.form.submitError.retry;
      Array.prototype.forEach.call(form.querySelectorAll('input'), function (n) { n.disabled = on; });
      $('pop-close').disabled = on;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (state.submitting) return;
      ['name', 'phone', 'email', 'consent'].forEach(function (k) { shown[k] = true; });
      var keys = Object.keys(updateErrors());
      if (keys.length) { var bad = form.querySelector('#f-' + keys[0]); if (bad) bad.focus(); return; }
      submitErr.hidden = true; setSubmitting(true);
      var lead = { gift_id: o.id, gift_name: o.name, name: d.name.trim(), phone: d.phone.trim(), email: d.email.trim(), consent: true, consent_text: C.form.consent.text, page: window.location.href.split('#')[0], submitted_at: new Date().toISOString() };
      api.submitLead(lead).then(function (res) {
        setSubmitting(false);
        track('form_submit_success', { gift_id: o.id, mode: res.mode });
        if (res.mode === 'live') { delete state.forms[o.id]; state.showErrors[o.id] = {}; }
        state.result = { giftId: o.id, mode: res.mode, delivery: res.delivery, email: lead.email, phone: lead.phone };
        var blk = $('offer-block'); blk.innerHTML = ''; blk.appendChild(renderResult(o, state.result));
        var h = blk.querySelector('.result__title'); if (h) h.focus({ preventScroll: true });
        layoutPop();
      }, function () {
        submitErr.hidden = false; setSubmitting(false);
        track('form_submit_error', { gift_id: o.id });
        submit.focus(); layoutPop();
      });
    });
    submit.textContent = C.form.submit;
    if (promoEnded()) { submit.disabled = true; submit.textContent = 'Акция завершена'; }
    var h3 = el('h3', { class: 'offer__block-title', text: C.popup.formTitle });
    h3.style.fontSize = px(B.titleFs); h3.style.lineHeight = B.titleLh; h3.style.marginBottom = px(B.gapTitle);
    setTimeout(function () { updateErrors(); }, 0);
    return el('div', null, [h3, form]);
  }

  /* ---------- Результат ---------- */
  function renderResult(o, res) {
    var B = LAYOUT[state.bp].pop.block, R = C.result, mob = state.bp === 'mobile';
    var demo = res.mode === 'demo';
    var key = res.delivery === 'email' ? 'email' : res.delivery === 'call' ? 'call' : 'none';
    var title = el('h3', { class: 'result__title', tabindex: '-1', text: demo ? R.demo.title : R.success.title });
    title.style.fontSize = px(mob ? 40 : 64);
    var text = el('p', { class: 'result__text', text: demo ? R.demo.text : fmt(R.success.byDelivery[key], { gift: o.name, email: res.email, phone: res.phone }) });
    text.style.fontSize = px(mob ? 13 : 17);
    var btn = el('button', { type: 'button', class: 'btn-pill', text: demo ? R.demo.back : R.success.back, onclick: closePop });
    btn.style.height = px(B.btnH); btn.style.fontSize = px(B.btnFs);
    var wrap = el('div', { class: 'result' }, [demo ? el('span', { class: 'result__badge', text: R.demo.badge }) : null, title, text, btn]);
    wrap.style.gap = px(mob ? 10 : 16);
    if (demo) wrap.firstChild.style.fontSize = px(B.small);
    return wrap;
  }

  /* ---------- Запуск ---------- */
  function rebuildIfNeeded() {
    var bp = pickBp();
    if (bp !== state.bp) {
      state.bp = bp; buildBoard();
      if (!pop.hidden && state.view) setView(state.view);
    }
    applyScale();
  }
  function init() {
    var root = document.documentElement.style;
    root.setProperty('--font-display', C.fonts.display);
    root.setProperty('--font-body', C.fonts.body);
    initPop();
    rebuildIfNeeded();
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(rebuildIfNeeded, 60); });
    window.PromoApp = { state: state, open: function () { openFridge('api'); }, close: closeFridge, openGift: function (id) { openOffer(id, null, 'api'); }, openAll: function () { openOverview(null); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
