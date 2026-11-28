# 新闻雷达 · News Radar

一个每天更新的中文新闻雷达：政治、经济、AI 科技，每个板块精选 1–2 条，附原文链接。
界面参考 [AIHOT](https://aihot.news/) 的信息密度和阅读节奏，但只做自己的小站。

## 本地预览

双击 `start-site.cmd`，或手动：

```bash
cd C:\Users\xiehe\ga_project\news-radar-web
python -m http.server 8000
```

然后打开 <http://localhost:8000>。不要直接双击 `index.html`，浏览器会因 CORS 拒绝读取 `data/*.json`。

## 页面

- `index.html` — 今日精选（政治 / 经济 / AI，支持分类、搜索、切日期）
- `archive.html` — 按日期归档
- `models.html` — 模型榜导航（规划中，先列一手来源，不搬 AIHOT 榜单）
- `guides.html` — Agent 接入教程（Claude Code + skill + Server酱 + 手机远控）
- `changelog.html` — 更新日志
- `about.html` — 数据源、更新机制、版权说明

## 数据

`data/YYYY-MM-DD.json`，结构：

```json
{
  "date": "2026-11-27",
  "generated_at": "2026-11-27T09:09:00+08:00",
  "sections": {
    "politics": [
      {
        "title": "标题",
        "url": "https://原文链接",
        "date": "2026-11-27",
        "source": "中国政府网",
        "desc": "一句话摘要",
        "tag": "国内要闻",
        "relevance": "可选：和你有关"
      }
    ],
    "economy": [],
    "ai": []
  },
  "errors": []
}
```

生成方式（在 skill 目录）：

```bash
python radar.py --site C:\Users\xiehe\ga_project\news-radar-web
```

脚本会写当天的 JSON，并更新 `data/index.json`（日期列表，倒序）。

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库（例如 `news-radar`），不要勾选 README；
2. 在本目录执行：

```bash
git init
git add .
git commit -m "news radar site"
git branch -M main
git remote add origin https://github.com/你的用户名/news-radar.git
git push -u origin main
```

3. 仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`，目录 `/ (root)`；
4. 等一分钟，访问 `https://你的用户名.github.io/news-radar/`。

以后想绑 `radar.upma.cn`，在 DNS 加 CNAME 指向 `你的用户名.github.io`，并在仓库 Pages 里填自定义域名。

> 不要把 `config.local.json`（Server酱 SendKey）提交到仓库。本站点目录本身不需要任何密钥。

## 模型榜的原则

**不整张搬运 AIHOT 的榜单。** 链接可以，注明来源即可；数字从一手来源取：

- LMArena（人类偏好）
- Artificial Analysis（综合评测/价格）
- OpenRouter Rankings（真实调用量）
- Hugging Face Open LLM Leaderboard（开源模型）
- SuperCLUE（中文能力）

v1 只做“榜单入口 + 更新时间”，稳定后再接 1–2 个有 API 的源。

## 路线

- [x] 每日雷达 skill（政治/经济/AI）
- [x] Server酱 个人微信推送 + 21:00 定时
- [x] 网站骨架
- [ ] 每日 JSON 自动写入 `data/` 并部署
- [ ] 模型榜一手来源导航
- [ ] Agent 教程补截图
- [ ] 归档搜索 / 标签

## 版权

只保留标题、短摘要和原文链接，不转载全文；版权归原作者/媒体所有。
