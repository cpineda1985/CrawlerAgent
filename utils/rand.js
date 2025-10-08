//deterministic RNG utilities (seeded) 
function createRNG(seedInput) {
    let s = (seedInput == null ? 0 : Number(seedInput)) >>> 0;
    if (s === 0) s = 0x9e3779b9; // non-zero default
    return function rng() {
        let x = s;
        x ^= x << 13; x >>>= 0;
        x ^= x >>> 17; x >>>= 0;
        x ^= x << 5; x >>>= 0;
        s = x >>> 0;
        return (x >>> 0) / 4294967296; // [0, 1)
    };
}

function randInt(rng, min, max) {
    return Math.floor(rng() * (max - min + 1)) + min;
}

function randFloat(rng, min, max) {
    return rng() * (max - min) + min;
}

function seededDelay(minMs, maxMs, rng) {
    const d = randInt(rng, minMs, maxMs);
    return new Promise(res => setTimeout(res, d));
}

//used by core/crawler.js
class SeededRandom {
    constructor(seed = Date.now() >>> 0) { this.s = seed >>> 0; }
    next() { this.s = (this.s * 1664525 + 1013904223) >>> 0; return this.s / 4294967296; }
    int(max) { return Math.floor(this.next() * max); }
}

module.exports = {
    createRNG,
    randInt,
    randFloat,
    seededDelay,
    SeededRandom
};