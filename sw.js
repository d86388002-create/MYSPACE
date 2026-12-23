/* MYSPACE — service worker: push-уведомления */
/* открываем только страницы этого сайта, даже если в уведомлении пришёл чужой адрес */
function ownUrl(u) {
  var home = self.registration.scope;
  try {
    var x = new URL(String(u || ""), home);
    return x.href.indexOf(home) === 0 ? x.href : home;
  } catch (_) {
    return home;
  }
}
self.addEventListener("push", function (e) {
  var data = {};
  try { data = (e.data && e.data.json()) || {}; } catch (_) {}
  e.waitUntil((async function () {
    var list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (list.some(function (c) { return c.visibilityState === "visible"; })) return; /* вкладка открыта — уведомление не дублируем */
    await self.registration.showNotification("MYSPACE", {
      body: String(data.body || "Новое сообщение в чате 💜").slice(0, 200),
      tag: "myspace-chat",
      renotify: true,
      data: { url: ownUrl(data.url) }
    });
  })());
});
/* fetch-обработчик нужен Chrome для критериев установки приложения (PWA);
   respondWith не вызываем — запросы идут в сеть как обычно */
self.addEventListener("fetch", function () {});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil((async function () {
    var url = ownUrl(e.notification.data && e.notification.data.url);
    var list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf(self.registration.scope) !== 0) continue;
      try { await list[i].navigate(url); } catch (_) {}
      return list[i].focus();
    }
    return self.clients.openWindow(url);
  })());
});
