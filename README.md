# 幽幽子 Bot 介紹頁

這是 [Yuyuko Bot](https://github.com/Shiroko253/Yuyuko-bot) 的公開介紹網站。內容依當時公開的原始碼整理。視覺與部分素材沿用原本的介紹網站。

## 本機預覽

直接用瀏覽器打開 `index.html`，或在這個資料夾執行：

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

然後打開 `http://127.0.0.1:8000`。這是純靜態頁，不需要建置步驟。頁面之間使用相對連結，直接打開檔案或用本機伺服器都可以換頁。

## 頁面

- `index.html`：首頁，含介紹、特色摘要、示範封面、常見問題與邀請
- `pages/features.html`：功能、開始步驟與示範影片
- `pages/commands.html`：可搜尋、可篩選的指令
- `pages/jobs.html`：正職與副職
- `pages/faq.html`：常見問題、權限、AI 與資料、自行架設
- `pages/privacy.html`：隱私與安全聲明
- `pages/tech.html`：主要套件版本

完整邀請連結使用 Discord 應用程式 ID `852046004550238258`，權限與機器人裡的 `/invite` 相同。頁面也提供一條不含管理權限的基本邀請連結。

公開網址是 [https://yuyuko-web.pages.dev](https://yuyuko-web.pages.dev)。分享預覽圖是 `og.jpg`。每一頁都有自己的標題、描述和預覽標籤，`og:image`、`og:url` 與 `twitter:image` 使用這個網域的完整網址。

## 部署

`main` 會自動部署到 Cloudflare Pages：`https://yuyuko-web.pages.dev`。這是純靜態網站，建置輸出目錄是儲存庫根目錄。
