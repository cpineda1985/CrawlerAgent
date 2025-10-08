//adapter to decouple scheduler from crawler core.
const { getPlugin } = require('./plugins');
const crawler = require('./crawler');

/** @param {import('./scheduler/task').Task} task */
async function dispatch(task) {
    const plugin = getPlugin(task.parser_id);
    if (!plugin) throw new Error(`Unknown parser_id: ${task.parser_id}`);
    await crawler.runOnce({ taskId: task.id, url: task.url, plugin, args: task.args });
}

module.exports = { dispatch };