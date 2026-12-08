/* Tidebound Fortune — app shell service worker */
const CACHE = "fdt-shell-v9";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/coin.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-512.png",
  "./assets/art/ocean.svg",
  "./assets/art/island-shoals.svg",
  "./assets/art/island-bazaar.svg",
  "./assets/art/island-stormglass.svg",
  "./assets/art/island-sunken.svg",
  "./assets/art/island-ember.svg",
  "./assets/art/island-void.svg",
  "./assets/art/scene-story.svg",
  "./assets/art/scene-monster.svg",
  "./assets/art/scene-shop.svg",
  "./assets/art/scene-shrine.svg",
  "./assets/art/scene-treasure.svg",
  "./assets/art/scene-finish.svg",
  "./assets/art/scene-boon.svg",
  "./assets/art/crew-marlow.svg",
  "./assets/art/crew-sable.svg",
  "./assets/art/crew-iona.svg",
  "./assets/art/crew-brann.svg",
  "./assets/art/crew-pip.svg",
  "./assets/art/crew-vesk.svg",
  "./assets/art/crew-nyra.svg",
  "./assets/art/crew-orin.svg",
  "./assets/art/crew-tavi.svg",
  "./assets/art/icon-chest.svg",
  "./assets/art/icon-dice.svg",
  "./assets/art/icon-gem.svg",
  "./assets/art/icon-crown.svg",
  "./assets/art/icon-ship.svg",
  "./assets/art/icon-event.svg",
  "./assets/art/icon-beacon.svg",
  "./assets/art/icon-shipyard.svg",
  "./assets/art/icon-market.svg",
  "./assets/art/icon-tavern.svg",
  "./assets/art/icon-vault.svg",
  "./js/data.js",
  "./js/engine.js",
  "./js/audio.js",
  "./js/store.js",
  "./js/ui.js",
  "./js/main.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(SHELL.map((url) =>
        fetch(url, { cache: "reload" }).then((res) => {
          if (res && res.ok) return cache.put(url, res);
        })
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() => caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
