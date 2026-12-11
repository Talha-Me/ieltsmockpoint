/* IELTS Mockpoint Web Push Service Worker */
self.addEventListener("push", function (event) {
  let payload = {
    title: "IELTS Mockpoint",
    body: "New IELTS Mock Test & Daily Exam update is live!",
    url: "/daily-exams",
    icon: "/mpfavicon.png",
    badge: "/mpfavicon.png"
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = Object.assign(payload, parsed);
    } catch (e) {
      payload.body = event.data.text() || payload.body;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: payload.icon || "/mpfavicon.png",
      badge: payload.badge || "/mpfavicon.png",
      data: { url: payload.url || "/" }
    })
  );
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clientList) {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url.includes(targetUrl) && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
