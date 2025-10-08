//retry helper with exponential backoff and jitter.
//exported directly as a class so `new Retry()` works.

function sleep(ms) {
    return new Promise(res => setTimeout(res, ms));
}

module.exports = class Retry {
    constructor({ retries = 2, baseDelayMs = 250, maxDelayMs = 1500, factor = 2, jitter = 0.25 } = {}) {
        this.retries = retries;
        this.baseDelayMs = baseDelayMs;
        this.maxDelayMs = maxDelayMs;
        this.factor = factor;
        this.jitter = jitter;
    }

    async execute(fn) {
        let attempt = 1;
        let delay = this.baseDelayMs;
        while (true) {
            try {
                return await fn(attempt);
            } catch (err) {
                if (attempt > this.retries) throw err;
                const j = 1 + (Math.random() * 2 - 1) * this.jitter;
                const wait = Math.min(this.maxDelayMs, Math.floor(delay * j));
                console.warn(`[Retry] attempt=${attempt} wait=${wait}ms :: ${err?.message || err}`);
                await sleep(wait);
                delay = Math.min(this.maxDelayMs, delay * this.factor);
                attempt++;
            }
        }
    }
};