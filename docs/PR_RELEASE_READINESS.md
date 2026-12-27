## 繁體中文

**候選版驗收中，保留草稿。** Travel OS 支援任意目的地、跨年與跨時區行程、群組停車、景點收藏、住宿、租車、分幣別費用和備份。網站建立者完成精靈並[發布網站連線設定](SITE_CONNECTION.zh-TW.md)，旅伴以網站帳號登入，由旅程擁有者授權。官方體驗站只提供本機模式。

### 2026-12-27 至 12-28 進度

- 修正依賴稽核、Windows 規則檔換行、首頁新增地點、首次登入複製 UID，以及取消登入與專案切換後的舊資料回寫問題。
- [程式版 `8bb46db` 的 CI](https://github.com/fishingwithbag/Travel-OS/actions/runs/52134744094) 通過 191 項一般測試、43 項 Rules／SDK Emulator 測試、建置和依賴稽核。[獨立驗收站部署](https://github.com/fishingwithbag/travel-os-onboarding-acceptance-20261106/actions/runs/52134944315)成功。
- 本機通過群組復原、2 → 1 → 0 移轉、兩趟旅程切換、十站路線分段、備份與兩路徑停服重整。雙專案往返以 Emulator 驗證。11 月已完成實際[旅伴登入](VERIFICATION_HOSTED_CLOUD_2026-11-07.zh-TW.md)、[雲端還原讀回](VERIFICATION_CLOUD_READBACK_2026-11-09.zh-TW.md)及[三角色權限驗證](VERIFICATION_AUTHORIZATION_2026-11-06.zh-TW.md)，含 13 次越權拒絕。

**仍待處理**　Pages 搜尋遭拒，Routes 回傳 HTTP 403 和 `ACCESS_DENIED`，沒有指明觸發拒絕的條件。已在本機模擬驗證估算中止、防止重送、手動時間保留與重試。維持既有平台與金鑰限制，仍須釐清拒絕原因並驗證線上搜尋選取、開車與步行。另需完成雲端群組移轉、雙專案登入、跨裝置衝突、實體手機和正式部署驗收。[九項進度](VERIFICATION_2026-12-27.zh-TW.md)及 [A01–A18 清單](RELEASE_ACCEPTANCE.zh-TW.md)列出驗證範圍。#2 的 `f27d238` 已包含於本分支。

## English

**Draft pending release acceptance.** Travel OS supports flexible destinations, time zones, group parking, saved places, lodging, rentals, expenses by currency and backups. Operators [publish the website configuration](SITE_CONNECTION.zh-TW.md) once. Travelers sign in with individual accounts and receive trip-level permissions. The public demo uses local storage only.

### December 27–28, 2026

- Updated three locked dependencies and fixed generated Rules line endings on Windows. Restored the dashboard place form, exposed UID copying for travelers with no trips and isolated canceled sign-ins and late operations after a project switch.
- [Code CI for `8bb46db`](https://github.com/fishingwithbag/Travel-OS/actions/runs/52134744094) passed 191 general tests, 43 Rules and SDK emulator tests, build and audit. The [independent Pages deployment](https://github.com/fishingwithbag/travel-os-onboarding-acceptance-20261106/actions/runs/52134944315) succeeded.
- Local browser checks covered recovery, group transfers from two to one to zero, switching trips, ten-stop routing, backup and offline reloads at two paths. Two database emulator projects passed the round trip. November checks covered live traveler sign-in, cloud restore and readback, and three roles with 13 unauthorized requests denied.

**Open work**　Hosted Places search failed and Routes returned HTTP 403 with `ACCESS_DENIED`. The response did not identify which restriction applied. A local simulation verified that the batch stops, blocks repeat clicks, preserves manual times and supports retry after reset. Keep existing restrictions while investigating. Retest live search, selection, driving and walking. Live transfers, two real projects, cross-device conflicts, phone testing and final deployment checks remain open. See the [verification report](VERIFICATION_2026-12-27.zh-TW.md) and [acceptance checklist](RELEASE_ACCEPTANCE.zh-TW.md). This branch includes commit `f27d238` from #2.
