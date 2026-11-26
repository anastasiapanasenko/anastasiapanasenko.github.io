/*
 * Аналитика без привязки к конкретному сервису.
 * События: fridge_open, gift_open, all_gifts_open, form_start, form_submit_success, form_submit_error.
 * Передаётся только идентификатор подарка — никаких персональных данных.
 *
 * Как подключить сервис: подпишитесь на событие window 'promo:analytics'
 * или читайте window.dataLayer (формат совместим с GTM).
 */
(function () {
  var ALLOWED_KEYS = ['gift_id', 'source', 'mode'];

  function sanitize(params) {
    var out = {};
    if (!params) return out;
    ALLOWED_KEYS.forEach(function (k) {
      if (params[k] !== undefined && params[k] !== null) out[k] = String(params[k]);
    });
    return out;
  }

  function track(event, params) {
    var payload = Object.assign({ event: event }, sanitize(params));
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(payload);
      window.dispatchEvent(new CustomEvent('promo:analytics', { detail: payload }));
    } catch (e) { /* аналитика не должна ломать страницу */ }
  }

  window.PromoAnalytics = { track: track };
})();
