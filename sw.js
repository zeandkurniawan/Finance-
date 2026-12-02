const C = "keuangan-v2";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
// Utamakan versi terbaru dari internet (melewati cache browser). Jika offline atau
// lambat (>3 detik), pakai salinan tersimpan agar aplikasi tetap bisa dibuka.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(C).then(c => {
    const net = fetch(e.request, { cache: "no-cache" }).then(r => {
      if (r && r.ok) c.put(e.request, r.clone());
      return r;
    });
    const saved = () => c.match(e.request, { ignoreSearch: true });
    return Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))])
      .catch(async () => (await saved()) || net.catch(() => Response.error()));
  }));
});
