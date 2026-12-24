/* 20261001-158 */
const DATA_VERSION = new URL(self.location.href).searchParams.get("data") || "dev";
const CACHE_PREFIX = "search-index:";
const CACHE_NAME = `${CACHE_PREFIX}${DATA_VERSION}`;
const loaded = new Map();
let cachePromise = null;
function openIndexCache() {
if (!cachePromise) {
cachePromise = (async () => {
try {
if (typeof caches === "undefined") return null;
const cache = await caches.open(CACHE_NAME);
caches.keys()
.then((names) => Promise.all(names
.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
.map((name) => caches.delete(name))))
.catch(() => {});
return cache;
} catch {
return null;
}
})();
}
return cachePromise;
}
async function fetchIndexRows(url, translation) {
const cache = await openIndexCache();
if (cache) {
try {
const hit = await cache.match(url);
if (hit) return await hit.json();
} catch {
}
}
const response = await fetch(url);
if (!response.ok) throw new Error(`Could not load ${translation} search data (${response.status})`);
if (cache) cache.put(url, response.clone()).catch(() => {});
return response.json();
}
const ORIGINAL_LANGUAGES = new Set(["HEB", "GRK", "LXX"]);
const HEBREW_FINAL_TO_PLAIN = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
function foldOriginal(text) {
return text
.normalize("NFD")
.replace(/\p{M}/gu, "")
.toLocaleLowerCase()
.replace(/ς/g, "σ")
.replace(/[ךםןףץ]/g, (letter) => HEBREW_FINAL_TO_PLAIN[letter])
.replace(/[־‐-―-]/g, " ")
.replace(/[^\p{L}\p{N}\s]/gu, "");
}
function loadTranslation(translation) {
if (!loaded.has(translation)) {
const promise = fetchIndexRows(`./data/search/${translation}.json?v=${DATA_VERSION}`, translation).then((rows) => {
const normalized = new Array(rows.length);
const original = ORIGINAL_LANGUAGES.has(translation);
for (let index = 0; index < rows.length; index += 1) {
const text = rows[index][3];
if (original) {
normalized[index] = foldOriginal(text);
continue;
}
const folded = text.normalize("NFKC").toLocaleLowerCase();
normalized[index] = folded === text ? text : folded;
}
return { rows, normalized };
});
loaded.set(translation, promise);
promise.catch(() => {
if (loaded.get(translation) === promise) loaded.delete(translation);
});
}
return loaded.get(translation);
}
self.addEventListener("message", async (event) => {
const { type, requestId, query, translations } = event.data;
if (type !== "search") return;
const started = performance.now();
try {
let ready = 0;
const datasets = await Promise.all(translations.map(async (translation) => {
const dataset = await loadTranslation(translation);
ready += 1;
self.postMessage({
type: "progress",
requestId,
text: `Preparing ${translation} search data · ${ready}/${translations.length}`,
});
return [translation, dataset];
}));
const terms = query.normalize("NFKC").toLocaleLowerCase().split(/\s+/).filter(Boolean);
const originalTerms = foldOriginal(query.normalize("NFKC")).split(/\s+/).filter(Boolean);
const matches = [];
const verseKeysByBook = new Map();
let totalTranslationMatches = 0;
for (const [translation, { rows, normalized }] of datasets) {
const wanted = ORIGINAL_LANGUAGES.has(translation) ? originalTerms : terms;
if (!wanted.length) continue;
for (let index = 0; index < rows.length; index += 1) {
const normalizedText = normalized[index];
if (wanted.every((term) => normalizedText.includes(term))) {
const [book, chapter, verse, text] = rows[index];
totalTranslationMatches += 1;
if (!verseKeysByBook.has(book)) verseKeysByBook.set(book, new Set());
verseKeysByBook.get(book).add(`${chapter}:${verse}`);
matches.push([translation, book, chapter, verse, text]);
}
}
}
const bookCounts = [...verseKeysByBook]
.map(([book, verses]) => [book, verses.size])
.sort((a, b) => a[0] - b[0]);
self.postMessage({
type: "result",
requestId,
query,
matches,
bookCounts,
totalTranslationMatches,
elapsedMs: performance.now() - started,
});
} catch (error) {
self.postMessage({ type: "error", requestId, error: error.message });
}
});
