# pixel-peel 專案規則

此為獨立的 GitHub Pages Web App（`C:\projects\webApp\pixel-peel`）。先讀 `../webapp-kit/AGENTS.md`、`../webapp-kit/docs/TASTE.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。使用繁體中文（台灣）。

- 每次開工先依序讀 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（第一、二層必讀，不擅改真人原話與憲法）、`docs/RIGHTS.md` 與 Git 狀態。
- App 交付內容修改後執行 `node tools/prepare-preview.mjs` 重建 `offline.html`，並執行 `node --test tools/verify.mjs`、產品自測、`node ../webapp-kit/tools/stability-lint.mjs pixel-peel` 與 `node ../webapp-kit/tools/stability-smoke.mjs pixel-peel`。
- 版號格式：`v001`（Beta 期顯示 `v001 · Beta`，公開目錄加 `Beta` 標籤）；轉正前須通過 `../webapp-kit/docs/PERSONA-QA.md` 畢業考。
- 100% 純靜態離線可用，零外部 CDN，純 WebAudio 合成音效；GoatCounter 統計僅限 `https://peterkuo.github.io/pixel-peel/` 正式站頂層連線瀏覽。
- 歷史版本與離線單檔保留 `feedback` 連結白名單（`https://peterkuo.github.io/webApps/feedback/`），其餘外部連結一律禁止。

## 本專案特有設計決策

- **投影舞台優先**：預設深色霧面高對比 `#141619` 舞台配色（可於「`?`」切換暖白亮色），禁用浮誇霓虹與廉價 emoji 圖示，全部採用統一線條感 SVG。
- **字體數值防抖**：顯影百分比、倒數倍率、分數與題號全部採用 `font-variant-numeric: tabular-nums` 等寬排版。
- **雙語題庫**：完整內建繁中 125 題 + 英文 125 題（5 大分類各 25 題）及自訂題庫（`localStorage` 僅存本機）。
- **單手／控場雙棲**：桌機支援完整鍵盤控場（`Space / Enter / N / R / 1–4 / ?`），手機保留 ≥ 44px 大按鈕觸控目標且零水平溢位。
