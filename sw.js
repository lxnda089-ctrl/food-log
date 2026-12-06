const cacheName = 'food-log-shell-3dff65187ad87386',
  root = self.registration.scope,
  assets = [".nojekyll","assets/esm-iPjrJSYw.js","assets/index-CM9CK98H.js","assets/index-DIXg1xlR.css","icon-180.png","icon-192.png","icon-512.png","index.html","logo.svg","manifest.webmanifest"].map((p) => new URL(p, root).href)
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) =>
        c.addAll(assets.map((url) => new Request(url, { cache: 'reload' }))),
      ),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('food-log-shell-') && key !== cacheName)
          await caches.delete(key)
      await clients.claim()
    })(),
  ),
)
self.addEventListener('message', (e) => {
  if (e.data === 'activate') e.waitUntil(self.skipWaiting())
})
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(root)) return
  const url =
    e.request.mode === 'navigate'
      ? new URL('index.html', root).href
      : e.request.url
  if (!assets.includes(url)) return
  e.respondWith(
    caches
      .open(cacheName)
      .then(async (c) => (await c.match(url)) || fetch(e.request)),
  )
})
self.addEventListener('push', (e) => {
  let data
  try {
    data = e.data.json()
  } catch {
    return
  }
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(data.month)) return
  e.waitUntil(
    self.registration.showNotification(
      data.test ? 'FOOD LOG · Test' : 'Dein Monats-Recap ist da! 🎉',
      {
        body: data.test
          ? 'Benachrichtigungen sind aktiv.'
          : 'Entdecke deinen persönlichen Ernährungsrückblick. Dein FOOD LOG Wrapped wartet auf dich!',
        icon: new URL('icon-192.png', root).href,
        tag: 'food-log-' + (data.test ? 'test' : data.month),
        data: { month: data.month },
      },
    ),
  )
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const month = e.notification.data?.month
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return
  e.waitUntil(
    (async () => {
      for (const w of await clients.matchAll({ type: 'window' }))
        if (w.url.startsWith(root)) {
          await w.focus()
          w.postMessage({ recap: month })
          return
        }
      await clients.openWindow(root + '?recap=' + month)
    })(),
  )
})
