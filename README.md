# 記憶小島｜失智評估與復能

互動式失智症衛教、認知觀察、復能活動與 AI 衛教平台。前端使用原生 HTML/CSS/JavaScript；AI 對話由可選的 Node.js 後端代理，API 金鑰不放在瀏覽器端。

## 功能
- 記憶小島互動地圖、站點切換、地圖導覽、聚焦模式與鍵盤探索
- 認知變化觀察、日常生活功能觀察、認知互動練習
- 復能活動卡片與活動步驟
- 照顧者支持衛教
- AI 衛教聊天介面：未設定後端時使用示範回覆；連接後端後呼叫 OpenAI API

## 本機啟動（含 AI 後端）
需求：Node.js 18 或更新版本。

```bash
npm install
cp .env.example .env
# 編輯 .env，填入 OPENAI_API_KEY
npm start
```

開啟 http://localhost:3000

## 部署方式

### A. GitHub Pages（純前端）
1. 將 `index.html`、`styles.css`、`app.js` 推送到 GitHub repository。
2. Repository → Settings → Pages。
3. 選擇部署分支與根目錄。
4. GitHub Pages 可提供互動地圖、示範評估及復能內容。
5. GitHub Pages 是靜態主機，不能直接執行 `server.js`；AI 對話會退回示範回覆。

### B. 完整 AI 版本（建議）
將整個專案部署到支援 Node.js 的主機（例如 Render、Railway 或自有 VPS）：
1. 將整個資料夾推送到 GitHub。
2. 建立 Web Service，Build Command：`npm install`，Start Command：`npm start`。
3. 在主機環境變數設定 `OPENAI_API_KEY` 及（可選）`OPENAI_MODEL`。
4. 部署完成後，以服務網址開啟網站。

若希望前端放 GitHub Pages、AI 後端放另一個網域，請在 `app.js` 的 `window.MEMORY_ISLAND_CONFIG?.apiEndpoint` 設定完整 API URL，並在後端加入正確 CORS 設定。不要把 API 金鑰放入 `app.js`、HTML 或 GitHub Pages。

## 重要醫療與隱私聲明
- 本專案為互動衛教及教學原型，不是醫療器材、診斷工具或正式量表。
- AD8 標籤下的題目為自編示範觀察題，並非正式 AD8 題目；不可將結果解讀為 AD8 分數。
- 「認知小練習」不是 Mini-Cog 正式施測；日常功能觀察亦非 Barthel Index 或 Lawton IADL 正式量表。
- 正式量表需確認授權、翻譯版本、施測資格與標準流程。
- 目前評估回答只在頁面記憶體中運算，不寫入資料庫；重新整理即清除。
- 上線前應完成個資告知、同意流程、資料保存政策、存取控管、資安測試及臨床專家審查。
- AI 回答僅供一般衛教參考，不能代替醫師、藥師、護理師或治療師的專業判斷。

## 專案結構
- `index.html`：頁面結構與各功能區塊
- `styles.css`：響應式視覺與島嶼地圖
- `app.js`：互動、評估、活動與 AI 呼叫
- `server.js`：可選 AI API 代理
- `.env.example`：環境變數範例
