//static scraper for https://books.toscrape.com/ using axios (no extra deps).
const axios = require('axios');

module.exports = {
    name: 'books-static',
    priority: 80,

    matches: (arg) => {
        const u = typeof arg === 'string' ? arg : arg?.url;
        try { return new URL(u).hostname.includes('books.toscrape.com'); }
        catch { return false; }
    },

    handler: async function ({ url, logger }) {
        const started = Date.now();
        logger?.info?.(`Static HTTP GET: ${url}`);

        const res = await axios.get(url, {
            maxRedirects: 5, timeout: 15000,
            headers: { 'User-Agent': process.env.HTTP_USER_AGENT || 'CrawlerAgent/1.0 (+https://example.org)' },
            validateStatus: () => true
        });

        const html = res.data || '';
        const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || '').trim();

        const links = Array.from(html.matchAll(/<a\s+[^>]*href="([^"]+)"/gi))
            .slice(0, 50).map(m => m[1]);

        return {
            ok: res.status >= 200 && res.status < 400,
            status: res.status,
            durationMs: Date.now() - started,
            title,
            linkCount: links.length,
            links,
            data: { _plugin: 'books-static' },
            timestamp: new Date().toISOString(),
        };
    }
};