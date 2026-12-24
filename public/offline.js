const prefix = `ninja-math:${self.registration.scope}:`
const version = prefix + '2'
const images = [
  'valley',
  'logo',
  'slogan',
  'wood',
  'sign',
  'paper',
  'scroll',
  'book',
  'gamepad',
  'swords',
  'clock',
  'cup',
  'teacher',
  'chest',
  'guide',
  'coin',
  'star',
  'gear',
  'shuriken',
  'shadow',
  'fox',
  'island-0',
  'island-1',
  'island-2',
  ...[0, 1, 2, 3].flatMap((i) => [
    `arena-${i}`,
    `boss-${i}`,
    ...['fighter-0', 'fighter-1', 'ninja', 'kira'].map((hero) => (i ? `${hero}-${i}` : hero)),
  ]),
]
// The production build embeds JavaScript, fonts and CSS in index.html.
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      await cache.addAll([
        './index.html',
        './manifest.webmanifest',
        './ninja-192.png',
        './ninja-512.png',
        ...images.map((name) => `./art/${name}.webp`),
      ])
      await self.skipWaiting()
    })()
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== version) await caches.delete(key)
      await self.clients.claim()
    })()
  )
})
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(version)
      if (event.request.mode === 'navigate') {
        try {
          const response = await fetch(event.request)
          if (response.ok) {
            await cache.put('./index.html', response.clone())
            return response
          }
        } catch {
          /* The installed game is available without the network. */
        }
        return cache.match('./index.html')
      }
      return (await cache.match(event.request, { ignoreSearch: true })) || fetch(event.request)
    })()
  )
})
