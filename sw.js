// Keeps the site on the reader's device (see keepFilesOnDevice in app.js): the
// app's own files, and every chapter, original-language chapter, TSK and
// concordance file that has been read. A later visit then opens from the
// device instead of asking the server about each file one after another -- the
// server lets a browser rely on its copies for ten minutes only -- and what
// has been read once can be read again with no connection.
//
// Nothing here changes from build to build. A file whose address carries a
// version (?v=) never changes under that address, so the copy on the device
// always does. Only the page itself, index.html, which names the versions, has
// to be asked for: see openHome.
const CACHE_NAME = "site-files";
const HOME = new URL("./", self.location.href).href;

// How long opening the site waits to hear whether there is a newer build, with
// one already on the device: as good as always enough on an ordinary
// connection, so a new build shows on the first visit after it is out, as it
// would without this file. Past it the build at hand opens and the new one,
// fetched meanwhile, is what the next visit opens. A reader who reloads the
// page is asking for the newest one, and gets longer -- where the browser says
// it is a reload, which Safari doesn't.
const OPEN_WAIT_MS = 300;
const RELOAD_WAIT_MS = 5000;

// The Strong's dictionary and the search indexes are left to app.js and
// search-worker.js, which keep them in caches of their own.
const KEPT_ELSEWHERE = /\/data\/(?:strongs\.json|search\/)/;
const FONTS = new URL("./assets/fonts/", HOME).href;

// Chapters and such kept at most, the ones fetched longest ago going first.
const MAX_FILES = 1500;

// The copy on the device, if there is one. Storage that can't be read (full,
// or cleared from under this) only means asking the server.
async function copyOf(url) {
  try {
    return await (await caches.open(CACHE_NAME)).match(url, { ignoreVary: true });
  } catch {
    return undefined;
  }
}

function versionOf(url) {
  return new URL(url).searchParams.get("v");
}

function isKept(url) {
  if (!url.startsWith(HOME) || KEPT_ELSEWHERE.test(url)) return false;
  return Boolean(versionOf(url)) || url.startsWith(FONTS);
}

function isHome(url) {
  const { origin, pathname } = new URL(url);
  return [HOME, `${HOME}index.html`].includes(origin + pathname);
}

// The two versions an index.html names: the app's own files' and the data's.
async function versionsNamed(home) {
  const html = await home.clone().text();
  const named = (name) => html.match(new RegExp(`<meta name="${name}-version" content="([\\w.-]+)"`))?.[1];
  const versions = { app: named("asset"), data: named("data") };
  return versions.app && versions.data ? versions : null;
}

// What the site can't open without.
function filesOf({ app, data }) {
  return [`app.js?v=${app}`, `styles.css?v=${app}`, `search-worker.js?v=${app}&data=${data}`, `data/manifest.json?v=${data}`]
    .map((file) => new URL(file, HOME).href);
}

// The server's own caches don't look at the version in an address, so just
// after a new build is out an old app.js can still come back at the new
// address. scripts/deploy.py starts each of the app's files with the version it
// belongs to: one that says otherwise, or nothing, is used but not kept.
async function isWhatItSays(url, response) {
  if (!/\.(?:js|css)$/.test(new URL(url).pathname)) return true;
  return (await response.text()).startsWith(`/* ${versionOf(url)} */`);
}

// A file on its way is fetched once, whoever asks for it meanwhile.
const underway = new Map();

function fetchAndKeep(url) {
  if (!underway.has(url)) {
    const response = fetch(url);
    const kept = response.then(async (answer) => {
      if (!answer.ok || answer.redirected) return false;
      const copy = answer.clone();
      if (!await isWhatItSays(url, answer.clone())) return false;
      await (await caches.open(CACHE_NAME)).put(url, copy);
      return true;
    }).catch(() => false);
    underway.set(url, { response, kept });
    kept.then(() => underway.delete(url));
  }
  return underway.get(url);
}

async function keep(url) {
  if (await copyOf(url)) return true;
  return fetchAndKeep(url).kept;
}

async function fromDevice(event) {
  const { url } = event.request;
  const copy = await copyOf(url);
  if (copy) return copy;
  const { response, kept } = fetchAndKeep(url);
  event.waitUntil(kept);
  return (await response).clone();
}

// Takes over an index.html, once everything it can't open without is here too:
// the device never holds half a build.
async function adopt(home) {
  if (!home.ok || home.redirected) return false;
  const versions = await versionsNamed(home);
  if (!versions) return false;
  const kept = await Promise.all(filesOf(versions).map(keep));
  if (!kept.every(Boolean)) return false;
  await (await caches.open(CACHE_NAME)).put(HOME, home);
  return true;
}

// Drops what belongs to neither of the builds given, and what is over the
// limit. (A font carries no version: it goes with the build it came with.)
async function dropLeftovers(homes) {
  const builds = (await Promise.all(homes.filter(Boolean).map(versionsNamed))).filter(Boolean);
  if (!builds.length) return;
  const cache = await caches.open(CACHE_NAME);
  const current = new Set(builds.flatMap(({ app, data }) => [app, data]));
  const sameBuild = new Set(builds.map(({ app }) => app)).size === 1;
  const rest = [];
  for (const request of await cache.keys()) {
    if (request.url === HOME) continue;
    // (search-worker.js names the data's version besides its own.)
    const named = [...new URL(request.url).searchParams.values()];
    if (named.length ? named.every((version) => current.has(version)) : sameBuild) rest.push(request);
    else await cache.delete(request);
  }
  const chapters = rest.filter(({ url }) => url.includes("/data/") && !url.includes("/data/manifest.json"));
  for (const request of chapters.slice(0, Math.max(0, chapters.length - MAX_FILES))) await cache.delete(request);
}

async function openHome(event) {
  const held = await copyOf(HOME);
  const asked = fetch(event.request);
  // (The copy is taken before the page gets to read the answer.)
  const adopted = asked.then((answer) => adopt(answer.clone())).catch(() => false);
  event.waitUntil(adopted.then(async () => dropLeftovers([held?.clone(), await copyOf(HOME)])).catch(() => {}));
  if (!held) return asked;
  const patience = ["no-cache", "reload"].includes(event.request.cache) ? RELOAD_WAIT_MS : OPEN_WAIT_MS;
  const answer = await Promise.race([
    asked.catch(() => null),
    new Promise((resolve) => { setTimeout(resolve, patience, null); }),
  ]);
  return answer?.ok ? answer : held.clone();
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    if (!await adopt(await fetch(HOME))) throw new Error("Could not keep the site");
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (request.mode === "navigate") {
    if (isHome(request.url)) event.respondWith(openHome(event));
  } else if (isKept(request.url)) {
    event.respondWith(fromDevice(event));
  }
});

// A first visit has loaded its files before this was there to keep them: the
// page names them, and they come out of the browser's own cache.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "keep") return;
  event.waitUntil(Promise.all(event.data.urls.filter(isKept).map(keep)));
});
