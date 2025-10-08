// Simple URL validator using WHATWG URL. Accepts http/https only.
function validateUrl(u) {
    try {
        const url = new URL(u);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

module.exports = { validateUrl };