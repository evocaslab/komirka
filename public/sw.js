/* Offline copy of the whole game. `scripts/build.ts` fills in the version and the list of files. */
const CACHE = 'komirka-__VERSION__'
const FILES = __FILES__

self.addEventListener('install', (event) => {
  // A new version waits until the game is closed: an open level never gets a new worker beside its old page.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((name) => name.startsWith('komirka-') && name !== CACHE).map((name) => caches.delete(name))),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return
  // Only our own copy: other games may live on the same address.
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(event.request, { ignoreSearch: true }))
      .then((hit) => hit ?? fetch(event.request)),
  )
})
