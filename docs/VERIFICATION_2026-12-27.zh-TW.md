# 2026-12-27 至 12-28 發布候選版驗收

> 這份紀錄保留合併前的測試結果。12 月 28 日的 [Public Beta 驗收範圍](RELEASE_ACCEPTANCE.zh-TW.md)已將 Google 站內搜尋及估算列為選配已知問題，兩者不阻擋開源發布。

下表分開記錄真實雲端、本機與模擬器的證據。

| 順序 | 本輪結果 | 完成條件與缺口 |
|---|---|---|
| 1　依賴稽核 | **候選版通過** | 三個套件更新後，稽核為 0，來源 CI 與驗收站部署均通過。合併前的 main 仍是舊版。 |
| 2　Google 搜尋與估算 | 選配已知問題 | A13、A14 在 Pages 仍遭拒。已確認 Routes 回應為 `ACCESS_DENIED`，尚待定位拒絕條件、修正並驗證地點選取、開車及步行。 |
| 3　新手部署與旅程 | 部分通過 | A01–A06、A08、A16 已有建立者部署、旅伴登入及本機跨年旅程證據。仍需依更新後的公開指南從乾淨環境走完正式候選版。 |
| 4　群組移轉與復原 | 本機及 Emulator 通過 | A06、A07、A10–A12 仍需實際雲端合成旅程移轉及重登核對。 |
| 5　多人協作 | 部分通過 | A07、A10–A12、A15、A18 仍需兩台裝置同時編輯、撤權並核對舊表單和草稿。 |
| 6　雙專案隔離 | Emulator 通過 | A09、A17 尚需以兩個實際 Firebase 專案登入、切換並確認收藏與快取隔離。 |
| 7　裝置與離線 | 本機兩路徑通過 | 仍需實體手機、正式站更新與整機離線後操作及恢復連線。 |
| 8　文件與公開內容 | 公開測試版已複核 | 公開指南已採用 `main`，列出自架站升級與 Google 選配限制。 |
| 9　合併與發行 | Public Beta | 以 [PR #3](https://github.com/fishingwithbag/Travel-OS/pull/3) 和 [Pages 部署紀錄](https://github.com/fishingwithbag/Travel-OS/actions/workflows/pages.yml)為準。 |

## 版本與可重現檢查

| 版本 | 已確認結果 |
|---|---|
| [依賴修正 `1cdc1b6`](https://github.com/fishingwithbag/Travel-OS/actions/runs/52115611654) | 僅更新鎖定檔中的 Vite 7.3.8、websocket-driver 0.8.3 與 websocket-extensions 0.3.0，保留稽核門檻。 |
| [錯誤處理 `d3032b7`](https://github.com/fishingwithbag/Travel-OS/actions/runs/52116687010) | Google 相關 27 項測試通過。只顯示已知錯誤碼和固定提示，未知錯誤保留手動操作指引。[首次部署](https://github.com/fishingwithbag/travel-os-onboarding-acceptance-20261106/actions/runs/52116972664)後已重測拒絕情況。 |
| [候選程式 `7fefb62`](https://github.com/fishingwithbag/Travel-OS/actions/runs/52117789528) | Windows 隔離副本與 GitHub CI 均通過。189 項一般測試、43 項 Rules／SDK Emulator 測試、Rules 產生一致性、建置及依賴稽核。已固定規則檔換行，修復 Windows 新簽出的誤報。 |
| [獨立 Pages `2462ad4`](https://github.com/fishingwithbag/travel-os-onboarding-acceptance-20261106/actions/runs/52117883412) | 來源與驗收站兩個 repository 的程式、工作流程、規則和鎖定檔一致。當時入口為 `index-COFqTM_z.js`，Service Worker 快取版本為 `5082544aee78ce3e`。 |
| [估算修正 `8bb46db`](https://github.com/fishingwithbag/Travel-OS/actions/runs/52134744094) | 12 月 28 日的 191 項一般測試、43 項 Rules／SDK Emulator 測試、規則一致性、建置及稽核通過。拒絕存取時不再同時提示逾時與額度。 |
| [獨立 Pages `a5e99c0`](https://github.com/fishingwithbag/travel-os-onboarding-acceptance-20261106/actions/runs/52134944315) | 同步上述修正及回歸測試。比對 10 個靜態檔案，均與隔離建置一致。入口為 `index-BQ1U5wDy.js`，快取版本為 `a14f333f04c70892`。 |

在未放入個人連線設定的候選副本執行 `npm ci`、`npm run check`、`npm audit --audit-level=high` 及 `npm run test:rules`。本機使用 Node 24 和 Java 21，GitHub Actions 使用 Node 22 和 Java 21。Windows 本機測試另指定 Java 暫存目錄以完成 Emulator 連線。

## Google 搜尋與估算

使用[獨立驗收站](https://fishingwithbag.github.io/travel-os-onboarding-acceptance-20261106/)的本機合成行程。Places 搜尋東京站未出現建議，元件回報拒絕存取，原有景點草稿仍在。更新後首頁的「新增地點」可打開表單，取消後焦點返回原按鈕。Routes 在兩次部署後都顯示 `PERMISSION_DENIED`，估算已停止，原手動行程保留。

12 月 27 日 23:10:48（台北），Chrome 記錄到 `ComputeRoutes` 的 POST 收到 **HTTP 403 Forbidden**。對應回應的 [RPC 狀態 7](https://docs.cloud.google.com/service-infrastructure/docs/service-control/reference/rpc/google.rpc#code) 為 `PERMISSION_DENIED`。`google.rpc.ErrorInfo` 的原因為 `ACCESS_DENIED`，僅指出服務 `routes.googleapis.com`。回應沒有指明觸發拒絕的限制。Places 沒有同一層級的回應證據，兩項服務需分別驗證。

已確認 Maps JavaScript API、Routes API 及 Places API (New) 都已啟用。控制台指標顯示預期的瀏覽器金鑰，`ComputeRoutes` 與 `AutocompletePlaces` 都有錯誤。所查的每日及每分鐘配額未見耗盡。這些是專案彙總，無法單獨解釋這次 403。

Chrome 顯示 [`strict-origin-when-cross-origin`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy#strict-origin-when-cross-origin)。跨來源請求按此政策通常只帶來源，可能與含 repository 路徑的[網站限制](https://developers.google.com/maps/api-security-best-practices#restricting-api-keys)不符。`Access-Control-Allow-Origin` 是回應標頭，無法證明實際送出的 `Referer`。目前保留網站、API 限制、瀏覽器政策及計費設定。下一步由服務方依時間和方法核對拒絕條件，參見[驗證與排錯](GOOGLE_CLOUD_SETUP.zh-TW.md#驗證與排錯)。

12 月 28 日以 Chrome 連線到兩個不同連接埠的本機測試服務。使用候選版的估算面板及路線模組，以模擬服務取代 Google SDK。首段成功，第二段回傳 403 後按鈕停用，第三段未送出，第四段的手動 0 分鐘與首段結果均保留。「清除估算」後再按估算，只送出未手填的三段。模擬服務收到的跨來源 `Referer` 只有來源，沒有路徑。這項對照只驗證本機瀏覽器行為，不能據此判定 Google 的拒絕原因。新版部署後未重送相同的 Google 請求。

## 瀏覽器操作

- 全新本機路徑先確認網站，貼上合成 Web config 及獨立資料庫 URL，核對預覽。返回後改用逐欄輸入亦可繼續，略過 Google 可進到登入頁。含服務帳戶私鑰欄位的合成輸入遭拒。沒有用合成設定送出登入。
- 本機建立 2026-12-31 至 2027-01-02 的跨年旅程。未提供 Google Key 時仍可手動建立景點、收藏及加入行程。23:30 至隔日 00:15 顯示 45 分鐘，主備停車及備註保留。完整備份保留收藏與備註，分享副本僅留行程並移除上述內容。預覽後還原並讀回成功。
- 另一個空白路徑匯入兩趟合成旅程、11 筆安排及 1 個遺失群組。取消後重整保持空白，確認後出現待確認群組。逐次預覽並將兩組移為一組，最後轉為共用。重整後讀回行程、停車、住宿、租車、費用與分攤餘數。十站路線分成三段，相鄰段共用銜接點，每段最多三個中途點。核對的是產生的導航連結。
- 切換另一趟旅程顯示 JFK 2026-12-31 23:30 美東出發、HND 2027-01-02 05:30 東京抵達，切回後原旅程資料保留。停用本機靜態伺服器後，根目錄與子目錄同時重整成功，兩路徑資料獨立。更新前停服時寫入的備註，在恢復服務、更新程式並再次停服後仍可讀取。兩頁均無主控台錯誤。
- 320、390 與 1280 像素寬的抽查畫面未發現水平捲動。這次使用桌面瀏覽器，沒有操作實體手機或切斷整台裝置的網路。

## Firebase 與多人

- 正式規則搭配本機 Realtime Database Emulator 驗證群組關聯修復及五類移轉，確認更新停車與預訂後舊移轉遭拒。測試亦涵蓋 viewer 拒寫、競爭儲存與遷移。
- 兩個 Emulator 專案以相同 UID、旅程和景點 ID 往返，確認收藏及旅程不混用。資料庫使用實際 SDK，身分由測試環境提供。另以單元測試覆蓋登入取消、延遲讀寫及停止訂閱。已送出的寫入仍需回原專案核對。
- 沿用 11 月的[三帳號協作](VERIFICATION_MULTIPLAYER_2026-11-05.zh-TW.md)、[真實權限測試](VERIFICATION_AUTHORIZATION_2026-11-06.zh-TW.md)、[旅伴登入](VERIFICATION_HOSTED_CLOUD_2026-11-07.zh-TW.md)及[重登讀回](VERIFICATION_CLOUD_READBACK_2026-11-09.zh-TW.md)。本輪沒有以實際帳號寫入雲端、部署 Rules 或變更計費。

## 下輪實機驗收步驟

使用有權操作的測試帳號及全新合成旅程。每項記下日期、程式版本、瀏覽器、裝置和結果，避免附上個人資料或登入憑證。

1. **雲端群組**　將測試行程、停車、租車、住宿及分攤費用連到 A 組。先在 B 組配置不同停車資料，確認衝突時無法覆蓋。另以無衝突的旅程完成 A → B → 所有人，重登後對照備份核對五類資料、幣別與金額。
2. **多人同改**　兩台裝置分別以 owner 和 editor 打開同一筆資料，owner 先儲存，editor 再送出舊表單。逐一測試停車、租車、住宿、費用。確認草稿保留、viewer 看到新版本。撤銷測試角色後，已開啟的表單也不得寫入。
3. **雙專案**　建立者先在 A 收藏景點，再切到 B 確認沒有 A 的旅程與收藏。B 儲存另一個景點後切回 A，確認資料、連線摘要及權限各自獨立。測試登入中返回、切回本機及登出，再重整核對。
4. **手機與離線**　先連網開啟站點及本機合成旅程，核對新版入口、長文字、鍵盤和錯誤提示。裝置斷網後重整，編輯本機備註並再次讀回。恢復連線後重測雲端登入及資料隔離。

## 公開檔案與發行

檢查 MIT 授權、README 插圖、第三方聲明及鎖定檔 186 筆套件授權。針對 Google Key、GitHub token、私鑰、指定個人信箱及本機家目錄格式，掃描可達 Git 文字差異、通用建置及驗收站公開靜態資源。兩種路徑與驗收站各查 10 個檔案，均回應 200，指定模式無命中。使用 Git 中的 LF 換行建置，驗收站上述 10 個檔案的 SHA-256 均與本機建置一致。掃描排除營運者的網站連線設定，未涵蓋所有敏感資料型態。現行公開文件已移除測試專案 ID，歷史提交維持原樣。

[PR #2](https://github.com/fishingwithbag/Travel-OS/pull/2) 的 `f27d238` 已在 #3 歷史內，無須重複套用。正式站更新後需檢查公開版本、快取和本機資料讀回。
