# NOTES – Technical and Architectural Summary

## 1. Development Context

I initially spent around 40 minutes setting up the Node environment. The dynamic plugin took longer because the site wasn’t returning all AJAX data, only static HTTP content. I also took time on other things like lunch, getting kids from school, that might add like another hour.

Once the setup was ready, I used Node 18+ (already installed) and initialized the project:

```bash
npm init -y
npm i puppeteer axios cheerio p-queue tough-cookie undici dotenv winston dayjs
npm i -D nodemon eslint prettier eslint-config-prettier eslint-plugin-import
```

I used **VS Code** for real-time debugging with a `.vscode` folder, and added a `.gitignore` file since the assessment was uploaded to GitHub:
➡️ [https://github.com/cpineda1985/CrawlerAgent](https://github.com/cpineda1985/CrawlerAgent)

---

## 2. Why Node.js instead of Python

* **Faster setup:** Node 18+ was already ready, minimizing setup delays.
* **Recent experience:** I’ve been working with Node recently, reducing the learning curve.
* **Tooling:** VS Code + npm provided the fastest workflow.
* **Puppeteer ecosystem:** Easy to handle AJAX/XHR/fetch-based content.

Compared with Python or Go, Node provided the most straightforward path for quick, reliable browser automation.

---

## 3. Stack Overview

| Layer              | Technology                       | Purpose                              |
| ------------------ | -------------------------------- | ------------------------------------ |
| **Runtime**        | Node.js (CommonJS)               | Asynchronous I/O, event-driven model |
| **Browser engine** | Puppeteer                        | Handle dynamic (JS-rendered) pages   |
| **Scheduler**      | In-memory queue                  | Concurrency, per-host throttling     |
| **Plugins**        | Static/Dynamic modules           | Site-specific extraction             |
| **Config/Output**  | `.env`, `tasks.json`, JSON files | Configuration & results              |

---

## 4. How to Add a New Site (5 Steps)

1. **Decide type:** static (HTML) or dynamic (JS-rendered).
2. **Create plugin:** add `site-xyz-static.js` or `site-xyz-dynamic.js` in `core/plugins/`.
3. **Implement selectors or steps:** define `args.listSelector`, `args.fields`, or navigation steps.
4. **Register plugin:** update `core/plugins/index.js` with its ID.
5. **Add task:** append to `tasks.json` and run:

   ```bash
   node app.js --tasks tasks.json
   ```

   Output → `outputs/xyz_static_<taskId>.json`

---

## 5. AI Assistance

AI was used mainly for:

* Suggesting crawler structure and dependencies for handling AJAX/fetch/XHR.
* Debugging the dynamic plugin `site-scrapethissite-dynamic.js` — adjusted `safeGoto()` to wait for full page load instead of network idle, fixing timeout issues.

---
