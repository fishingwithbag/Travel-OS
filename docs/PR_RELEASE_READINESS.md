## 繁體中文

**Public Beta 0.1.0-beta.3**　 Travel OS 支援任意目的地、跨年與跨時區行程、群組停車、景點收藏、住宿、租車、分幣別費用和備份。網站建立者完成精靈並[發布網站連線設定](SITE_CONNECTION.zh-TW.md)，旅伴以網站帳號登入，由旅程擁有者授權。官方體驗站只提供本機模式。

### 2026-12-27 至 12-28 進度

- 修正依賴稽核、Windows 規則檔換行、首頁新增地點、首次登入複製 UID，以及取消登入與專案切換後的舊資料回寫問題。
- [程式版 `1ce2992` 的 CI](https://github.com/fishingwithbag/Travel-OS/actions/runs/52244485232) 通過 194 項一般測試、43 項 Rules／SDK Emulator 測試、建置和依賴稽核。修正離線時讀回舊版快取的問題，官方體驗站部署排除自架設定。
- 本機通過群組復原、2 → 1 → 0 移轉、兩趟旅程切換、十站路線分段、備份與兩路徑停服重整。雙專案往返以 Emulator 驗證。11 月已完成實際[旅伴登入](VERIFICATION_HOSTED_CLOUD_2026-11-07.zh-TW.md)、[雲端還原讀回](VERIFICATION_CLOUD_READBACK_2026-11-09.zh-TW.md)及[三角色權限驗證](VERIFICATION_AUTHORIZATION_2026-11-06.zh-TW.md)，含 13 次越權拒絕。

**選配已知問題**　部分 Pages 部署的 Google 搜尋和估算曾遭拒，保留手動輸入及外部導航。此問題不阻擋 Public Beta。[後續驗收](RELEASE_ACCEPTANCE.zh-TW.md)涵蓋實體手機、跨裝置協作、雲端群組移轉和真實雙專案切換。既有自架站請先備份，再依[升級指南](STORAGE_MIGRATION.zh-TW.md)更新網站和 Rules。#2 的 `f27d238` 已包含於本分支。

## English

**Public Beta 0.1.0-beta.3** Travel OS supports flexible destinations, time zones, group parking, saved places, lodging, rentals, expenses by currency and backups. Operators [publish the website configuration](SITE_CONNECTION.zh-TW.md) once. Travelers sign in with individual accounts and receive trip-level permissions. The public demo stores trips in the current browser using IndexedDB.

### December 27–28, 2026

- Updated three locked dependencies and fixed generated Rules line endings on Windows. Restored the dashboard place form, exposed UID copying for travelers with no trips and isolated canceled sign-ins and late operations after a project switch.
- [CI for `1ce2992`](https://github.com/fishingwithbag/Travel-OS/actions/runs/52244485232) passed 194 general tests, 43 Rules and SDK emulator tests, build and audit. Offline requests now use the current build’s cache. The demo deployment excludes operator configuration.
- Local browser checks covered recovery, group transfers from two to one to zero, switching trips, ten-stop routing, backup and offline reloads at two paths. Two database emulator projects passed the round trip. November checks covered live traveler sign-in, cloud restore and readback, and three roles with 13 unauthorized requests denied.

**Known issue**　Optional Google search and route estimates were denied on a Pages deployment. Manual input and external navigation remain available. This issue does not block the public beta. [Follow-up checks](RELEASE_ACCEPTANCE.zh-TW.md) cover physical phones, cross-device editing, cloud group transfers and two live projects. Existing operators should back up trips and [update the site and Rules together](STORAGE_MIGRATION.zh-TW.md). This branch includes `f27d238` from #2.
