/* 更新動畫標記判定（企劃 v3，v2.20.1 改外部檔）：與
   share-src/src/bootGateLogic.ts 的 UPDATE_ANIMATION_STORAGE_KEY／
   欄位／90 秒逾時同步。在 body 繪製前同步執行（index.html head
   以一般 script 載入）：有有效標記就切黑底轉圈畫面，
   --boot-update-elapsed 讓 CSS 負延遲接續轉圈角度。
   原本是 index.html 內嵌腳本，但正式站 CSP script-src 沒有
   'unsafe-inline'，內嵌腳本會被瀏覽器擋掉（v2.20.0 重新載入
   失敗根源），所以必須放外部同源檔。 */
(function () {
  try {
    var raw = window.sessionStorage.getItem("readmei-update-animation-v1");
    if (!raw) return;
    var marker = JSON.parse(raw);
    var now = Date.now();
    var valid = marker && marker.v === 1
      && typeof marker.startedAt === "number"
      && typeof marker.spinStartedAt === "number"
      && marker.spinStartedAt >= marker.startedAt
      && marker.startedAt <= now + 5000
      && now - marker.startedAt <= 90000;
    if (!valid) {
      window.sessionStorage.removeItem("readmei-update-animation-v1");
      return;
    }
    var elapsed = Math.max(0, (now - marker.spinStartedAt) / 1000);
    document.documentElement.classList.add("boot-update");
    document.documentElement.style.setProperty(
      "--boot-update-elapsed", elapsed + "s");
    var label = typeof marker.label === "string" ? marker.label : "";
    window.__readmeiUpdateLabel = label;
    if (label) {
      /* 更新模式文字用標記裡的在地化字串；元素還沒解析到，
         等 DOMContentLoaded 再填（原內嵌腳本同理改到這裡）。 */
      document.addEventListener("DOMContentLoaded", function () {
        try {
          var el = document.querySelector(".boot-update-name");
          if (el) el.textContent = label;
        } catch (e) { /* 保留預設繁中文字 */ }
      });
    }
  } catch (e) { /* 讀不到標記就播一般開場，不擋啟動 */ }
})();
