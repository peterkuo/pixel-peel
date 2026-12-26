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
- 版號：`v002 · Beta`（依 `docs/REVIEW.md` 完成 Top 3 與關鍵 Bug 修繕）。
- **v002 修繕摘要**：
  1. **消除待命期剪影劇透**：`renderCanvas()` 於 `state.phase === 'ready'` 統一以 `pal.tileBase` 簾幕覆蓋，進入 `peeling` 後才呈現四階筆畫密度色塊。
  2. **修復 `Enter` 焦點劫持與雙「下一題」冗餘**：移除遊玩中 `Enter` 被 `<button>` 焦點攔截的限制（`revealAnswer()` 並防重複觸發）；進入 `revealed` 後隱藏 `#btnNext` 並重排 `.controls-dock`，僅保留主按鈕「下一題（Space）」。
  3. **Top Layer Toast（R098）與自訂題庫儲存流程**：`#toast` 升級為 `popover="manual"` Top Layer 顯示，點擊 `#btnSaveCustom` 儲存成功後自動關閉 `#helpDialog`。
  4. **全題庫混抽（125 題）＋ 有意義分享（R053）**：`#packGrid` 置頂新增「全題庫混抽」模式（開啟分類提示時動態顯示當前題目所屬主題）；`#btnShare` 支援自訂題庫 `#deck=` URL Hash 匯入／分享，以及計分後複製本場即時戰報。
  5. **計分復原（R099）、熱區與投影對比度（R100）與術語統一**：新增 `#btnUndoScore` 單鍵復原上一筆加／扣分、`#teamNamesGrid` 依 `teamCount` 動態顯示、`.icon-btn` / `.chip-btn` / `.score-btn-minus` / `.dlg-btn` 補齊至 44px、調亮暗色 `--ok` 與 `--ink-subtle` 對比度，並將「揭露速度／開始揭露」統一為「顯影速度／開始顯影」。
- 靜態與離線驗證：`node --test tools/verify.mjs` **19/19 PASS**（已重建 `offline.html`）。
- 穩定度靜態快篩：`stability-lint.mjs pixel-peel` **0 error / 0 warn**。
- 混沌煙霧測試：`stability-smoke.mjs pixel-peel` **5/5 gates PASS**。
- 正式站端點驗證：本機對 `peterkuo.github.io:443` 連線逾時（環境限制，與 `spot-report` 相同），待外部網路可連時補跑 `node tools/smoke.mjs --url https://peterkuo.github.io/pixel-peel/`。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/prepare-preview.mjs
node tools/preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs pixel-peel
node ../webapp-kit/tools/stability-smoke.mjs pixel-peel
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：<https://github.com/peterkuo/pixel-peel>（`main` 分支）
- 首次發布提交：`393984ad187ecaf2eec3ec11a19ff589c3374521`
- Pages 來源：`main` / `/`（`https_enforced: true`，建置狀態：`built`，更新時間：`2026-12-25T10:43:30Z`）
- 正式網址：<https://peterkuo.github.io/pixel-peel/>
- Local 清單：已以 `node tools/catalog.mjs --add pixel-peel "像素剝離"` 登記於 `catalog.local`（`--refresh` 因本機連外逾時或 4417 未開略過）。
- 公開目錄佇列：已投遞 `directory-queue.mjs`（`id: 38`，`status: pending`，`v001`）。

## 已知限制與下一步
- `.github/workflows/verify.yml` 因當前 GitHub OAuth Token 缺少 `workflow` scope 被遠端拒絕，已從首版移除；若後續補齊 `workflow` 權限可再加回 CI 工作流程。
- 本機對 `peterkuo.github.io:443` 連線逾時，尚未從本機完成 HTTPS `200` 實拉驗證（已確認 Pages API `built`）；另建議外部網路或手機實機驗證音效、全螢幕與 iOS 加入主畫面流程。
- Beta 期僅提供完整 `zh-TW` 與 `en` 雙語遊戲介面及題庫，其餘 16 語系提供完整系統外殼與公開目錄當地名稱。
- 轉正（移除 `Beta` 標記）前須通過 `webapp-kit/docs/PERSONA-QA.md` 5 角色黑盒假人驗貨。
