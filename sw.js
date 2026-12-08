// service worker ของ RStime — ไม่เก็บแคชหน้าแอป (อัปเดตแล้วเห็นทันที) ใช้แค่ให้ติดตั้งเป็นแอปได้ และขึ้นข้อความเมื่อไม่มีเน็ต
const OFFLINE = '<!doctype html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RStime</title><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;background:#F93194;color:#fff;text-align:center"><div><h1 style="font-size:22px;margin:0 0 8px">ไม่มีการเชื่อมต่ออินเทอร์เน็ต</h1><p style="margin:0 0 16px">ตรวจสอบ Wi-Fi หรืออินเทอร์เน็ตมือถือ แล้วลองใหม่</p><button onclick="location.reload()" style="font-size:16px;padding:10px 20px;border:0;border-radius:99px;background:#fff;color:#9D174D;font-weight:700">ลองใหม่</button></div></body></html>';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;          // ไฟล์อื่น / การเรียก Apps Script ผ่านตามปกติ
  e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});

// ===== แจ้งเตือนบนมือถือ (Web Push จาก Apps Script) =====
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.t || 'รักษ์สกล Time', {
    body: d.b || 'มีการแจ้งเตือนใหม่', icon: 'icon-192.png', lang: 'th',
    tag: d.g || undefined, renotify: !!d.g, data: { u: d.u || '' }, vibrate: [120, 60, 120]
  }));
});
self.addEventListener('notificationclick', e => {   // กดแจ้งเตือน -> เปิดแอปหน้าที่เกี่ยวข้อง (แอปเปิดอยู่แล้วก็สลับไปหน้านั้น)
  e.notification.close();
  const u = (e.notification.data && e.notification.data.u) || '';
  const url = new URL(u ? './?go=' + encodeURIComponent(u) : './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const c = list.find(w => w.url.indexOf(self.registration.scope) === 0);
    if (c) { c.postMessage({ type: 'go', u }); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
