/*
 * Boot, crash logging, service worker registration.
 */
(function (root) {
  "use strict";

  function showFatal(message) {
    var boot = document.getElementById("boot");
    if (!boot) return;
    boot.innerHTML = '<div class="boot-orb">⚠️</div><h1>Không khởi động được</h1>' +
      '<p>' + String(message || "Lỗi không xác định") + "</p>" +
      '<button onclick="location.reload()" class="btn primary">Tải lại</button>';
  }

  root.addEventListener("error", function (e) {
    try {
      if (root.FDT && root.FDT.Store && root.FDT.Store.logCrash) {
        root.FDT.Store.logCrash(e.message, e.error && e.error.stack);
      }
    } catch (err) { /* noop */ }
  });

  root.addEventListener("unhandledrejection", function (e) {
    try {
      if (root.FDT && root.FDT.Store && root.FDT.Store.logCrash) {
        root.FDT.Store.logCrash("Unhandled promise: " + (e.reason && e.reason.message), e.reason && e.reason.stack);
      }
    } catch (err) { /* noop */ }
  });

  function boot() {
    try {
      if (!root.FDT || !root.FDT.UI) throw new Error("Không tải được module game");
      root.FDT.UI.init();
      var b = document.getElementById("boot");
      if (b) b.remove();
      document.body.classList.add("ready");
    } catch (err) {
      console.error(err);
      try { root.FDT.Store.logCrash(err.message, err.stack); } catch (e) { /* noop */ }
      showFatal(err.message);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  root.addEventListener("pointerdown", function () {
    if (root.FDT && root.FDT.Audio) root.FDT.Audio.resume();
  }, { once: true });

  root.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    root.__fdtInstall = e;
    if (root.FDT && root.FDT.UI) root.FDT.UI.render();
  });

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline shell is optional */ });
    });
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
