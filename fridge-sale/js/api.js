/*
 * Интеграция отправки заявки.
 * submitLead(lead) возвращает Promise<{ mode: 'demo' | 'live', delivery: string|null }>.
 * Ошибка сети или сервера — reject(Error).
 *
 * Пока api.endpoint = null, работает демонстрационный режим: ничего не отправляется,
 * результат явно помечен как демо. Реальную интеграцию дописывайте в sendToServer.
 */
(function () {
  function sendToServer(lead, api) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, api.timeoutMs || 15000) : null;

    return fetch(api.endpoint, {
      method: api.method || 'POST',
      headers: api.headers || { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return { mode: 'live', delivery: api.delivery || null };
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function submitLead(lead) {
    var api = (window.PROMO_CONFIG && window.PROMO_CONFIG.api) || {};
    if (!api.endpoint) {
      // Демонстрационный режим: короткая задержка, чтобы было видно состояние отправки.
      // Добавьте ?demo_error=1 к адресу страницы, чтобы проверить экран ошибки.
      return new Promise(function (resolve, reject) {
        setTimeout(function () {
          if (/[?&]demo_error=1/.test(window.location.search)) reject(new Error('demo error'));
          else resolve({ mode: 'demo', delivery: null });
        }, 900);
      });
    }
    return sendToServer(lead, api);
  }

  window.PromoApi = { submitLead: submitLead };
})();
