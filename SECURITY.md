# Security Policy

## Supported versions

安全修正以[最新正式版](https://github.com/fishingwithbag/Travel-OS/releases/latest)與 `main` 分支為主。使用早期測試版的自架站，請先備份，再依[升級指南](docs/STORAGE_MIGRATION.zh-TW.md)檢查網站與資料庫規則。

## 回報漏洞

請使用 GitHub repository 的 **Security → Report a vulnerability** 私密回報功能。請勿在公開 Issue 放入漏洞細節、Firebase 設定、API key、旅程資料或可識別個人的備份。

回報請包含受影響版本、重現步驟、可能影響與建議修正。維護者確認前，請避免存取不屬於自己的資料。

## 安全邊界

- Firebase Web config 會在瀏覽器可見；它不能取代 Authentication、Database Rules 或配額限制。
- 外部導航使用免 Key 的 Maps URL。自架站的 Places 搜尋與 Routes 估算可使用建立者設定的受限 Browser Key。請只允許受信任的網站來源與必要 API，並檢查配額。禁止將 Server Key 放入前端。
- Travel OS 不需要且不接受 service account、Admin SDK 私鑰、OAuth client secret 或 server key。
- 官方公開體驗站只開放本機模式，不接受 Firebase config、Google API key 或帳號密碼；雲端模式只供自行部署版本使用。
- 建立者負責維護 Firebase Rules、Authentication 及選用服務的帳務。旅伴只需網站登入與旅程權限。透過 Actions 發布的網站連線設定會送達瀏覽器，只能包含公開 Web 設定。
- 回報 Google 錯誤時，請提供操作、瀏覽器版本及畫面上的標準錯誤碼。如需核對服務端原因，只提供遮敏後的狀態與 reason。請勿附上 HAR、含 Key 的網址、原始回應或身分驗證標頭。
- OpenSource repository 沒有 maintainer production Firebase target。Database Rules 部署必須先在本機明確核准 self-host 專案，並通過 `firebase.json` 的 predeploy boundary guard；不得從 Firebase 帳號中的既有 project 推測部署目標。
- 設定精靈的診斷成功不是完整安全稽核；Rules Emulator 測試才是 repository 的權限回歸檢查。
