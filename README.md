# Pixel Peel｜像素剝離

> **Live site / 正式網址**：<https://peterkuo.github.io/pixel-peel/>
> **App directory / 公開目錄**：<https://peterkuo.github.io/webApps/>
> **Status / 狀態**：`v001 · Beta`（MIT License · by TaiOne）

B 級投影幕與聚會專用**色塊漸顯猜詞大戰**！100% 純靜態離線可用、零廣告、零帳號、零外部 CDN，打開畫面 3 秒就能開局。

A projector-ready, 100% offline party guessing game where giant high-contrast words gradually peel out of coarse geometric mosaic blocks to an accelerating WebAudio suspense beat.

---

## 核心特色 / Features

- **3 秒開局**：內建 **5 大題庫**（華語經典歌名、台灣夜市美食、電影名片、成語俗諺、職場流行語；繁體中文 125 題 + 英文 125 題，共 **250 題**），並可在「`?`」貼上公司或朋友**自訂內部梗清單**（支援 `題目 | 提示` 格式，僅存本機）。
- **像素剝離顯影引擎**：HTML5 Canvas 將高對比大字題目打散成粗幾何色塊，依真實筆畫密度分層著色並隨機剝離。模糊期最容易喊出爆笑歪樓諧音！
- **WebAudio 懸疑加速節拍**：純程式合成低音木擊／電子脈衝（零外部音檔），隨顯影進度從約 1.1 Hz 加速至 4.5 Hz；另有定格提示音、揭曉重擊與加分音效。
- **導播控場與搶答計分**：
  - 按下「定格／搶答」立即凍結畫面並鎖定當前顯影百分比與獎勵倍率：`0–25% +5`｜`26–50% +3`｜`51–75% +2`｜`76–100% +1`。
  - 支援 **2～4 隊**大按鈕快速加分／`−1` 修正與自訂隊伍名稱。
  - 快捷鍵：`Space` 開始／定格／繼續 · `Enter` 揭曉正解 · `N` 下一題 · `R` 重播本題 · `1–4` 直接替對應隊伍加分 · `?` 說明與設定 · `Ctrl+S / ⌘S` 下載離線單檔。
- **高對比投影質感**：預設深色霧面投影舞台配色，可於「`?`」切換暖白高對比亮色主題。

---

## 離線與安裝 / Offline & Install

- **瀏覽器直接開啟**：每次連網開啟或重新整理會自動檢查新版。
- **iPhone / iPad**：Safari 點「分享」→「加入主畫面」→「加入」（獨立安裝版只在「`?`」手動按「檢查更新並安裝」時更新，絕不在遊戲中強制重載）。
- **Android**：Chrome 點「`⋮`」→「安裝」或「加到主畫面」。
- **單檔離線版**：按 `Ctrl+S / ⌘S` 或在「`?`」點擊「下載離線版 HTML」即可另存獨立 `pixel-peel.html`，斷網也能完整遊玩。

---

## 語言 / Languages

- 完整遊戲介面與雙語題庫：`繁體中文 (zh-TW)`、`English (en)`。
- 系統外殼（安裝說明、更新提示、歷史版本、分享與意見箱）與公開目錄名稱完整支援 18 語系。

---

## 隱私與統計 / Privacy & Analytics

- 自訂題庫、分數、隊名、主題與語言偏好**只儲存在本機瀏覽器 `localStorage`**，絕不上傳、不使用帳號。
- 正式站（`https://peterkuo.github.io/pixel-peel/`）頂層連線瀏覽時僅向 `taione.goatcounter.com` 送出一次無參數固定路徑計數（不含任何題目、分數、網址參數或離線使用）。

---

## 限制 / Known Limits

- 為 Beta 試作版（`v001 · Beta`）；完整 18 語系遊戲文案與題庫翻譯將於轉正式版前視需求擴充。
- iOS 靜音撥桿開啟時，WebAudio 音效可能會被系統靜音。

---

## 本機開發與驗證 / Development

```powershell
# 產生圖示（僅首次執行，已有客製圖示勿覆蓋）
node tools/icons.mjs

# 準備預覽版號並重建 offline.html
node tools/prepare-preview.mjs

# 本機預覽
node tools/preview.mjs

# 靜態與離線驗證
node --test tools/verify.mjs
```

---

## 授權 / License

[MIT License](./LICENSE) © 2026 TaiOne
