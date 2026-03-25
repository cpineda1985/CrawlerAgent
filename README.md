# Web Crawler & Data Extractor

> A modular web crawler that extracts structured data from static and dynamic (JavaScript-rendered) pages. Built with Node.js and Puppeteer.

## What it solves

You need data from websites that don't offer an API. Some pages load content dynamically with JavaScript, require waiting for AJAX calls, or have complex navigation patterns.

This tool handles the complexity: it crawls pages, waits for content to load, extracts structured data, and saves it as JSON — all configurable without writing code.

## Key features

- **Static & dynamic pages** – Handles plain HTML and JavaScript-rendered content
- **Configurable extraction** – Define what to extract via JSON tasks, no coding required
- **Scheduler with throttling** – Controls concurrency and respects rate limits per domain
- **Retries & timeouts** – Automatic retries with exponential backoff for reliability
- **Deterministic runs** – Configurable SEED for reproducible results
- **Per-task JSON output** – Each task saves results to a separate file
- **Fully local** – No external APIs, runs entirely on your machine

## Quick start

```bash
git clone https://github.com/cpineda1985/CrawlerAgent
cd CrawlerAgent
npm install
```
---

## ⚙️ Setup

```bash
git clone https://github.com/cpineda1985/CrawlerAgent
cd CrawlerAgent
npm install
```
---
## Define tasks
Edit ```tasks.json``` to specify URLs, plugins, and extraction rules:

```json
[
  {
    "url": "https://quotes.toscrape.com/js/",
    "parserId": "generic_dynamic",
    "taskId": "quotes_demo"
  }
]
```

### Optional `.env`

Edit `.env` at the project root to control concurrency, timeouts, and retries:

```ini
CONCURRENCY_LIMIT=2
PER_HOST_DELAY_MS=600
RETRIES=2
RETRY_BASE_MS=250
RETRY_MAX_MS=1500
TASK_TIMEOUT_MS=45000
SEED=42
```

---

## ▶️ Run the crawler

```bash
node app.js --tasks tasks.json
```

The CLI loads configuration from `tasks.json`, queues tasks, and produces individual result files in `outputs/`.

### Example console output

```
[Scheduler] Enqueued 2 tasks. Queue=2
[Scheduler] START host=example.org url=https://example.org/
[Scheduler] START host=quotes.toscrape.com url=https://quotes.toscrape.com/js/
[Core] Wrote 1 items to outputs/generic_static_<id>.json
[Core] Wrote 10 items to outputs/generic_dynamic_<id>.json
[Scheduler] Drained. started=2 ok=2 fail=0
[CLI] All tasks completed. ok=2 fail=0
```

### Expected result

The `outputs/` folder will contain JSON files such as:

```
generic_static_<taskId>.json
generic_dynamic_<taskId>.json
```

Each file contains an array of extracted records.

---

## 🗂 Project structure

```
core/
 ├── crawler.js          # Browser orchestration with retry/timeout logic
 ├── dispatcher.js       # Binds scheduler tasks to plugins
 ├── plugins/            # Static & dynamic extraction modules
 └── scheduler/          # In-memory queue with throttling
utils/                   # Retry, RNG, helpers
outputs/                 # JSON results (per task)
tasks.json               # Task definitions
.env                     # Runtime configuration
```

---

## 🧾 License

MIT License.
