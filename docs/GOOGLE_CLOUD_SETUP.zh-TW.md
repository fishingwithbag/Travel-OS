# Google Maps 導航與站內功能

Travel OS 的基本導航透過 [Google Maps URL](https://developers.google.com/maps/documentation/urls/get-started) 開啟外部地圖網站。輸入景點名稱、地址或 Google Maps 分享連結後，可以從「下一個安排」或每日時間軸開啟目的地與停車場；這部分不需要 Google Cloud project、Billing 或 API Key。

站內景點搜尋與交通時間／距離估算是選用功能，需要 Maps JavaScript API、Places API (New)、Routes API 與受限瀏覽器 Key。由**網站建立者**管理服務專案，可以沿用 Firebase 所在的 Blaze／免費試用專案，不強制另建。受邀旅伴不需要各自建立 Google Cloud 或設定計費。若建立者選擇保留 Firebase Spark，才需另行安排 Maps 專案。

Google Cloud 免費試用有期限，不能當成永久零費用保證。不願連結任何帳單的使用者可略過站內功能；外部導航、手動地點與手動交通時間仍完整可用。

設定精靈 Step 3 可開啟「Google 功能設定」貼入瀏覽器 Key；也可以直接按「下一步」略過。Step 5 只測試 Firebase Authentication、目前 Rules 儲存格式，以及本人 UID 範圍內的 Realtime Database 寫入、讀取與刪除，不會把 Firebase 成功誤報成 Google 成功。

建立者在所選 Google Cloud project 啟用三項 API 後，建立 Browser Key，網站限制只允許自己的 GitHub Pages／自訂網域，API 限制只允許 Maps JavaScript API、Places API (New) 與 Routes API。Browser Key 可以在瀏覽器中被看見，不能當成私密憑證；限制與 quota 是必要防護，預算通知不會自動停止用量。Travel OS 不接收 Server Key、service account 或私鑰。

先確認你願意授權哪些網站。`https://你的帳號.github.io/*` 會涵蓋該主機名稱下的所有網站。[Google 的金鑰限制說明](https://developers.google.com/maps/api-security-best-practices#restricting-api-keys)提醒，多數瀏覽器會從跨站請求的 `Referer` 移除路徑。只允許特定 repository 路徑時，SDK 載入後仍可能無法搜尋或估算。排查期間保留現有網站和 API 限制，先核對這次請求的原因。

## 驗證與排錯

1. 在部署好的網站按「新增地點」，展開「用 Google 搜尋地點（選用）」，按「啟用地點搜尋」。搜尋並選取地點，確認預覽顯示地址與座標。按「使用此地點連結」，另填名稱並保存。
2. 在同一天安排兩個景點，讓路段的手動時間保持空白。展開「站內路程與時間估算」，按「估算剩餘路段」。分別測試開車和步行，核對時間與距離。手動填入的 0 分鐘也會優先採用。
3. 若出現 `PERMISSION_DENIED`，請建立者核對部署的專案、啟用的服務、網站與 API 限制及計費狀態。若出現 `RESOURCE_EXHAUSTED` 或 `OVER_QUERY_LIMIT`，先檢查配額和用量。無詳細錯誤時，保留草稿並用手動方式完成行程。請勿持續重試。
4. 仍不清楚原因時，建立者可在瀏覽器開發人員工具的 Network 中選擇失敗請求，查看 Status 和 Response 內的 `error.details[].reason`（若有）。回報只需操作、HTTP 狀態與遮敏後的原因碼。請勿公開 HAR、完整網址、回應全文、金鑰或登入資訊。

[Maps JavaScript API 錯誤物件](https://developers.google.com/maps/documentation/javascript/reference/errors)可提供標準碼。[Places 搜尋元件](https://developers.google.com/maps/documentation/javascript/reference/places-widget)的 `gmp-error` 事件可能沒有具體原因。可對照[Google Maps 平台指標](https://developers.google.com/maps/reporting-and-monitoring/reporting)的錯誤趨勢，單一請求的原因仍需由該次回應確認。
