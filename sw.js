/* MYSPACE — service worker: push-уведомления */
self.addEventListener("push", function (e) {
  var data = {};
  try { data = e.data ? e.data.json() : {}; } catch (_) {}
  e.waitUntil((async function () {
    var list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (var i = 0; i < list.length; i++) {
      if (list[i].visibilityState === "visible") return; /* вкладка открыта — уведомление не дублируем */
    }
    await self.registration.showNotification("MYSPACE", {
      body: String((data && data.body) || "Новое сообщение в чате 💜"),
      tag: "myspace-chat",
      renotify: true,
      data: { url: String((data && data.url) || "") }
    });
  })());
});
/* fetch-обработчик нужен Chrome для критериев установки приложения (PWA);
   respondWith не вызываем — запросы идут в сеть как обычно */
self.addEventListener("fetch", function () {});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil((async function () {
    var url = (e.notification.data && e.notification.data.url) || "";
    var list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (var i = 0; i < list.length; i++) {
      if ("focus" in list[i]) {
        try { if (url) list[i].navigate(url); } catch (_) {}
        return list[i].focus();
      }
    }
    return self.clients.openWindow(url || "./");
  })());
});
