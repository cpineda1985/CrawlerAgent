# CrawlerAgent (Node.js + Puppeteer)

A lightweight modular web crawler built in **Node.js (CommonJS)** using **Puppeteer**.
It supports both **static** and **dynamic (AJAX)** pages through a plugin system and an in-memory scheduler.

---

## 🧩 Features

* Generic static and dynamic plugins (config-driven)
* Per-task JSON output (`outputs/<parserId>_<taskId>.json`)
* Deterministic runs via SEED
* Retries and timeouts per phase (navigation, extraction)
* Lightweight scheduler with concurrency and throttling
* Fully local execution, no external APIs required

---

## 🛠 Requirements

* Node.js **v18 or higher** (tested with v20)
* Recommended IDE: **Visual Studio Code** (simplified debugging, dependency management)

---

## ⚙️ Setup

```bash
git clone https://github.com/cpineda1985/CrawlerAgent
cd CrawlerAgent
npm install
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

MIT License — created for a technical assessment demonstration.