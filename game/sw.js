/* Dragon Dash — Service Worker (offline-capable PWA) */
const VERSION = "v14";
const SHELL_CACHE = `dd-shell-${VERSION}`;
const RUNTIME_CACHE = `dd-runtime-${VERSION}`;

// First-load requests can finish before the worker controls the page.
// Install a complete, versioned set so the next launch can be offline.
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./arcade.css",
  "./skyway.js",
  "./assets/sky/workshop.svg",
  "./assets/sky/brick.svg",
  "./manifest.webmanifest",
  "./lib/babylon.js",
  "./lib/babylonjs.loaders.min.js",
  "./lib/qrcode.js",
  "./fonts/round-500.woff2",
  "./fonts/round-800.woff2",
  "./fonts/display.woff2",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon.png",
  "./assets/ground/grass_ao.jpg",
  "./assets/ground/grass_color.jpg",
  "./assets/ground/grass_normal.jpg",
  "./assets/ground/grass_rough.jpg",
  "./assets/ground/lava_color.jpg",
  "./assets/ground/lava_emit.jpg",
  "./assets/ground/lava_normal.jpg",
  "./assets/ground/lava_rough.jpg",
  "./assets/sky/grass.hdr",
  "./assets/sky/magma.jpg",
  "./assets/sky/space.jpg",
  "./bird2.glb",
  "./models/brave.glb",
  "./models/evil_spirit.glb",
  "./models/golem.glb",
  "./models/hero_main.glb",
  "./models/kira.glb",
  "./models/tarantula_dragon.glb"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => /^dd-(shell|runtime)-v[0-9]+$/.test(k) && k !== SHELL_CACHE && k !== RUNTIME_CACHE)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Only handle same-origin requests; let CDN / cross-origin pass through.
  if (url.origin !== self.location.origin) return;

  // Navigation requests: network-first, fall back to cached shell (offline).
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (!res.ok) throw new Error("Navigation failed");
          return res;
        })
        .catch(() => caches.match("./index.html").then((r) => r || caches.match("./")))
    );
    return;
  }

  // Everything else (lib / models / assets / icons): cache-first, then network.
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && (res.type === "basic" || res.type === "default")) {
          const copy = res.clone();
          caches.open(RUNTIME_CACHE).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
