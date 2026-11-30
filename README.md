# 學習看板

個人學習看板：每日一學、每日三想法。純靜態網頁，沒有建置步驟，推上 `main` 後由 Cloudflare Pages 自動發佈。

## 檔案

- `index.html`、`style.css`、`app.js`：網頁本體。
- `content/index.json`：所有有內容的日期，格式 `{ "dates": ["2026-11-30", ...] }`。
- `content/YYYY-MM-DD.json`：當天內容。

## 每天新增內容的規則

1. 先讀 `content/index.json` 和最近 30 天的 `content/*.json`，列出已出現過的 `learn.title` 與 `ideas[].title`，今天的內容不可重複。
2. 新增 `content/<今天日期，台灣時間>.json`，並把日期加進 `content/index.json`。
3. 格式如下，全部用繁體中文，語氣直接、不說教。

```json
{
  "date": "YYYY-MM-DD",
  "learn": {
    "category": "分類，例如 思考方法、AI 常識、溝通、資安、行銷",
    "title": "標題",
    "body": ["2 到 3 段說明，事實要正確，不確定的不要寫"],
    "useAt": ["可選，2 到 3 點，用在 IT、行銷、管理或生活上"],
    "note": "可選，一句提醒或限制",
    "tryIt": "今天可以馬上做的一個小動作"
  },
  "ideas": [
    {
      "scope": "公事 或 私事",
      "form": "工具、程式、APP、網頁、看板 其中之一",
      "title": "想法名稱",
      "why": "為什麼值得做",
      "firstStep": "最小的第一步",
      "effort": "預估時間，例如 半天"
    }
  ]
}
```

4. `ideas` 固定三個，公事、私事都要有，不要放公司機密、客戶資料、帳號密碼。
5. 提交並推到 `main`。
