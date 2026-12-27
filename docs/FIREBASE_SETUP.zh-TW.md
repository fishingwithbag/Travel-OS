# Firebase 設定指南

這份文件假設你第一次使用 Firebase。請照順序操作，不要跳步。Travel OS 的 Firebase 只負責 Authentication、Realtime Database 與多人同步；目前的 Google Maps 外部導航不需要 Google Cloud project 或 API Key。

> 這份建立專案指南由**網站建立者**操作。建立者管理一個 Firebase 專案及其方案；受邀旅伴使用該專案內的 Authentication 帳號，不需要各自建立 Firebase、選擇 Spark 或設定計費。本次驗收沿用建立者現有的 Blaze／免費試用專案。

開始前，請先完成[GitHub Pages 自行部署](SELF_HOSTING.zh-TW.md)，並確認你已經能開啟自己的 Travel OS 網址。若還沒有 Google 帳戶，先依[Google 官方說明](https://support.google.com/accounts/answer/27441?hl=zh-hant)建立；Firebase 控制台使用 Google 帳戶登入。建立 Firebase project 時，Google Cloud project 也會一併建立，無需為目前的 Maps 外部導航再建立一個專案。[Firebase 官方專案說明](https://firebase.google.com/docs/projects/learn-more)

## 1. 建立 Firebase 專案

若已有自己管理的 Firebase 專案，可沿用並逐項核對以下設定，無須重建帳號或資料庫。先確認 Travel OS 使用的資料庫及 Rules 範圍，避免影響其他應用程式。

1. 開啟 [Firebase 控制台](https://console.firebase.google.com/)。
2. 按 **建立專案**。
3. 專案名稱可填 `My Travel OS`。
4. 若看到「Firebase 專案的 AI 輔助功能」，關閉 **啟用 Gemini in Firebase**，按「繼續」。下一頁關閉 **啟用這項專案的 Google Analytics 功能**，再按「建立專案」。這兩項都不是 Travel OS 必要功能。
5. 建立完成後會進入 **專案總覽**。

官方說明：[Firebase pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)

## 2. 註冊網頁應用程式

目的：讓 Firebase 知道「Travel OS 是一個 Web App」，並產生前端連線需要的 `firebaseConfig`。

1. 在 Firebase 控制台的 **專案總覽** 頁面，點 **`</>` 網頁** 圖示。
2. 如果專案已經有其他應用程式，改按 **新增應用程式 → 網頁**。
3. **應用程式暱稱**輸入 `Travel OS`。
4. 如果看到 Firebase Hosting 選項，不要勾。Travel OS 已經使用 GitHub Pages。
5. 按 **註冊應用程式**。
6. Firebase 會顯示一份 `firebaseConfig`。稍後會再回到「專案設定」複製；**不需要自己把 databaseURL 編輯進去**。

官方說明：[Add Firebase to your JavaScript project](https://firebase.google.com/docs/web/setup)

## 3. 啟用電子郵件／密碼 Authentication

Authentication 是「登入帳號管理」，不是 Google Cloud IAM。

1. Firebase 控制台左側進入 **Authentication（驗證）**。
2. 第一次使用時按 **開始使用**。
3. 切到 **登入方式**。
4. 點 **電子郵件地址/密碼**。
5. 將電子郵件地址／密碼登入設為 **啟用**。
6. 不需要啟用 **電子郵件連結**。
7. 按 **儲存**。

官方說明：[Password-based Authentication](https://firebase.google.com/docs/auth/web/password-auth)

## 4. 建立第一個登入帳號

Travel OS 目前不提供公開註冊，所以由 Firebase project 擁有者決定哪些帳號可以登入。

1. 留在 **Authentication（驗證）**。
2. 切到 **使用者**。
3. 按 **新增使用者**。
4. 電子郵件輸入你自己的 Email。
5. 設定一組密碼（Firebase 預設至少 6 字元；若你另外設定更嚴格 Password policy，請遵守該規則）。
6. 建立後記住這組 Email / Password；稍後會填到 Travel OS 設定精靈的「登入」步驟。

網站建立者在同一個「使用者」頁面為旅伴新增 Authentication 帳號，再由旅程 owner 在 Travel OS 指派 editor／viewer。旅伴不需 Firebase Console 或 Google Cloud IAM 管理權限；網站管理者與旅程 owner 是不同層級的身分。

## 5. 建立 Realtime Database

Realtime Database 是實際存放 Travel OS 雲端旅程的地方。

1. Firebase 控制台左側進入 **Realtime Database**。
2. 按 **建立資料庫**。
3. 選擇離主要使用者較近的資料庫位置。位置建立後不能直接更換，請先確認。
4. 起始安全規則請選 **鎖定模式**。
5. **不要選測試模式**。Firebase 官方說測試模式會允許公開讀寫。
6. 按 **完成**。

建立後，Realtime Database URL 會是：

```text
https://DATABASE_NAME.firebaseio.com
```

或：

```text
https://DATABASE_NAME.REGION.firebasedatabase.app
```

官方說明：[Realtime Database Web setup](https://firebase.google.com/docs/database/web/start)

## 6. 複製 Realtime Database URL

這個網址要**另外從 Realtime Database 頁面複製**，不要自己加進 `firebaseConfig`。

1. Firebase 控制台左側點 **Realtime Database**。
2. 切到上方 **資料** 頁籤。
3. 在資料區上方找到一串以 `https://` 開頭的網址，旁邊有連結圖示。
4. 複製這串網址，例如：

```text
https://my-travel-os-default-rtdb.firebaseio.com
```

5. **不要複製資料樹裡的 `/: null`**。那只是代表目前資料庫根節點沒有資料，不是網址的一部分。

Firebase 官方說，Realtime Database URL 可以直接在 Firebase 控制台的 Realtime Database 區域找到；`us-central1` 使用 `*.firebaseio.com`，其他區域使用 `*.REGION.firebasedatabase.app`。

## 7. 部署 Travel OS Realtime Database Rules

鎖定模式目前會拒絕所有網頁端讀寫，所以要換成 Travel OS 的 Rules。

以下操作會取代選定資料庫的整份 Rules。先核對專案 ID 和資料庫網址，備份原規則。若資料庫與其他應用程式共用，請先確認既有存取需求，避免直接覆蓋。

1. 回 Travel OS 設定精靈的 Firebase 頁。
2. 按 **複製 Travel OS Rules**。
3. 回 Firebase 控制台 → **Realtime Database**。
4. 切到 **規則** 頁籤。
5. 將編輯器裡原本內容全部選取並刪除。
6. 貼上剛才複製的 Travel OS Rules。
7. 按 **發布**。

這組 Rules 會以 Firebase Authentication 的 UID 與旅程 membership 控制 owner／editor／viewer，並驗證 Travel OS 資料格式。Firebase 官方說 Realtime Database Rules 會在 Firebase server 端對每次 read/write 強制執行。

官方說明：[Realtime Database Security](https://firebase.google.com/docs/database/security) · [Security Rules getting started](https://firebase.google.com/docs/database/security/get-started)

進階使用者若想用 CLI，可使用：

```bash
npm run firebase:rules:configure -- --project YOUR_PROJECT_ID
npm run firebase:rules:deploy
```

OpenSource repository 不會自行猜 Firebase project；Database deploy 會經過 deployment boundary guard。

## 8. 取得 firebaseConfig

現在回去取得 Travel OS 要使用的 Firebase Web config。**這份 config 沒有 databaseURL 也沒關係**，因為上一節已經另外取得 Realtime Database URL。

操作路徑：

```text
Firebase 控制台
→ 左上齒輪 ⚙
→ 專案設定
→ 一般
→ 往下找到「您的應用程式」
→ 點 Travel OS 網頁應用程式
→ SDK 設定與配置
→ 選「設定」
```

你會看到類似：

```js
const firebaseConfig = {
  apiKey: "...",
  authDomain: "my-travel-os.firebaseapp.com",
  projectId: "my-travel-os",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
```

請從：

```text
const firebaseConfig = {
```

一路複製到最後：

```text
};
```

不要複製 `npm install firebase`、`import ...` 等程式碼，也不要只複製 `apiKey`。**不要手動編輯 firebaseConfig，也不用加入 databaseURL。**

## 9. 貼回 Travel OS

1. 回到你自己的 Travel OS 網站。
2. 開啟設定精靈 → **Firebase**。
3. 找到 **把剛才複製的完整 firebaseConfig 貼在這裡**，貼上整段 `const firebaseConfig = { ... };`。
4. 找到下面的 **Realtime Database URL** 欄位，貼上第 6 節從 Realtime Database →「資料」頁籤複製的 HTTPS 網址。
5. Travel OS 會自動合併兩份設定。在「Firebase Web config 已辨識」預覽核對 Project ID、Auth Domain 與 Realtime Database URL，再按 **下一步**。若找不到完整 config，可清空貼上欄位，展開逐欄輸入。
6. Step 3 的站內 Google 搜尋和估算可略過。Step 4 使用第 4 節建立的帳密，Step 5 按「開始驗證」。
7. Step 6 顯示「雲端同步已啟用」後，按「匯出網站連線設定」，依[網站連線發布指南](SITE_CONNECTION.zh-TW.md)重新部署，讓旅伴直接登入。

## 10. 常見錯誤

- **缺少 Realtime Database URL**：Firebase 控制台 → Realtime Database →「資料」→ 複製頁面上方的 HTTPS 網址，再貼到 Travel OS 的 Realtime Database URL 欄位。
- **Email 或密碼不正確**：確認帳號存在於目前 Firebase 專案的 Authentication →「使用者」。
- **電子郵件地址/密碼尚未啟用**：Authentication →「登入方式」→「電子郵件地址/密碼」→ 啟用 → 儲存。
- **PERMISSION_DENIED / Rules 拒絕存取**：回精靈 Step 2 重新複製並發布目前版本 Travel OS Rules；Step 5 的儲存格式檢查會拒絕舊規則，不能只確認登入成功。不要使用公開讀寫規則。
- **舊旅程需要升級**：由擁有者在旅程上方下載備份、預覽修復並確認升級；請閱讀[升級與回復指南](STORAGE_MIGRATION.zh-TW.md)。
- **看到 Blaze / Billing**：這是網站建立者管理的專案方案，不是每位旅伴的方案。若沿用已設定的 Blaze／免費試用專案，可繼續驗證；請由建立者核對專案 ID 與服務設定。

外部導航無須額外設定。若要啟用站內搜尋與交通估算，請閱讀 [Google Maps 導航說明](GOOGLE_CLOUD_SETUP.zh-TW.md)。
