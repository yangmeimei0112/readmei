/* 啟動看門狗：App 若因舊快取/網路/程式錯誤未在時間內啟動，
   顯示可重新載入的提示，避免只剩黑畫面。成功啟動後 main 會標記。 */
(function () {
  function showReload() {
    var root = document.querySelector("[data-app-root]");
    if (!root || root.getAttribute("data-booted") === "1") return;
    if (!root.querySelector(".boot")) return;
    root.innerHTML =
      '<div class="boot" role="alert">' +
      '<p style="margin:0">讀咩 ReadMei 載入失敗或太久了</p>' +
      '<button type="button" id="boot-reload" style="padding:10px 22px;border:0;border-radius:999px;background:#0a9d6c;color:#fff;font-size:15px">重新載入</button>' +
      "</div>";
    var btn = document.getElementById("boot-reload");
    if (btn) btn.addEventListener("click", function () {
      var done = function () { window.location.reload(); };
      try {
        var jobs = [];
        if ("caches" in window) jobs.push(caches.keys().then(function (ks) {
          return Promise.all(ks.filter(function (k) { return k.indexOf("readmei-") === 0; })
            .map(function (k) { return caches.delete(k); }));
        }));
        if ("serviceWorker" in navigator) jobs.push(navigator.serviceWorker.getRegistrations()
          .then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
        Promise.all(jobs).then(done, done);
      } catch (e) { done(); }
    });
  }
  window.addEventListener("error", function () { setTimeout(showReload, 300); }, true);
  setTimeout(showReload, 10000);
})();
