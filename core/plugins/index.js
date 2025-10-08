//plugin registry. Add your special plugins here. Generic plugins are always available.
const generic_static = require('./site-generic-static');
const generic_dynamic = require('./site-generic-dynamic');

let registryPairs = [
    [generic_static.id, generic_static],
    [generic_dynamic.id, generic_dynamic]
];

try { const books_static = require('./site-books-static'); registryPairs.push([books_static.id, books_static]); } catch { }
try { const sts_dynamic = require('./site-scrapethissite-dynamic'); registryPairs.push([sts_dynamic.id, sts_dynamic]); } catch { }

const registry = new Map(registryPairs);
function getPlugin(id) { return registry.get(id); }

module.exports = { getPlugin };