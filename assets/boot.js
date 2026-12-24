/* 啟動看門狗（v2.2.4）：App 若因舊快取/網路/程式錯誤未成功渲染，
   顯示可重新載入的提示與實際錯誤訊息（data-boot-error 可見文字），
   方便使用者截圖回報診斷，避免只剩黑畫面或無資訊的「載入失敗」。
   判定原則不變：root 已有 App 實際內容永不清除；附屬資源
   （圖示、字體、統計腳本）錯誤不干擾啟動；只有 app.js 本身
   載入/執行錯誤、或逾時仍只有載入佔位，才顯示重載提示。
   v2.0.3 新增：捕捉 window error 的實際訊息（渲染例外、語法錯誤），
   顯示在提示下方小字；ResizeObserver loop 等良性警告忽略。
   v2.2.4 新增錯誤自動回報：確認載入失敗（顯示重載提示）時，
   依原因送出 load_failure／js_error／boot_timeout 到既有回饋 API
   （action="error-report"，category="error:<kind>"），離線先存
   localStorage 佇列、下次開啟由 App 送出；佇列／去重格式與
   share-src/src/errorReport.ts 共用。只在公開網頁版
   （read-mei.vercel.app）與 APK WebView 啟用，主版 Space 不誤送；
   內容只含錯誤類別與原因、版本、UA 摘要、時間，不含讀書紀錄。 */
