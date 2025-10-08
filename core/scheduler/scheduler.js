//lightweight in-memory scheduler with per-host throttling (fixed delay) and small concurrency.
const { URL } = require('url');
const { performance } = require('perf_hooks');

/**
 * @typedef {import('./task').Task} Task
 */

/**
 * creates a simple in-memory scheduler.
 * @param {Object} params
 * @param {number} [params.concurrencyLimit=2] - Max concurrent tasks
 * @param {number} [params.perHostDelayMs=600] - Fixed delay between tasks hitting same host
 * @param {Console} [params.log=console]       - Logger
 * @param {(task: Task) => Promise<void>} params.dispatch - Function that executes a single task
 */
function createScheduler({
    concurrencyLimit = 2,
    perHostDelayMs = 600,
    log = console,
    dispatch
}) {
    /** @type {Task[]} */
    const queue = [];
    let active = 0, started = 0, ok = 0, fail = 0;

    //host -> timestamp (ms) when next request is allowed
    const hostNextAllowed = new Map();

    //enqueue a batch of tasks 
    function enqueueBatch(tasks) {
        for (const t of tasks) queue.push(t);
        log.info?.(`[Scheduler] Enqueued ${tasks.length} tasks. Queue=${queue.length}`);
    }

    function hostOf(url) {
        try { return new URL(url).host; } catch { return 'invalid-host'; }
    }

    function consumeHost(host) {
        hostNextAllowed.set(host, Date.now() + perHostDelayMs);
    }

    //pick a task that is allowed to run right now 
    function pickNextReadyTask() {
        const now = Date.now();
        for (let i = 0; i < queue.length; i++) {
            const t = queue[i];
            const allowedAt = hostNextAllowed.get(hostOf(t.url)) || 0;
            if (now >= allowedAt) {
                queue.splice(i, 1);
                return t;
            }
        }
        return null;
    }

    async function pump() {
        while (active < concurrencyLimit) {
            const task = pickNextReadyTask();
            if (!task) break;

            active++; started++;
            const host = hostOf(task.url);
            consumeHost(host);
            const t0 = performance.now();
            log.info?.(`[Scheduler] START ${task.id} host=${host} url=${task.url}`);

            dispatch(task)
                .then(() => {
                    ok++;
                    log.info?.(`[Scheduler] DONE  ${task.id} ${Math.round(performance.now() - t0)}ms`);
                })
                .catch(err => {
                    fail++;
                    log.error?.(
                        `[Scheduler] FAIL  ${task.id} ${Math.round(performance.now() - t0)}ms :: ${err?.message || err}`
                    );
                })
                .finally(() => {
                    active--;
                    setImmediate(tick);
                });
        }
    }

    function scheduleNextTick() {
        const now = Date.now();
        let min = 50;
        for (const ts of hostNextAllowed.values()) {
            const d = ts - now;
            if (d > 0) min = Math.min(min, d);
        }
        setTimeout(tick, min);
    }

    function tick() {
        pump()
            .then(() => {
                if (queue.length === 0 && active === 0) {
                    log.info?.(`[Scheduler] Drained. started=${started} ok=${ok} fail=${fail}`);
                    onDrain?.(ok, fail);
                    return;
                }
                if (active < concurrencyLimit) scheduleNextTick();
            })
            .catch(e => {
                log.error?.(`[Scheduler] Pump error: ${e?.message || e}`);
                scheduleNextTick();
            });
    }

    let onDrain = null;
    function run({ onDrain: cb } = {}) {
        onDrain = cb || null;
        tick();
    }

    return { enqueueBatch, run };
}

module.exports = { createScheduler };