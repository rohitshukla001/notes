// Opens this site's PDFs in the document viewer while keeping the PDF's own
// address in the location bar. GitHub Pages cannot rewrite URLs, so the worker
// answers a page visit to /something.pdf with viewer.html, and the viewer reads
// the file from its own address.
//
// Only page visits are answered this way. The viewer's own download of the PDF
// is not a page visit, so it reaches the real file. "?raw" skips the viewer,
// which is what the download link uses.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.mode !== 'navigate' || request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!/\.pdf$/i.test(url.pathname) || url.searchParams.has('raw')) return;
  // no-cache: always check for a newer viewer.html, so it never pairs with
  // older or newer CSS and JS than it names.
  event.respondWith(fetch('/viewer.html', { cache: 'no-cache' }).catch(() => fetch(request)));
});