(function () {
  var firstError = "";
  var appJsFailed = false;
  var reported = false;
  // currentScript 只在同步執行時有效，先抓住自己的 src 取版號 ?v=
  var bootSrc = (document.currentScript && document.currentScript.src) || "";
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
  /* ---- 錯誤自動回報（v2.2.4）---- */
  function reportBootFailure() {
    if (reported) return;
    reported = true;
    try {
      var host = window.location.hostname;
      var ua = String(navigator.userAgent || "");
      if (host !== "read-mei.vercel.app" && !/ReadMeiAndroid\//.test(ua)) return;
      var kind = appJsFailed ? "load_failure"
        : firstError ? "js_error" : "boot_timeout";
      var message = (firstError || "boot timeout: app did not render in 25s")
        .replace(/https?:\/\/[^\s"')]+/g, function (u) { return u.split(/[?#]/)[0]; })
        .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]")
        .slice(0, 500);
      var version = "";
      try {
        var m = /[?&]v=([\d.]+)/.exec(bootSrc);
        if (m) version = "v" + m[1];
      } catch (e) { /* ignore */ }
      // 錯誤碼（目錄見 share-src/src/errorCodes.ts）：boot 階段只判
      // 載入類與歷史已知特徵，比對不到一律 999 未知。
      var errorCode = 999;
      if (kind === "boot_timeout") errorCode = 201;
      else if (kind === "load_failure") errorCode = /app\.js/i.test(message) ? 202 : 209;
      else if (/No QueryClient|QueryClientProvider/i.test(message)) errorCode = 301;
      else if (/ChunkLoadError|Loading chunk|MIME type/i.test(message)) errorCode = 204;
      else if (/SyntaxError|Unexpected token/i.test(message)) errorCode = 304;
      else if (/ReferenceError|is not defined/i.test(message)) errorCode = 303;
      else if (/TypeError|Cannot read propert/i.test(message)) errorCode = 302;
      var report = {
        category: "error:" + kind,
        kind: kind,
        errorCode: errorCode,
        knownError: errorCode !== 999,
        message: message,
        appVersion: version,
        ua: ua.slice(0, 180),
        time: new Date().toISOString(),
        tab: "boot",
      };
      // 1 小時持久去重（與 errorReport.ts 共用 key）：重複重載不洗版
      var fp = kind + ":" + message.slice(0, 200);
      try {
        var raw = window.localStorage.getItem("readmei-error-report-last-v1");
        var map = raw ? JSON.parse(raw) : {};
        var now = Date.now();
        if (typeof map[fp] === "number" && now - map[fp] < 3600000) return;
        map[fp] = now;
        window.localStorage.setItem(
          "readmei-error-report-last-v1", JSON.stringify(map));
      } catch (e) { /* ignore */ }
      var queueReport = function () {
        try {
          var qRaw = window.localStorage.getItem("readmei-error-report-queue-v1");
          var queue = qRaw ? JSON.parse(qRaw) : [];
          if (!Array.isArray(queue)) queue = [];
          var dup = queue.some(function (r) {
            return r && r.kind === kind
              && String(r.message || "").slice(0, 200) === message.slice(0, 200);
          });
          if (!dup) {
            queue.push(report);
            if (queue.length > 20) queue = queue.slice(queue.length - 20);
            window.localStorage.setItem(
              "readmei-error-report-queue-v1", JSON.stringify(queue));
          }
        } catch (e) { /* ignore */ }
      };
      if (typeof fetch !== "function") { queueReport(); return; }
      fetch("https://read-mei.vercel.app/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "error-report", report: report }),
        keepalive: true,
      }).then(function (res) {
        // 429／5xx 保留佇列下次再送；4xx 丟棄避免無限重送
        if (!res.ok && (res.status === 429 || res.status >= 500)) queueReport();
      }, queueReport);
    } catch (e) { /* 回報失敗絕不影響看門狗 */ }
  }
  function showReload() {
    var root = document.querySelector("[data-app-root]");
    if (!root || appReady(root)) return;
    if (root.querySelector("#boot-reload")) return;
    reportBootFailure();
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
      appJsFailed = true;
      noteError("app.js 載入失敗：" + (t.src || "").split(/[?#]/)[0]);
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

  /* ---- 主程式延後注入（v2.20.0 動畫隔離，v2.20.1 改外部檔）----
     app.js 只 preload 下載、不立刻執行；等開場播完、環進入轉圈
     （只剩 transform 旋轉）才注入執行，bundle 解析與 React 掛載
     不跟開場搶主執行緒。例外立即執行：APK 原生接手、本工作階段
     已播過、減少動態效果；更新模式等短弧縮好（轉圈＋0.5s）。
     判定與 share-src/src/bootGateLogic.ts appLoadDelayMs 同步。
     v2.20.0 把這段寫成 index.html 內嵌 loader，正式站 CSP
     script-src 沒有 'unsafe-inline'，內嵌腳本被瀏覽器擋掉，
     重新載入時 app.js 永遠不注入、看門狗逾時顯示載入失敗；
     改放本檔（外部同源、defer，看門狗監聽已先掛好，注入的
     app.js 載入失敗仍由上方 capture 監聽捕捉）。版號取自本檔
     src 的 ?v=，與 index.html 資產版號一致。
     其他環境（Space 等）若已用 script 標籤直接載入 app.js，
     不重複注入。 */
  (function loadAppDelayed() {
    try {
      if (document.querySelector('script[src*="assets/app.js"]')) return;
      var version = "";
      var vm = /[?&]v=([\d.]+)/.exec(bootSrc);
      if (vm) version = vm[1];
      function loadApp() {
        if (document.querySelector('script[src*="assets/app.js"]')) return;
        var el = document.createElement("script");
        el.src = "assets/app.js" + (version ? "?v=" + version : "");
        document.body.appendChild(el);
      }
      var delay = 0;
      try {
        var bridge = window.ReadMeiAndroid;
        var nativeClaimed = !!(bridge
          && typeof bridge.supportsNativeBoot === "function"
          && bridge.supportsNativeBoot() === true);
        var reduced = window.matchMedia
          && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        var played = false;
        try {
          played = window.sessionStorage.getItem(
            "readmei-boot-played-v1") === "1";
        } catch (e) { /* 讀不到就照播開場 */ }
        if (!nativeClaimed && !reduced && !played) {
          if (document.documentElement.classList.contains("boot-update")) {
            var elapsed = parseFloat(getComputedStyle(
              document.documentElement).getPropertyValue(
              "--boot-update-elapsed")) || 0;
            delay = Math.max(0, 500 - elapsed * 1000);
          } else {
            delay = Math.max(0, 2850 - performance.now());
          }
        }
      } catch (e) { delay = 0; }
      window.setTimeout(loadApp, delay);
    } catch (e) {
      /* loader 本身出錯也不能擋啟動：立刻注入 app.js */
      try {
        var fallback = document.createElement("script");
        fallback.src = "assets/app.js";
        document.body.appendChild(fallback);
      } catch (e2) { /* 看門狗逾時會顯示重載提示 */ }
    }
  })();
})();
