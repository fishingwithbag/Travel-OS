# Changelog

本專案採用語意化版本。各版本的使用方式、資料格式變更與升級步驟記錄於此。

## [1.0.0](https://github.com/fishingwithbag/Travel-OS/releases/tag/v1.0.0) · 正式開源首發版 · 2026-12-28

Travel OS 首個正式版採用 [MIT 授權](LICENSE)。[打開體驗站](https://fishingwithbag.github.io/Travel-OS/)即可試排一天，免登入也能使用。

- **自駕與行程**　從每日行程開啟景點、主要或備用停車場的導航。多台車可分組安排租車和停車，也可管理跨時區航班、住宿、收藏景點與分幣別支出。
- **保存與共編**　體驗站的資料只存在目前瀏覽器，請在換裝置前匯出完整備份。要與旅伴共編，可[自架網站](docs/SELF_HOSTING.zh-TW.md)並連接自己的 Firebase，按旅程授予編輯或檢視權限。
- **從測試版升級**　v1.0.0 沿用 v0.1.0-beta.3 的功能、資料格式和 Firebase Rules，更新網站版本標示與文件，新增版本一致性測試。更早的雲端儲存格式需先備份，再依[升級指南](docs/STORAGE_MIGRATION.zh-TW.md)更新網站和 Rules。
- **選配服務**　部分 Pages 部署的 Google 地點搜尋和路程估算曾遭拒。可手填地點與交通時間，照常開啟 Google Maps 外部導航。詳見[已知問題](docs/GOOGLE_CLOUD_SETUP.zh-TW.md)。

[與上一版比較](https://github.com/fishingwithbag/Travel-OS/compare/v0.1.0-beta.3...v1.0.0) · [驗收範圍](docs/RELEASE_ACCEPTANCE.zh-TW.md)

## 0.1.0-beta.3 · Public Beta · 2026-12-28

- [公開體驗站](https://fishingwithbag.github.io/Travel-OS/)免登入即可規劃旅程、收藏景點、安排主備停車和分幣別記帳。資料留在瀏覽器，換裝置前請下載完整備份。
- 離線重開只讀取本站目前版本的快取，避免升級後讀回舊首頁。官方部署會排除自架站連線設定。
- [自架站](docs/SELF_HOSTING.zh-TW.md)由建立者設定一次，旅伴以網站帳號登入。**舊版雲端使用者請先備份**，同步更新網站與 Firebase Rules，再按[升級指南](docs/STORAGE_MIGRATION.zh-TW.md)逐趟升級。瀏覽器本機資料不需遷移。
- **已知問題**　選配的 Google 站內搜尋和交通估算在部分 Pages 部署可能遭拒。可略過設定，以手動輸入和 Google Maps 外部導航繼續。

### 估算與重試

- 路程估算遇到服務錯誤時停用「估算剩餘路段」，避免再按一次就把下一段送出。服務恢復後可清除估算重試，手動時間會保留。拒絕存取的提示不再混入逾時與額度訊息。

### 設定與帳號切換

- 更新 Vite、websocket-driver 及 websocket-extensions，修正依賴稽核失敗。固定 Rules 生成檔使用 LF，避免 Windows 新簽出時出現誤報。
- 修正首頁「新增地點」無反應。剛登入且尚無旅程的旅伴也能複製 UID，供旅程擁有者授權。
- 切換或登出時，使舊的讀寫及登入結果失效，清除前一個帳號的驗證摘要。新增兩個 Emulator 專案的往返測試與多人群組移轉衝突測試。
- Google 錯誤提示只保留可識別的標準碼及手動操作指引。獨立驗收站仍遭拒絕，尚未完成線上搜尋與估算驗收。

### Added

- 正式接入完整不可變旅程版本及原子清除上一版，阻止局部刪除群組造成孤立行程／停車參照。舊旅程由 owner 下載完整備份並預覽後確認遷移；失敗原子保留舊資料，支援還原為新旅程。設定精靈診斷檢查目前 Rules 格式。

- UID 成員管理、editor／viewer 角色、旅程即時訂閱、撤權清除與離線狀態。同一 Firebase 專案的不同帳號可共用旅程。
- 旅程專屬景點庫、地區／類別／子類別搜尋、收藏／取消收藏及加入每日行程。
- 任意群組的租車預訂與獨立取還車安排；住宿預訂、房型／人數、入住／退房安排。
- 獨立費用 CRUD、付款人、分類與人數分攤，餘額按整數最小單位列出，不混加幣別。
- 雲端備份可逐趟還原為新 ID，由目前帳號擁有。保留既有旅程，略過來源 membership。
- 每日行程加入「下一個安排」摘要，直接顯示備註、主要／備用停車場及各自的 Google Maps 導航；完整時間軸也顯示這些資訊。
- 行程可選填目的地 Google Maps 連結與停車資訊。沒有連結時以地址或名稱搜尋；地圖外部導航不需 API Key。
- 選配 Google Places 站內搜尋與 Routes 交通時間／距離估算；共用受限瀏覽器 Key，失敗時保留手動資料與外部導航。

### Changed

- 一般行程時長與重疊改依旅程 IANA 時區計算實際經過分鐘。跨越夏令時間時同時顯示實際分鐘與鐘面分鐘；輸入不存在或重複的當地時刻時不猜測偏移量，而是在行程卡明確要求修正。航班仍依各自起降時區呈現。
- Realtime Database Rules 改由結構化來源產生，並將同一資料型別的純量欄位驗證合併到 `$field` 白名單規則。Firebase Console 自動排版後由約 503 行降至 160 行；日期、時間、金額、地圖網址、停車、角色與跨旅程隔離仍完整驗證。`npm run check` 會限制 Console 版本不得超過 200 行，Rules Emulator 測試則防止權限或欄位驗證被放寬。
- Firebase 設定新增明確的「登出並清除 Firebase 設定」；會先安全切回本機 IndexedDB、停止即時訂閱並登出 Auth，再移除這台裝置記住的 Web config 與精靈欄位，不刪除雲端旅程。單純切換到本機模式則保留設定，避免兩種操作混淆。
- 完整移植原站 `travel-os.css`，並依原版 DOM 重構旅程首頁、每日行程、景點收藏與行程管理；恢復手機底部導覽／桌面 92px 側欄、原版深淺色票、頂列、卡片、留白、響應式斷點與彩色 Google Maps、編輯、收藏、停車、設定及主題 SVG 圖示。通用版仍使用去個人化資料模型。
- 修正移植後的景點工具列與行程管理版面：景點搜尋、三組篩選、地區標籤、新增列、筆數及排序恢復原版層級；行程管理改回原版收合列，避免功能區塊預設全部展開造成過大間距。切換檢視不再把標題強制聚焦而顯示白色外框。
- 每日行程右側工具恢復原版順序、五個操作入口與三欄統計；行程數、行程時數及費用只計算目前日期與目前群組。恢復「清空這天」確認流程，並修正左側群組按鈕誤開管理視窗的問題：每日行程負責篩選，共享安排會保留；群組改名／刪除集中在行程管理。
- 修正「下一站」標題重複、切換檢視保留舊捲動位置、停車資訊在時間軸被拉成過大直欄，以及「加入航班」未預先選取航班類型。
- 移除安全測試留下的 HTML 標記文字。使用者備註仍一律以純文字逸出呈現，避免把資料當成 HTML 執行。
- Firebase config 欄位改為輸入時立即重驗。誤貼 Realtime Database Rules 時會撤銷舊成功預覽、阻止進入下一步，並指向 Firebase Web config 的正確複製位置。
- 成員管理只允許原 ownerId；禁止第二個 owner、原擁有者降權或移除。遠端更新保留草稿，切換專案停止訂閱並隔離晚到寫入結果。
- 完整備份保留景點／收藏、租車、住宿與獨立費用；分享副本移除這些私人資料。
- 修正本機還原在寫入完成後讀取失效事件參照，導致錯報失敗且視窗未關閉的問題。
- Google Places／自動交通功能已恢復，設定精靈說明 Firebase Spark 與選配 Google Cloud 專案的邊界；天氣依產品決定移除。
- Firebase 設定精靈不再假設 `firebaseConfig` 一定包含 `databaseURL`。使用者可從 Realtime Database「資料」頁籤另外複製資料庫網址，Travel OS 會自動合併並驗證；Firebase 操作路徑同步改為繁體中文介面名稱。
- 瀏覽器本機資料改依部署路徑隔離。同一個 `username.github.io` 底下的不同 Travel OS repository，不再共用 IndexedDB 旅程、Firebase 設定、onboarding 狀態或主題。舊版未分路徑的共用資料不自動搬移，避免再次跨 repository 混用。
- 設定精靈六段式流程：網站 → Firebase → Google 地圖 → 登入 → 驗證 → 完成；Step 3 保留免 Key 外部導航，也可設定 Places／Routes 使用的受限 Browser Key。
- Firebase 精靈引導建立者設定 Email/Password、Realtime Database Locked mode 與 Travel OS Rules，提供 Rules 複製與 `firebaseConfig` 解析預覽。
- Google Maps 外部 URL 免 Key。站內 Places／Routes 可沿用建立者已啟用對應服務的專案，由建立者管理網站和 API 限制及計費。
- Self-host 第一次使用改以 Firebase 雲端同步為 onboarding 主流程，本機 IndexedDB 保留為 Demo／離線／fallback。
- Step 5 在使用者自己的 UID 範圍測試 Firebase 寫入、讀取與刪除；成功後才記住公開 Web config。Firebase Auth 改為僅記憶體登入。
- 密碼與 Server Key 永不保存。選配 Browser Key 預設只留在記憶體，使用者可明確選擇記住此裝置，並必須設定網站與 API 限制。
- Firebase Rules deploy 新增本機明確 target 與 predeploy boundary guard；OpenSource 不再允許從登入帳號或其他 repository 的 Firebase project 推測 production 部署目標。

## 0.1.0-beta.2 - 2026-09-21

### Security

- 官方公開體驗站改為僅限本機模式，停用 Firebase、Google key 與帳密輸入。
- 進入公開體驗站時清除舊版可能記住的雲端連線設定。
- 雲端模式改由使用者自行部署的網站副本啟用，並補充前端託管信任邊界。

## 0.1.0-beta.1 - 2026-09-20

### Added

- IndexedDB local-first 多旅程規劃器。
- 動態日期、同行群組、跨時區手動航班與多幣別摘要。
- 網站內 Firebase Web config 設定、Email/Password 登入與診斷讀寫。
- Realtime Database owner／editor／viewer Rules 與 Emulator 測試。
- 選配 Google Maps browser key，以及無 key 的地圖連結降級。
- 私人備份、分享副本、匯入預覽、離線 app shell 與 GitHub Pages 相對路徑建置。
