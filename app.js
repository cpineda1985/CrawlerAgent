require('dotenv').config(); //optional: reads .env 
const fs = require('fs');
const path = require('path');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');

const { normalizeTasks } = require('./core/scheduler/task');
const { createScheduler } = require('./core/scheduler/scheduler');
const { dispatch } = require('./core/dispatcher');
const { getPlugin } = require('./core/plugins');

function seededShuffle(arr, seed) {
    function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; }
    return a;
}

(async () => {
    const argv = yargs(hideBin(process.argv))
        .option('tasks', { type: 'string', demandOption: true, describe: 'Path to tasks.json' })
        .option('concurrency', { type: 'number', default: Number(process.env.CONCURRENCY_LIMIT || 2) })
        .option('perHostDelayMs', { type: 'number', default: Number(process.env.PER_HOST_DELAY_MS || 600) })
        .option('seed', { type: 'number', describe: 'Deterministic seed for task ordering' })
        .strict()
        .help()
        .argv;

    if (typeof argv.seed === 'number') process.env.SEED = String(argv.seed);

    const raw = JSON.parse(fs.readFileSync(path.resolve(argv.tasks), 'utf8'));
    let tasks = normalizeTasks(raw);

    //validation for parser
    tasks.forEach((t, i) => {
        if (!getPlugin(t.parser_id)) throw new Error(`Unknown parser_id at tasks[${i}]: ${t.parser_id}`);
        if (t.parser_id === 'generic_static' || t.parser_id === 'generic_dynamic') {
            if (!t.args || !t.args.listSelector) {
                throw new Error(`tasks[${i}] (${t.parser_id}) requires args.listSelector`);
            }
        }
    });

    if (typeof argv.seed === 'number') tasks = seededShuffle(tasks, argv.seed >>> 0);

    const scheduler = createScheduler({
        concurrencyLimit: argv.concurrency,
        perHostDelayMs: argv.perHostDelayMs,
        log: console,
        dispatch
    });

    scheduler.enqueueBatch(tasks);
    scheduler.run({
        onDrain: (ok, fail) => {
            console.info(`[CLI] All tasks completed. ok=${ok} fail=${fail}`);
            process.exit(fail > 0 ? 1 : 0);
        }
    });
})();

//global safety
process.on('unhandledRejection', (err) => {
    console.error('[CLI] UnhandledRejection:', err?.message || err);
    process.exit(1);
});
process.on('uncaughtException', (err) => {
    console.error('[CLI] UncaughtException:', err?.message || err);
    process.exit(1);
});
process.on('SIGINT', () => {
    console.info('[CLI] Interrupted (SIGINT). Exiting...');
    process.exit(130);
});