## Travel OS v1.0.0 · 正式開源首發版

[免登入體驗](https://fishingwithbag.github.io/Travel-OS/) · [自行架站](SELF_HOSTING.zh-TW.md) · [更新紀錄](../CHANGELOG.md)

- 公開站用目前瀏覽器保存行程。自行架站並接上 Firebase 後，旅伴可依權限檢視或共同編輯旅程。
- 這次沿用 [v0.1.0-beta.3](https://github.com/fishingwithbag/Travel-OS/releases/tag/v0.1.0-beta.3) 的功能，統一套件版本、網站標題、首頁與分享預覽，新增版本一致性測試。所有測試版標籤和發行說明保留。
- 旅程、備份格式及 Firebase Rules 維持不變。仍使用早期雲端格式的自架站請先備份，再依[升級指南](STORAGE_MIGRATION.zh-TW.md)更新網站與規則。
- [Google 站內搜尋與路程估算](GOOGLE_CLOUD_SETUP.zh-TW.md)為選配。部分 Pages 環境曾遭拒，仍可手填地點、交通時間並開啟外部導航。實體手機、跨裝置同改、雲端群組移轉和真實雙專案切換列入[後續驗收](RELEASE_ACCEPTANCE.zh-TW.md)。

## Travel OS v1.0.0 · First official open-source release

The [public demo](https://fishingwithbag.github.io/Travel-OS/) stores trips in the current browser. Export a full backup before switching devices. [Self-hosting with Firebase](SELF_HOSTING.zh-TW.md) enables trip-level editing and viewing permissions.

This release keeps the previous feature set and aligns the package version, welcome screen, page title and link preview. It adds a version consistency test. All prior release records are preserved. The trip format, backups and Firebase Rules are unchanged from the last preview. Operators using an older storage format should back up their trips and follow the [migration guide](STORAGE_MIGRATION.zh-TW.md).

Optional Google place search and route estimates have been denied on a Pages deployment. Manual entry and external directions remain available. See the [verification scope](RELEASE_ACCEPTANCE.zh-TW.md) for follow-up testing.
