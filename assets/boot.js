/* 啟動看門狗（v2.0.2）：App 若因舊快取/網路/程式錯誤未成功渲染，
   顯示可重新載入的提示，避免只剩黑畫面。
   v2.0.1 誤判修正：先前以 capture 監聽所有 error 事件，任何子資源
   （圖示、字體、統計腳本等）載入失敗、ResizeObserver loop 警告或
   未處理的 promise 拒絕，都會在 App 渲染前後把 root 內容清掉換成
   「載入失敗」，真實瀏覽器全新開啟也會中招（jsdom 不派發資源
   error 事件，所以本地測試看不出來）。現在只看 root 是否已有
   App 實際內容：有內容永不清除；逾時仍只有載入佔位才提示重載。
   逾時拉長到 25 秒，避免慢網路下載約 1MB app.js 時誤判。 */
(function () {
  function appReady(root) {
    if (!root) return false;
    if (root.querySelector("#boot-reload")) return false;
    var clone = root.cloneNode(true);
    var boots = clone.querySelectorAll(".boot");
    for (var i = 0; i < boots.length; i++) boots[i].remove();
    return (clone.textContent || "").replace(/\s+/g, "").length > 0;
  }
  function showReload() {
    var root = document.querySelector("[data-app-root]");
    if (!root || appReady(root)) return;
    if (root.querySelector("#boot-reload")) return;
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
  // 只有 App 主程式本身載入失敗才提早提示；其他資源錯誤不干擾啟動。
  window.addEventListener("error", function (e) {
    var t = e && e.target;
    if (t && t.tagName === "SCRIPT" && /assets\/app\.js/.test(t.src || "")) {
      setTimeout(showReload, 300);
    }
  }, true);
  setTimeout(showReload, 25000);
})();
