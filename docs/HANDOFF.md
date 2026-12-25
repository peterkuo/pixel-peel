# pixel-peel 接手紀錄

## 目標與使用情境
- B 級投影幕與聚會專用色塊漸顯猜詞大戰（Pixel Peel｜像素剝離）。
- 100% 純靜態離線可用、大字高對比、無需帳號與外部 CDN，支援 2～4 隊現場搶答計分與自訂內部梗題庫。

## 施工前查核與適用條件
- 查核日期：2026-12-25
- 規範依據：`webapp-kit/AGENTS.md`、`docs/TASTE.md`、`publishing.md`、`docs/LOCKING.md`
- 主要裝置：全裝置（投影桌機鍵盤控場＋手機直式控場皆支援）。
- 公開範圍：公開 GitHub Pages（`https://peterkuo.github.io/pixel-peel/`），標記 `v001 · Beta`。
- 統計：`taione.goatcounter.com`，限定正式站 `/pixel-peel/` 及 `/pixel-peel/index.html`。
- 分享按鈕（R053）：屬派對互動／可客製題庫型工具，置於主頁頂列。

## 檔案分工、資料保存、版本與快取機制
- 核心檔案：`index.html`、`style.css`、`locales.js`、`word-packs.js`、`app.js`、`site.js`、`download.js`、`versions.js`、`sw.js`、`version.js`、`manifest.webmanifest`、`offline.html`。
- 儲存鍵：`pixel-peel:v1:state`（僅使用 `localStorage.getItem` / `setItem`，支援損毀 JSON 自癒）。
- 離線單檔：`node tools/offline.mjs` 產出 `offline.html`（含完整 MIT LICENSE、無統計與 Service Worker、保留 feedback 連結）。
- 歷史版本：首版 `history/index.json` 為 `[]`。

## 預覽與驗證狀態
- 版號：`v001 · Beta`（待後續實測與發布更新提交雜湊與正式站驗證結果）。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/prepare-preview.mjs
node tools/preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs pixel-peel
node ../webapp-kit/tools/stability-smoke.mjs pixel-peel
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/pixel-peel`（`main` 分支）
- 正式網址：`https://peterkuo.github.io/pixel-peel/`
- 發布狀態：進行中（待更新）

## 已知限制與下一步
- Beta 期僅提供完整 `zh-TW` 與 `en` 雙語遊戲介面及題庫，其餘 16 語系提供完整系統外殼與公開目錄當地名稱。
- 轉正（移除 `Beta` 標記）前須通過 `webapp-kit/docs/PERSONA-QA.md` 5 角色黑盒假人驗貨。
