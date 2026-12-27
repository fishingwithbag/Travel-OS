# 建立者設定一次，旅伴只需登入

網站建立者管理 GitHub 部署、Firebase 專案、Authentication 使用者及選配 Google 服務。受邀旅伴不需要 GitHub、Google Cloud 或 Firebase Console 帳號，也不需要選擇 Firebase 方案。

## 建立者首次發布

1. 依[自行部署指南](SELF_HOSTING.zh-TW.md)部署自己的網站，完成六步設定精靈並通過登入與本人範圍讀寫驗證。
2. 在完成畫面按「匯出網站連線設定」，下載 `site-config.json`。若有使用 Google 搜尋／估算，先確認已套用正確且限制網站及 API 的 Browser Key，再匯出。
3. 在自己的 GitHub repository 開啟 **Settings → Secrets and variables → Actions → New repository secret**。名稱填 `TRAVEL_OS_SITE_CONFIG`，內容貼上下載檔案的完整 JSON，再儲存。參考 [GitHub 官方說明](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)。
4. 到 **Actions → Deploy GitHub Pages → Run workflow**，選擇首次部署的同一分支（目前候選版為 `feature/release-readiness`），等待部署成功。建置會驗證設定並將允許的欄位放入網站部署產物，不會寫入 Git 原始碼或 commit。
5. 用乾淨瀏覽器開啟網站的一般網址，應直接看到「登入 Travel OS」，只有網站 Email 與密碼。若仍顯示六步精靈，確認網址沒有 `?setup=operator`，再核對 secret 名稱、最近成功部署的分支，以及建置紀錄是否顯示 `Validated operator-provided website connection settings.`。旅伴無須自行補貼設定。
6. 建立者在同一 Firebase 專案的 Authentication 準備旅伴登入帳號。旅伴登入後私下提供 UID，由旅程 owner 依[共用旅程指南](COLLABORATION.zh-TW.md)授予 editor／viewer 權限。

這項設定不會建立 Firebase 專案、使用者、資料庫或 Rules；這些仍由建立者一次準備。訪客也不會自動取得旅程權限。未獲授權的人不能靠知道設定檔讀寫旅程。

## 設定檔內容與保護

只接受 `schemaVersion: 1`、`firebase`（公開 Firebase Web config）及選填 `googleMapsKey`。禁止密碼、service account、私鑰、登入 token 或 server secret；不包含旅程或成員資料。

**網站中的 Web config 與 Browser Key 可被訪客讀取。** Actions secret 用於避免把專案設定放入公開 Git 歷史，不會把瀏覽器設定變成伺服器秘密。資料由 Authentication、Realtime Database Rules 與 membership 保護；Google Key 必須限制網站來源與 API。參考 [Firebase 公開設定說明](https://firebase.google.com/docs/projects/api-keys)及 [Google Key 保護指引](https://developers.google.com/maps/api-security-best-practices)。

不要把個人密碼、Admin SDK JSON 或完整私人備份放進 Actions secret。設定檔失效時會阻止雲端登入並顯示聯絡建立者的提示，仍保留本機體驗；不會偷偷改用瀏覽器記住的其他專案。

## 維護與其他部署方式

- 維護設定精靈：開啟自己網站的 `?setup=operator`。這只是顯示維護介面，不會授予資料權限，仍須登入與通過 Rules。
- 修改設定：重新驗證、匯出、更新同名 Actions secret 並重新部署。切換專案不會搬移 Authentication 帳號、旅程或 Rules，須另行準備與驗證。
- 自行使用其他靜態主機：把驗證後的設定檔放在網站根目錄的 `site-config.json`（repo 子路徑也要放在該子路徑）；本機開發可放 `public/site-config.json`。此檔案已被 `.gitignore` 排除。
- 不發布設定檔時，網站保留建立者的六步精靈；官方公開體驗站一律只提供本機模式，不載入個人專案設定。
- 網站不保存旅伴密碼；重新載入後需重新登入。忘記密碼或尚未取得帳號時，聯絡網站建立者。

## 驗證範圍

2026-11-07 在[獨立 Pages 驗收站](VERIFICATION_HOSTED_CLOUD_2026-11-07.zh-TW.md)完成建立者驗證、設定匯出與重新部署。旅伴只用網站帳密登入，讀回共享旅程並保留唯讀權限。2026-11-09 [重新登入讀回](VERIFICATION_CLOUD_READBACK_2026-11-09.zh-TW.md)確認自建旅程與還原副本皆保留。

另見[登入畫面驗證](VERIFICATION_ONBOARDING_2026-11-05.zh-TW.md)、[首次部署](VERIFICATION_DEPLOYMENT_2026-11-06.zh-TW.md)及[三角色權限報告](VERIFICATION_AUTHORIZATION_2026-11-06.zh-TW.md)。Google 站內服務、跨專案切換、實體裝置及正式部署的剩餘驗收請見[發布清單](RELEASE_ACCEPTANCE.zh-TW.md)。
