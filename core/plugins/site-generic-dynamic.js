//generic dynamic extractor: executes simple steps then extracts items.
//steps: [{action:'click'|'type'|'waitForSelector'|'timeout', selector?:string, 
// text?:string, delay?:number, ms?:number}],
//listSelector: string,
//fields: { [key]: { selector?: string|null, attr?: 'text'|'href'|string } }

module.exports = {
    id: 'generic_dynamic',
    mode: 'dynamic',

    async run(page, { url, args, logger }) {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

        for (const s of (args?.steps || [])) {
            if (s.action === 'waitForSelector') await page.waitForSelector(s.selector, { timeout: 15000 });
            else if (s.action === 'click') await page.click(s.selector, { delay: 20 });
            else if (s.action === 'type') await page.type(s.selector, s.text ?? '', { delay: s.delay ?? 25 });
            else if (s.action === 'timeout') await page.waitForTimeout(s.ms ?? 250);
        }

        const listSelector = args?.listSelector;
        const fields = args?.fields || {};
        if (!listSelector) throw new Error('generic_dynamic requires args.listSelector');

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
            page.url()
        );

        return items;
    }
};