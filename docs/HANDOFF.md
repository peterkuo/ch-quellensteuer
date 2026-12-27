# ch-quellensteuer 接手紀錄

## 專案定位與地區標記
- **產品名稱**：CH Quellensteuer Estimator（中文：瑞士預扣稅與普通報稅門檻）
- **Slug / Repo**：`ch-quellensteuer` / `peterkuo/ch-quellensteuer`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`CH`**（Switzerland），公開清單 `webApps` 投遞標記為 **`data-region="CH"`**。
- **語系政策**：依規格與 `webapp-kit/languages.md`（Beta 期），產品內文 UI 支援 `de` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附瑞士地區標示。
- **目前版本**：**`v001 · Beta`**（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，保留 `#moreApps`（`https://peterkuo.github.io/webApps/`，僅放「？」彈窗底部）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-quellensteuer --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-quellensteuer
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機 Git**：已初始化獨立儲存庫（分支 `main`），已完成乾淨本機 `git commit`。
- **GH 發布狀態**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依單線解耦規範，本對話未執行 `gh repo create`、`git push` 或呼叫 `gh-throttle.mjs`）。
- **預期正式網址**：`https://peterkuo.github.io/ch-quellensteuer/`（公開 GitHub Pages，`main` `/` 根目錄部署，HTTPS 強制，公開清單標記 `data-region="CH"` 與 `Beta` 標籤）。
- **Local 測試清單**：已透過 `catalog.mjs --add ch-quellensteuer "CH Quellensteuer Estimator"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 6 邦排序、A/B/C/H 稅率代碼、子女／教會稅、年化與 CHF 120,000 NOV 門檻邊界、`(A)` 類 `de`+`en` 語系回退、18 語 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-quellensteuer --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-quellensteuer`：PASS（5/5 gates，已於併發保護下執行並立即釋放槽位）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、邦別與稅率代碼切換、半年薪資年化觸發 NOV、`de` 切換、Reset + Undo、`?` 彈窗與 `#moreApps`、`file://offline.html`）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據：2025–2026 ESTV／各邦代表性 Quellensteuer 稅率曲線（ZH、GE、ZG、BS、BE、VD）、Tarif A/B/C/H 與子女／教會稅調整（日內瓦 GE 不含強制扣繳教會稅），以及聯邦 Art. 89 DBG CHF 120,000 強制後續普通申報（NOV）門檻與次年 3 月 31 日申報期限。

## 已知限制與下一步
- 本試算採用各邦代表性累進稅率曲線，非逐元（per-CHF bracket）完整 ESTV 原始表，實際每月扣繳額以雇主薪資單與各邦稅務局公告為準。
- **下一步**：由常駐「GH 發布員」依序完成建倉、推送、啟用 Pages、線上驗收與投遞 `directory-queue`（帶 `data-region="CH"` 與 `Beta` 標籤）。待日後轉正（移除 `Beta`）前補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T22:28:32.238Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ch-quellensteuer（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ch-quellensteuer/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ch-quellensteuer --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
