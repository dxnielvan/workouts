/* Offline support for the workout tracker. Keep this file beside index.html.
   Online: loads the newest index.html and stores a copy. Offline or on a very slow signal: uses the stored copy.
   Workout history is not touched here; it lives in the app's own storage. */
const CACHE = 'workout-tracker-shell';
const PAGE = new URL('./index.html', self.location).href;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(PAGE, { cache: 'reload' }))));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const fresh = fetch(PAGE, { cache: 'no-cache' }).then(async r => {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const c = await caches.open(CACHE);
    await c.put(PAGE, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  const slow = new Promise((_, no) => setTimeout(no, 3000));
  e.respondWith(Promise.race([fresh, slow]).catch(async () => (await caches.match(PAGE)) || fresh));
});
