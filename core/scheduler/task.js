//task normalization helper
const crypto = require('crypto');

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} url
 * @property {string} parser_id
 * @property {object} [args]
 */

/** @param {any[]} rawList @returns {Task[]} */
function normalizeTasks(rawList) {
    if (!Array.isArray(rawList)) throw new Error('tasks.json must be an array');
    return rawList.map((t, idx) => {
        if (!t || typeof t.url !== 'string' || typeof t.parser_id !== 'string') {
            throw new Error(`Invalid task at index ${idx} - required: {url, parser_id}`);
        }
        return {
            id: t.id || crypto.randomUUID(),
            url: t.url,
            parser_id: t.parser_id,
            args: t.args || {}
        };
    });
}

module.exports = { normalizeTasks };