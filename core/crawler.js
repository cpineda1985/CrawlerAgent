//core crawler orchestration (Puppeteer).
//per-task output files
//deterministic anti-bot (SeededRandom)
//retry + error classification
//total timeouts per phase

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const Retry = require('../utils/retry');
const { SeededRandom } = require('../utils/rand');

function outPath(rel) {
    const p = path.resolve(rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    return p;
}

async function withBrowser(fn) {
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    try { return await fn(browser); }
    finally { await browser.close(); }
}

function classifyError(e) {
    const msg = String(e?.message || e);
    if (/net::ERR|Navigation timeout|ECONN|ENOTFOUND|ETIMEDOUT/i.test(msg)) return 'NetworkError';
    if (/waiting for selector .* failed|No node found for selector/i.test(msg)) return 'ElementMissing';
    if (/Response code .* (4\d\d|5\d\d)/i.test(msg)) return 'HTTPError';
    return 'UnknownError';
}

async function withRetry(label, fn) {
    const r = new Retry({
        retries: Number(process.env.RETRIES || 2),
        baseDelayMs: Number(process.env.RETRY_BASE_MS || 250),
        maxDelayMs: Number(process.env.RETRY_MAX_MS || 1500)
    });
    return r.execute(async (attempt) => {
        try {
            console.info(`[Core] ${label} attempt=${attempt}`);
            return await fn();
        } catch (e) {
            const kind = classifyError(e);
            console.warn(`[Core] ${label} failed kind=${kind} :: ${e?.message || e}`);
            throw e;
        }
    });
}

function withTimeout(promise, ms, label = 'task') {
    let t;
    const timer = new Promise((_, rej) => {
        t = setTimeout(() => rej(new Error(`${label} timeout after ${ms}ms`)), ms);
    });
    return Promise.race([promise.finally(() => clearTimeout(t)), timer]);
}

/**
 * @param {{ taskId:string, url:string, plugin:any, args?:object }} param0
 */
async function runOnce({ taskId, url, plugin, args = {} }) {
    return withBrowser(async (browser) => {
        const page = await browser.newPage();

        //deterministic anti-bot hygiene
        const seedVal = Number(process.env.SEED || args.__seed || 0) || 0;
        const rng = new SeededRandom(seedVal);
        const jitter = rng.int(30);
        await page.setUserAgent(
            `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome Safari/537.36 rnd/${jitter}`
        );
        await page.setViewport({ width: 1366 + jitter, height: 768 + jitter });

        const ctx = { url, args, logger: console };

        try {
            let items;

            if (typeof plugin.run === 'function') {
                items = await withTimeout(
                    withRetry(`plugin.run(${plugin.id})`, async () => plugin.run(page, ctx)),
                    Number(process.env.TASK_TIMEOUT_MS || 45000),
                    `plugin.run(${plugin.id})`
                );
            } else if (plugin.listSelector && typeof plugin.mapItem === 'function') {
                await withTimeout(
                    withRetry('page.goto', async () =>
                        page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
                    ),
                    Number(process.env.NAV_TIMEOUT_MS || 35000),
                    'page.goto'
                );
                await page.waitForTimeout(100 + rng.int(200));
                items = await withTimeout(
                    withRetry('extractList', async () => extractList(page, plugin)),
                    Number(process.env.EXTRACT_TIMEOUT_MS || 30000),
                    'extractList'
                );
            } else {
                throw new Error(`Plugin does not implement run() nor static extraction interface: ${plugin.id}`);
            }

            const file = outPath(`outputs/${plugin.id}_${taskId}.json`);
            fs.writeFileSync(file, JSON.stringify(items ?? [], null, 2), 'utf8');
            console.info(`[Core] Wrote ${Array.isArray(items) ? items.length : 0} items to ${file}`);
        } catch (err) {
            //log  error 
            console.error(`[Core] Error on ${plugin.id}/${taskId} :: ${err?.message || err}`);
            throw err;
        } finally {
            await page.close();
        }
    });
}

async function extractList(page, plugin) {
    const nodes = await page.$$(plugin.listSelector);
    const results = [];
    for (const el of nodes) {
        const row = await plugin.mapItem(el);
        results.push(row);
    }
    return results;
}

module.exports = { runOnce };