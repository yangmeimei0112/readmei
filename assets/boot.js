/* 啟動看門狗（v2.2.2）：App 若因舊快取/網路/程式錯誤未成功渲染，
   顯示可重新載入的提示與實際錯誤訊息（data-boot-error 可見文字），
   方便使用者截圖回報診斷，避免只剩黑畫面或無資訊的「載入失敗」。
   判定原則不變：root 已有 App 實際內容永不清除；附屬資源
   （圖示、字體、統計腳本）錯誤不干擾啟動；只有 app.js 本身
   載入/執行錯誤、或逾時仍只有載入佔位，才顯示重載提示。
   v2.0.3 新增：捕捉 window error 的實際訊息（渲染例外、語法錯誤），
   顯示在提示下方小字；ResizeObserver loop 等良性警告忽略。 */
(function () {
  var firstError = "";
  function noteError(msg) {
    if (firstError || !msg) return;
    var text = String(msg).slice(0, 300);
    if (/ResizeObserver loop/i.test(text)) return;
    firstError = text;
    try {
      var root = document.querySelector("[data-app-root]");
      if (root) root.setAttribute("data-boot-error", firstError);
    } catch (e) { /* ignore */ }
  }
  function appReady(root) {
    if (!root) return false;
    if (root.querySelector("#boot-reload")) return false;
    var clone = root.cloneNode(true);
    var boots = clone.querySelectorAll(".boot");
    for (var i = 0; i < boots.length; i++) boots[i].remove();
    return (clone.textContent || "").replace(/\s+/g, "").length > 0;
  }
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function showReload() {
    var root = document.querySelector("[data-app-root]");
    if (!root || appReady(root)) return;
    if (root.querySelector("#boot-reload")) return;
    var detail = firstError
      ? '<p data-boot-error="' + escapeHtml(firstError) + '" style="margin:0;max-width:320px;font-size:12px;line-height:1.5;word-break:break-word;opacity:.75">'
        + escapeHtml(firstError) + "</p>"
      : "";
    root.innerHTML =
      '<div class="boot" role="alert">' +
      '<p style="margin:0">讀咩 ReadMei 載入失敗或太久了</p>' +
      detail +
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
  window.addEventListener("error", function (e) {
    var t = e && e.target;
    if (t && t.tagName === "SCRIPT" && /assets\/app\.js/.test(t.src || "")) {
      noteError("app.js 載入失敗：" + (t.src || ""));
      setTimeout(showReload, 300);
      return;
    }
    if (t && t !== window && t.tagName) return;
    if (e && (e.message || e.error)) {
      noteError(e.message || (e.error && e.error.message) || e.error);
      setTimeout(showReload, 1200);
    }
  }, true);
  window.addEventListener("unhandledrejection", function (e) {
    var r = e && e.reason;
    if (r) noteError((r && r.message) || r);
  });
  setTimeout(showReload, 25000);
})();
