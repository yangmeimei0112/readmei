/* 讀咩 ReadMei（網頁版）service worker（部署根目錄版）。
 *
 * 與 Muse 分享版 assets/sw.js 的差別：本檔放在網站根目錄，
 * scope 涵蓋整個 App（read-mei.vercel.app/），pwa.ts 註冊的
 * "sw.js" 會直接命中本檔，不再退回 assets/sw.js。
 *
 * 策略：
 * - 導覽請求 network-first：永遠先拿最新 index.html，離線才退回快取殼。
 *   這保證版本更新即時生效，不會被舊快取卡住。
 * - 同源靜態資源 stale-while-revalidate：先給快取（快），背景更新。
 * - 跨源請求（Google Fonts、YouTube）不攔截，交給瀏覽器與其自身快取。
 * - 快取名稱含版本號：每次發布必須與 App 版本一起更新（整合者對齊），
 *   activate 時刪除所有舊版本快取。快取的是程式殼，不是使用者資料；
 *   使用者紀錄在 localStorage，SW 更新完全不影響資料。
 *
 * 注意：SHELL 清單中的 icon 檔需與本檔一起部署在根目錄
 * （icon-192.png、icon-512.png、icon-maskable-512.png、
 * apple-touch-icon.png）；缺檔時逐項容錯，不會讓安裝整體失敗。
 */
const CACHE = "readmei-v2.21.1";
const SHELL = [
  "./",
  "./index.html",
  "assets/app.js?v=2.21.1",
  "assets/app.css?v=2.21.1",
  "assets/boot.js?v=2.21.1",
  "assets/boot-head.js?v=2.21.1",
  "./manifest-light.webmanifest",
  "./manifest-dark.webmanifest",
  "./apk-version.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(
        SHELL.map((u) => cache.add(new URL(u, self.location.href).href)),
      ))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith("readmei-") && k !== CACHE)
          .map((k) => caches.delete(k)),
      ))
      .then(() => self.clients.claim()),
  );
});

/* 整合者若改做「有新版本，重新整理」提示：頁面 postMessage
   { type: "SKIP_WAITING" } 即可讓等待中的新 SW 立即接管。 */
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_vercel/")) return;
  // 回饋 API 不進快取：config／送出結果必須即時，離線時由表單退回郵件備援。
  if (url.pathname.startsWith("/api/")) return;
  // APK 殼版號設定不進快取：殼更新通知要讀到最新 latestShellVersion。
  if (url.pathname.endsWith("/apk-version.json")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request, { cache: "reload" })
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE)
              .then((cache) => cache.put("./index.html", copy))
              .catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match("./index.html")
          .then((hit) => hit || caches.match("./"))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((hit) => {
      const network = fetch(request, { cache: "reload" })
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE)
              .then((cache) => cache.put(request, copy))
              .catch(() => {});
          }
          return res;
        })
        .catch(() => hit);
      return hit || network;
    }),
  );
});
