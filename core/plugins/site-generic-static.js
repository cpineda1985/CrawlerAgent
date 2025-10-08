//feneric static extractor driven by tasks.json args.
// args: { listSelector: string, fields: { [key]: { selector?: string|null, attr?: 'text'|'href'|string } } }

module.exports = {
    id: 'generic_static',
    mode: 'static',

    async run(page, { url, args, logger }) {
        const listSelector = args?.listSelector;
        const fields = args?.fields || {};
        if (!listSelector) throw new Error('generic_static requires args.listSelector');

        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

        const items = await page.$$eval(
            listSelector,
            (nodes, fieldsCfg, base) => {
                const read = (root, sel, attr) => {
                    const el = sel ? root.querySelector(sel) : root;
                    if (!el) return null;
                    if (attr === 'text') return (el.textContent || '').trim();
                    if (attr === 'href') {
                        const href = el.getAttribute('href');
                        try { return new URL(href, base).href; } catch { return href; }
                    }
                    return attr ? el.getAttribute(attr) : (el.textContent || '').trim();
                };
                return nodes.map(n => {
                    const o = {};
                    for (const [k, cfg] of Object.entries(fieldsCfg)) {
                        o[k] = read(n, cfg.selector, cfg.attr);
                    }
                    return o;
                });
            },
            fields,
            page.url() //base (document.baseURI)
        );

        return items;
    }
};