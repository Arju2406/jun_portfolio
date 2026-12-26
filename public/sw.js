/* Render Free returns its own 502 page while a sleeping instance wakes, before any request
   reaches Laravel. Returning visitors with this service worker installed get the branded
   wake page instead; it sends them back here as soon as the site answers with 200. */
const WAKE_URL = 'https://arju2406.github.io/jun_portfolio/wake.html';
const WAIT_MS = 4500;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname !== '/') return;

  event.respondWith((async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), WAIT_MS);
    try {
      const response = await fetch(url.href, {
        signal: controller.signal,
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if ([502, 503, 504].includes(response.status)) {
        return Response.redirect(WAKE_URL, 302);
      }
      return response;
    } catch (e) {
      return Response.redirect(WAKE_URL, 302);
    } finally {
      clearTimeout(timer);
    }
  })());
});
