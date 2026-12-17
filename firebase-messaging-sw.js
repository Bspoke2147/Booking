importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBc-PUZMl074i18fGA41CWzMa-EXf6l3gM",
  authDomain: "bespoke-booking-push.firebaseapp.com",
  projectId: "bespoke-booking-push",
  storageBucket: "bespoke-booking-push.firebasestorage.app",
  messagingSenderId: "798654771481",
  appId: "1:798654771481:web:ca87f2a722ccafd2115588"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const n = payload.notification || {};
  const d = payload.data || {};
  const title = n.title || d.title || "🔔 비스포크 새 예약";
  const body = n.body || d.body || "새로운 예약이 접수되었습니다.";
  return self.registration.showNotification(title, {
    body,
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    tag: d.bookingId || "bespoke-booking",
    renotify: true,
    data: { url: d.url || "./admin.html" }
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "./admin.html";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes("admin.html") && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
