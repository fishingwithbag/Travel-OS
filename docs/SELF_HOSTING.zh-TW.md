# 自行部署 Travel OS

公開體驗站由 repository 維護者控制，因此只開放 IndexedDB 本機模式，不接受 Firebase config 或帳號密碼。Travel OS 雲端同步以「自己的網站 + 自己的 Firebase」為主軸；請先建立由自己控制的網站副本。

本文件由網站建立者操作。受邀旅伴使用建立者提供的網站與同一 Firebase 專案內的登入帳號，不需要各自建立 repository、Firebase 專案或計費帳戶。

## GitHub Pages

> [!IMPORTANT]
> 首次部署與後續發布網站連線設定都使用 `main`。[v1.0.0 正式版](https://github.com/fishingwithbag/Travel-OS/releases/tag/v1.0.0) 與 v0.1.0-beta.3 的資料格式及 Rules 相同。已有雲端旅程的建立者，請先讀[備份與升級指南](STORAGE_MIGRATION.zh-TW.md)。

1. 如果還沒有 GitHub 帳號，先依[GitHub 官方註冊說明](https://docs.github.com/en/account-and-profile/how-tos/account-management/creating-an-account-on-github)建立帳號並驗證電子郵件；未驗證信箱無法建立 repository。然後登入 GitHub，開啟 [Travel OS repository](https://github.com/fishingwithbag/Travel-OS)。
2. 在 repository 頁面按 **Use this template** → **Create a new repository**。
3. **Owner** 選你的 GitHub 帳號。
4. **Repository name** 輸入 `你想為此旅遊網頁命名的名稱`。若使用 GitHub Free，請選 **Public**。
5. 保留預設的 `main` 分支即可，按 **Create repository**。
6. 進入剛建立的 repository，點上方 **Settings**。
7. 在左側選單開啟 **Pages**。
8. 在 **Build and deployment** 的 **Source** 選 **GitHub Actions**。
9. 回 repository 上方 **Actions → Deploy GitHub Pages → Run workflow**，選 `main` 並執行。確認建置與部署都顯示成功。
10. 再回 **Settings → Pages**，點 **Visit site**。
11. 你的網址通常會是 `https://你的帳號.github.io/旅遊網頁命名的名稱/`。請確認設定精靈顯示的是你自己的網址。

這份副本使用你的 GitHub 帳號、網域與 Actions。依[部署流程](../.github/workflows/pages.yml)，推送到 `main` 會自動觸發部署。每次更新後請核對最後一次成功部署的分支與提交。

## 第一次啟動：先完成雲端同步設定

第一次開啟自己的網站副本時，Travel OS 會自動打開設定精靈。依序完成：

1. **網站**　確認目前網址是自己的 GitHub Pages 或自訂網域，勾選「我已經能在自己的網址正常開啟 Travel OS」。
2. **Firebase**　依[設定指南](FIREBASE_SETUP.zh-TW.md)準備 Web App、Email／密碼登入、使用者帳號、Realtime Database 與 Travel OS Rules。可沿用已有專案。分別貼上 Web `firebaseConfig` 與 Realtime Database「資料」頁籤的 URL，核對預覽。
3. **Google 地圖**　可按「下一步」略過。部分 Pages 部署的站內搜尋和估算請求曾遭拒絕，手填地點、交通時間及外部導航仍可用。需要選配功能時，請依[Google 功能指南](GOOGLE_CLOUD_SETUP.zh-TW.md)設定受限金鑰並實測。
4. **登入**　輸入第 2 步在 Firebase Authentication 建立的 Email 與密碼。
5. **驗證**　核對專案、資料庫與帳號，按「開始驗證」。網站會測試登入、本人 UID 範圍內的讀寫與刪除，以及目前儲存格式所需的 Rules。Google 服務需另行實測。
6. **完成**　看到「雲端同步已啟用」後，按「匯出網站連線設定」，依[網站連線發布指南](SITE_CONNECTION.zh-TW.md)設定 Actions secret 並重新部署。

只想試用或離線工作，可選「先使用本機模式」。之後從頁面上方「使用說明」重新開啟設定。尚未發布網站連線設定檔時，新裝置仍會看到六步精靈。發布完成後，請用乾淨瀏覽器確認入口變成「登入 Travel OS」，再將網站網址交給旅伴。

若之後啟用 Google 登入、Email Link 或其他 redirect 驗證方式，Authorized domains 應加入你自己的 GitHub Pages hostname，例如：

```text
your-name.github.io
```

不要加入官方公開體驗站的 hostname，也不要將 service account、Admin SDK 私鑰或 server key 放進瀏覽器。

## 更新

安全更新發布後，可從上游 repository 比較變更再合併。更新前先匯出完整備份，完成後確認 CI、Pages 與 Firebase Rules 測試通過。
