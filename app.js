/* 20261001-163 */
const STORAGE_KEY = "side-by-side-bible:v1";
const TRANSLATION_COLORS = {
ESV: "#b45f06",
NIV: "#3c78d8",
KJV: "#274e13",
NASB: "#134f5c",
NRSV: "#85200c",
NLT: "#351c75",
GAE: "#45818e",
KRV: "#a64d79",
SAENEW: "#674ea7",
WLB: "#741b47",
KLB: "#cc4125",
EASY: "#38761d",
CNV: "#073763",
TB: "#783f04",
HEB: "#7f6000",
GRK: "#1155cc",
LXX: "#6aa84f",
STR: "#e06666",
TSK: "#8e7cc3",
NOTE: "#c27ba0",
};
const TRANSLATION_GROUPS = [
{ label: "English", ids: ["NIV", "ESV", "KJV", "NASB", "NRSV", "NLT"] },
{ label: "Korean", ids: ["GAE", "SAENEW", "WLB", "KLB", "EASY", "KRV"] },
{ label: "Chinese", ids: ["CNV"] },
{ label: "Indonesian", ids: ["TB"] },
];
const TRANSLATION_CANONICAL_ORDER = TRANSLATION_GROUPS.flatMap((group) => group.ids);
const DEFAULT_ENABLED_TRANSLATIONS = ["NIV", "GAE"];
const DEFAULT_BOLD_TRANSLATIONS = [];
const DEFAULT_DIMMED_TRANSLATIONS = [];
const TEXT_STYLE_FIELDS = {
bold: "boldTranslations",
italic: "italicTranslations",
underline: "underlineTranslations",
};
const TEXT_COLOR_PALETTE = [
["#000000", "#434343", "#666666", "#999999", "#b7b7b7", "#cccccc", "#d9d9d9", "#efefef", "#f3f3f3", "#ffffff"],
["#980000", "#ff0000", "#ff9900", "#ffff00", "#00ff00", "#00ffff", "#4a86e8", "#0000ff", "#9900ff", "#ff00ff"],
["#e6b8af", "#f4cccc", "#fce5cd", "#fff2cc", "#d9ead3", "#d0e0e3", "#c9daf8", "#cfe2f3", "#d9d2e9", "#ead1dc"],
["#dd7e6b", "#ea9999", "#f9cb9c", "#ffe599", "#b6d7a8", "#a2c4c9", "#a4c2f4", "#9fc5e8", "#b4a7d6", "#d5a6bd"],
["#cc4125", "#e06666", "#f6b26b", "#ffd966", "#93c47d", "#76a5af", "#6d9eeb", "#6fa8dc", "#8e7cc3", "#c27ba0"],
["#a61c00", "#cc0000", "#e69138", "#f1c232", "#6aa84f", "#45818e", "#3c78d8", "#3d85c6", "#674ea7", "#a64d79"],
["#85200c", "#990000", "#b45f06", "#bf9000", "#38761d", "#134f5c", "#1155cc", "#0b5394", "#351c75", "#741b47"],
["#5b0f00", "#660000", "#783f04", "#7f6000", "#274e13", "#0c343d", "#1c4587", "#073763", "#20124d", "#4c1130"],
];
const PALETTE_COLORS = TEXT_COLOR_PALETTE.flat();
const NEUTRAL_TEXT_COLORS = new Set(TEXT_COLOR_PALETTE[0]);
const BLACK_TEXT_COLOR = TEXT_COLOR_PALETTE[0][0];
const WHITE_TEXT_COLOR = TEXT_COLOR_PALETTE[0][9];
const LEGACY_GRAY_TEXT_COLOR = "#918c84";
const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/;
const DARK_TEXT_SURFACE = "#2c2721";
const DARK_TEXT_MIN_CONTRAST = 4.7;
const HIGHLIGHT_PALETTE_COLORS = PALETTE_COLORS;
const LEGACY_HIGHLIGHT_COLORS = {
red: "#f4cccc",
orange: "#fce5cd",
yellow: "#fff2cc",
green: "#d9ead3",
blue: "#cfe2f3",
purple: "#d9d2e9",
};
const DEFAULT_HIGHLIGHT_COLOR = LEGACY_HIGHLIGHT_COLORS.red;
const HIGHLIGHT_INKS = ["#221f1a", "#ffffff", "#000000"];
const HIGHLIGHT_INK_MIN_CONTRAST = 4.5;
const HIGHLIGHT_PICK_MIN_CONTRAST = 3;
function hexToLinearRgb(hex) {
const value = Number.parseInt(hex.slice(1), 16);
return [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => {
const c = channel / 255;
return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});
}
function relativeLuminance(hex) {
const [r, g, b] = hexToLinearRgb(hex);
return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastRatio(hexA, hexB) {
const a = relativeLuminance(hexA);
const b = relativeLuminance(hexB);
return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
function hexToOklab(hex) {
const [r, g, b] = hexToLinearRgb(hex);
const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
return [
0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
];
}
function oklchToHex(lightness, chroma, hue) {
const linearRgb = (c) => {
const a = c * Math.cos(hue);
const b = c * Math.sin(hue);
const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
return [
4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
];
};
const inGamut = (c) => linearRgb(c).every((value) => value >= -0.0001 && value <= 1.0001);
let fitted = chroma;
if (!inGamut(chroma)) {
let low = 0;
let high = chroma;
for (let step = 0; step < 30; step += 1) {
const mid = (low + high) / 2;
if (inGamut(mid)) low = mid; else high = mid;
}
fitted = low;
}
const channels = linearRgb(fitted).map((value) => {
const c = Math.min(1, Math.max(0, value));
const encoded = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
return Math.round(encoded * 255).toString(16).padStart(2, "0");
});
return `#${channels.join("")}`;
}
const darkThemeTextColors = new Map();
function darkThemeTextColor(hex) {
if (hex === BLACK_TEXT_COLOR) return hex;
let lifted = darkThemeTextColors.get(hex);
if (lifted) return lifted;
lifted = hex;
if (contrastRatio(hex, DARK_TEXT_SURFACE) < DARK_TEXT_MIN_CONTRAST) {
const [lightness, a, b] = hexToOklab(hex);
const chroma = Math.hypot(a, b);
const hue = Math.atan2(b, a);
let low = lightness;
let high = 1;
for (let step = 0; step < 24; step += 1) {
const mid = (low + high) / 2;
const reads = contrastRatio(oklchToHex(mid, chroma, hue), DARK_TEXT_SURFACE) >= DARK_TEXT_MIN_CONTRAST;
if (reads) high = mid; else low = mid;
}
lifted = oklchToHex(high, chroma, hue);
}
darkThemeTextColors.set(hex, lifted);
return lifted;
}
function nearestPaletteColor(hex, candidates) {
const [l1, a1, b1] = hexToOklab(hex);
let nearest = candidates[0];
let nearestDistance = Infinity;
for (const candidate of candidates) {
const [l2, a2, b2] = hexToOklab(candidate);
const distance = (l1 - l2) ** 2 + (a1 - a2) ** 2 + (b1 - b2) ** 2;
if (distance < nearestDistance) {
nearest = candidate;
nearestDistance = distance;
}
}
return nearest;
}
function normalizedTextColor(id, color) {
if (color === "own") {
return TRANSLATION_COLORS[id] ? nearestPaletteColor(TRANSLATION_COLORS[id], TEXT_COLOR_PALETTE.slice(1).flat()) : null;
}
if (color === "gray") return nearestPaletteColor(LEGACY_GRAY_TEXT_COLOR, TEXT_COLOR_PALETTE[0].slice(1));
if (typeof color !== "string") return null;
const hex = color.toLowerCase();
if (!HEX_COLOR_PATTERN.test(hex)) return null;
const grayHex = hex.slice(1, 3) === hex.slice(3, 5) && hex.slice(3, 5) === hex.slice(5, 7);
const cell = PALETTE_COLORS.includes(hex)
? hex
: nearestPaletteColor(hex, grayHex ? TEXT_COLOR_PALETTE[0] : PALETTE_COLORS);
return cell;
}
function themeTextColor() {
return state.theme === "dark" ? WHITE_TEXT_COLOR : BLACK_TEXT_COLOR;
}
function chromaticTextColor(color) {
return typeof color === "string" && HEX_COLOR_PATTERN.test(color) && !NEUTRAL_TEXT_COLORS.has(color) ? color : null;
}
function normalizedHighlightColor(value) {
if (typeof value !== "string") return null;
if (Object.hasOwn(LEGACY_HIGHLIGHT_COLORS, value)) return LEGACY_HIGHLIGHT_COLORS[value];
const hex = value.toLowerCase();
if (!HEX_COLOR_PATTERN.test(hex)) return null;
return HIGHLIGHT_PALETTE_COLORS.includes(hex) ? hex : nearestPaletteColor(hex, HIGHLIGHT_PALETTE_COLORS);
}
const highlightInks = new Map();
function highlightInk(fill) {
let ink = highlightInks.get(fill);
if (ink) return ink;
let bestContrast = 0;
for (const candidate of HIGHLIGHT_INKS) {
const contrast = contrastRatio(fill, candidate);
if (contrast >= HIGHLIGHT_INK_MIN_CONTRAST) {
ink = candidate;
break;
}
if (contrast > bestContrast) {
ink = candidate;
bestContrast = contrast;
}
}
highlightInks.set(fill, ink);
return ink;
}
function styleHighlightMark(mark, color, pick = null) {
const keepPick = typeof pick === "string"
&& HEX_COLOR_PATTERN.test(pick)
&& contrastRatio(color, pick) >= HIGHLIGHT_PICK_MIN_CONTRAST;
mark.style.setProperty("--highlight-color", color);
mark.style.setProperty("--highlight-ink", keepPick ? pick : highlightInk(color));
}
const LXX_ENABLED = false;
const ORIGINAL_LANGUAGE_META = {
HEB: { id: "HEB", label: "HEB", name: "Hebrew Interlinear", testament: "old", exclusive: true },
GRK: { id: "GRK", label: "GRK", name: "Greek Interlinear", testament: "new", exclusive: true },
...(LXX_ENABLED
? { LXX: { id: "LXX", label: "LXX", name: "Septuagint Interlinear", testament: "old", exclusive: false } }
: {}),
};
const ORIGINAL_LANGUAGE_TESTAMENT_NOTE = LXX_ENABLED
? "HEB and LXX are Old Testament texts, GRK the New Testament's."
: "HEB is an Old Testament text, GRK the New Testament's.";
const ORIGINAL_LANGUAGE_IDS = Object.keys(ORIGINAL_LANGUAGE_META);
const EXCLUSIVE_ORIGINAL_LANGUAGE_IDS = ORIGINAL_LANGUAGE_IDS.filter((id) => ORIGINAL_LANGUAGE_META[id].exclusive);
const ORIGINAL_LANGUAGE_PARTS = ["translit", "gloss"];
const STUDY_TOOL_META = {
STR: { id: "STR", label: "STR", name: "Strong's Concordance" },
TSK: { id: "TSK", label: "TSK", name: "Treasury of Scripture Knowledge" },
};
const STUDY_TOOL_IDS = Object.keys(STUDY_TOOL_META);
const NOTE_TRANSLATION_META = { NOTE: { id: "NOTE", label: "MEMO", name: "Memo" } };
const STUDY_TAB_IDS = [...STUDY_TOOL_IDS, "NOTE"];
function blendTranslationColors(whiteRatio) {
return Object.fromEntries(
Object.entries(TRANSLATION_COLORS).map(([id, hex]) => {
const channel = (start) => {
const value = Number.parseInt(hex.slice(start, start + 2), 16);
return Math.round(value + (255 - value) * whiteRatio);
};
return [id, `rgb(${channel(1)}, ${channel(3)}, ${channel(5)})`];
}),
);
}
const DIM_TRANSLATION_COLORS = blendTranslationColors(0.55);
const TRANSLATION_COLORS_DARK = Object.fromEntries(
Object.entries(TRANSLATION_COLORS).map(([id, hex]) => [id, darkThemeTextColor(hex)]),
);
function setTranslationColor(element, id) {
element.style.setProperty("--translation-color", TRANSLATION_COLORS[id]);
element.style.setProperty("--translation-color-dark", TRANSLATION_COLORS_DARK[id]);
}
const ASSET_VERSION = document.querySelector('meta[name="asset-version"]').content;
const DATA_VERSION = document.querySelector('meta[name="data-version"]').content;
const KOREAN_WORDS = {
"Reset to the default view": "처음 화면으로 되돌리기",
"Search Bible": "성경 검색",
"Cancel move": "이동 취소",
"Cancel link": "연동 취소",
"Add Bible panel": "패널 추가",
"More options": "더 보기",
"Panel View": "패널 뷰",
"Panels per screen": "화면에 보이는 패널 수",
"Show one panel": "패널 하나",
"Fit panels to width": "화면 너비에 맞춘 여러 패널",
"Number of panels to fit to screen width": "화면 너비에 맞출 패널 수",
"Font Size": "글자 크기",
"Bible text size, every panel": "모든 패널의 본문 글자 크기",
"Decrease text size": "글자 작게",
"Text size": "글자 크기",
"Increase text size": "글자 크게",
"Light / Dark": "라이트 / 다크",
"Theme": "화면 색",
"Light": "라이트",
"Dark": "다크",
"Language": "언어",
"Highlight": "형광펜",
"Bookmark": "책갈피",
"Memo": "메모",
"Concordance": "원어 사전",
"Cross Reference": "관주",
"Cross reference": "관주",
"Information": "도움말",
"Previous passage in history": "이전에 본 구절",
"Next passage in history": "다음에 본 구절",
"Delete panel": "패널 삭제",
"Show or hide linked panels": "연동된 패널 보이기 / 숨기기",
"Show linked panels": "연동된 패널 보이기",
"Hide linked panels": "연동된 패널 숨기기",
"Panel settings": "패널 설정",
"Bible text size": "본문 글자 크기",
"Scroll / Page": "스크롤 / 페이지",
"Scroll / page": "스크롤 / 페이지",
"Scroll": "스크롤",
"Page": "페이지",
"One column": "페이지 1단",
"Two columns": "페이지 2단",
"Interleaved / Parallel": "절 교차 / 병렬",
"Interleaved / parallel": "절 교차 / 병렬",
"Stack translations vertically": "교차",
"Show translations side by side": "병렬",
"Lines / Paragraph": "절 구분 / 줄글",
"Lines / paragraph": "절 구분 / 줄글",
"Verses separated": "절 구분",
"Prose": "줄글",
"Verse Selection": "절 선택",
"Verse selection": "절 선택",
"Verse Numbers": "절 번호",
"Verse numbers": "절 번호",
"Version Labels": "역본 이름",
"Version labels": "역본 이름",
"Link Panels": "패널 연동",
"Link panels": "패널 연동",
"Full Screen": "전체화면",
"Full screen": "전체화면",
"Move here": "여기로 이동",
"Link with this panel": "이 패널과 연동",
"Previous chapter": "이전 장",
"Next chapter": "다음 장",
"Previous page": "이전 쪽",
"Next page": "다음 쪽",
"Previous book": "이전 권",
"Next book": "다음 권",
"Move panel left": "패널을 왼쪽으로",
"Move panel right": "패널을 오른쪽으로",
"Resize panel": "패널 너비 조절",
"Loading…": "불러오는 중…",
"Book": "성경",
"Chapter": "장",
"Verse": "절",
"Start chapter": "시작 장",
"Start verse": "시작 절",
"End chapter": "끝 장",
"End verse": "끝 절",
"OLD TESTAMENT": "구약",
"NEW TESTAMENT": "신약",
"CHAPTER": "장",
"VERSE": "절",
"No matches": "일치하는 항목이 없습니다",
"Versions": "역본",
"Add version": "역본 추가",
"Available versions": "추가할 수 있는 역본",
"Selected versions": "선택한 역본",
"{} translation": "{} 역본",
"{} style": "{} 글자 모양",
"Remove {}": "{} 빼기",
"Change style": "글자 모양 바꾸기",
"Drag to reorder": "끌어서 순서 바꾸기",
"English": "영어",
"Korean": "한국어",
"Chinese": "중국어",
"Indonesian": "인도네시아어",
"Original": "원어",
"Study": "연구 도구",
"Translation text style": "역본의 글자 모양",
"Bold": "굵게",
"Italic": "기울임",
"Underline": "밑줄",
"Text color": "글자 색",
"Black (default on the light theme)": "검은색 (라이트의 기본 색)",
"White (default on the dark theme)": "흰색 (다크의 기본 색)",
"Transliteration": "음역",
"English meaning": "영어 뜻",
"Select at least one translation.": "역본을 하나 이상 선택하세요.",
"Verse selection mode": "절 선택 방식",
"Select verse range": "범위 선택",
"Select individual verses": "개별 선택",
"Copy selected verses": "선택한 절 복사",
"Related passages": "관주",
"Cancel verse selection": "절 선택 취소",
"Dictionary and concordance": "원어 사전",
"Copy word": "단어 복사",
"Close word lookup": "단어 선택 취소",
"Change highlight color": "형광펜 색 바꾸기",
"Remove highlight": "형광펜 지우기",
"Keep highlight": "형광펜 그대로 두기",
"Remove bookmark": "책갈피 지우기",
"Keep bookmark": "책갈피 그대로 두기",
"Remove memo": "메모 지우기",
"Keep memo": "메모 그대로 두기",
"View memo": "메모 보기",
"Copy": "복사",
"Close copy options": "복사 닫기",
"Add copy version": "복사할 역본 추가",
"Available copy versions": "복사할 수 있는 역본",
"Copy versions": "복사할 역본",
"Order": "순서",
"Verse by Verse": "절 단위로 복사",
"Version by Version": "역본 단위로 복사",
"Numbering": "절 번호",
"Text Only": "본문만 복사",
"Text with Numbers": "절 번호 포함 복사",
"Copied": "복사했습니다",
"Close highlight options": "형광펜 닫기",
"Add highlight version": "형광펜을 칠할 역본 추가",
"Available highlight versions": "형광펜을 칠할 수 있는 역본",
"Highlight versions": "형광펜을 칠할 역본",
"Color": "색상",
"Highlight color": "형광펜 색상",
"Apply highlight": "형광펜 칠하기",
"Close memo options": "메모 닫기",
"Apply memo": "메모 저장",
"Type a memo.": "메모를 입력하세요.",
"Select a version.": "역본을 선택하세요.",
"Nothing to copy here: HEB is an Old Testament text, GRK the New Testament's.": "복사할 본문이 없습니다. HEB는 구약, GRK는 신약입니다.",
"Nothing to copy here: HEB and LXX are Old Testament texts, GRK the New Testament's.": "복사할 본문이 없습니다. HEB와 LXX는 구약, GRK는 신약입니다.",
"Nothing to highlight here: HEB is an Old Testament text, GRK the New Testament's.": "형광펜을 칠할 본문이 없습니다. HEB는 구약, GRK는 신약입니다.",
"Nothing to highlight here: HEB and LXX are Old Testament texts, GRK the New Testament's.": "형광펜을 칠할 본문이 없습니다. HEB와 LXX는 구약, GRK는 신약입니다.",
"Search": "검색",
"Close search": "검색 닫기",
"Previous search": "이전 검색",
"Next search": "다음 검색",
"Keyword": "검색어",
"Clear search": "검색어 지우기",
"Add search version": "검색할 역본 추가",
"Available search versions": "검색할 수 있는 역본",
"Search versions": "검색할 역본",
"Books in search results": "검색 결과에 나온 성경",
"No results. Try another word or a shorter form.": "검색 결과가 없습니다. 다른 단어나 더 짧은 단어로 찾아보세요.",
"Total": "전체",
"View {}": "{} 보기",
"Copy {}": "{} 복사",
"Cross references for {}": "{} 관주",
"Remove highlight for {}": "{} 형광펜 지우기",
"Remove highlight for {}: delete": "{} 형광펜 지우기: 삭제",
"Remove highlight for {}: keep": "{} 형광펜 지우기: 취소",
"Remove bookmark for {}": "{} 책갈피 지우기",
"Remove bookmark for {}: delete": "{} 책갈피 지우기: 삭제",
"Remove bookmark for {}: keep": "{} 책갈피 지우기: 취소",
"Remove memo for {}": "{} 메모 지우기",
"Remove memo for {}: delete": "{} 메모 지우기: 삭제",
"Remove memo for {}: keep": "{} 메모 지우기: 취소",
"Close dictionary": "원어 사전 닫기",
"Close cross references": "관주 닫기",
"Previous cross reference": "이전 관주",
"Next cross reference": "다음 관주",
"Hide verse text": "본문 접기",
"Show verse text": "본문 펼치기",
"No cross references found.": "관주가 없습니다.",
"Verse text unavailable.": "본문을 불러올 수 없습니다.",
"Close highlight list": "형광펜 목록 닫기",
"Close bookmark list": "책갈피 목록 닫기",
"Close memo list": "메모 목록 닫기",
"Close info": "도움말 닫기",
"No highlights yet.": "아직 형광펜을 칠한 절이 없습니다.",
"No bookmarks yet.": "아직 책갈피가 없습니다.",
"No memos yet.": "아직 메모가 없습니다.",
};
function inKorean() {
return state?.language === "ko";
}
function uiWords(english, about = "") {
const said = inKorean() ? KOREAN_WORDS[english] ?? english : english;
return said.replace("{}", () => (Array.isArray(about) ? passageName(...about) : about));
}
function bookName(bookId) {
const book = manifest.books[bookId];
return inKorean() ? book.ko : book.en;
}
function passageName(bookId, chapter, verse) {
return chapter === undefined ? bookName(bookId) : `${bookName(bookId)} ${chapter}:${verse}`;
}
const saidIn = new WeakMap();
function say(element, place, english, about) {
if (!saidIn.has(element)) saidIn.set(element, {});
saidIn.get(element)[place] = [english, about];
writeWords(element, place);
}
function writeWords(element, place) {
const [english, about] = saidIn.get(element)[place];
const said = uiWords(english, about);
if (place !== "text") {
element.setAttribute(place, said);
return;
}
element.textContent = said;
if (inKorean() && said !== english) element.lang = "ko";
else element.removeAttribute("lang");
}
function noteStaticWords(root) {
const note = (element, place, english) => {
const said = saidIn.get(element) ?? {};
if (!said[place] && KOREAN_WORDS[english]) saidIn.set(element, { ...said, [place]: [english] });
};
for (const element of root.querySelectorAll("[data-words]")) note(element, "text", element.textContent.trim());
for (const element of root.querySelectorAll("[aria-label], [title], [placeholder]")) {
if (element.closest('[class*="strongs-nav"], .info-results')) continue;
for (const place of ["aria-label", "title", "placeholder"]) note(element, place, element.getAttribute(place));
}
}
function translateUnder(root) {
if (inKorean()) noteStaticWords(root);
for (const element of root.querySelectorAll("*")) {
const said = saidIn.get(element);
if (said) Object.keys(said).forEach((place) => writeWords(element, place));
}
}
const MOBILE_LAYOUT_QUERY = "(max-width: 820px), (max-width: 1366px) and (any-pointer: coarse)";
const mobileLayout = window.matchMedia(MOBILE_LAYOUT_QUERY);
const landscapeMobile = window.matchMedia(
"(orientation: landscape) and (max-width: 1366px) and (any-pointer: coarse)",
);
const touchPanelToggleLayout = window.matchMedia(
"(orientation: landscape) and (max-width: 1366px) and (any-pointer: coarse), "
+ "(min-width: 600px) and (max-width: 1366px) and (any-pointer: coarse)",
);
const phonePortraitLayout = window.matchMedia("(orientation: portrait) and (max-width: 599px)");
const portraitLayout = window.matchMedia("(orientation: portrait)");
const coarsePointer = window.matchMedia("(any-pointer: coarse)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let lastKeyWasTab = false;
window.addEventListener("keydown", (event) => {
lastKeyWasTab = event.key === "Tab";
}, true);
window.addEventListener("pointerdown", () => {
lastKeyWasTab = false;
}, true);
const panelTrack = document.querySelector("#panel-track");
const panelTemplate = document.querySelector("#panel-template");
const addPanelButton = document.querySelector("#add-panel");
const cancelMovePickingButton = document.querySelector("#cancel-move-picking");
const searchDialog = document.querySelector("#search-dialog");
const themeLightButton = document.querySelector("#theme-light");
const themeDarkButton = document.querySelector("#theme-dark");
const languageEnglishButton = document.querySelector("#language-english");
const languageKoreanButton = document.querySelector("#language-korean");
const pageFontSizeDownButton = document.querySelector("#font-size-down");
const pageFontSizeUpButton = document.querySelector("#font-size-up");
const pageFontSizeValue = document.querySelector("#font-size-value");
const openSearchButton = document.querySelector("#open-search");
const closeSearchButton = document.querySelector("#close-search");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const searchInputClear = document.querySelector("#search-input-clear");
const searchHistoryBackButton = document.querySelector("#search-history-back");
const searchHistoryForwardButton = document.querySelector("#search-history-forward");
const searchTranslationList = document.querySelector("#search-translation-list");
const searchTranslationPicker = document.querySelector("#search-translation-picker");
const searchTranslationPickerToggle = document.querySelector("#search-translation-picker-toggle");
const searchTranslationPickerMenu = document.querySelector("#search-translation-picker-menu");
const searchMeta = document.querySelector("#search-meta");
const searchTranslationControls = document.querySelector("#search-translation-controls");
const searchBookList = document.querySelector("#search-book-list");
const searchResults = document.querySelector("#search-results");
const panelCountOneButton = document.querySelector("#panel-count-one");
const panelCountTwoButton = document.querySelector("#panel-count-two");
const panelFitCountInput = document.querySelector("#panel-fit-count-input");
const panelFitCountMenu = document.querySelector(".panel-fit-count-combo .combo-menu");
const copyDialog = document.querySelector("#copy-dialog");
const closeCopyButton = document.querySelector("#close-copy");
const cancelCopyButton = document.querySelector("#cancel-copy");
const confirmCopyButton = document.querySelector("#confirm-copy");
const copyBookInput = document.querySelector("#copy-book-input");
const copyChapterInput = document.querySelector("#copy-chapter-input");
const copyStartVerseInput = document.querySelector("#copy-start-verse-input");
const copyEndVerseInput = document.querySelector("#copy-end-verse-input");
const copyTranslations = document.querySelector("#copy-translations");
const copyTranslationPicker = document.querySelector("#copy-translation-picker");
const copyTranslationPickerToggle = document.querySelector("#copy-translation-picker-toggle");
const copyTranslationPickerMenu = document.querySelector("#copy-translation-picker-menu");
const copyStatus = document.querySelector("#copy-status");
const copyOrderOptions = copyDialog.querySelectorAll(".copy-order-option[data-copy-order]");
const copyDivisionOn = document.querySelector("#copy-division-on");
const copyDivisionOff = document.querySelector("#copy-division-off");
const copyOrderLegendEl = document.querySelector("#copy-order-legend");
const copyOrderGroupEl = document.querySelector("#copy-order-group");
const copyNumberingGroupEl = document.querySelector("#copy-numbering-group");
const copyNumberingOptions = copyNumberingGroupEl.querySelectorAll(".copy-order-option[data-copy-numbering]");
let copyOrder = "verse";
let copyReadingModeOn = false;
let copyReadingNumbering = "off";
const copyEndChapterInput = document.querySelector("#copy-end-chapter-input");
let copyRange = null;
const highlightDialog = document.querySelector("#highlight-dialog");
const closeHighlightButton = document.querySelector("#close-highlight");
const confirmHighlightButton = document.querySelector("#confirm-highlight");
const highlightBookInput = document.querySelector("#highlight-book-input");
const highlightChapterInput = document.querySelector("#highlight-chapter-input");
const highlightStartVerseInput = document.querySelector("#highlight-start-verse-input");
const highlightEndVerseInput = document.querySelector("#highlight-end-verse-input");
const highlightTranslations = document.querySelector("#highlight-translations");
const highlightTranslationPicker = document.querySelector("#highlight-translation-picker");
const highlightTranslationPickerToggle = document.querySelector("#highlight-translation-picker-toggle");
const highlightTranslationPickerMenu = document.querySelector("#highlight-translation-picker-menu");
const highlightStatus = document.querySelector("#highlight-status");
const highlightColorGrid = document.querySelector("#highlight-color-grid");
const highlightManagePopup = document.querySelector("#highlight-manage-popup");
const highlightManageSwatch = document.querySelector("#highlight-manage-swatch");
const highlightManageRemoveButton = document.querySelector("#highlight-manage-remove");
const highlightColorPopup = document.querySelector("#highlight-color-popup");
let highlightColor = DEFAULT_HIGHLIGHT_COLOR;
const highlightEndChapterInput = document.querySelector("#highlight-end-chapter-input");
let highlightRange = null;
let highlightPanelState = null;
let highlightTranslationOrder = [];
const highlightTranslationStyle = createDialogTranslationStyle();
let highlightTranslationControl = null;
let highlightManageTarget = null;
let highlightManageAnchorRect = null;
let highlightManagePanelEl = null;
const bookmarkManagePopup = document.querySelector("#bookmark-manage-popup");
const bookmarkManageRemoveButton = document.querySelector("#bookmark-manage-remove");
let bookmarkManageTarget = null;
let bookmarkManageAnchorRect = null;
let bookmarkManagePanelEl = null;
const chipModePopup = document.querySelector("#chip-mode-popup");
const chipColorPopup = document.querySelector("#chip-color-popup");
const chipModePopupHome = chipModePopup.parentElement;
const chipModeStyleButtons = [...chipModePopup.querySelectorAll(".chip-mode-style")];
const chipModeColorButton = document.querySelector("#chip-mode-color");
const chipModeParts = document.querySelector("#chip-mode-parts");
const chipColorCells = [];
let chipModeTarget = null;
let chipModeAnchorRect = null;
let chipModePanelEl = null;
let chipModeScrollCloseSuppressed = 0;
const noteDialog = document.querySelector("#note-dialog");
const closeNoteButton = document.querySelector("#close-note");
const confirmNoteButton = document.querySelector("#confirm-note");
const noteBookInput = document.querySelector("#note-book-input");
const noteChapterInput = document.querySelector("#note-chapter-input");
const noteStartVerseInput = document.querySelector("#note-start-verse-input");
const noteEndVerseInput = document.querySelector("#note-end-verse-input");
const noteStatus = document.querySelector("#note-status");
const noteTextarea = document.querySelector("#note-textarea");
const noteEndChapterInput = document.querySelector("#note-end-chapter-input");
let noteRange = null;
let notePanelState = null;
const noteViewPopup = document.querySelector("#note-view-popup");
const noteViewTitle = document.querySelector("#note-view-title");
const noteViewBody = document.querySelector("#note-view-body");
const noteViewRemoveButton = document.querySelector("#note-view-remove");
let noteViewTarget = null;
let noteViewAnchorRect = null;
let noteViewPanelEl = null;
let pendingMoveReference = null;
const cancelLinkPickingButton = document.querySelector("#cancel-link-picking");
let pendingLinkSource = null;
let openPanelMoreMenuId = null;
let linkGroupIdCounter = 0;
const strongsDialog = document.querySelector("#strongs-dialog");
const closeStrongsButton = document.querySelector("#close-strongs");
const strongsDialogTitle = document.querySelector("#strongs-dialog-title");
const strongsBiblehubLink = document.querySelector("#strongs-biblehub-link");
const strongsDialogBody = document.querySelector("#strongs-dialog-body");
const strongsNav = document.querySelector("#strongs-nav");
const strongsNavPrev = document.querySelector("#strongs-nav-prev");
const strongsNavNext = document.querySelector("#strongs-nav-next");
const strongsLangPicker = document.querySelector("#strongs-lang-picker");
const strongsLangToggle = document.querySelector("#strongs-lang-toggle");
const strongsLangToggleLabel = document.querySelector("#strongs-lang-toggle-label");
const strongsLangMenu = document.querySelector("#strongs-lang-menu");
const strongsNavNumber = document.querySelector("#strongs-nav-number");
const strongsNavEnglish = document.querySelector("#strongs-nav-english");
const strongsNavEnglishClear = document.querySelector("#strongs-nav-english-clear");
const strongsNavEnglishWrap = document.querySelector("#strongs-nav-english-wrap");
const strongsNavSuggestions = document.querySelector("#strongs-nav-suggestions");
const strongsNavSearch = document.querySelector("#strongs-nav-search");
const STRONGS_MAX_NUMBER = { H: 8674, G: 5624 };
function isClassicalStrongsCode(code) {
const match = /^([HG])(\d{4})$/.exec(code ?? "");
return Boolean(match) && Number(match[2]) >= 1 && Number(match[2]) <= STRONGS_MAX_NUMBER[match[1]];
}
const tskDialog = document.querySelector("#tsk-dialog");
const closeTskButton = document.querySelector("#close-tsk");
const tskDialogBody = document.querySelector("#tsk-dialog-body");
const tskHistoryBackButton = document.querySelector("#tsk-history-back");
const tskHistoryForwardButton = document.querySelector("#tsk-history-forward");
const tskBookInput = document.querySelector("#tsk-book-input");
const tskChapterInput = document.querySelector("#tsk-chapter-input");
const tskVerseInput = document.querySelector("#tsk-verse-input");
const tskTranslationControls = document.querySelector("#tsk-translation-controls");
const tskTranslationPicker = document.querySelector("#tsk-translation-picker");
const tskTranslationPickerToggle = document.querySelector("#tsk-translation-picker-toggle");
const tskTranslationPickerMenu = document.querySelector("#tsk-translation-picker-menu");
const tskTranslationList = document.querySelector("#tsk-translations");
const tskVerseText = document.querySelector("#tsk-verse-text");
const tskVerseSection = document.querySelector("#tsk-verse-section");
const siteBrand = document.querySelector("#site-brand");
const panelOptionsToggle = document.querySelector("#panel-options-toggle");
const panelOptionsDialog = document.querySelector("#panel-options-dialog");
const panelOptionsHighlightButton = document.querySelector("#panel-options-highlight");
const panelOptionsBookmarkButton = document.querySelector("#panel-options-bookmark");
const panelOptionsNoteButton = document.querySelector("#panel-options-note");
const panelOptionsDictionaryButton = document.querySelector("#panel-options-dictionary");
const panelOptionsTskButton = document.querySelector("#panel-options-tsk");
const panelOptionsInfoButton = document.querySelector("#panel-options-info");
const highlightListDialog = document.querySelector("#highlight-list-dialog");
const closeHighlightListButton = document.querySelector("#close-highlight-list");
const highlightListBody = document.querySelector("#highlight-list-body");
const bookmarkListDialog = document.querySelector("#bookmark-list-dialog");
const closeBookmarkListButton = document.querySelector("#close-bookmark-list");
const bookmarkListBody = document.querySelector("#bookmark-list-body");
const bookmarkListTranslationPicker = document.querySelector("#bookmark-list-translation-picker");
const bookmarkListTranslationPickerToggle = document.querySelector("#bookmark-list-translation-picker-toggle");
const bookmarkListTranslationPickerMenu = document.querySelector("#bookmark-list-translation-picker-menu");
const bookmarkListTranslationList = document.querySelector("#bookmark-list-translations");
const noteListDialog = document.querySelector("#note-list-dialog");
const closeNoteListButton = document.querySelector("#close-note-list");
const noteListBody = document.querySelector("#note-list-body");
const infoDialog = document.querySelector("#info-dialog");
const closeInfoButton = document.querySelector("#close-info");
let manifest;
let state;
let activePanelId;
let panelIdCounter = 0;
let searchRequestId = 0;
let copyPanelState = null;
let copyTranslationOrder = [];
const copyTranslationStyle = createDialogTranslationStyle();
let copyTranslationControl = null;
let searchTranslationOrder = [];
const searchTranslationStyle = createDialogTranslationStyle();
let searchTranslationControl = null;
const tskViewState = { book: 0, chapter: 1, verse: 1, data: null, anchors: [] };
let tskTranslationOrder = ["KJV"];
let tskTranslationControl = null;
const tskTranslationStyle = createDialogTranslationStyle();
let tskBookCombo = null;
let tskChapterCombo = null;
let tskVerseCombo = null;
let panelMutationInProgress = false;
let panelLayoutFrame = 0;
const chapterCache = new Map();
const interlinearCache = new Map();
let strongsDataPromise = null;
const englishmansCache = new Map();
const tskCache = new Map();
const panelElements = new Map();
const searchWorker = new Worker(`./search-worker.js?v=${ASSET_VERSION}&data=${DATA_VERSION}`);
const MAX_PANEL_FIT_COUNT = 6;
function isPanelFitCount(value) {
return Number.isInteger(value) && value >= 2 && value <= MAX_PANEL_FIT_COUNT;
}
function freshState() {
return {
theme: "light",
language: "en",
touchPanelCount: null,
desktopPanelMode: null,
panelFitCount: 2,
copySelectionMode: "range",
highlights: {},
bookmarks: {},
notes: {},
panels: [{
book: 0,
chapter: 1,
verse: 1,
enabledTranslations: [...DEFAULT_ENABLED_TRANSLATIONS],
boldTranslations: [...DEFAULT_BOLD_TRANSLATIONS],
italicTranslations: [],
underlineTranslations: [],
translationTextColors: {},
dimmedTranslations: [...DEFAULT_DIMMED_TRANSLATIONS],
originalLanguageHidden: false,
originalLanguageHiddenParts: [],
activeStudyTool: null,
verseDivision: true,
verseNumbers: true,
dividedChips: null,
pageMode: 0,
verseSelection: true,
translationNamesShown: true,
verseLayout: "stacked",
fontSize: DEFAULT_FONT_SIZE,
history: [{ book: 0, chapter: 1, verse: 1 }],
historyIndex: 0,
}],
};
}
function loadState() {
try {
const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
if (!stored || !Array.isArray(stored.panels)) return freshState();
return { ...freshState(), ...stored };
} catch {
return freshState();
}
}
function sanitizeState() {
const validTranslations = new Set([
...manifest.translations.map((item) => item.id),
...ORIGINAL_LANGUAGE_IDS,
...STUDY_TAB_IDS,
]);
let legacyEnabled = null;
if (Array.isArray(state.enabledTranslations)) {
legacyEnabled = state.enabledTranslations.filter((id) => validTranslations.has(id));
if (Array.isArray(state.translationOrder)) {
const position = new Map(state.translationOrder.map((id, index) => [id, index]));
legacyEnabled.sort((a, b) => (position.get(a) ?? 0) - (position.get(b) ?? 0));
}
legacyEnabled = [...new Set(legacyEnabled)];
}
delete state.enabledTranslations;
delete state.translationOrder;
delete state.verseLayout;
const legacyFontSize = clampFontSize(state.fontSize);
state.theme = state.theme === "dark" ? "dark" : "light";
state.language = state.language === "ko" ? "ko" : "en";
state.copySelectionMode = state.copySelectionMode === "individual" ? "individual" : "range";
{
const rawHighlights = state.highlights && typeof state.highlights === "object" && !Array.isArray(state.highlights)
? state.highlights
: {};
state.highlights = Object.fromEntries(
Object.entries(rawHighlights).flatMap(([key, color]) => {
const hex = normalizedHighlightColor(color);
return hex ? [[key, hex]] : [];
}),
);
}
{
const rawBookmarks = state.bookmarks && typeof state.bookmarks === "object" && !Array.isArray(state.bookmarks)
? state.bookmarks
: {};
state.bookmarks = Object.fromEntries(
Object.entries(rawBookmarks).filter(([key, marked]) => {
if (marked !== true) return false;
const parts = key.split(":");
return parts.length === 3 && parts.every((part) => /^\d+$/.test(part));
}),
);
}
{
const rawNotes = state.notes && typeof state.notes === "object" && !Array.isArray(state.notes)
? state.notes
: {};
state.notes = Object.fromEntries(
Object.entries(rawNotes).filter(([key, text]) => {
if (typeof text !== "string" || text.trim() === "") return false;
const parts = key.split(":");
return parts.length === 3 && parts.every((part) => /^\d+$/.test(part));
}),
);
}
const savedPanelCount = Number(state.touchPanelCount);
state.touchPanelCount = phonePortraitLayout.matches
? 1
: savedPanelCount === 1 || savedPanelCount === 2
? savedPanelCount
: landscapeMobile.matches ? 2 : 1;
const savedFitCount = Number(state.panelFitCount);
state.panelFitCount = isPanelFitCount(savedFitCount) ? savedFitCount : 2;
const savedDesktopMode = Number(state.desktopPanelMode);
state.desktopPanelMode = savedDesktopMode === 1 || isPanelFitCount(savedDesktopMode)
? savedDesktopMode
: desktopLikePanels() ? 2 : null;
state.panels = state.panels
.map((panel) => {
const book = Math.max(0, Math.min(Number(panel.book) || 0, manifest.books.length - 1));
const chapter = Math.max(1, Math.min(Number(panel.chapter) || 1, manifest.books[book].chapters));
const verse = Math.max(1, Number(panel.verse) || 1);
const width = panel.width == null ? Number.NaN : Number(panel.width);
const history = Array.isArray(panel.history)
? panel.history
.map((item) => ({
book: Math.max(0, Math.min(Number(item.book) || 0, manifest.books.length - 1)),
chapter: Math.max(1, Math.min(Number(item.chapter) || 1, manifest.books[
Math.max(0, Math.min(Number(item.book) || 0, manifest.books.length - 1))
].chapters)),
verse: Math.max(1, Number(item.verse) || 1),
}))
.slice(-100)
: [];
if (!history.length) history.push({ book, chapter, verse });
const historyIndex = Math.max(0, Math.min(Number(panel.historyIndex) || 0, history.length - 1));
let enabledTranslations = [...new Set(
(Array.isArray(panel.enabledTranslations) ? panel.enabledTranslations : legacyEnabled ?? DEFAULT_ENABLED_TRANSLATIONS)
.filter((id) => validTranslations.has(id)),
)];
let dimmedTranslations = [...new Set(
(Array.isArray(panel.dimmedTranslations) ? panel.dimmedTranslations : DEFAULT_DIMMED_TRANSLATIONS)
.filter((id) => enabledTranslations.includes(id)),
)];
let activeStudyTool = STUDY_TOOL_IDS.includes(panel.activeStudyTool) && enabledTranslations.includes(panel.activeStudyTool)
? panel.activeStudyTool
: null;
let originalLanguageHidden = Boolean(panel.originalLanguageHidden);
const linkGroupId = Number.isInteger(panel.linkGroupId) && panel.linkGroupId >= 0 ? panel.linkGroupId : null;
const verseDivision = linkGroupId != null || (panel.verseDivision !== false && panel.readingMode !== true);
let dividedChips = null;
if (!verseDivision) {
const saved = panel.dividedChips && typeof panel.dividedChips === "object" && Array.isArray(panel.dividedChips.enabledTranslations)
? panel.dividedChips
: null;
if (saved) {
const savedEnabled = [...new Set(saved.enabledTranslations.filter((id) => validTranslations.has(id)))];
dividedChips = {
enabledTranslations: savedEnabled,
dimmedTranslations: [...new Set((Array.isArray(saved.dimmedTranslations) ? saved.dimmedTranslations : [])
.filter((id) => savedEnabled.includes(id)))],
preStudyToolDimmed: null,
activeStudyTool: STUDY_TOOL_IDS.includes(saved.activeStudyTool) && savedEnabled.includes(saved.activeStudyTool)
? saved.activeStudyTool
: null,
originalLanguageHidden: Boolean(saved.originalLanguageHidden),
};
} else {
dividedChips = {
enabledTranslations: [...enabledTranslations],
dimmedTranslations: [...dimmedTranslations],
preStudyToolDimmed: null,
activeStudyTool,
originalLanguageHidden,
};
}
const flowIds = enabledTranslations.filter(isFlowTranslationId);
const flowId = saved
? flowIds[0]
: flowIds.find((id) => !dimmedTranslations.includes(id)
&& !(originalLanguageHidden && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id))) ?? flowIds[0];
enabledTranslations = flowId ? [flowId] : [];
dimmedTranslations = [];
activeStudyTool = null;
originalLanguageHidden = false;
}
const styledIds = new Set([...enabledTranslations, ...(dividedChips?.enabledTranslations ?? [])]);
const enabledStyleList = (saved, fallback = []) => [...new Set(
(Array.isArray(saved) ? saved : fallback).filter((id) => styledIds.has(id)),
)];
const boldTranslations = enabledStyleList(panel.boldTranslations, DEFAULT_BOLD_TRANSLATIONS);
const italicTranslations = enabledStyleList(panel.italicTranslations);
const underlineTranslations = enabledStyleList(panel.underlineTranslations);
const rawTextColors = panel.translationTextColors && typeof panel.translationTextColors === "object"
&& !Array.isArray(panel.translationTextColors)
? panel.translationTextColors
: {};
const translationTextColors = Object.fromEntries(
Object.entries(rawTextColors).flatMap(([id, color]) => {
if (!styledIds.has(id)) return [];
const hex = normalizedTextColor(id, color);
return hex ? [[id, hex]] : [];
}),
);
const originalLanguageHiddenParts = activeOriginalLanguageId([...styledIds])
&& Array.isArray(panel.originalLanguageHiddenParts)
? ORIGINAL_LANGUAGE_PARTS.filter((part) => panel.originalLanguageHiddenParts.includes(part))
: [];
const verseNumbers = panel.verseNumbers !== false;
const pageMode = linkGroupId != null || !panel.pageMode ? 0 : panel.pageMode === 2 ? 2 : 1;
const verseSelection = panel.verseSelection !== false;
const translationNamesShown = panel.translationNamesShown !== false;
const verseLayout = panel.verseLayout === "columns" ? "columns" : "stacked";
const fontSize = clampFontSize(panel.fontSize ?? legacyFontSize);
return {
book,
chapter,
verse,
history,
historyIndex,
width: Number.isFinite(width) ? Math.max(1, Math.min(width, 5000)) : null,
enabledTranslations,
boldTranslations,
italicTranslations,
underlineTranslations,
translationTextColors,
dimmedTranslations,
originalLanguageHidden,
originalLanguageHiddenParts,
activeStudyTool,
verseDivision,
verseNumbers,
dividedChips,
pageMode,
verseSelection,
translationNamesShown,
verseLayout,
fontSize,
linkGroupId,
};
})
.slice(0, 12);
if (!state.panels.length) state.panels = freshState().panels;
state.fontSize = state.panels.length === 1 || state.fontSize == null
? state.panels[0].fontSize
: clampFontSize(state.fontSize);
{
const rawLastRead = state.lastRead && typeof state.lastRead === "object" && !Array.isArray(state.lastRead)
? state.lastRead
: null;
const lastRead = {};
for (const [key, saved] of Object.entries(rawLastRead ?? {})) {
const book = Number(key);
if (!Number.isInteger(book) || book < 0 || book >= manifest.books.length) continue;
const chapter = Number(saved?.chapter);
const verse = Number(saved?.verse);
if (!Number.isInteger(chapter) || chapter < 1 || chapter > manifest.books[book].chapters) continue;
if (!Number.isInteger(verse) || verse < 1) continue;
lastRead[book] = { chapter, verse };
}
if (!rawLastRead) {
for (const panel of state.panels) {
for (const entry of [...panel.history, panel]) {
lastRead[entry.book] = { chapter: entry.chapter, verse: entry.verse };
}
}
}
state.lastRead = lastRead;
}
const groupCounts = new Map();
for (const panel of state.panels) {
if (panel.linkGroupId != null) groupCounts.set(panel.linkGroupId, (groupCounts.get(panel.linkGroupId) ?? 0) + 1);
}
for (const panel of state.panels) {
if (panel.linkGroupId != null && groupCounts.get(panel.linkGroupId) === 1) panel.linkGroupId = null;
}
}
function saveState() {
localStorage.setItem(
STORAGE_KEY,
JSON.stringify({
theme: state.theme,
language: state.language,
fontSize: state.fontSize,
touchPanelCount: state.touchPanelCount,
desktopPanelMode: state.desktopPanelMode,
panelFitCount: state.panelFitCount,
highlights: state.highlights,
bookmarks: state.bookmarks,
notes: state.notes,
lastRead: state.lastRead,
copySelectionMode: state.copySelectionMode,
panels: state.panels.map(({
book,
chapter,
verse,
history,
historyIndex,
width,
enabledTranslations,
boldTranslations,
italicTranslations,
underlineTranslations,
translationTextColors,
dimmedTranslations,
originalLanguageHidden,
originalLanguageHiddenParts,
activeStudyTool,
verseDivision,
verseNumbers,
dividedChips,
pageMode,
verseSelection,
translationNamesShown,
verseLayout,
fontSize,
linkGroupId,
}) => ({
book,
chapter,
verse,
history,
historyIndex,
width,
enabledTranslations,
boldTranslations,
italicTranslations,
underlineTranslations,
translationTextColors,
dimmedTranslations,
originalLanguageHidden,
originalLanguageHiddenParts,
activeStudyTool,
verseDivision,
verseNumbers,
dividedChips: dividedChips ? { ...dividedChips, preStudyToolDimmed: null } : null,
pageMode,
verseSelection,
translationNamesShown,
verseLayout,
fontSize,
linkGroupId,
})),
}),
);
noteStartFiles();
}
function desktopLikePanels() {
return !mobileLayout.matches || touchPanelToggleLayout.matches;
}
function forcePhonePortraitOnePanel() {
if (!phonePortraitLayout.matches || !state) return false;
panelTrack.classList.remove("fit-all-panels");
resetPanelWidths();
state.touchPanelCount = 1;
return true;
}
function isTwoPanelTouchMode() {
return Boolean(state && touchPanelToggleLayout.matches && state.desktopPanelMode === 2);
}
function enabledTranslationIds(panelState) {
return panelState ? panelState.enabledTranslations : [];
}
function isDialogTranslationId(id) {
return !STUDY_TOOL_IDS.includes(id) && id !== "NOTE";
}
function flowModeEligible(panelState) {
return panelState.linkGroupId == null;
}
function isFlowing(panelState) {
return !panelState.verseDivision && flowModeEligible(panelState);
}
function isFlowTranslationId(id) {
return !STUDY_TOOL_IDS.includes(id) && id !== "NOTE";
}
function flowTranslationOf(panelState) {
return panelState.enabledTranslations.find(isFlowTranslationId) ?? null;
}
function defaultFlowTranslation(panelState) {
const ids = panelState.enabledTranslations.filter(isFlowTranslationId);
const hidden = panelHiddenTranslations(panelState);
return ids.find((id) => !hidden.includes(id)) ?? ids[0] ?? null;
}
function enterFlowChips(panelState) {
panelState.dividedChips = {
enabledTranslations: [...panelState.enabledTranslations],
dimmedTranslations: [...panelState.dimmedTranslations],
preStudyToolDimmed: panelState.preStudyToolDimmed ? [...panelState.preStudyToolDimmed] : null,
activeStudyTool: panelState.activeStudyTool ?? null,
originalLanguageHidden: Boolean(panelState.originalLanguageHidden),
};
const id = defaultFlowTranslation(panelState);
panelState.enabledTranslations = id ? [id] : [];
panelState.dimmedTranslations = [];
panelState.preStudyToolDimmed = null;
panelState.activeStudyTool = null;
panelState.originalLanguageHidden = false;
}
function leaveFlowChips(panelState) {
const saved = panelState.dividedChips;
panelState.dividedChips = null;
if (!saved) return;
panelState.enabledTranslations = [...saved.enabledTranslations];
panelState.dimmedTranslations = [...saved.dimmedTranslations];
panelState.preStudyToolDimmed = saved.preStudyToolDimmed ? [...saved.preStudyToolDimmed] : null;
panelState.activeStudyTool = saved.activeStudyTool;
panelState.originalLanguageHidden = saved.originalLanguageHidden;
applyTranslationOrder(panelState, panelState.enabledTranslations);
}
function updateVerseDivisionControls(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
const flowing = isFlowing(panelState);
for (const [button, shown] of [[elements.verseDivisionOn, !flowing], [elements.verseDivisionOff, flowing]]) {
button.disabled = !flowModeEligible(panelState);
button.classList.toggle("selected", shown);
button.setAttribute("aria-pressed", String(shown));
}
const numbers = Boolean(panelState.verseNumbers);
elements.numberingToggle.classList.toggle("selected", numbers);
elements.numberingToggle.setAttribute("aria-pressed", String(numbers));
elements.panel.classList.toggle("flow-mode-active", flowing);
elements.panel.classList.toggle("verse-numbers-hidden", !numbers);
elements.verseLayoutStacked.disabled = flowing;
elements.verseLayoutColumns.disabled = flowing;
elements.translationNameToggle.disabled = flowing;
}
async function setVerseDivision(panelState, on) {
if (!flowModeEligible(panelState) || Boolean(panelState.verseDivision) === on) return;
const elements = panelElements.get(panelState.id);
if (!isPaging(panelState)) settleTopVerse(panelState);
clearPanelSelection(panelState);
clearWordLookup(panelState);
if (chipModeTarget?.panelState === panelState) hideChipModePopup();
const versions = panelState.enabledTranslations.filter(isFlowTranslationId);
const hidden = panelHiddenTranslations(panelState);
const settled = versions.length === 1 || versions.filter((id) => !hidden.includes(id)).length === 1;
if (on) {
leaveFlowChips(panelState);
panelState.flowBook = null;
} else {
enterFlowChips(panelState);
}
panelState.verseDivision = on;
panelState.pageOffset = 0;
resetPageRun(panelState);
panelState.scrollTargetVerse = panelState.verse;
saveState();
elements?.translationControl.render();
if (isPaging(panelState)) await preparePageData(panelState, panelState.book, panelState.chapter, 1);
renderPanelBody(panelState);
refreshTskCrossColumnTranslations(panelState);
if (!on && !settled) elements?.translationControl.open();
}
function toggleVerseNumbers(panelState) {
const putPlaceBack = keepReadingPlace(panelState);
panelState.verseNumbers = !panelState.verseNumbers;
saveState();
updateVerseDivisionControls(panelState);
if (isPaging(panelState)) resetPageRun(panelState);
renderPanelBody(panelState);
putPlaceBack();
}
const NBSP = "\u00A0";
function buildFlowContainer(panelState, translationId) {
const flow = document.createElement("div");
flow.className = "flow";
flow.addEventListener("click", (event) => {
if (!verseSelectionOn(panelState)) return;
const target = event.target instanceof Element ? event.target.closest(".flow-verse, .flow-chapter-head") : null;
const element = target?.classList.contains("flow-chapter-head") ? target.nextElementSibling : target;
if (!element?.classList.contains("flow-verse") || !flow.contains(element)) return;
const chapter = Number(element.dataset.chapter);
const verse = Number(element.dataset.verse);
selectVerse(panelState, verse, chapter);
pointTskAt(panelState, { book: panelState.book, chapter, verse });
});
if (!translationId) return flow;
flow.lang = translationLanguage(translationId);
const original = ORIGINAL_LANGUAGE_IDS.includes(translationId);
flow.classList.toggle("flow--interlinear", original);
if (original) flow.dir = flow.lang === "he" ? "rtl" : "ltr";
flow.classList.toggle("flow--bold", panelState.boldTranslations.includes(translationId));
flow.classList.toggle("flow--italic", panelState.italicTranslations.includes(translationId));
flow.classList.toggle("flow--underline", panelState.underlineTranslations.includes(translationId));
applyTextColorPick(flow, "flow--color-pick", panelState.translationTextColors[translationId]);
if (original) {
const hiddenParts = panelState.originalLanguageHiddenParts ?? [];
flow.classList.toggle("flow--translit-hidden", hiddenParts.includes("translit"));
flow.classList.toggle("flow--gloss-hidden", hiddenParts.includes("gloss"));
}
return flow;
}
function buildFlowChapterHead(chapter) {
const head = document.createElement("span");
head.className = "flow-chapter-head";
const number = document.createElement("span");
number.className = "flow-chapter-number";
number.textContent = `${chapter}${NBSP}`;
head.append(number);
return head;
}
function buildFlowVerse(panelState, source, translationId, verse, texts, start, end) {
const { book } = panelState;
const { chapter } = source;
const element = document.createElement("span");
element.className = "flow-verse";
element.dataset.chapter = String(chapter);
element.dataset.verse = String(verse);
element.dataset.offset = String(start);
if (start === 0) {
const number = document.createElement("span");
number.className = "flow-verse-number";
const bookmarked = Boolean(state.bookmarks[bookmarkKey(book, chapter, verse)]);
const note = state.notes[noteKey(book, chapter, verse)];
if (!bookmarked && !note) {
number.textContent = `${verse}${NBSP}`;
element.append(number);
} else {
const lead = document.createElement("span");
lead.className = "flow-verse-lead";
lead.classList.toggle("flow-verse-lead--noted", Boolean(note));
number.textContent = String(verse);
if (bookmarked) {
number.classList.add("flow-verse-number--bookmarked");
number.addEventListener("click", (event) => {
event.stopPropagation();
showBookmarkManagePopup(number, book, chapter, verse);
});
}
lead.append(number);
if (note) {
const icon = buildVerseNoteIcon(book, chapter, verse, note);
icon.classList.add("flow-note-icon");
lead.append(icon);
}
lead.append(NBSP);
element.append(lead);
}
}
const pick = panelState.translationTextColors[translationId];
const fill = state.highlights[highlightKey(translationId, book, chapter, verse)];
if (ORIGINAL_LANGUAGE_IDS.includes(translationId)) {
const tokens = (source.tokensFor(translationId, verse) ?? []).slice(start, end ?? undefined);
if (tokens.length) {
const row = buildInterlinearWordRow(
tokens,
translationLanguage(translationId),
interlinearWordClickHandler(panelState, verse, chapter),
interlinearWordSelectedTest(panelState, verse, chapter),
translationId,
fill ? { fill, pick } : null,
);
const words = document.createElement("span");
words.className = "flow-words";
words.append(...row.childNodes);
element.append(words);
}
} else {
const full = texts[translationId];
const text = hasVerseText(full) ? full.slice(start, end ?? undefined) : "";
if (text) {
const span = document.createElement("span");
span.className = "flow-text";
if (fill) {
const mark = document.createElement("span");
mark.className = "translation-text-highlight";
styleHighlightMark(mark, fill, pick);
mark.textContent = text;
mark.addEventListener("click", (event) => {
event.stopPropagation();
showHighlightManagePopup(mark, translationId, book, chapter, verse, fill);
});
span.append(mark);
} else {
span.textContent = text;
}
span.classList.toggle("flow-text--hyphen", end != null
&& FLOW_LATIN_LETTER.test(full[end - 1] ?? "") && FLOW_LATIN_LETTER.test(full[end] ?? ""));
element.append(span);
}
}
return element;
}
const FLOW_LATIN_LETTER = /[A-Za-z\u00C0-\u024F]/;
function buildFlowGap() {
const gap = document.createElement("span");
gap.className = "flow-gap";
gap.textContent = " ";
return gap;
}
function appendFlowChapter(flow, block) {
if (flow.childNodes.length) flow.append(buildFlowGap());
flow.append(block);
}
function buildFlowChapter(panelState, source, translationId, from = null, to = null) {
const verses = source.data.v;
const opens = Number(verses[0]?.[0]);
const block = document.createElement("span");
block.className = "flow-chapter";
block.dataset.chapter = String(source.chapter);
for (const [verseNumber, texts] of verses) {
const verse = Number(verseNumber);
if (from && verse < from.verse) continue;
if (to && (verse > to.verse || (verse === to.verse && to.offset <= 0))) break;
const start = from && verse === from.verse ? from.offset : 0;
const end = to && verse === to.verse ? to.offset : null;
if (block.childNodes.length) block.append(buildFlowGap());
if (start === 0 && verse === opens) block.append(buildFlowChapterHead(source.chapter));
block.append(buildFlowVerse(panelState, source, translationId, verse, texts, start, end));
}
return block.childNodes.length ? block : null;
}
function renderFlow(panelState, elements) {
const translationId = flowTranslationOf(panelState);
if (isPaging(panelState)) renderFlowPage(panelState, elements, translationId);
else renderFlowScroll(panelState, elements, translationId);
syncFlowFill(elements.content.querySelector(".flow"));
}
function flowBookOf(panelState) {
const { book } = panelState;
if (panelState.flowBook?.book !== book) {
panelState.flowBook = { book, data: new Map(), words: new Map(), loading: new Set(), failed: new Set() };
}
return panelState.flowBook;
}
function flowChapterSource(panelState, store, translationId, chapter) {
const own = chapter === panelState.chapter;
const data = own ? panelState.data : store.data.get(chapter);
if (!data) return null;
if (!ORIGINAL_LANGUAGE_IDS.includes(translationId)) return { chapter, data, tokensFor: () => null };
let words = store.words.get(`${translationId}:${chapter}`);
const entry = own ? panelState.interlinearVerses?.[translationId] : null;
if (!words && entry && !entry.loading && entry.book === panelState.book && entry.chapter === chapter) words = entry.map;
if (!words) return null;
return { chapter, data, tokensFor: (id, verse) => words.get(verse) ?? null };
}
function flowChapterFailed(store, translationId, chapter) {
return store.failed.has(String(chapter)) || store.failed.has(`${translationId}:${chapter}`);
}
function requestFlowBook(panelState, store, translationId) {
const { book } = store;
const original = ORIGINAL_LANGUAGE_IDS.includes(translationId);
const loads = [];
const fetchOnce = (key, load) => {
if (store.loading.has(key) || store.failed.has(key)) return;
store.loading.add(key);
loads.push(load()
.catch(() => store.failed.add(key))
.finally(() => store.loading.delete(key)));
};
for (let chapter = 1; chapter <= manifest.books[book].chapters; chapter += 1) {
if (!store.data.has(chapter)) {
fetchOnce(String(chapter), () => getChapter(book, chapter).then((data) => {
store.data.set(chapter, data);
}));
}
const wordsKey = `${translationId}:${chapter}`;
if (original && !store.words.has(wordsKey)) {
fetchOnce(wordsKey, () => getInterlinearChapter(book, chapter, translationId).then((data) => {
store.words.set(wordsKey, new Map(data.v));
}));
}
}
if (!loads.length) return;
Promise.allSettled(loads).then(() => {
if (panelState.flowBook !== store || store.loading.size) return;
if (!panelElements.has(panelState.id) || !isFlowing(panelState) || isPaging(panelState)) return;
renderPanelBody(panelState);
});
}
function flowScrollKey(panelState, translationId, whole) {
return `${panelState.book}:${translationId}:${whole ? "book" : panelState.chapter}`;
}
function flowShowsWholeBook(panelState, content) {
const flow = content.querySelector(":scope > .flow");
return Boolean(flow) && flow.dataset.key === flowScrollKey(panelState, flowTranslationOf(panelState), true);
}
function renderFlowScroll(panelState, elements, translationId) {
const { content } = elements;
const target = panelState.scrollTargetVerse ?? null;
const anchor = target == null ? captureFlowAnchor(content, panelState) : null;
const inView = target == null && flowShowsWholeBook(panelState, content) ? flowChaptersInView(content) : null;
let sources = [];
let whole = false;
let windowed = false;
if (translationId) {
const store = flowBookOf(panelState);
if (panelState.data && !store.data.has(panelState.chapter)) store.data.set(panelState.chapter, panelState.data);
requestFlowBook(panelState, store, translationId);
const book = flowBookSources(panelState, store, translationId);
whole = book.complete;
if (whole) {
sources = book.all;
if (flowWindowed(translationId)) {
const first = target != null ? panelState.chapter : inView?.first ?? anchor?.chapter ?? panelState.chapter;
const last = target != null ? panelState.chapter : inView?.last ?? first;
sources = flowWindowOf(book.all, translationId, first, last);
windowed = sources.length < book.all.length;
}
} else {
const own = flowChapterSource(panelState, store, translationId, panelState.chapter);
if (own) sources = [own];
}
}
const key = flowScrollKey(panelState, translationId, whole);
if (target != null && whole && content.querySelector(":scope > .flow")?.dataset.key === key
&& content.querySelector(`.flow-verse[data-chapter="${panelState.chapter}"][data-verse="${target}"]`)) {
scrollFlowVerseToTop(panelState, panelState.chapter, target);
panelState.scrollTargetVerse = null;
return;
}
const flow = buildFlowContainer(panelState, translationId);
flow.dataset.key = key;
if (windowed) {
flow.dataset.windowFirst = String(sources[0].chapter);
flow.dataset.windowLast = String(sources[sources.length - 1].chapter);
}
for (const source of sources) {
const block = buildFlowChapter(panelState, source, translationId);
if (block) appendFlowChapter(flow, block);
}
content.replaceChildren(flow);
syncFlowScrollbarRoom(content);
if (target != null) {
noteFlowPut(panelState, content, panelState.chapter, target);
scrollFlowVerseToTop(panelState, panelState.chapter, target);
if (whole || !translationId) panelState.scrollTargetVerse = null;
} else {
restoreFlowAnchor(content, anchor, panelState);
}
}
function syncFlowScrollbarRoom(content) {
const room = `${Math.max(0, content.offsetWidth - content.clientWidth)}px`;
if (content.style.getPropertyValue("--flow-scrollbar") !== room) content.style.setProperty("--flow-scrollbar", room);
}
function flowBookSources(panelState, store, translationId) {
const all = [];
let complete = true;
for (let chapter = 1; chapter <= manifest.books[panelState.book].chapters; chapter += 1) {
const source = flowChapterSource(panelState, store, translationId, chapter);
if (source) all.push(source);
else if (!flowChapterFailed(store, translationId, chapter)) complete = false;
}
return { all, complete };
}
const FLOW_WINDOW_WORDS = 2400;
function flowWindowed(translationId) {
return ORIGINAL_LANGUAGE_IDS.includes(translationId);
}
function flowSourceWords(source, translationId) {
let words = 0;
for (const [verse] of source.data.v) words += source.tokensFor(translationId, Number(verse))?.length ?? 0;
return words;
}
function flowWindowOf(sources, translationId, first, last) {
if (!sources.length) return sources;
const at = (chapter) => {
const index = sources.findIndex((source) => source.chapter >= chapter);
return index < 0 ? sources.length - 1 : index;
};
let low = Math.max(0, at(first) - 2);
let high = Math.min(sources.length - 1, at(last) + 2);
let words = 0;
for (let index = low; index <= high; index += 1) words += flowSourceWords(sources[index], translationId);
while (words < FLOW_WINDOW_WORDS && (low > 0 || high < sources.length - 1)) {
if (high < sources.length - 1) {
high += 1;
words += flowSourceWords(sources[high], translationId);
}
if (words < FLOW_WINDOW_WORDS && low > 0) {
low -= 1;
words += flowSourceWords(sources[low], translationId);
}
}
return sources.slice(low, high + 1);
}
function flowChaptersInView(content) {
const first = flowTopRef(content)?.chapter;
if (first == null) return null;
const bottom = flowFirstVerseBelow(content, content.getBoundingClientRect().bottom - 2 * FLOW_TOP_SLACK);
const chapters = content.querySelectorAll(".flow-chapter");
const last = bottom ? Number(bottom.dataset.chapter) : Number(chapters[chapters.length - 1]?.dataset.chapter ?? first);
return { first, last: Math.max(first, last) };
}
function keepFlowWindowAhead(panelState, elements) {
const { content } = elements;
const flow = content.querySelector(":scope > .flow");
if (!flow?.dataset.windowFirst || !flowShowsWholeBook(panelState, content)) return;
const first = Number(flow.dataset.windowFirst);
const last = Number(flow.dataset.windowLast);
const margin = content.clientHeight * 1.5;
const nearTop = first > 1 && content.scrollTop < margin;
const nearBottom = last < manifest.books[panelState.book].chapters
&& content.scrollHeight - content.scrollTop - content.clientHeight < margin;
if (!nearTop && !nearBottom) return;
const translationId = flowTranslationOf(panelState);
const store = panelState.flowBook;
const inView = flowChaptersInView(content);
if (!translationId || !store || !inView) return;
const wanted = flowWindowOf(flowBookSources(panelState, store, translationId).all, translationId, inView.first, inView.last);
if (!wanted.length || (wanted[0].chapter === first && wanted[wanted.length - 1].chapter === last)) return;
renderPanelBody(panelState);
}
const FLOW_TOP_SLACK = 8;
function flowFirstVerseBelow(content, top) {
const below = (element) => {
const rects = element.getClientRects();
return rects.length > 0 && rects[rects.length - 1].bottom > top + FLOW_TOP_SLACK;
};
const blocks = content.querySelectorAll(".flow-chapter");
let low = 0;
let high = blocks.length;
while (low < high) {
const middle = (low + high) >> 1;
if (blocks[middle].getBoundingClientRect().bottom > top + FLOW_TOP_SLACK) high = middle;
else low = middle + 1;
}
for (let index = low; index < blocks.length && index <= low + 1; index += 1) {
const verses = blocks[index].querySelectorAll(".flow-verse");
let first = 0;
let last = verses.length;
while (first < last) {
const middle = (first + last) >> 1;
if (below(verses[middle])) last = middle;
else first = middle + 1;
}
if (first < verses.length) return verses[first];
}
return null;
}
function nextFlowVerse(element) {
const after = (node, className) => {
let next = node?.nextElementSibling ?? null;
while (next && !next.classList.contains(className)) next = next.nextElementSibling;
return next;
};
return after(element, "flow-verse")
?? after(element.closest(".flow-chapter"), "flow-chapter")?.querySelector(".flow-verse")
?? null;
}
function flowTopRef(content) {
const top = content.getBoundingClientRect().top;
const found = flowFirstVerseBelow(content, top);
if (!found) return null;
const rects = [...found.getClientRects()];
const shown = rects.filter((rect) => rect.bottom > top + FLOW_TOP_SLACK);
const next = nextFlowVerse(found);
const element = rects[0].top < top - 2 && shown.length === 1 && next ? next : found;
return { chapter: Number(element.dataset.chapter), verse: Number(element.dataset.verse) };
}
function flowTopVerse(content) {
return flowTopRef(content)?.verse ?? null;
}
function captureFlowAnchor(content, panelState) {
const key = flowPlaceKey(panelState);
const waiting = placeWithTextGone(panelState, key);
if (waiting) return waiting;
if (placeAwaitsBox(panelState.heldPlace, key, content)) return panelState.heldPlace;
const box = content.getBoundingClientRect();
const first = flowFirstVerseBelow(content, box.top);
if (!first) return null;
const selected = new Set(selectedVerseRefs(panelState).map(verseRefKey));
const verses = [];
for (let element = first; element; element = nextFlowVerse(element)) {
const stand = flowVerseStand(element, box.top);
if (!stand) continue;
if (stand.top > box.height - PLACE_EDGE) break;
const ref = { chapter: Number(element.dataset.chapter), verse: Number(element.dataset.verse) };
verses.push({ ...ref, ...stand, selected: selected.has(verseRefKey(ref)) });
}
const standOf = (place) => {
const element = place && flowVerseElement(content, place);
return element ? flowVerseStand(element, box.top) : null;
};
let held = panelState.heldPlace?.key === key ? panelState.heldPlace : null;
if (!stillHeld(held, standOf(held)?.top)) {
const put = flowStillWherePut(panelState) ? panelState.flowScrollPut : null;
const stand = standOf(put);
held = stand && { key, chapter: put.chapter, verse: put.verse, offset: stand.top, depth: null, landed: stand.top };
}
return pickHeldVerse(verses, box.height, key, held, [...selected].join());
}
function restoreFlowAnchor(content, anchor, panelState) {
if (!anchor || content.offsetParent === null) return;
const element = flowVerseElement(content, anchor);
if (!element) {
holdPlace(panelState, { ...anchor, waitingAt: content.scrollTop }, null);
return;
}
const stand = () => flowVerseStand(element, content.getBoundingClientRect().top);
const before = stand();
if (!before) return;
const drift = before.top - heldTop(anchor, before);
if (Math.abs(drift) > 1) content.scrollTop += drift;
holdPlace(panelState, anchor, stand().top);
}
function flowPlaceKey(panelState) {
return `prose:${panelState.book}`;
}
function flowVerseElement(content, { chapter, verse }) {
return content.querySelector(`.flow-verse[data-chapter="${chapter}"][data-verse="${verse}"]`);
}
function flowVerseStand(element, top) {
const rects = element.getClientRects();
return rects.length ? { top: rects[0].top - top, bottom: rects[rects.length - 1].bottom - top } : null;
}
function scrollFlowVerseToTop(panelState, chapter, verse) {
panelState.heldPlace = null;
const elements = panelElements.get(panelState.id);
if (!elements) return;
const { content } = elements;
const element = content.querySelector(`.flow-verse[data-chapter="${chapter}"][data-verse="${verse}"]`);
if (!element) return;
if (content.querySelector(".flow-verse") === element) {
content.scrollTop = 0;
} else {
const rect = element.getClientRects()[0];
if (!rect) return;
const word = element.querySelector(".interlinear-word")?.getBoundingClientRect();
const head = element.previousElementSibling?.classList.contains("flow-chapter-head")
? element.previousElementSibling.querySelector(".flow-chapter-number")?.getBoundingClientRect()
: null;
const top = Math.min(rect.top, word?.top ?? rect.top, head?.height ? head.top : rect.top);
content.scrollTop += top - content.getBoundingClientRect().top - 6;
}
noteFlowPut(panelState, content, chapter, verse);
}
function noteFlowPut(panelState, content, chapter, verse) {
const rect = content.querySelector(`.flow-verse[data-chapter="${chapter}"][data-verse="${verse}"]`)?.getClientRects()[0];
panelState.flowScrollPut = {
chapter,
verse,
scrollTop: content.scrollTop,
offset: rect ? rect.top - content.getBoundingClientRect().top : null,
};
}
function flowStillWherePut(panelState) {
const content = panelElements.get(panelState.id)?.content;
const put = panelState.flowScrollPut;
if (!content || !put) return false;
if (put.offset != null) {
const selector = `.flow-verse[data-chapter="${put.chapter}"][data-verse="${put.verse}"]`;
const rect = content.querySelector(selector)?.getClientRects()[0];
if (rect) return Math.abs(rect.top - content.getBoundingClientRect().top - put.offset) < 2;
}
return Math.abs(content.scrollTop - put.scrollTop) < 2;
}
function scheduleFlowScrollCheck(panelState) {
if (panelState.flowScrollCheckScheduled) return;
panelState.flowScrollCheckScheduled = true;
requestAnimationFrame(() => {
panelState.flowScrollCheckScheduled = false;
const elements = panelElements.get(panelState.id);
if (!elements || !isFlowing(panelState) || isPaging(panelState)) return;
if (!flowStillWherePut(panelState)) {
panelState.flowScrollPut = null;
panelState.scrollTargetVerse = null;
}
const waitingAt = placeWithTextGone(panelState, flowPlaceKey(panelState))?.waitingAt;
if (waitingAt != null && Math.abs(elements.content.scrollTop - waitingAt) >= 2) panelState.heldPlace = null;
keepFlowWindowAhead(panelState, elements);
});
}
function adoptFlowTop(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return false;
const top = flowTopRef(elements.content);
if (!top || (top.chapter === panelState.chapter && top.verse === panelState.verse)) return false;
const chapterChanged = top.chapter !== panelState.chapter;
if (chapterChanged) {
const store = panelState.flowBook;
const data = store?.book === panelState.book ? store.data.get(top.chapter) : null;
if (!data) return false;
panelState.chapter = top.chapter;
panelState.data = data;
prefillFlowWords(panelState);
}
panelState.verse = top.verse;
if (chapterChanged) updatePanelControls(panelState);
else elements.verseCombo.setValue(panelState.verse);
ensurePanelHistory(panelState);
panelState.history[panelState.historyIndex] = currentPassage(panelState);
saveState();
return true;
}
function prefillFlowWords(panelState) {
const store = panelState.flowBook;
if (!store || store.book !== panelState.book) return;
for (const id of panelState.enabledTranslations) {
if (!ORIGINAL_LANGUAGE_IDS.includes(id)) continue;
const words = store.words.get(`${id}:${panelState.chapter}`);
if (!words) continue;
panelState.interlinearVerses ??= {};
panelState.interlinearVerses[id] = { book: panelState.book, chapter: panelState.chapter, loading: false, map: words };
}
}
function flowPosition(book, chapter, verse, offset = 0) {
return { book, chapter, verse, offset };
}
function flowBookEnd(book) {
return flowPosition(book, Number.POSITIVE_INFINITY, 0, 0);
}
function compareFlowPositions(a, b) {
if (a.chapter !== b.chapter) return a.chapter < b.chapter ? -1 : 1;
const offset = a.offset - b.offset;
return a.verse - b.verse || (Math.abs(offset) < 0.5 ? 0 : offset);
}
function sameFlowPosition(a, b) {
return Boolean(a && b) && a.book === b.book && compareFlowPositions(a, b) === 0;
}
function flowPageTop(panelState) {
const top = flowPosition(panelState.book, panelState.chapter, panelState.verse, panelState.pageOffset || 0);
if (top.offset && panelState.pageOffsetBasis) top.basis = panelState.pageOffsetBasis;
return top;
}
function buildFlowPageFrame(panelState, content, metrics, columnCount, translationId) {
const wrap = document.createElement("div");
wrap.className = "flow-page-wrap";
const page = document.createElement("div");
page.className = "flow-page";
page.classList.toggle("flow-page--two", columnCount === 2);
const flow = buildFlowContainer(panelState, translationId);
page.append(flow);
wrap.append(page);
content.replaceChildren(wrap);
const padding = Number.parseFloat(getComputedStyle(wrap).paddingTop) || 0;
page.style.height = `${Math.max(0, metrics.limit - padding)}px`;
const gap = Number.parseFloat(getComputedStyle(page).columnGap) || 0;
return { page, flow, columnCount, pitch: (page.clientWidth + gap) / columnCount };
}
function flowColumnLeft(frame, column) {
return frame.page.getBoundingClientRect().left + column * frame.pitch - 1;
}
function flowRunsPast(frame) {
const verses = frame.page.querySelectorAll(".flow-verse");
const last = verses[verses.length - 1];
if (!last) return false;
const rects = last.getClientRects();
const rect = rects[rects.length - 1];
return Boolean(rect) && rect.left >= flowColumnLeft(frame, frame.columnCount);
}
function flowPositionAtColumn(panelState, frame, column) {
const left = flowColumnLeft(frame, column);
for (const element of frame.page.querySelectorAll(".flow-verse")) {
const rects = [...element.getClientRects()].filter((rect) => rect.width > 0 || rect.height > 0);
if (!rects.some((rect) => rect.left >= left)) continue;
const position = flowPosition(
panelState.book,
Number(element.dataset.chapter),
Number(element.dataset.verse),
Number(element.dataset.offset) || 0,
);
if (rects[0].left < left) position.offset += flowSplitIndex(element, left);
return position;
}
return null;
}
function flowSplitIndex(element, left) {
const words = element.querySelectorAll(".interlinear-word");
if (words.length) {
const index = [...words].findIndex((word) => word.getBoundingClientRect().left >= left);
return index < 0 ? words.length : index;
}
const text = element.querySelector(".flow-text");
if (!text) return 0;
const nodes = [];
let total = 0;
const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
for (let node = walker.nextNode(); node; node = walker.nextNode()) {
nodes.push({ node, start: total });
total += node.length;
}
const range = document.createRange();
const drawnFrom = (index) => {
for (let at = index; at < total; at += 1) {
let entry = nodes[0];
for (const item of nodes) {
if (item.start > at) break;
entry = item;
}
const local = at - entry.start;
if (/\s/.test(entry.node.data[local])) continue;
range.setStart(entry.node, local);
range.setEnd(entry.node, local + 1);
const rect = range.getBoundingClientRect();
if (rect.width || rect.height) return { index: at, left: rect.left };
}
return { index: total, left: Number.POSITIVE_INFINITY };
};
let low = 0;
let high = total;
while (low < high) {
const middle = Math.floor((low + high) / 2);
if (drawnFrom(middle).left >= left) high = middle;
else low = middle + 1;
}
return drawnFrom(low).index;
}
function flowPageChapters(frame) {
const left = flowColumnLeft(frame, frame.columnCount);
const chapters = new Set();
for (const element of frame.page.querySelectorAll(".flow-verse")) {
const rect = element.getClientRects()[0];
if (rect && rect.left < left) chapters.add(Number(element.dataset.chapter));
}
return [...chapters];
}
function layoutFlowRun(panelState, frame, translationId, from, to) {
const { book } = panelState;
const lastChapter = manifest.books[book].chapters;
frame.flow.replaceChildren();
frame.flow.classList.remove("flow--cut");
let chapter = from.chapter;
let start = { verse: from.verse, offset: from.offset };
for (;;) {
const source = pageChapterSource(panelState, chapter);
if (!source) return { pending: true };
if (source.unavailable) return { stop: flowPosition(book, chapter, 1, 0) };
keepPageSource(panelState, source);
const end = to && to.chapter === chapter ? { verse: to.verse, offset: to.offset } : null;
const block = translationId ? buildFlowChapter(panelState, source, translationId, start, end) : null;
if (block) appendFlowChapter(frame.flow, block);
if (end) {
frame.flow.classList.add("flow--cut");
return { stop: to };
}
if (flowRunsPast(frame)) return {};
if (chapter >= lastChapter) {
const after = passageAfterChapter(book, chapter);
return { stop: after ? flowPosition(after.book, after.chapter, after.verse, 0) : null };
}
chapter += 1;
start = null;
}
}
function buildFlowPage(panelState, content, metrics, columnCount, translationId, cap) {
const frame = buildFlowPageFrame(panelState, content, metrics, columnCount, translationId);
const run = layoutFlowRun(panelState, frame, translationId, flowPageTop(panelState), cap);
if (run.pending) return { pending: true };
const runsPast = flowRunsPast(frame);
const next = runsPast ? flowPositionAtColumn(panelState, frame, columnCount) ?? run.stop ?? null : run.stop ?? null;
return { next, runsPast, chapters: flowPageChapters(frame) };
}
function flowWordStarts(source, translationId, verse, texts, limit) {
if (ORIGINAL_LANGUAGE_IDS.includes(translationId)) {
const count = Math.min(source.tokensFor(translationId, verse)?.length ?? 0, limit);
return Array.from({ length: Math.max(0, count - 1) }, (_, index) => index + 1);
}
const text = hasVerseText(texts[translationId]) ? texts[translationId] : "";
const spaced = /\s/.test(text.trim());
const offsets = [];
for (let index = 1; index < Math.min(text.length, limit); index += 1) {
if (/\s/.test(text[index])) continue;
if (!spaced || /\s/.test(text[index - 1])) offsets.push(index);
}
return offsets;
}
function findFlowPageTop(panelState, content, metrics, columnCount, translationId, end) {
const { book } = panelState;
const frame = buildFlowPageFrame(panelState, content, metrics, columnCount, translationId);
const starts = [];
let chapter = Number.isFinite(end.chapter) ? end.chapter : manifest.books[book].chapters;
let source = null;
let index = -1;
let exhausted = false;
const extend = (count) => {
while (starts.length < count && !exhausted) {
if (!source) {
source = pageChapterSource(panelState, chapter);
if (!source) return false;
if (source.unavailable) {
exhausted = true;
break;
}
keepPageSource(panelState, source);
const verses = source.data.v;
index = verses.length - 1;
if (chapter === end.chapter) {
while (index >= 0) {
const verse = Number(verses[index][0]);
if (verse < end.verse || (verse === end.verse && end.offset > 0)) break;
index -= 1;
}
}
}
if (index < 0) {
if (chapter <= 1) {
exhausted = true;
break;
}
chapter -= 1;
source = null;
continue;
}
const [verseNumber, texts] = source.data.v[index];
starts.push({ chapter, verse: Number(verseNumber), texts, source });
index -= 1;
}
return true;
};
const startAt = (at) => flowPosition(book, starts[at].chapter, starts[at].verse, 0);
const fits = (position) => {
const run = layoutFlowRun(panelState, frame, translationId, position, end);
if (run.pending) return null;
return !flowRunsPast(frame);
};
let fit = -1;
let miss = -1;
for (let step = 1; ; step *= 2) {
const target = fit + step;
if (!extend(target + 1)) return null;
const candidate = Math.min(target, starts.length - 1);
if (candidate <= fit) break;
const result = fits(startAt(candidate));
if (result == null) return null;
if (!result) {
miss = candidate;
break;
}
fit = candidate;
if (candidate < target) break;
}
if (!starts.length) return flowPosition(book, Number.isFinite(end.chapter) ? end.chapter : 1, Math.max(1, end.verse), 0);
if (miss < 0) return startAt(fit);
while (miss - fit > 1) {
const middle = Math.floor((fit + miss) / 2);
const result = fits(startAt(middle));
if (result == null) return null;
if (result) fit = middle;
else miss = middle;
}
const partial = starts[miss];
const limit = partial.chapter === end.chapter && partial.verse === end.verse ? end.offset : Number.POSITIVE_INFINITY;
const offsets = flowWordStarts(partial.source, translationId, partial.verse, partial.texts, limit);
let low = 0;
let high = offsets.length;
while (low < high) {
const middle = Math.floor((low + high) / 2);
const result = fits(flowPosition(book, partial.chapter, partial.verse, offsets[middle]));
if (result == null) return null;
if (result) high = middle;
else low = middle + 1;
}
if (low < offsets.length) return flowPosition(book, partial.chapter, partial.verse, offsets[low]);
if (fit >= 0) return startAt(fit);
return flowPosition(book, partial.chapter, partial.verse, offsets.at(-1) ?? 0);
}
function renderFlowPage(panelState, elements, translationId) {
const { content } = elements;
const shown = [...content.childNodes];
const shownSources = panelState.pageSources;
panelState.pageSourcesBefore = panelState.pageSources;
panelState.pageSources = new Map();
const metrics = pageMetrics(content);
const columnCount = pageColumnsOf(panelState);
const end = panelState.pageEnd;
const backFrom = (target) => {
const top = findFlowPageTop(panelState, content, metrics, columnCount, translationId, target);
if (!top) return { pending: true };
settlePageTop(panelState, top);
return buildFlowPage(panelState, content, metrics, columnCount, translationId, target);
};
let result;
if (panelState.pageBackward && end) {
result = backFrom(end);
} else {
const cap = end && compareFlowPositions(end, flowPageTop(panelState)) > 0 ? end : null;
result = buildFlowPage(panelState, content, metrics, columnCount, translationId, cap);
if (panelState.pageMustReach && !result.pending) {
panelState.pageMustReach = false;
if (cap && result.runsPast) {
panelState.pageBackward = true;
result = backFrom(cap);
}
}
}
panelState.pagePending = Boolean(result.pending);
if (result.pending) {
content.replaceChildren(...shown);
panelState.pageSources = shownSources;
panelState.pageSourcesBefore = null;
if (!content.firstChild) content.innerHTML = `<div class="panel-message">${uiWords("Loading…")}</div>`;
return;
}
elements.panel.classList.remove("page-overflowing");
panelState.pageInfo = {
chapters: result.chapters,
last: null,
next: result.next,
end: result.next && result.next.book === panelState.book ? result.next : flowBookEnd(panelState.book),
};
panelState.pageRenderedSize = pageBoxSize(content);
panelState.pageSourcesBefore = null;
prefetchAroundPage(panelState);
}
function buildReadingCopyBody(chapters, start, end, numbering) {
const parts = [];
for (const { chapter, verses } of chapters) {
if (chapter < start.chapter || chapter > end.chapter) continue;
const selected = verses.filter(({ verse }) => {
if (chapter === start.chapter && verse < start.verse) return false;
if (chapter === end.chapter && verse > end.verse) return false;
return true;
});
if (!selected.length) continue;
if (numbering) {
const versePieces = selected.map(({ verse, text }) => (text ? `${verse} ${text}` : String(verse)));
parts.push(versePieces.join(" "));
} else {
const text = selected.map(({ text }) => text).filter(Boolean).join(" ");
if (text) parts.push(text);
}
}
return parts.join(" ").trim();
}
function updatePanelCountControls() {
if (!state) return;
const desktop = desktopLikePanels();
const touchLike = desktop ? false : coarsePointer.matches;
const fullscreen = fullscreenPanelId != null;
const oneSelected = fullscreen || (desktop ? state.desktopPanelMode === 1 : touchLike && state.touchPanelCount === 1);
const twoSelected = !fullscreen && (desktop ? isPanelFitCount(state.desktopPanelMode) : touchLike && state.touchPanelCount !== 1);
panelCountOneButton.classList.toggle("selected", oneSelected);
panelCountTwoButton.classList.toggle("selected", twoSelected);
panelCountOneButton.setAttribute("aria-pressed", String(oneSelected));
panelCountTwoButton.setAttribute("aria-pressed", String(twoSelected));
for (const panelState of state.panels) {
updateVerseDivisionControls(panelState);
updatePageModeControls(panelState);
updateLinkModeControls(panelState);
}
}
const MIN_PANEL_WIDTH = 320;
function panelAvailableWidth() {
const trackStyle = getComputedStyle(panelTrack);
const horizontalPadding = (Number.parseFloat(trackStyle.paddingLeft) || 0)
+ (Number.parseFloat(trackStyle.paddingRight) || 0);
return Math.max(1, panelTrack.clientWidth - horizontalPadding);
}
function exactPanelFitWidth(count) {
const gap = Number.parseFloat(getComputedStyle(panelTrack).columnGap) || 0;
return Math.max(1, (panelAvailableWidth() - gap * (count - 1)) / count);
}
function applyPanelWidth(panel, width, important = false) {
panel.style.removeProperty("flex-basis");
panel.style.removeProperty("width");
panel.style.setProperty("flex-basis", `${width}px`, important ? "important" : "");
if (important) panel.style.setProperty("width", `${width}px`, "important");
refreshTranslationListOverflow(panel);
}
function refreshTranslationListOverflow(panel) {
const list = panel.querySelector(".panel-translation-list");
if (!list) return;
const scrolledTo = list.scrollLeft;
const previousDisplay = list.style.display;
list.style.display = "none";
void list.offsetHeight;
list.style.display = previousDisplay;
if (scrolledTo) list.scrollLeft = scrolledTo;
}
function setAllDesktopPanelWidths(width, important = false) {
for (const panelState of state.panels) {
panelState.width = width;
const elements = panelElements.get(panelState.id);
if (elements) applyPanelWidth(elements.panel, width, important);
}
}
function resetPanelWidths() {
for (const panelState of state.panels) {
panelState.width = null;
const panel = panelElements.get(panelState.id)?.panel;
if (!panel) continue;
panel.style.removeProperty("flex-basis");
panel.style.removeProperty("width");
}
}
function applyDesktopPanelWidths() {
if (!state?.desktopPanelMode) return;
if (!desktopLikePanels()) {
state.desktopPanelMode = null;
resetPanelWidths();
updatePanelCountControls();
return;
}
const width = exactPanelFitWidth(state.desktopPanelMode);
if (width < MIN_PANEL_WIDTH) {
state.desktopPanelMode = null;
setAllDesktopPanelWidths(MIN_PANEL_WIDTH);
updatePanelCountControls();
return;
}
setAllDesktopPanelWidths(width);
}
function setDesktopPanelMode(mode) {
if (mode !== 1 && !isPanelFitCount(mode)) return;
panelTrack.classList.remove("fit-all-panels");
state.desktopPanelMode = mode;
applyDesktopPanelWidths();
refreshPanelBodies();
updatePanelCountControls();
saveState();
alignPanelsAfterLayoutChange(panelIndexAtViewportStart());
}
function clearDesktopPanelMode() {
if (!state?.desktopPanelMode) return;
state.desktopPanelMode = null;
updatePanelCountControls();
}
function visiblePanelSpan() {
const trackRect = panelTrack.getBoundingClientRect();
let first = -1;
let count = 0;
state.panels.forEach((panelState, index) => {
const panel = panelElements.get(panelState.id)?.panel;
if (!panel) return;
const rect = panel.getBoundingClientRect();
if (rect.right > trackRect.left + 1 && rect.left < trackRect.right - 1) {
if (first < 0) first = index;
count += 1;
}
});
return { first: Math.max(0, first), count: Math.max(1, count) };
}
function fitVisiblePanels() {
if (mobileLayout.matches || state.panels.length < 2) return;
const touchLayout = mobileLayout.matches;
const { first, count: visibleCount } = visiblePanelSpan();
const count = touchLayout ? state.panels.length : visibleCount;
panelTrack.classList.toggle("fit-all-panels", touchLayout);
setAllDesktopPanelWidths(exactPanelFitWidth(count), touchLayout);
clearDesktopPanelMode();
saveState();
alignPanelsAfterLayoutChange(touchLayout ? 0 : first);
}
function alignPanelsAfterLayoutChange(index) {
if (!state?.panels?.length || index < 0) return;
const targetIndex = Math.max(0, Math.min(index, state.panels.length - 1));
panelTrack.classList.add("panel-count-changing");
requestAnimationFrame(() => {
panelTrack.scrollLeft = panelScrollLeft(targetIndex);
requestAnimationFrame(() => {
panelTrack.scrollLeft = panelScrollLeft(targetIndex);
panelTrack.classList.remove("panel-count-changing");
panelTrack.scrollLeft = panelScrollLeft(targetIndex);
});
});
}
function applyTouchPanelCount(alignmentIndex = -1) {
if (!state) return;
forcePhonePortraitOnePanel();
document.documentElement.dataset.touchPanelCount = String(state.touchPanelCount);
updatePanelCountControls();
if (panelElements.size) refreshPanelBodies();
alignPanelsAfterLayoutChange(alignmentIndex);
}
function setTouchPanelCount(count) {
if (count !== 1 && count !== 2) return;
if (phonePortraitLayout.matches) {
state.touchPanelCount = 1;
saveState();
applyTouchPanelCount(panelIndexAtViewportStart());
return;
}
panelTrack.classList.remove("fit-all-panels");
resetPanelWidths();
const alignmentIndex = state.panels.length ? panelIndexAtViewportStart() : -1;
state.touchPanelCount = count;
saveState();
applyTouchPanelCount(alignmentIndex);
}
function schedulePanelLayoutAlignment() {
if (!state) return;
cancelAnimationFrame(panelLayoutFrame);
const activeIndex = state.panels.findIndex((panelState) => panelState.id === activePanelId);
panelLayoutFrame = requestAnimationFrame(() => {
if (touchPanelToggleLayout.matches) {
panelTrack.classList.remove("fit-all-panels");
if (state.desktopPanelMode !== 1 && state.desktopPanelMode !== 2) state.desktopPanelMode = 2;
applyDesktopPanelWidths();
saveState();
}
applyTouchPanelCount(Math.max(0, activeIndex));
});
}
function resetSite() {
exitPanelFullscreen();
if (searchDialog.open) closeSearch();
if (copyDialog.open) closeCopyDialog();
if (strongsDialog.open) closeStrongsDialog();
if (tskDialog.open) closeTskDialog();
if (pendingMoveReference) exitMovePicking();
if (pendingLinkSource) exitLinkPicking();
if (openPanelMoreMenuId != null) closePanelMoreMenu();
const leftmost = state.panels[0];
for (const { panel, translationControl } of panelElements.values()) {
translationControl.destroy();
panel.remove();
}
for (const panelState of state.panels) {
panelState.strNav?.destroy();
destroyStudyToolInstances(panelState);
}
panelElements.clear();
leftmost.linkGroupId = null;
state.panels = [leftmost];
sanitizeState();
if (desktopLikePanels()) {
if (touchPanelToggleLayout.matches) state.desktopPanelMode = 2;
state.panels[0].width = touchPanelToggleLayout.matches
? exactPanelFitWidth(state.desktopPanelMode === 2 ? 2 : 1)
: exactPanelFitWidth(2);
}
applyTouchPanelCount();
activePanelId = undefined;
for (const panel of state.panels) createPanelElement(panel);
if (desktopLikePanels()) applyDesktopPanelWidths();
applyPageFontSize();
saveState();
searchInput.value = "";
searchMeta.textContent = "";
searchBookList.replaceChildren();
searchResults.replaceChildren();
searchRequestId += 1;
strongsHistory = [];
strongsHistoryIndex = -1;
updateStrongsHistoryButtons();
tskHistory = [];
tskHistoryIndex = -1;
updateTskHistoryButtons();
searchHistory = [];
searchHistoryIndex = -1;
updateSearchHistoryButtons();
tskViewState.book = 0;
tskViewState.chapter = 1;
tskViewState.verse = 1;
tskViewState.data = null;
tskViewState.anchors = [];
}
function translationMeta(id) {
return ORIGINAL_LANGUAGE_META[id] ?? STUDY_TOOL_META[id] ?? NOTE_TRANSLATION_META[id]
?? manifest.translations.find((item) => item.id === id);
}
function translationLanguage(id) {
if (id === "HEB") return "he";
if (id === "GRK" || id === "LXX") return "grc";
if (id === "CNV") return "zh";
if (STUDY_TOOL_IDS.includes(id) || id === "NOTE") return "en";
return ["ESV", "NIV", "KJV", "NASB", "NRSV", "NLT", "TB"].includes(id) ? "en" : "ko";
}
function testamentForBook(bookId) {
return bookId < 39 ? "old" : "new";
}
function originalLanguageForTestament(testament) {
return testament === "old" ? "HEB" : "GRK";
}
function activeOriginalLanguageId(enabledTranslations) {
return enabledTranslations.find((id) => EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id)) ?? null;
}
function canonicalTranslationRank(id) {
const rank = TRANSLATION_CANONICAL_ORDER.indexOf(id);
if (rank >= 0) return rank;
const originalIndex = ORIGINAL_LANGUAGE_IDS.indexOf(id);
if (originalIndex >= 0) return TRANSLATION_CANONICAL_ORDER.length + originalIndex;
const studyRank = STUDY_TOOL_IDS.indexOf(id);
if (studyRank >= 0) return TRANSLATION_CANONICAL_ORDER.length + ORIGINAL_LANGUAGE_IDS.length + studyRank;
return TRANSLATION_CANONICAL_ORDER.length + ORIGINAL_LANGUAGE_IDS.length + STUDY_TOOL_IDS.length;
}
function insertTranslationInOrder(order, id) {
if (!translationMeta(id) || order.includes(id)) return false;
const rank = canonicalTranslationRank(id);
let index = order.findIndex((existing) => canonicalTranslationRank(existing) > rank);
if (index < 0) index = order.length;
order.splice(index, 0, id);
return true;
}
function moveTranslationInOrder(order, from, to) {
if (from < 0 || to < 0 || from >= order.length || to >= order.length) return false;
const [item] = order.splice(from, 1);
order.splice(to, 0, item);
return true;
}
function studyToolFieldNames() {
return { active: "activeStudyTool", enabled: "enabledTranslations",
dimmed: "dimmedTranslations",
hidden: "originalLanguageHidden",
preToolDimmed: "preStudyToolDimmed" };
}
function restorePreStudyToolEmphasis(panelState, fields) {
const enabled = panelState[fields.enabled];
const dimmed = (panelState[fields.preToolDimmed] ?? []).filter((id) => enabled.includes(id));
panelState[fields.dimmed] = [...new Set([...dimmed, ...STUDY_TOOL_IDS])];
panelState[fields.preToolDimmed] = null;
}
function toggleTranslationChip(panelState, id, { isNewlyAdded = false } = {}) {
const fields = studyToolFieldNames();
const activeStudyTool = panelState[fields.active];
if (STUDY_TOOL_IDS.includes(id)) {
if (activeStudyTool === id) return;
if (!activeStudyTool) {
panelState[fields.preToolDimmed] = panelState[fields.dimmed];
}
panelState[fields.active] = id;
panelState[fields.dimmed] = panelState[fields.enabled].filter((otherId) => otherId !== id);
return;
}
if (EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id)) {
const wasShowingStudyTool = Boolean(activeStudyTool);
panelState[fields.active] = null;
if (wasShowingStudyTool) {
restorePreStudyToolEmphasis(panelState, fields);
} else {
const dimmed = new Set(panelState[fields.dimmed]);
for (const toolId of STUDY_TOOL_IDS) dimmed.add(toolId);
panelState[fields.dimmed] = [...dimmed];
}
panelState[fields.hidden] = (isNewlyAdded || wasShowingStudyTool) ? false : !panelState[fields.hidden];
return;
}
if (activeStudyTool) {
panelState[fields.active] = null;
restorePreStudyToolEmphasis(panelState, fields);
return;
}
const dimmed = new Set(panelState[fields.dimmed]);
if (dimmed.has(id)) dimmed.delete(id); else dimmed.add(id);
for (const toolId of STUDY_TOOL_IDS) dimmed.add(toolId);
panelState[fields.dimmed] = [...dimmed];
}
function toggleTranslationTextStyle(panelState, id, style) {
const field = TEXT_STYLE_FIELDS[style];
const picked = new Set(panelState[field]);
if (picked.has(id)) picked.delete(id); else picked.add(id);
panelState[field] = [...picked];
}
function setTranslationTextColor(panelState, id, color) {
const colors = { ...panelState.translationTextColors };
if (color === themeTextColor()) delete colors[id];
else colors[id] = color;
panelState.translationTextColors = colors;
}
function applyTextColorPick(line, className, color) {
const picked = typeof color === "string" && HEX_COLOR_PATTERN.test(color);
line.classList.toggle(className, picked);
if (picked) {
line.style.setProperty("--pick-color", color);
line.style.setProperty("--pick-color-dark", darkThemeTextColor(color));
} else {
line.style.removeProperty("--pick-color");
line.style.removeProperty("--pick-color-dark");
}
}
function panelHiddenTranslations(panelState) {
const hidden = panelState.activeStudyTool ? (panelState.preStudyToolDimmed ?? []) : panelState.dimmedTranslations;
const enabled = panelState.enabledTranslations;
const picked = hidden.filter((id) => isDialogTranslationId(id)
&& !EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id) && enabled.includes(id));
const exclusive = activeOriginalLanguageId(enabled);
if (exclusive && panelState.originalLanguageHidden) picked.push(exclusive);
return picked;
}
function createDialogTranslationStyle() {
return {
boldTranslations: [],
italicTranslations: [],
underlineTranslations: [],
translationTextColors: {},
dimmedTranslations: [],
};
}
function seedDialogTranslationStyle(style, panelState) {
for (const field of Object.values(TEXT_STYLE_FIELDS)) {
style[field] = panelState ? [...panelState[field]] : [];
}
style.translationTextColors = panelState ? { ...panelState.translationTextColors } : {};
style.dimmedTranslations = panelState ? panelHiddenTranslations(panelState) : [];
}
function pruneDialogTranslationStyle(style, order) {
for (const field of Object.values(TEXT_STYLE_FIELDS)) {
style[field] = style[field].filter((id) => order.includes(id));
}
style.translationTextColors = Object.fromEntries(
Object.entries(style.translationTextColors).filter(([id]) => order.includes(id)),
);
style.dimmedTranslations = style.dimmedTranslations.filter((id) => order.includes(id));
}
function toggleDialogTranslationHidden(style, id) {
const hidden = new Set(style.dimmedTranslations);
if (hidden.has(id)) hidden.delete(id); else hidden.add(id);
style.dimmedTranslations = [...hidden];
}
function appendTranslationMatchLines(body, texts, order, style, { book } = {}) {
if (!order.length) {
const empty = document.createElement("p");
empty.className = "empty-translation";
say(empty, "text", "Select at least one translation.");
body.append(empty);
return;
}
for (const translation of order) {
if (book != null && ORIGINAL_LANGUAGE_IDS.includes(translation) && !originalLanguageCovers(translation, book)) continue;
const text = texts[translation];
const hasContent = hasVerseText(text);
const row = document.createElement("div");
row.className = "search-match-line";
row.dataset.translation = translation;
setTranslationColor(row, translation);
const label = document.createElement("span");
label.className = "search-match-label";
label.lang = translationLanguage(translation);
label.textContent = translationMeta(translation).label;
const textEl = document.createElement("span");
textEl.className = "search-match-text";
textEl.lang = translationLanguage(translation);
if (ORIGINAL_LANGUAGE_IDS.includes(translation)) {
if (hasContent) fillOriginalLanguageText(textEl, translation, text);
else if (translation === "HEB") textEl.dir = "rtl";
} else {
textEl.textContent = hasContent ? text : "";
}
row.append(label, textEl);
applyTranslationMatchLineStyle(row, style);
body.append(row);
}
}
function applyTranslationMatchLineStyle(row, style) {
const translation = row.dataset.translation;
row.hidden = style.dimmedTranslations.includes(translation);
row.classList.toggle("search-match-line--bold", style.boldTranslations.includes(translation));
row.classList.toggle("search-match-line--italic", style.italicTranslations.includes(translation));
row.classList.toggle("search-match-line--underline", style.underlineTranslations.includes(translation));
applyTextColorPick(row, "search-match-line--color-pick", style.translationTextColors[translation]);
const label = row.querySelector(".search-match-label");
if (label) {
applyTextColorPick(label, "search-match-label--pick", chromaticTextColor(style.translationTextColors[translation]));
}
}
function restyleTranslationMatchLines(container, style) {
for (const row of container.querySelectorAll(".search-match-line[data-translation]")) {
applyTranslationMatchLineStyle(row, style);
}
}
function dialogTranslationHideControls(style) {
return {
getEmphasis: (id) => (style.dimmedTranslations.includes(id) ? "dim" : "normal"),
onToggleActive: (id) => toggleDialogTranslationHidden(style, id),
};
}
function dialogTranslationStyleControls(style, getContainer) {
const restyle = () => restyleTranslationMatchLines(getContainer(), style);
return {
...dialogTranslationHideControls(style),
onEmphasisChange: restyle,
onOpenModePopup: (id, chipEl) => showChipModePopup(chipEl, style, id, { onChange: restyle }),
};
}
function toggleOriginalLanguagePart(panelState, part) {
const hidden = new Set(panelState.originalLanguageHiddenParts ?? []);
if (hidden.has(part)) hidden.delete(part); else hidden.add(part);
panelState.originalLanguageHiddenParts = ORIGINAL_LANGUAGE_PARTS.filter((item) => hidden.has(item));
}
function applyTranslationOrder(panelState, order) {
const fields = studyToolFieldNames();
const previousOrder = panelState[fields.enabled];
panelState[fields.enabled] = order;
let handledStudyToolChange = false;
if (panelState[fields.active] && order.some((id) => !previousOrder.includes(id) && !STUDY_TOOL_IDS.includes(id))) {
panelState[fields.active] = null;
restorePreStudyToolEmphasis(panelState, fields);
handledStudyToolChange = true;
}
if (!handledStudyToolChange) {
const studyToolRemoved = panelState[fields.active] && !order.includes(panelState[fields.active]);
if (studyToolRemoved) panelState[fields.active] = null;
if (!panelState[fields.active] && order.length && !order.some((id) => !STUDY_TOOL_IDS.includes(id))) {
panelState[fields.active] = order.find((id) => STUDY_TOOL_IDS.includes(id));
}
if (panelState[fields.active]) {
panelState[fields.dimmed] = order.filter((otherId) => otherId !== panelState[fields.active]);
} else if (studyToolRemoved) {
restorePreStudyToolEmphasis(panelState, fields);
} else {
panelState[fields.dimmed] = panelState[fields.dimmed].filter((otherId) => order.includes(otherId));
}
}
const kept = new Set([...order, ...(panelState.dividedChips?.enabledTranslations ?? [])]);
for (const field of Object.values(TEXT_STYLE_FIELDS)) {
panelState[field] = panelState[field].filter((id) => kept.has(id));
}
panelState.translationTextColors = Object.fromEntries(
Object.entries(panelState.translationTextColors).filter(([id]) => kept.has(id)),
);
if (!activeOriginalLanguageId([...kept])) panelState.originalLanguageHiddenParts = [];
}
function chipButtonPressIsStray(list, button, event) {
if (!list.closest(".translation-list-wrap") || !phonePortraitLayout.matches) return false;
const box = button.getBoundingClientRect();
return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
}
function translationChipIds(order) {
return order.filter((id) => translationMeta(id));
}
function translationChipRowMatches(list, order) {
const ids = translationChipIds(order);
const chips = list.children;
return chips.length === ids.length && ids.every((id, index) => chips[index].dataset.translation === id);
}
function refreshTranslationChipEmphasis(list, getEmphasis) {
for (const chip of list.children) {
chip.classList.toggle("chip-dimmed", (getEmphasis?.(chip.dataset.translation) ?? "normal") === "dim");
}
}
function scheduleChipRowOverflowSync(list) {
requestAnimationFrame(() => {
list.classList.toggle("translation-list--overflowing", list.scrollWidth > list.clientWidth + 1);
horizontalScrollbarSyncs.get(list)?.();
});
}
function renderTranslationChipList({ list, order, getEmphasis, onToggleActive, onOpenModePopup, onRemove, onMove }) {
const scrolledTo = list.scrollLeft;
list.replaceChildren();
for (const id of order) {
const meta = translationMeta(id);
if (!meta) continue;
const emphasis = getEmphasis?.(id) ?? "normal";
const chip = document.createElement("div");
chip.className = "translation-chip";
chip.classList.toggle("chip-dimmed", emphasis === "dim");
chip.style.setProperty("--translation-color-dim", DIM_TRANSLATION_COLORS[id]);
chip.draggable = true;
chip.dataset.translation = id;
say(chip, "aria-label", "{} translation", meta.label);
const glyph = document.createElement("span");
glyph.setAttribute("aria-hidden", "true");
glyph.textContent = "⠇";
let strayPress = false;
const onChipButtonPointerdown = (button) => (event) => {
strayPress = chipButtonPressIsStray(list, button, event);
if (!strayPress) event.stopPropagation();
};
const takeStrayPress = (event) => {
const stray = strayPress && event.detail > 0;
strayPress = false;
return stray;
};
let handle;
if (onOpenModePopup) {
const hasModePopup = !STUDY_TOOL_IDS.includes(id);
handle = document.createElement("button");
handle.type = "button";
handle.className = "chip-mode-toggle";
handle.append(glyph);
if (hasModePopup) {
say(handle, "title", "Change style");
say(handle, "aria-label", "{} style", meta.label);
handle.addEventListener("click", (event) => {
event.stopPropagation();
if (takeStrayPress(event)) {
onToggleActive?.(id);
return;
}
onOpenModePopup(id, chip);
});
} else {
handle.disabled = true;
handle.setAttribute("aria-hidden", "true");
}
handle.addEventListener("pointerdown", onChipButtonPointerdown(handle));
} else {
handle = document.createElement("span");
handle.className = "drag-handle";
say(handle, "title", "Drag to reorder");
handle.setAttribute("aria-hidden", "true");
handle.append(glyph);
}
setupTouchReorder({
item: chip,
handle: onOpenModePopup ? chip : handle,
bodyDrags: () => mobileLayout.matches,
container: list,
itemClass: "translation-chip",
id,
getOrder: () => order,
onReorder: onMove,
});
const name = document.createElement("span");
name.className = "translation-name";
name.lang = translationLanguage(id);
name.textContent = meta.label;
setTranslationColor(name, id);
if (onToggleActive) {
chip.addEventListener("click", () => onToggleActive(id));
}
const removeButton = document.createElement("button");
removeButton.type = "button";
removeButton.className = "chip-remove close-button";
say(removeButton, "aria-label", "Remove {}", meta.label);
say(removeButton, "title", "Remove {}", meta.label);
const removeIcon = document.createElement("span");
removeIcon.setAttribute("aria-hidden", "true");
removeButton.append(removeIcon);
removeButton.addEventListener("click", (event) => {
event.stopPropagation();
if (takeStrayPress(event)) {
onToggleActive?.(id);
return;
}
onRemove(id);
});
removeButton.addEventListener("pointerdown", onChipButtonPointerdown(removeButton));
chip.addEventListener("dragstart", (event) => {
chip.classList.add("dragging");
event.dataTransfer.setData("text/plain", id);
event.dataTransfer.effectAllowed = "move";
});
chip.addEventListener("dragend", () => chip.classList.remove("dragging"));
chip.addEventListener("dragover", (event) => event.preventDefault());
chip.addEventListener("drop", (event) => {
event.preventDefault();
const draggedId = event.dataTransfer.getData("text/plain");
const from = order.indexOf(draggedId);
const to = order.indexOf(id);
if (from >= 0 && to >= 0 && from !== to) onMove(from, to);
});
chip.append(handle, name, removeButton);
list.append(chip);
}
if (scrolledTo) list.scrollLeft = scrolledTo;
scheduleChipRowOverflowSync(list);
}
function setupTouchReorder({ item, handle, bodyDrags, container, itemClass, id, getOrder, onReorder }) {
let suppressClick = false;
item.addEventListener("click", (event) => {
if (!suppressClick) return;
event.preventDefault();
event.stopImmediatePropagation();
suppressClick = false;
}, true);
item.addEventListener("pointerdown", (event) => {
if (event.pointerType !== "touch") return;
if (handle && !handle.contains(event.target) && !bodyDrags?.()) return;
const pointerId = event.pointerId;
const startX = event.clientX;
const startY = event.clientY;
let hoverTarget = null;
let dragging = false;
item.setPointerCapture(pointerId);
const move = (moveEvent) => {
if (moveEvent.pointerId !== pointerId) return;
const dx = moveEvent.clientX - startX;
const dy = moveEvent.clientY - startY;
if (!dragging && Math.hypot(dx, dy) < 6) return;
if (!dragging) {
dragging = true;
item.classList.add("dragging");
item.style.position = "relative";
item.style.zIndex = "5";
item.style.pointerEvents = "none";
document.body.classList.add("reordering-chip");
}
moveEvent.preventDefault();
moveEvent.stopPropagation();
item.style.transform = `translate(${dx}px, ${dy}px)`;
const elementUnderPointer = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY);
const target = elementUnderPointer?.closest(`.${itemClass}`);
const next = target && target !== item && target.parentElement === container ? target : null;
if (hoverTarget && hoverTarget !== next) hoverTarget.classList.remove("drag-over");
hoverTarget = next;
hoverTarget?.classList.add("drag-over");
};
const finish = (finishEvent) => {
if (finishEvent.pointerId !== pointerId) return;
if (item.hasPointerCapture(pointerId)) item.releasePointerCapture(pointerId);
item.removeEventListener("pointermove", move);
item.removeEventListener("pointerup", finish);
item.removeEventListener("pointercancel", finish);
item.classList.remove("dragging");
item.style.position = "";
item.style.zIndex = "";
item.style.pointerEvents = "";
item.style.transform = "";
document.body.classList.remove("reordering-chip");
hoverTarget?.classList.remove("drag-over");
const endDx = finishEvent.clientX - startX;
const endDy = finishEvent.clientY - startY;
const wasRealDrag = dragging && (Boolean(hoverTarget) || Math.hypot(endDx, endDy) >= 6);
if (wasRealDrag) {
finishEvent.preventDefault();
suppressClick = true;
window.setTimeout(() => {
suppressClick = false;
}, 350);
}
if (dragging && hoverTarget) {
const order = getOrder();
const from = order.indexOf(id);
const to = order.indexOf(hoverTarget.dataset.translation);
if (from >= 0 && to >= 0 && from !== to) onReorder(from, to);
}
};
item.addEventListener("pointermove", move, { passive: false });
item.addEventListener("pointerup", finish);
item.addEventListener("pointercancel", finish);
});
}
const horizontalScrollbarSyncs = new WeakMap();
function setupHorizontalDragScrollbar({ list, track, thumb, reach }) {
if (!list || !track || !thumb) return;
const syncReach = () => {
if (!reach) return;
const header = reach.parentElement;
const headerRect = header.getBoundingClientRect();
const trackRect = track.getBoundingClientRect();
const measured = {
"--reach-left": `${trackRect.left - headerRect.left - header.clientLeft}px`,
"--reach-width": `${trackRect.width}px`,
};
for (const [name, value] of Object.entries(measured)) {
if (reach.style.getPropertyValue(name) !== value) reach.style.setProperty(name, value);
}
};
const sync = () => {
const overflowing = list.scrollWidth > list.clientWidth + 1;
track.classList.toggle("translation-list-scrollbar--visible", overflowing);
reach?.classList.toggle("translation-list-scrollbar-reach--visible", overflowing);
if (!overflowing) return;
const trackWidth = track.clientWidth;
const thumbWidth = Math.min(trackWidth, Math.max(24, Math.round((trackWidth * list.clientWidth) / list.scrollWidth)));
const maxScrollLeft = list.scrollWidth - list.clientWidth;
const maxThumbLeft = Math.max(0, trackWidth - thumbWidth);
const ratio = maxScrollLeft > 0 ? list.scrollLeft / maxScrollLeft : 0;
thumb.style.width = `${thumbWidth}px`;
thumb.style.left = `${Math.round(maxThumbLeft * ratio)}px`;
syncReach();
};
list.addEventListener("scroll", sync);
window.addEventListener("resize", sync);
if (typeof ResizeObserver === "function") new ResizeObserver(() => sync()).observe(list);
const startDrag = (event) => {
const surface = event.currentTarget;
const pointerId = event.pointerId;
surface.setPointerCapture(pointerId);
const startX = event.clientX;
const startScrollLeft = list.scrollLeft;
const dragTo = (clientX) => {
const maxScrollLeft = Math.max(0, list.scrollWidth - list.clientWidth);
const maxThumbLeft = Math.max(1, track.clientWidth - thumb.offsetWidth);
list.scrollLeft = startScrollLeft + (clientX - startX) * (maxScrollLeft / maxThumbLeft);
};
const move = (moveEvent) => {
if (moveEvent.pointerId !== pointerId) return;
moveEvent.preventDefault();
dragTo(moveEvent.clientX);
};
const finish = (finishEvent) => {
if (finishEvent.pointerId !== pointerId) return;
if (surface.hasPointerCapture(pointerId)) surface.releasePointerCapture(pointerId);
surface.removeEventListener("pointermove", move);
surface.removeEventListener("pointerup", finish);
surface.removeEventListener("pointercancel", finish);
};
surface.addEventListener("pointermove", move, { passive: false });
surface.addEventListener("pointerup", finish);
surface.addEventListener("pointercancel", finish);
};
track.addEventListener("pointerdown", startDrag);
reach?.addEventListener("pointerdown", startDrag);
const tapTarget = () => {};
track.addEventListener("click", tapTarget);
reach?.addEventListener("click", tapTarget);
horizontalScrollbarSyncs.set(list, sync);
sync();
}
function setupDialogChipRowScrollbar(list) {
const wrap = list.closest(".translation-list-wrap");
setupHorizontalDragScrollbar({
list,
track: wrap?.querySelector(".translation-list-scrollbar"),
thumb: wrap?.querySelector(".translation-list-scrollbar-thumb"),
});
}
function setupPressDragPick({ opener, menu, optionSelector, onOpen, onPick, onGestureEnd }) {
opener.addEventListener("pointerdown", (event) => {
if (event.pointerType !== "touch") return;
onOpen?.();
const pointerId = event.pointerId;
const startX = event.clientX;
const startY = event.clientY;
const startMenuScrollTop = menu.scrollTop;
let dragging = false;
let highlighted = null;
let lastX = startX;
let lastY = startY;
let scrollFrame = 0;
try {
opener.setPointerCapture(pointerId);
} catch {
return;
}
const optionUnder = (x, y) => {
const option = document.elementFromPoint(x, y)?.closest(optionSelector);
return option && menu.contains(option) ? option : null;
};
const setHighlight = (option) => {
if (highlighted === option) return;
highlighted?.classList.remove("highlighted");
highlighted = option;
highlighted?.classList.add("highlighted");
};
const autoScroll = () => {
scrollFrame = 0;
if (!dragging || menu.scrollHeight <= menu.clientHeight) return;
const rect = menu.getBoundingClientRect();
const delta = lastY < rect.top + 36 ? -8 : lastY > rect.bottom - 36 ? 8 : 0;
if (!delta) return;
menu.scrollTop += delta;
setHighlight(optionUnder(lastX, lastY));
scrollFrame = requestAnimationFrame(autoScroll);
};
const move = (moveEvent) => {
if (moveEvent.pointerId !== pointerId) return;
lastX = moveEvent.clientX;
lastY = moveEvent.clientY;
if (!dragging && Math.hypot(lastX - startX, lastY - startY) < 7) return;
dragging = true;
moveEvent.preventDefault();
menu.scrollTop = startMenuScrollTop - (lastY - startY);
setHighlight(optionUnder(lastX, lastY));
if (!scrollFrame) scrollFrame = requestAnimationFrame(autoScroll);
};
const finish = (finishEvent) => {
if (finishEvent.pointerId !== pointerId) return;
opener.removeEventListener("pointermove", move);
opener.removeEventListener("pointerup", finish);
opener.removeEventListener("pointercancel", cancel);
cancelAnimationFrame(scrollFrame);
if (opener.hasPointerCapture(pointerId)) opener.releasePointerCapture(pointerId);
const picked = dragging ? highlighted : null;
setHighlight(null);
if (dragging) finishEvent.preventDefault();
if (picked) onPick(picked);
if (dragging) onGestureEnd?.(Boolean(picked));
};
const cancel = (cancelEvent) => {
if (cancelEvent.pointerId !== pointerId) return;
opener.removeEventListener("pointermove", move);
opener.removeEventListener("pointerup", finish);
opener.removeEventListener("pointercancel", cancel);
cancelAnimationFrame(scrollFrame);
setHighlight(null);
if (dragging) onGestureEnd?.(false);
};
opener.addEventListener("pointermove", move, { passive: false });
opener.addEventListener("pointerup", finish);
opener.addEventListener("pointercancel", cancel);
});
}
function buildTranslationPickerOption({ id, meta, isEnabled, disabled, onPick }) {
const option = document.createElement("button");
option.type = "button";
option.className = "translation-picker-option";
option.classList.toggle("selected", isEnabled);
option.classList.toggle("translation-picker-option-disabled", disabled);
option.disabled = disabled;
option.dataset.translation = id;
option.setAttribute("role", "option");
option.setAttribute("aria-selected", String(isEnabled));
if (disabled) option.setAttribute("aria-disabled", "true");
const label = document.createElement("span");
label.className = "picker-label";
label.lang = translationLanguage(id);
label.textContent = meta.label;
setTranslationColor(label, id);
const name = document.createElement("span");
name.className = "picker-name";
say(name, "text", meta.name);
option.append(label, name);
option.addEventListener("click", onPick);
return option;
}
function renderDialogTranslationPickerMenu({ menu, picker, getOrder, onToggle, originalLanguageTestament, offerOriginalLanguages, showStudyTools }) {
const restoreScrollLeft = holdPanelTrackScroll();
menu.replaceChildren();
const withOriginalLanguages = Boolean(originalLanguageTestament) || Boolean(offerOriginalLanguages);
menu.classList.toggle("translation-picker-menu--single-column", !withOriginalLanguages);
if (!manifest) {
restoreScrollLeft();
return;
}
const order = getOrder();
const rerender = () => {
renderDialogTranslationPickerMenu({ menu, picker, getOrder, onToggle, originalLanguageTestament, offerOriginalLanguages, showStudyTools });
positionTranslationPickerMenuFor(picker, menu);
};
const columns = document.createElement("div");
columns.className = "translation-picker-columns";
const mainColumn = document.createElement("div");
mainColumn.className = "translation-picker-column";
for (const group of TRANSLATION_GROUPS) {
const ids = group.ids.filter((id) => translationMeta(id));
if (!ids.length) continue;
const section = document.createElement("div");
section.className = "translation-picker-group";
const heading = document.createElement("div");
heading.className = "translation-picker-group-label";
say(heading, "text", group.label);
section.append(heading);
for (const id of ids) {
const isEnabled = order.includes(id);
const option = buildTranslationPickerOption({
id,
meta: translationMeta(id),
isEnabled,
disabled: false,
onPick: () => {
onToggle(id);
rerender();
},
});
section.append(option);
}
mainColumn.append(section);
}
columns.append(mainColumn);
if (withOriginalLanguages) {
const languageColumn = document.createElement("div");
languageColumn.className = "translation-picker-column translation-picker-column-languages";
const originalGroup = document.createElement("div");
originalGroup.className = "translation-picker-group";
const heading = document.createElement("div");
heading.className = "translation-picker-group-label";
say(heading, "text", "Original");
originalGroup.append(heading);
for (const id of ORIGINAL_LANGUAGE_IDS) {
const isEnabled = order.includes(id);
const disabled = Boolean(originalLanguageTestament)
&& !isEnabled && ORIGINAL_LANGUAGE_META[id].testament !== originalLanguageTestament;
const option = buildTranslationPickerOption({
id,
meta: translationMeta(id),
isEnabled,
disabled,
onPick: () => {
onToggle(id);
rerender();
},
});
originalGroup.append(option);
}
languageColumn.append(originalGroup);
if (showStudyTools) {
const studyGroup = document.createElement("div");
studyGroup.className = "translation-picker-group";
const studyHeading = document.createElement("div");
studyHeading.className = "translation-picker-group-label";
say(studyHeading, "text", "Study");
studyGroup.append(studyHeading);
for (const id of STUDY_TAB_IDS) {
const isEnabled = order.includes(id);
const option = buildTranslationPickerOption({
id,
meta: translationMeta(id),
isEnabled,
disabled: false,
onPick: () => {
onToggle(id);
rerender();
},
});
studyGroup.append(option);
}
languageColumn.append(studyGroup);
}
columns.append(languageColumn);
}
menu.append(columns);
restoreScrollLeft();
}
function positionTranslationPickerMenuFor(picker, menu) {
if (menu.hidden) return;
const inDialog = Boolean(picker.closest("dialog") || picker.closest(".study-tool-pane"));
const anchor = picker.getBoundingClientRect();
if (inDialog) {
menu.style.width = "";
const width = menu.getBoundingClientRect().width;
const left = Math.max(8, Math.min(anchor.left, window.innerWidth - width - 8));
const gap = 6;
const below = window.innerHeight - anchor.bottom - gap - 8;
const above = anchor.top - gap - 8;
const openAbove = below < 220 && above > below;
const maxHeight = Math.max(160, Math.min(480, openAbove ? above : below));
menu.style.position = "fixed";
menu.style.right = "auto";
menu.style.left = `${left}px`;
menu.style.top = openAbove ? "auto" : `${anchor.bottom + gap}px`;
menu.style.bottom = openAbove ? `${window.innerHeight - anchor.top + gap}px` : "auto";
menu.style.maxHeight = `${maxHeight}px`;
return;
}
const panelBounds = picker.closest(".bible-panel")?.getBoundingClientRect();
const naturalWidth = Math.min(640, window.innerWidth - 16);
const fitWidth = panelBounds ? Math.max(316, Math.min(naturalWidth, panelBounds.width - 16)) : naturalWidth;
menu.style.width = `${fitWidth}px`;
menu.classList.toggle("translation-picker-menu--stacked", fitWidth < 626);
const width = menu.getBoundingClientRect().width;
const preferredLeft = panelBounds
? Math.max(panelBounds.left, Math.min(anchor.left, panelBounds.right - width))
: anchor.left;
const left = Math.max(8, Math.min(preferredLeft, window.innerWidth - width - 8));
menu.style.position = "";
menu.style.right = "auto";
menu.style.left = `${left - anchor.left}px`;
menu.style.top = "";
menu.style.bottom = "";
menu.style.maxHeight = "";
}
function setupDialogTranslationControl({
picker,
toggle,
menu,
list,
getOrder,
setOrder,
getEmphasis,
onToggleActive,
onOpenModePopup,
onChange,
onEmphasisChange,
getOriginalLanguageTestament,
offerOriginalLanguages,
showStudyTools,
singleSelect,
onSinglePick,
}) {
let suppressClickUntil = 0;
let openedByTouchPress = false;
const controls = picker.closest(".translation-controls");
const exclusiveOriginals = Boolean(getOriginalLanguageTestament);
const closeChipModePopupFor = (id) => {
if (chipModeTarget?.id === id && list.contains(chipModeTarget.chipEl)) hideChipModePopup();
};
const renderMenu = () => {
renderDialogTranslationPickerMenu({
menu,
picker,
getOrder,
onToggle,
originalLanguageTestament: getOriginalLanguageTestament?.(),
offerOriginalLanguages,
showStudyTools: showStudyTools && !singleSelect?.(),
});
};
const render = () => {
const order = getOrder();
if (translationChipRowMatches(list, order)) {
refreshTranslationChipEmphasis(list, getEmphasis);
if (!menu.hidden) renderMenu();
scheduleChipRowOverflowSync(list);
return;
}
const restoreScrollLeft = holdPanelTrackScroll();
renderTranslationChipList({
list,
order,
getEmphasis,
onToggleActive: onToggleActive && ((id) => {
onToggleActive(id);
render();
(onEmphasisChange ?? onChange)?.();
}),
onOpenModePopup,
onRemove: (id) => {
closeChipModePopupFor(id);
setOrder(getOrder().filter((item) => item !== id));
render();
onChange?.();
},
onMove: (from, to) => {
const order = [...getOrder()];
if (!moveTranslationInOrder(order, from, to)) return;
setOrder(order);
render();
onChange?.();
},
});
if (!menu.hidden) renderMenu();
restoreScrollLeft();
};
const onToggle = (id) => {
if (singleSelect?.()) {
const current = getOrder();
if (current.length !== 1 || current[0] !== id) {
for (const other of current) closeChipModePopupFor(other);
setOrder([id]);
if (exclusiveOriginals && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id)) onToggleActive?.(id, { isNewlyAdded: true });
}
close();
render();
onChange?.();
onSinglePick?.();
return;
}
const order = [...getOrder()];
let added = false;
if (order.includes(id)) {
closeChipModePopupFor(id);
setOrder(order.filter((item) => item !== id));
} else {
if (exclusiveOriginals && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id)) {
for (const other of EXCLUSIVE_ORIGINAL_LANGUAGE_IDS) {
if (other === id) continue;
const otherIndex = order.indexOf(other);
if (otherIndex >= 0) order.splice(otherIndex, 1);
}
}
if (insertTranslationInOrder(order, id)) {
setOrder(order);
added = true;
if (STUDY_TOOL_IDS.includes(id) || (exclusiveOriginals && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id))) onToggleActive?.(id, { isNewlyAdded: true });
}
}
render();
if (added) list.querySelector(`[data-translation="${id}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
onChange?.();
};
const open = () => {
if (!menu.hidden) return;
renderMenu();
menu.hidden = false;
controls?.classList.add("translation-picker-open");
positionTranslationPickerMenuFor(picker, menu);
toggle.setAttribute("aria-expanded", "true");
};
const close = () => {
openedByTouchPress = false;
if (menu.hidden) return;
menu.hidden = true;
controls?.classList.remove("translation-picker-open");
toggle.setAttribute("aria-expanded", "false");
};
toggle.addEventListener("click", () => {
const openedByThisPress = openedByTouchPress;
openedByTouchPress = false;
if (Date.now() < suppressClickUntil) return;
if (menu.hidden) open();
else if (!openedByThisPress) close();
});
const onOutsidePointerDown = (event) => {
if (menu.hidden) return;
if (picker.contains(event.target)) return;
close();
shieldOutsidePress(event);
};
document.addEventListener("pointerdown", onOutsidePointerDown, true);
const onKeydown = (event) => {
if (event.key === "Escape" && !menu.hidden) close();
};
document.addEventListener("keydown", onKeydown);
setupPressDragPick({
opener: toggle,
menu,
optionSelector: ".translation-picker-option",
onOpen: () => {
if (!menu.hidden) return;
open();
openedByTouchPress = true;
},
onPick: (option) => option.click(),
onGestureEnd: () => {
suppressClickUntil = Date.now() + 500;
},
});
const destroy = () => {
controls?.classList.remove("translation-picker-open");
document.removeEventListener("pointerdown", onOutsidePointerDown, true);
document.removeEventListener("keydown", onKeydown);
};
const revealChip = (id) => {
const chip = list.querySelector(`[data-translation="${id}"]`);
if (!chip) return;
const listRect = list.getBoundingClientRect();
const chipRect = chip.getBoundingClientRect();
if (chipRect.left < listRect.left) {
list.scrollLeft -= listRect.left - chipRect.left;
} else if (chipRect.right > listRect.right) {
list.scrollLeft += chipRect.right - listRect.right;
}
};
return { render, open, close, destroy, revealChip };
}
const HANGUL_INITIALS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
function hangulInitials(value) {
return [...value]
.map((character) => {
const code = character.charCodeAt(0);
if (code < 0xac00 || code > 0xd7a3) return character;
return HANGUL_INITIALS[Math.floor((code - 0xac00) / 588)];
})
.join("");
}
function matchesBook(item, query) {
const needle = query.trim().toLocaleLowerCase();
if (!needle) return true;
if (`${item.ko} ${item.en}`.toLocaleLowerCase().includes(needle)) return true;
const compact = needle.replace(/\s+/g, "");
return [...compact].every((character) => HANGUL_INITIALS.includes(character))
&& hangulInitials(item.ko).includes(compact);
}
function syncTrackFreeScroll() {
panelTrack.classList.toggle("free-scroll", desktopLikePanels());
}
syncTrackFreeScroll();
mobileLayout.addEventListener("change", () => {
updatePanelCountControls();
syncTrackFreeScroll();
});
function pressOnlyDismisses(target) {
if (!(target instanceof Element)) return true;
return target.matches("dialog") || Boolean(target.closest(".panel-content"));
}
let lastShieldedPressAt = Number.NEGATIVE_INFINITY;
function shieldOutsidePress(event, { onOpener = false } = {}) {
if (!onOpener && !pressOnlyDismisses(event.target)) return;
lastShieldedPressAt = performance.now();
event.preventDefault();
event.stopPropagation();
const swallowClick = (clickEvent) => {
clickEvent.preventDefault();
clickEvent.stopPropagation();
disarm();
};
const disarm = () => {
document.removeEventListener("click", swallowClick, true);
document.removeEventListener("pointerdown", disarm, true);
window.clearTimeout(timer);
};
document.addEventListener("click", swallowClick, true);
document.addEventListener("pointerdown", disarm, true);
const timer = window.setTimeout(disarm, 700);
}
document.addEventListener(
"pointerdown",
(event) => {
let closed = false;
for (const menu of document.querySelectorAll(".combo-menu:not([hidden])")) {
const combo = menu.closest(".combo");
if (!combo || combo.contains(event.target)) continue;
const input = combo.querySelector(".combo-input");
closed = true;
if (document.activeElement === input) {
input.blur();
continue;
}
menu.hidden = true;
input.setAttribute("aria-expanded", "false");
combo.dispatchEvent(new CustomEvent("combo-restore"));
}
if (closed) shieldOutsidePress(event);
},
true,
);
const brandLabel = siteBrand.querySelector("span:last-child");
const compactToolbarEl = document.querySelector(".compact-toolbar");
function updateBrandLabelVisibility() {
if (!brandLabel) return;
document.body.classList.remove("brand-label-hidden");
if (!mobileLayout.matches) return;
if (!phonePortraitLayout.matches && touchPanelToggleLayout.matches) return;
if (compactToolbarEl.scrollWidth > compactToolbarEl.clientWidth + 1) {
document.body.classList.add("brand-label-hidden");
}
}
let brandLabelFrame = 0;
function scheduleBrandLabelUpdate() {
window.cancelAnimationFrame(brandLabelFrame);
brandLabelFrame = window.requestAnimationFrame(updateBrandLabelVisibility);
}
window.addEventListener("resize", scheduleBrandLabelUpdate);
mobileLayout.addEventListener("change", scheduleBrandLabelUpdate);
phonePortraitLayout.addEventListener("change", scheduleBrandLabelUpdate);
touchPanelToggleLayout.addEventListener("change", scheduleBrandLabelUpdate);
scheduleBrandLabelUpdate();
let headerPanTarget = null;
let headerPanFrame = 0;
let desktopPanelSnapTimer = 0;
let desktopPanelSnapping = false;
function shouldSnapDesktopPanels() {
return !mobileLayout.matches && Boolean(state?.desktopPanelMode);
}
function scheduleDesktopPanelSnap(delay = 140) {
if (!shouldSnapDesktopPanels() || desktopPanelSnapping) return;
window.clearTimeout(desktopPanelSnapTimer);
desktopPanelSnapTimer = window.setTimeout(snapDesktopPanelsToNearest, delay);
}
function snapDesktopPanelsToNearest() {
desktopPanelSnapTimer = 0;
if (!shouldSnapDesktopPanels() || desktopPanelSnapping) return;
if (headerPanTarget != null || headerPanFrame) {
scheduleDesktopPanelSnap(120);
return;
}
const targetLeft = panelScrollLeft(panelIndexAtViewportStart());
if (Math.abs(panelTrack.scrollLeft - targetLeft) <= 1) {
panelTrack.scrollTo({ left: targetLeft, behavior: "instant" });
return;
}
desktopPanelSnapping = true;
animateTrackScroll(targetLeft, 220, () => {
desktopPanelSnapping = false;
});
}
function stepHeaderPan() {
headerPanFrame = 0;
if (headerPanTarget == null) return;
const current = panelTrack.scrollLeft;
const remaining = headerPanTarget - current;
if (Math.abs(remaining) <= 1) {
panelTrack.scrollTo({ left: headerPanTarget, behavior: "instant" });
headerPanTarget = null;
scheduleDesktopPanelSnap(80);
return;
}
const step = Math.sign(remaining) * Math.max(1, Math.abs(remaining) * 0.16);
panelTrack.scrollTo({ left: current + step, behavior: "instant" });
headerPanFrame = requestAnimationFrame(stepHeaderPan);
}
function isWheelPanRegion(target) {
if (!(target instanceof Element)) return false;
if (target.closest(".combo-menu")) return false;
if (target.closest(".translation-picker-menu")) return false;
if (target.closest(".panel-more-menu")) return false;
if (target.closest(".app-header") || target.closest(".panel-header")) return true;
return target === panelTrack || target.classList.contains("workspace");
}
function handleTranslationListWheel(event) {
const list = event.target instanceof Element
? event.target.closest(".translation-list")
: null;
if (!list || list.scrollWidth <= list.clientWidth + 1) return false;
const unit = event.deltaMode === 1 ? 16 : 1;
const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * unit;
if (!delta) return false;
event.preventDefault();
list.scrollLeft += delta;
return true;
}
function handleNarrowNavListWheel(event) {
const list = event.target instanceof Element
? event.target.closest(".search-book-list, .concordance-nav, .tsk-word-nav")
: null;
if (!list || list.scrollWidth <= list.clientWidth + 1) return false;
const unit = event.deltaMode === 1 ? 16 : 1;
const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * unit;
if (!delta) return false;
event.preventDefault();
list.scrollLeft += delta;
return true;
}
document.addEventListener(
"wheel",
(event) => {
if (handleNarrowNavListWheel(event)) return;
if (mobileLayout.matches || !state?.panels?.length) return;
if (handleTranslationListWheel(event)) return;
if (!isWheelPanRegion(event.target)) return;
const unit = event.deltaMode === 1 ? 16 : 1;
const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * unit;
if (!delta) return;
event.preventDefault();
const maxScroll = Math.max(0, panelTrack.scrollWidth - panelTrack.clientWidth);
const base = headerPanTarget ?? panelTrack.scrollLeft;
headerPanTarget = Math.max(0, Math.min(base + delta, maxScroll));
if (reducedMotion.matches) {
panelTrack.scrollTo({ left: headerPanTarget, behavior: "instant" });
headerPanTarget = null;
scheduleDesktopPanelSnap(80);
return;
}
if (!headerPanFrame) headerPanFrame = requestAnimationFrame(stepHeaderPan);
},
{ passive: false },
);
let desktopModeResizeTimer = 0;
window.addEventListener("resize", () => {
if (!state?.desktopPanelMode) return;
window.clearTimeout(desktopModeResizeTimer);
desktopModeResizeTimer = window.setTimeout(() => {
const alignmentIndex = panelIndexAtViewportStart();
applyDesktopPanelWidths();
alignPanelsAfterLayoutChange(alignmentIndex);
saveState();
}, 150);
});
let panelCountResizeTimer = 0;
window.addEventListener("resize", () => {
window.clearTimeout(panelCountResizeTimer);
panelCountResizeTimer = window.setTimeout(updatePanelCountControls, 150);
});
panelTrack.addEventListener(
"scroll",
() => {
if (
desktopPanelSnapping
|| headerPanTarget != null
|| panelTrack.classList.contains("panel-count-changing")
|| panelTrack.classList.contains("removing-panel")
) {
return;
}
scheduleDesktopPanelSnap();
},
{ passive: true },
);
function panelScrollLeft(index) {
const panelState = state.panels[index];
const panel = panelState ? panelElements.get(panelState.id)?.panel : null;
if (!panel) return panelTrack.scrollLeft;
const paddingLeft = Number.parseFloat(getComputedStyle(panelTrack).paddingLeft) || 0;
return Math.max(0, panel.offsetLeft - paddingLeft);
}
function visiblePanelIndices() {
const indices = [];
state.panels.forEach((panelState, index) => {
const elements = panelElements.get(panelState.id);
if (elements && !elements.panel.hidden) indices.push(index);
});
return indices;
}
function panelIndexAtViewportStart() {
if (!state?.panels?.length) return 0;
let closestIndex = 0;
let closestDistance = Number.POSITIVE_INFINITY;
state.panels.forEach((panelState, index) => {
const elements = panelElements.get(panelState.id);
if (!elements || elements.panel.hidden) return;
const distance = Math.abs(panelTrack.scrollLeft - panelScrollLeft(index));
if (distance < closestDistance) {
closestDistance = distance;
closestIndex = index;
}
});
return closestIndex;
}
function setupCombobox({ input, menu, items, selectedValue, matches, onSelect, selectOnFocus = true, isDisabled = () => false, closeOnRepress = false }) {
let allItems = items;
let selected = selectedValue;
let filtered = [];
let highlighted = 0;
const comboKind = menu.closest(".book-combo")
? "book"
: menu.closest(".chapter-combo")
? "chapter"
: menu.closest(".verse-combo")
? "verse"
: "";
const bookDisplay = input.closest(".book-combo")?.querySelector(".book-input-display") ?? null;
const isBook = (item) => item?.en != null && item.ko != null;
const bookNames = (item) => (inKorean() ? [item.ko, item.en] : [item.en, item.ko]);
const labelOf = (item) => (isBook(item) ? bookNames(item).join(" ") : item?.label ?? "");
function fillBookNames(nameEl, otherEl, item) {
const [name, other] = isBook(item) ? bookNames(item) : ["", ""];
nameEl.textContent = name;
otherEl.textContent = other;
if (inKorean()) nameEl.lang = "ko";
else nameEl.removeAttribute("lang");
}
function updateBookDisplay(item) {
if (!bookDisplay) return;
const nameEl = bookDisplay.querySelector(".book-display-name");
fillBookNames(nameEl, bookDisplay.querySelector(".book-display-other"), item);
nameEl.style.setProperty("--letters", Math.max(1, nameEl.textContent.length));
}
function selectedItem() {
return allItems.find((item) => item.value === selected);
}
function close() {
menu.hidden = true;
input.setAttribute("aria-expanded", "false");
}
function resetMenuPosition() {
menu.style.removeProperty("left");
menu.style.removeProperty("right");
menu.style.removeProperty("width");
menu.style.removeProperty("position");
menu.style.removeProperty("top");
menu.style.removeProperty("bottom");
menu.style.removeProperty("max-height");
}
function positionMenuWithinDialog() {
const combo = input.closest(".combo");
if (!combo) return false;
const comboRect = combo.getBoundingClientRect();
const bookKind = comboKind === "book";
const naturalWidth = Math.min(bookKind ? 520 : 270, window.innerWidth - 24);
const panelBounds = input.closest(".bible-panel")?.getBoundingClientRect();
const preferredWidth = panelBounds
? Math.max(bookKind ? 220 : 160, Math.min(naturalWidth, panelBounds.width - 16))
: naturalWidth;
const gap = 5;
const below = window.innerHeight - comboRect.bottom - gap - 8;
const above = comboRect.top - gap - 8;
const openAbove = below < 160 && above > below;
const maxHeight = Math.max(120, Math.min(bookKind ? 480 : 418, openAbove ? above : below));
const naturalLeft = bookKind ? comboRect.left : comboRect.right - preferredWidth;
const preferredLeft = panelBounds
? Math.max(panelBounds.left, Math.min(naturalLeft, panelBounds.right - preferredWidth))
: naturalLeft;
const left = Math.max(8, Math.min(preferredLeft, window.innerWidth - preferredWidth - 8));
menu.style.position = "fixed";
menu.style.left = `${left}px`;
menu.style.right = "auto";
menu.style.width = `${preferredWidth}px`;
menu.style.top = openAbove ? "auto" : `${comboRect.bottom + gap}px`;
menu.style.bottom = openAbove ? `${window.innerHeight - comboRect.top + gap}px` : "auto";
menu.style.maxHeight = `${maxHeight}px`;
return true;
}
function positionMenu() {
resetMenuPosition();
if (comboKind === "book" && mobileLayout.matches) {
const combo = input.closest(".combo");
const boundary = input.closest(".panel-selectors") ?? input.closest(".tsk-selectors");
if (combo && boundary) {
const comboRect = combo.getBoundingClientRect();
const boundaryRect = boundary.getBoundingClientRect();
if (comboRect.width && boundaryRect.width) {
menu.style.left = `${Math.round(boundaryRect.left - comboRect.left)}px`;
menu.style.right = "auto";
menu.style.width = `${Math.floor(boundaryRect.width)}px`;
return;
}
}
}
positionMenuWithinDialog();
}
function choose(item, notify = true) {
if (!item) return;
if (notify && isDisabled(item)) return;
selected = item.value;
input.value = labelOf(item);
updateBookDisplay(item);
close();
if (notify) onSelect(item.value);
}
function menuHeading(text, extraClass = "") {
const heading = document.createElement("div");
heading.className = `combo-menu-heading${extraClass ? ` ${extraClass}` : ""}`;
say(heading, "text", text);
return heading;
}
function render(query = "") {
filtered = allItems.filter((item) => matches(item, query));
const selectedIndex = query.trim() ? -1 : filtered.findIndex((item) => item.value === selected);
highlighted = selectedIndex >= 0 ? selectedIndex : 0;
menu.replaceChildren();
const emptyQuery = !query.trim();
if (emptyQuery && comboKind === "chapter") menu.append(menuHeading("CHAPTER"));
if (emptyQuery && comboKind === "verse") menu.append(menuHeading("VERSE"));
let addedNewTestamentHeading = false;
if (emptyQuery && comboKind === "book") {
menu.append(menuHeading("OLD TESTAMENT", "combo-menu-heading-old"));
}
for (const [index, item] of filtered.entries()) {
if (
emptyQuery &&
comboKind === "book" &&
!addedNewTestamentHeading &&
item.testament === "new"
) {
menu.append(menuHeading("NEW TESTAMENT", "combo-menu-heading-new"));
addedNewTestamentHeading = true;
}
const option = document.createElement("button");
option.type = "button";
option.className = "combo-option";
option.setAttribute("role", "option");
option.setAttribute("aria-selected", String(item.value === selected));
if (isDisabled(item)) {
option.setAttribute("aria-disabled", "true");
option.addEventListener("mousedown", (event) => event.preventDefault());
}
if (isBook(item)) {
const name = document.createElement("span");
name.className = "combo-option-name";
const other = document.createElement("span");
other.className = "combo-option-other";
fillBookNames(name, other, item);
option.append(name, other);
} else {
option.textContent = item.label;
}
option.addEventListener("click", () => choose(item));
if (index === highlighted) option.classList.add("highlighted");
menu.append(option);
}
if (!filtered.length) {
const empty = document.createElement("div");
empty.className = "combo-empty";
say(empty, "text", "No matches");
menu.append(empty);
}
if (query.trim()) menu.scrollTop = 0;
}
function updateHighlight(nextIndex) {
if (!filtered.length) return;
highlighted = (nextIndex + filtered.length) % filtered.length;
menu.querySelectorAll(".combo-option").forEach((option, index) => {
option.classList.toggle("highlighted", index === highlighted);
});
menu.querySelectorAll(".combo-option")[highlighted]?.scrollIntoView({ block: "nearest" });
}
function moveHighlight(nextIndex) {
if (!filtered.length) return false;
if (nextIndex < 0 || nextIndex >= filtered.length) return false;
updateHighlight(nextIndex);
return true;
}
function keyboardTarget(key) {
const options = [...menu.querySelectorAll(".combo-option")];
const current = options[highlighted];
if (!current) return null;
const currentRect = current.getBoundingClientRect();
const currentX = currentRect.left + currentRect.width / 2;
const currentY = currentRect.top + currentRect.height / 2;
const sameRowTolerance = currentRect.height * 0.55;
const sameColumnTolerance = currentRect.width * 0.55;
let bestIndex = null;
let bestScore = Number.POSITIVE_INFINITY;
for (const [index, option] of options.entries()) {
if (index === highlighted || option.getAttribute("aria-disabled") === "true") continue;
const rect = option.getBoundingClientRect();
const x = rect.left + rect.width / 2;
const y = rect.top + rect.height / 2;
const dx = x - currentX;
const dy = y - currentY;
let valid = false;
let score = Number.POSITIVE_INFINITY;
if (key === "ArrowRight" && dx > 0 && Math.abs(dy) <= sameRowTolerance) {
valid = true;
score = dx + Math.abs(dy) * 8;
} else if (key === "ArrowLeft" && dx < 0 && Math.abs(dy) <= sameRowTolerance) {
valid = true;
score = Math.abs(dx) + Math.abs(dy) * 8;
} else if (key === "ArrowDown" && dy > 0 && Math.abs(dx) <= sameColumnTolerance) {
valid = true;
score = dy + Math.abs(dx) * 8;
} else if (key === "ArrowUp" && dy < 0 && Math.abs(dx) <= sameColumnTolerance) {
valid = true;
score = Math.abs(dy) + Math.abs(dx) * 8;
}
if (valid && score < bestScore) {
bestScore = score;
bestIndex = index;
}
}
return bestIndex;
}
function centerHighlighted() {
const option = menu.querySelectorAll(".combo-option")[highlighted];
if (!option) return;
menu.scrollTop = option.offsetTop - (menu.clientHeight - option.offsetHeight) / 2;
}
function open(clearText = false, focusInput = false) {
if (clearText) input.value = "";
render(clearText || input.value === labelOf(selectedItem()) ? "" : input.value);
menu.hidden = false;
input.setAttribute("aria-expanded", "true");
positionMenu();
if (focusInput) input.focus({ preventScroll: true });
centerHighlighted();
}
let menuPointerActive = false;
let pressFoundOpen = false;
function closeAndRestore() {
close();
const item = selectedItem();
input.value = labelOf(item);
updateBookDisplay(item);
}
input.addEventListener("pointerdown", (event) => {
pressFoundOpen = !menu.hidden;
if (event.pointerType !== "touch" || !mobileLayout.matches) return;
event.preventDefault();
if (menu.hidden) open(true);
else if (closeOnRepress) closeAndRestore();
input.blur();
});
input.addEventListener("focus", () => {
if (menu.hidden) open();
if (selectOnFocus) input.select();
});
input.addEventListener("click", () => {
if (closeOnRepress && pressFoundOpen) {
pressFoundOpen = false;
closeAndRestore();
return;
}
if (menu.hidden) open();
});
input.addEventListener("input", () => {
render(input.value);
menu.hidden = false;
input.setAttribute("aria-expanded", "true");
positionMenu();
});
input.addEventListener("keydown", (event) => {
if (event.isComposing) return;
if (
event.key === "ArrowDown" ||
event.key === "ArrowUp" ||
event.key === "ArrowLeft" ||
event.key === "ArrowRight"
) {
event.preventDefault();
if (menu.hidden) open();
const nextIndex = keyboardTarget(event.key);
if (nextIndex != null) moveHighlight(nextIndex);
} else if (event.key === "Enter") {
if (!menu.hidden && filtered.length) {
event.preventDefault();
choose(filtered[highlighted]);
}
} else if (event.key === "Escape") {
close();
const item = selectedItem();
input.value = labelOf(item);
updateBookDisplay(item);
}
});
input.addEventListener("blur", () => {
window.setTimeout(() => {
if (menuPointerActive) return;
close();
const item = selectedItem();
input.value = labelOf(item);
updateBookDisplay(item);
}, 100);
});
const releaseMenuPointer = () => {
window.setTimeout(() => {
menuPointerActive = false;
}, 150);
};
menu.addEventListener("pointerdown", (event) => {
menuPointerActive = true;
const pointerId = event.pointerId;
const release = (releaseEvent) => {
if (releaseEvent.pointerId !== pointerId) return;
document.removeEventListener("pointerup", release, true);
document.removeEventListener("pointercancel", release, true);
releaseMenuPointer();
};
document.addEventListener("pointerup", release, true);
document.addEventListener("pointercancel", release, true);
});
input.closest(".combo").addEventListener("combo-restore", () => {
const item = selectedItem();
input.value = labelOf(item);
updateBookDisplay(item);
});
choose(selectedItem(), false);
close();
return {
open,
close,
setItems(nextItems) {
allItems = nextItems;
render();
},
setValue(value) {
if (value === selected && !menu.hidden) return;
selected = value;
choose(selectedItem(), false);
},
};
}
let panelGlideFrame = 0;
const TOUCH_PANEL_FLICK_VELOCITY = 0.55;
const TOUCH_PANEL_FLICK_DISTANCE = 24;
function cancelPanelGlide() {
cancelAnimationFrame(panelGlideFrame);
panelGlideFrame = 0;
}
function startPanelGlide(velocity) {
cancelPanelGlide();
if (!Number.isFinite(velocity) || Math.abs(velocity) < 0.08 || reducedMotion.matches) return;
let speed = Math.max(-4, Math.min(velocity, 4));
let previous = performance.now();
const step = (now) => {
panelGlideFrame = 0;
const elapsed = Math.min(now - previous, 40);
previous = now;
panelTrack.scrollLeft += speed * elapsed;
speed *= 0.95 ** (elapsed / 16);
const maxScroll = Math.max(0, panelTrack.scrollWidth - panelTrack.clientWidth);
if (Math.abs(speed) < 0.04 || panelTrack.scrollLeft <= 0 || panelTrack.scrollLeft >= maxScroll) return;
panelGlideFrame = requestAnimationFrame(step);
};
panelGlideFrame = requestAnimationFrame(step);
}
function snapTouchPanelsAfterSwipe({ velocityX = 0, startIndex = null, totalDeltaX = 0 } = {}) {
if (!mobileLayout.matches) return false;
if (!phonePortraitLayout.matches && (!touchPanelToggleLayout.matches || !state?.desktopPanelMode)) {
return false;
}
cancelPanelGlide();
let targetIndex = panelIndexAtViewportStart();
const isFlick = Math.abs(velocityX) >= TOUCH_PANEL_FLICK_VELOCITY
&& Math.abs(totalDeltaX) >= TOUCH_PANEL_FLICK_DISTANCE;
if (isFlick) {
const baseIndex = Number.isInteger(startIndex) ? startIndex : targetIndex;
const direction = velocityX < 0 ? 1 : -1;
const visible = visiblePanelIndices();
const basePosition = visible.indexOf(baseIndex);
targetIndex = basePosition === -1
? Math.max(0, Math.min(baseIndex + direction, state.panels.length - 1))
: visible[Math.max(0, Math.min(basePosition + direction, visible.length - 1))];
}
animateTrackScroll(panelScrollLeft(targetIndex), 220);
return true;
}
const PAGE_SWIPE_DISTANCE = 40;
const PAGE_SWIPE_FLICK_VELOCITY = 0.3;
const PAGE_SWIPE_FLICK_DISTANCE = 20;
function releaseVelocity(samples, releaseTime, span = 80) {
const last = samples.at(-1);
if (!last || samples.length < 2 || releaseTime - last.time > span) return 0;
let first = samples.at(-2);
for (let index = samples.length - 3; index >= 0; index -= 1) {
if (last.time - samples[index].time > span) break;
first = samples[index];
}
return (last.x - first.x) / Math.max(1, last.time - first.time);
}
function pageSwipeDirection({ deltaX, deltaY, furthestX, velocityX }) {
const distance = Math.abs(deltaX);
if (distance <= Math.abs(deltaY)) return 0;
const reach = Math.abs(furthestX);
if (reach - distance >= Math.max(20, reach * 0.3)) return 0;
const flicked = Math.sign(velocityX) === Math.sign(deltaX)
&& Math.abs(velocityX) >= PAGE_SWIPE_FLICK_VELOCITY
&& distance >= PAGE_SWIPE_FLICK_DISTANCE;
if (distance < PAGE_SWIPE_DISTANCE && !flicked) return 0;
return deltaX < 0 ? 1 : -1;
}
function swipeTurnsPanel(panelState) {
return (state.panels.length === 1 || isPanelFullscreen(panelState)) && !panelState.activeStudyTool;
}
function canTurnPanel(panelState, direction) {
const elements = panelElements.get(panelState.id);
if (!elements || !swipeTurnsPanel(panelState)) return false;
if (isPaging(panelState) && (panelState.pageTurning || panelState.pagePending)) return false;
return !(direction > 0 ? elements.next : elements.previous).disabled;
}
function prefetchPanelTurn(panelState, direction) {
if (isPaging(panelState) || !canTurnPanel(panelState, direction)) return;
const target = isFlowing(panelState)
? { book: panelState.book + direction, chapter: 1 }
: adjacentChapter(panelState, direction);
if (target && target.book >= 0 && target.book < manifest.books.length) {
preparePageData(panelState, target.book, target.chapter, direction, 1);
}
}
function pressTurnsPanel(panelState, event) {
if (!isPanelFullscreen(panelState) || verseSelectionOn(panelState)) return;
if (event.detail === 0) return;
const elements = panelElements.get(panelState.id);
if (!elements) return;
const { content } = elements;
if (event.target instanceof Element && event.target.closest("button, a, input, textarea, select")) return;
const contentBox = content.getBoundingClientRect();
if (event.clientX >= contentBox.left + content.clientLeft + content.clientWidth) return;
const selection = window.getSelection();
if (selection && !selection.isCollapsed && content.contains(selection.anchorNode)) return;
const box = elements.panel.getBoundingClientRect();
const x = event.clientX - box.left;
const direction = x < box.width / 3 ? -1 : x >= (box.width * 2) / 3 ? 1 : 0;
if (!direction) {
toggleFullscreenChrome();
return;
}
if (!panelShowsVerseText(panelState) || (direction > 0 ? elements.next : elements.previous).disabled) return;
settlePageSlide(panelState);
stepPanel(panelState, direction);
}
document.addEventListener("keydown", (event) => {
if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
if (event.defaultPrevented || event.isComposing) return;
if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
if (event.target instanceof Element && event.target.closest("input, textarea, select, dialog")) return;
if (document.querySelector("dialog[open]") || pendingMoveReference || pendingLinkSource) return;
const panelState = state.panels.find((panel) => panel.id === activePanelId);
const elements = panelState && panelElements.get(panelState.id);
if (!elements) return;
const direction = event.key === "ArrowRight" ? 1 : -1;
const chevron = direction > 0 ? elements.next : elements.previous;
if (chevron.disabled || !chevron.getClientRects().length) return;
event.preventDefault();
if (!highlightManagePopup.hidden) hideHighlightManagePopup();
if (!bookmarkManagePopup.hidden) hideBookmarkManagePopup();
if (!noteViewPopup.hidden) hideNoteViewPopup();
settlePageSlide(panelState);
stepPanel(panelState, direction);
});
let fullscreenPanelId = null;
let fullscreenVerseSelection = false;
let fullscreenTrackScrollLeft = 0;
const appHeader = document.querySelector(".app-header");
const workspaceEl = document.querySelector(".workspace");
const FULLSCREEN_MOVE_MS = 300;
let fullscreenMoving = false;
let fullscreenMoveTimer = 0;
let fullscreenMoveFrame = 0;
let fullscreenLeaveTimer = 0;
function isPanelFullscreen(panelState) {
return fullscreenPanelId != null && panelState?.id === fullscreenPanelId;
}
function togglePanelFullscreen(panelState) {
if (isPanelFullscreen(panelState)) exitPanelFullscreen();
else enterPanelFullscreen(panelState);
}
function enterPanelFullscreen(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
if (fullscreenPanelId != null) exitPanelFullscreen();
closePanelMoreMenu();
closePopupsLeftBehind();
fullscreenTrackScrollLeft = panelTrack.scrollLeft;
fullscreenPanelId = panelState.id;
syncAppHeaderHeight();
syncFullscreenInsets();
fullscreenVerseSelection = false;
clearPanelSelection(panelState);
elements.panel.classList.add("panel-fullscreen");
document.body.classList.add("panel-fullscreen-active", "panel-fullscreen-chrome");
syncFullscreenHeader();
fullscreenHeaderObserver.observe(elements.header);
void getComputedStyle(elements.panel).top;
setActivePanel(panelState.id);
updateFullscreenControls(panelState);
moveFullscreenChrome(false);
elements.content.focus({ preventScroll: true });
}
function exitPanelFullscreen() {
if (fullscreenPanelId == null) return;
const panelState = state.panels.find((panel) => panel.id === fullscreenPanelId);
const elements = panelState && panelElements.get(panelState.id);
fullscreenPanelId = null;
fullscreenVerseSelection = false;
window.clearTimeout(fullscreenLeaveTimer);
fullscreenLeaveTimer = 0;
window.clearTimeout(fullscreenMoveTimer);
cancelAnimationFrame(fullscreenMoveFrame);
fullscreenMoving = false;
window.clearTimeout(fullscreenIdleTimer);
fullscreenIdleTimer = 0;
fullscreenHeaderObserver.disconnect();
closePopupsLeftBehind();
document.body.classList.remove("panel-fullscreen-active", "panel-fullscreen-chrome");
if (elements) {
elements.panel.classList.remove("panel-fullscreen");
elements.panel.style.removeProperty("--fs-header-height");
elements.panel.style.removeProperty("--fs-names-height");
elements.content.classList.remove("tab-focused");
if (isPaging(panelState) && panelState.pageRenderedSize !== pageBoxSize(elements.content)) {
resetPageRun(panelState);
schedulePageRender(panelState);
}
}
if (panelState) {
if (verseSelectionOn(panelState)) updatePanelSelection(panelState);
else clearPanelSelection(panelState);
}
panelTrack.scrollLeft = fullscreenTrackScrollLeft;
if (panelState) updateFullscreenControls(panelState);
else updatePanelCountControls();
}
function leavePanelFullscreen() {
if (fullscreenPanelId == null || fullscreenLeaveTimer) return;
closePopupsLeftBehind();
if (reducedMotion.matches || document.body.classList.contains("panel-fullscreen-chrome")) {
exitPanelFullscreen();
return;
}
moveFullscreenChrome(true);
fullscreenLeaveTimer = window.setTimeout(exitPanelFullscreen, FULLSCREEN_MOVE_MS);
}
function closePopupsLeftBehind() {
if (!highlightManagePopup.hidden) hideHighlightManagePopup();
if (!bookmarkManagePopup.hidden) hideBookmarkManagePopup();
if (!noteViewPopup.hidden) hideNoteViewPopup();
if (!chipModePopup.hidden) hideChipModePopup();
}
function toggleFullscreenChrome() {
if (fullscreenPanelId == null || fullscreenLeaveTimer) return;
moveFullscreenChrome(!document.body.classList.contains("panel-fullscreen-chrome"));
}
function showFullscreenChromeFor(panelState) {
if (!isPanelFullscreen(panelState) || fullscreenLeaveTimer || !panelShowsVerseText(panelState)) return;
if (!document.body.classList.contains("panel-fullscreen-chrome")) moveFullscreenChrome(true);
}
function hideFullscreenChromeFor(panelState) {
if (!isPanelFullscreen(panelState) || fullscreenLeaveTimer) return;
if (document.body.classList.contains("panel-fullscreen-chrome")) moveFullscreenChrome(false);
}
function letGoOfSelection(panelState) {
clearPanelSelection(panelState);
hideFullscreenChromeFor(panelState);
}
function moveFullscreenChrome(shown) {
const panelState = state.panels.find((panel) => panel.id === fullscreenPanelId);
const elements = panelState && panelElements.get(panelState.id);
if (!elements) return;
document.body.classList.toggle("panel-fullscreen-chrome", shown);
if (!shown && [appHeader, elements.header, elements.verseActions, elements.previous, elements.next]
.some((part) => part.contains(document.activeElement))) {
elements.content.focus({ preventScroll: true });
}
fullscreenMoving = true;
window.clearTimeout(fullscreenMoveTimer);
cancelAnimationFrame(fullscreenMoveFrame);
fullscreenMoveTimer = window.setTimeout(
() => settleFullscreenMove(panelState, elements, shown),
reducedMotion.matches ? 0 : FULLSCREEN_MOVE_MS,
);
restartFullscreenIdle();
}
function settleFullscreenMove(panelState, elements, shown, frames = 0) {
const moving = [elements.panel, elements.header, elements.content].some((part) => (
(part.getAnimations?.() ?? []).some((animation) => "transitionProperty" in animation && animation.playState === "running")
));
if (moving && frames < 30) {
fullscreenMoveFrame = requestAnimationFrame(() => settleFullscreenMove(panelState, elements, shown, frames + 1));
return;
}
fullscreenMoving = false;
if (!isPaging(panelState) || panelState.pageRenderedSize === pageBoxSize(elements.content)) return;
const end = panelState.pageInfo?.end;
resetPageRun(panelState);
if (!shown || !end || !hasVerseSelection(panelState)) {
schedulePageRender(panelState);
return;
}
renderPanelBody(panelState);
if (panelState.pagePending || !pageLostSelection(panelState, end)) return;
panelState.pageEnd = end;
panelState.pageBackward = true;
renderPanelBody(panelState);
}
function pageLostSelection(panelState, end) {
const last = selectedVerseRefs(panelState).at(-1);
const now = panelState.pageInfo?.end;
if (!last || !now) return false;
const after = flowPosition(panelState.book, last.chapter, last.verse + 1);
const shownUntil = (pageEnd) => (compareFlowPositions(pageEnd, after) < 0 ? pageEnd : after);
return compareFlowPositions(shownUntil(now), shownUntil(end)) < 0;
}
const FULLSCREEN_CHROME_IDLE_MS = 3000;
let fullscreenIdleTimer = 0;
const pointersDown = new Set();
function fullscreenChromeIdles() {
const panelState = state.panels.find((panel) => panel.id === fullscreenPanelId);
return Boolean(panelState) && !fullscreenLeaveTimer
&& document.body.classList.contains("panel-fullscreen-chrome") && !hasVerseSelection(panelState);
}
function restartFullscreenIdle(fresh = true) {
if (!fullscreenChromeIdles()) {
window.clearTimeout(fullscreenIdleTimer);
fullscreenIdleTimer = 0;
return;
}
if (fullscreenIdleTimer && !fresh) return;
window.clearTimeout(fullscreenIdleTimer);
fullscreenIdleTimer = window.setTimeout(fullscreenIdleOver, FULLSCREEN_CHROME_IDLE_MS);
}
function fullscreenIdleOver() {
fullscreenIdleTimer = 0;
if (!fullscreenChromeIdles()) return;
if (fullscreenChromeInUse()) restartFullscreenIdle();
else moveFullscreenChrome(false);
}
function fullscreenChromeInUse() {
if (pointersDown.size || escapeHasOtherWork()) return true;
if ([highlightManagePopup, highlightColorPopup, bookmarkManagePopup, noteViewPopup, chipModePopup, chipColorPopup]
.some((popup) => !popup.hidden)) return true;
const elements = panelElements.get(fullscreenPanelId);
return lastKeyWasTab && Boolean(elements)
&& [appHeader, elements.header, elements.previous, elements.next].some((part) => part.contains(document.activeElement));
}
function noteFullscreenActivity() {
if (fullscreenIdleTimer) restartFullscreenIdle();
}
window.addEventListener("pointerdown", (event) => {
pointersDown.add(event.pointerId);
noteFullscreenActivity();
}, true);
for (const type of ["pointerup", "pointercancel"]) {
window.addEventListener(type, (event) => {
pointersDown.delete(event.pointerId);
noteFullscreenActivity();
}, true);
}
for (const type of ["wheel", "touchmove", "keydown"]) {
window.addEventListener(type, noteFullscreenActivity, { capture: true, passive: true });
}
window.addEventListener("blur", () => pointersDown.clear());
function updateFullscreenControls(panelState) {
const elements = panelElements.get(panelState.id);
if (elements) {
const on = isPanelFullscreen(panelState);
elements.fullscreenToggle.classList.toggle("selected", on);
elements.fullscreenToggle.setAttribute("aria-pressed", String(on));
}
updateVerseSelectionControls(panelState);
updateLinkModeControls(panelState);
updatePanelCountControls();
}
function syncAppHeaderHeight() {
document.documentElement.style.setProperty("--app-header-height", `${appHeader.offsetHeight}px`);
}
new ResizeObserver(syncAppHeaderHeight).observe(appHeader);
function syncFullscreenInsets() {
const workspace = getComputedStyle(workspaceEl);
const track = getComputedStyle(panelTrack);
const root = document.documentElement.style;
root.setProperty("--fs-top", `${parseFloat(workspace.paddingTop) + parseFloat(track.paddingTop)}px`);
root.setProperty("--fs-bottom", `${parseFloat(workspace.paddingBottom) + parseFloat(track.paddingBottom)}px`);
root.setProperty("--fs-left", track.paddingLeft);
root.setProperty("--fs-right", track.paddingRight);
}
window.addEventListener("resize", () => {
if (fullscreenPanelId != null) syncFullscreenInsets();
});
function syncFullscreenHeader() {
const elements = fullscreenPanelId != null && panelElements.get(fullscreenPanelId);
if (!elements) return;
const header = elements.header.getBoundingClientRect();
let kept = 0;
if (elements.columnHeader.getClientRects().length) {
const names = elements.columnHeader.getBoundingClientRect();
kept = header.bottom - names.top - (parseFloat(getComputedStyle(elements.columnHeader).borderTopWidth) || 0);
}
elements.panel.style.setProperty("--fs-header-height", `${header.height}px`);
elements.panel.style.setProperty("--fs-names-height", `${Math.max(0, kept)}px`);
}
const fullscreenHeaderObserver = new ResizeObserver(syncFullscreenHeader);
let escapeLeavesFullscreen = false;
window.addEventListener("keydown", (event) => {
if (event.key !== "Escape") return;
escapeLeavesFullscreen = fullscreenPanelId != null && !escapeHasOtherWork();
}, true);
window.addEventListener("keydown", (event) => {
if (event.key !== "Escape" || !escapeLeavesFullscreen) return;
escapeLeavesFullscreen = false;
if (!event.defaultPrevented) leavePanelFullscreen();
});
function escapeHasOtherWork() {
if (document.querySelector(
"dialog[open], [aria-haspopup='listbox'][aria-expanded='true'], [role='combobox'][aria-expanded='true'], .strongs-nav-suggestions:not([hidden])",
)) return true;
return openPanelMoreMenuId != null || Boolean(pendingMoveReference) || Boolean(pendingLinkSource);
}
const PAGE_SLIDE_DURATION = 240;
const PAGE_SLIDE_BACK_DURATION = 200;
const PAGE_SLIDE_EASING = "cubic-bezier(.2,.75,.25,1)";
function dragPage(panelState, offset) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
elements.panel.classList.add("page-sliding");
elements.content.style.transform = `translateX(${offset}px)`;
}
function settlePageSlide(panelState) {
const slide = panelState.pageSlide;
panelState.pageSlide = null;
if (slide) {
for (const animation of slide.animations) animation.cancel();
slide.ghost?.remove();
}
const elements = panelElements.get(panelState.id);
if (!elements) return;
elements.content.style.removeProperty("transform");
elements.content.style.removeProperty("opacity");
elements.panel.classList.remove("page-sliding");
}
function beginPageSlide(panelState, ghost, animations) {
const slide = { ghost, animations };
panelState.pageSlide = slide;
return slide;
}
function endPageSlideAfter(panelState, slide, animation) {
animation.finished.then(() => {
if (panelState.pageSlide === slide) settlePageSlide(panelState);
}, () => {});
}
function slidePageBack(panelState, offset) {
settlePageSlide(panelState);
const elements = panelElements.get(panelState.id);
if (!elements || !offset) return;
elements.panel.classList.add("page-sliding");
const back = elements.content.animate(
[{ transform: `translateX(${offset}px)` }, { transform: "translateX(0)" }],
{ duration: reducedMotion.matches ? 0 : PAGE_SLIDE_BACK_DURATION, easing: PAGE_SLIDE_EASING },
);
endPageSlideAfter(panelState, beginPageSlide(panelState, null, [back]), back);
}
function pagePositionKey(panelState) {
return `${panelState.book}:${panelState.chapter}:${panelState.verse}:${panelState.pageOffset ?? 0}`;
}
function placeSlideGhost(panelState, content) {
const prepare = (ghost) => {
ghost.classList.add("page-slide-ghost");
ghost.removeAttribute("tabindex");
ghost.setAttribute("aria-hidden", "true");
ghost.inert = true;
ghost.style.removeProperty("transform");
content.after(ghost);
return ghost;
};
if (!isPaging(panelState)) {
const ghost = scrollingSlideGhost(content, prepare);
if (ghost) return ghost;
}
const ghost = prepare(content.cloneNode(true));
ghost.scrollTop = content.scrollTop;
return ghost;
}
function slideGhostPlace(element, index, box) {
const rect = element?.getClientRects()[index];
if (!rect) return null;
const outer = box.getBoundingClientRect();
return { top: rect.top - outer.top, left: rect.left - outer.left };
}
function scrollingSlideGhost(content, prepare) {
const flow = content.querySelector(":scope > .flow");
const made = flow ? proseSlideGhost(content, flow, prepare) : rowsSlideGhost(content, prepare);
if (!made) return null;
const { ghost, probe } = made;
if (probe) {
const at = slideGhostPlace(probe.original, probe.index, content);
const now = slideGhostPlace(probe.copy, probe.index, ghost);
if (!at || !now || Math.abs(at.top - now.top) > 1 || Math.abs(at.left - now.left) > 1) {
ghost.remove();
return null;
}
}
return ghost;
}
function rowsSlideGhost(content, prepare) {
const view = content.getBoundingClientRect();
const ghost = content.cloneNode(false);
let probe = null;
for (const row of content.children) {
const rect = row.getBoundingClientRect();
if (rect.bottom > view.top && rect.top < view.bottom) {
const copy = row.cloneNode(true);
ghost.append(copy);
probe ??= { original: row, copy, index: 0 };
} else {
const stand = row.cloneNode(false);
stand.style.boxSizing = "border-box";
stand.style.height = `${rect.height}px`;
stand.style.minHeight = "0";
stand.style.maxHeight = "none";
ghost.append(stand);
}
}
prepare(ghost);
ghost.scrollTop = content.scrollTop;
return { ghost, probe };
}
function proseSlideGhost(content, flow, prepare) {
const verses = flow.querySelectorAll(".flow-verse");
if (!verses.length) return null;
const view = content.getBoundingClientRect();
const style = getComputedStyle(flow);
const margin = view.height / 3;
const startOf = (index) => {
for (let at = index; at >= 0; at -= 1) {
const rect = verses[at].getClientRects()[0];
if (rect) return rect;
}
return null;
};
const lastWhere = (before) => {
let low = 0;
let high = verses.length - 1;
let found = -1;
while (low <= high) {
const middle = (low + high) >> 1;
const rect = startOf(middle);
if (rect && before(rect)) {
found = middle;
low = middle + 1;
} else {
high = middle - 1;
}
}
return found;
};
const first = lastWhere((rect) => rect.bottom <= view.top - margin);
const last = lastWhere((rect) => rect.top < view.bottom + margin) + 1;
const range = document.createRange();
if (first >= 0) range.setStartBefore(verses[first]);
else range.setStart(flow, 0);
if (last < verses.length) range.setEndAfter(verses[last]);
else range.setEnd(flow, flow.childNodes.length);
const slice = range.cloneContents();
const common = range.commonAncestorContainer;
const ghostFlow = flow.cloneNode(false);
if (common === flow) {
ghostFlow.append(slice);
} else {
const chapter = common.cloneNode(false);
chapter.append(slice);
ghostFlow.append(chapter);
}
const ghost = content.cloneNode(false);
ghost.append(ghostFlow);
let probe = { original: verses[0], position: 0, index: 0 };
if (first >= 0) {
const start = verses[first].getClientRects()[0];
const flowRect = flow.getBoundingClientRect();
const indent = style.direction === "rtl"
? flowRect.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight) - start.right
: start.left - flowRect.left - parseFloat(style.borderLeftWidth) - parseFloat(style.paddingLeft);
ghostFlow.style.textIndent = `${Math.max(0, indent)}px`;
probe = null;
for (let index = first; index <= Math.min(last, verses.length - 1) && !probe; index += 1) {
const rects = verses[index].getClientRects();
for (let at = 0; at < rects.length; at += 1) {
if (rects[at].top >= start.bottom) {
probe = { original: verses[index], position: index - first, index: at };
break;
}
}
}
if (!probe) return null;
}
prepare(ghost);
probe.copy = ghostFlow.querySelectorAll(".flow-verse")[probe.position];
const at = slideGhostPlace(probe.original, probe.index, content);
const now = slideGhostPlace(probe.copy, probe.index, ghost);
if (!at || !now) {
ghost.remove();
return null;
}
ghostFlow.style.marginTop = `${at.top - now.top}px`;
return { ghost, probe };
}
async function slidePageTurn(panelState, direction, offset) {
settlePageSlide(panelState);
const elements = panelElements.get(panelState.id);
if (!elements) return;
const { content, panel } = elements;
const width = content.offsetWidth;
const timing = { duration: reducedMotion.matches ? 0 : PAGE_SLIDE_DURATION, easing: PAGE_SLIDE_EASING };
const ghost = placeSlideGhost(panelState, content);
panel.classList.add("page-sliding");
const out = ghost.animate(
[{ transform: `translateX(${offset}px)` }, { transform: `translateX(${-direction * width}px)` }],
{ ...timing, fill: "forwards" },
);
const slide = beginPageSlide(panelState, ghost, [out]);
content.style.removeProperty("transform");
content.style.opacity = "0";
const before = pagePositionKey(panelState);
let turnDone = false;
let shownWaiting = false;
if (!isPaging(panelState)) {
out.finished.then(() => {
if (turnDone || panelState.pageSlide !== slide) return;
shownWaiting = true;
content.style.removeProperty("opacity");
}, () => {});
}
try {
await stepPanel(panelState, direction);
const waitUntil = performance.now() + 3000;
while (panelState.pagePending && panelState.pageSlide === slide && performance.now() < waitUntil) {
await new Promise((resolve) => requestAnimationFrame(resolve));
}
} catch {
}
turnDone = true;
if (panelState.pageSlide !== slide) return;
if (shownWaiting) {
settlePageSlide(panelState);
return;
}
content.style.removeProperty("opacity");
const turned = pagePositionKey(panelState) !== before;
if (!turned) {
out.cancel();
ghost.remove();
slide.ghost = null;
}
const inStep = turned && out.playState !== "finished";
const from = !turned ? offset : inStep ? offset + direction * width : direction * width;
const incoming = content.animate([{ transform: `translateX(${from}px)` }, { transform: "translateX(0)" }], timing);
if (inStep && out.startTime != null) incoming.startTime = out.startTime;
slide.animations.push(incoming);
endPageSlideAfter(panelState, slide, incoming);
}
function setupPanelSwipe(panel, panelState, content) {
let gesture = null;
let suppressClick = false;
const findTouch = (touches, id) => {
for (let index = 0; index < touches.length; index += 1) {
if (touches[index].identifier === id) return touches[index];
}
return null;
};
const shouldIgnoreSwipeStart = (target) => (
target.closest("button:not(.panel-move-overlay), input, textarea, select, .combo-menu, .panel-resize-handle, .translation-list, .translation-list-scrollbar, .translation-list-scrollbar-reach")
);
panel.addEventListener("click", (event) => {
if (suppressClick) {
event.preventDefault();
event.stopImmediatePropagation();
}
}, true);
const dropGesture = () => {
if (gesture?.offset) slidePageBack(panelState, gesture.offset);
gesture = null;
document.body.classList.remove("swiping-panels");
};
panel.addEventListener("touchstart", (event) => {
cancelPanelGlide();
if (event.touches.length !== 1) {
dropGesture();
return;
}
if (!mobileLayout.matches) return;
if (shouldIgnoreSwipeStart(event.target)) return;
const touch = event.touches[0];
const now = performance.now();
const turnsPanel = swipeTurnsPanel(panelState) && content.contains(event.target)
&& lastShieldedPressAt < now - 100;
if (turnsPanel) settlePageSlide(panelState);
gesture = {
touchId: touch.identifier,
startX: touch.clientX,
startY: touch.clientY,
startTime: now,
startScrollLeft: panelTrack.scrollLeft,
startIndex: panelIndexAtViewportStart(),
axis: null,
samples: [{ time: now, x: touch.clientX }],
turnsPanel,
offset: 0,
leftmostX: 0,
rightmostX: 0,
headed: new Set(),
};
}, { passive: true });
panel.addEventListener("touchmove", (event) => {
if (!gesture) return;
if (event.touches.length !== 1 || panelTrack.classList.contains("panel-reorder-active")) {
dropGesture();
return;
}
const touch = findTouch(event.touches, gesture.touchId);
if (!touch) return;
const deltaX = touch.clientX - gesture.startX;
const deltaY = touch.clientY - gesture.startY;
const distanceX = Math.abs(deltaX);
const distanceY = Math.abs(deltaY);
if (!gesture.axis && Math.max(distanceX, distanceY) >= 8) {
gesture.axis = distanceX > distanceY ? "horizontal" : "vertical";
}
if (gesture.axis !== "horizontal") return;
if (!gesture.turnsPanel && (state.panels.length < 2 || fullscreenPanelId != null)) return;
event.preventDefault();
document.body.classList.add("swiping-panels");
if (gesture.turnsPanel) {
const heading = deltaX < 0 ? 1 : -1;
if (!gesture.headed.has(heading)) {
gesture.headed.add(heading);
prefetchPanelTurn(panelState, heading);
}
gesture.leftmostX = Math.min(gesture.leftmostX, deltaX);
gesture.rightmostX = Math.max(gesture.rightmostX, deltaX);
gesture.offset = canTurnPanel(panelState, heading) ? deltaX : deltaX / 3;
dragPage(panelState, gesture.offset);
} else {
panelTrack.scrollLeft = gesture.startScrollLeft - deltaX;
}
const now = performance.now();
gesture.samples.push({ time: now, x: touch.clientX });
while (gesture.samples.length > 8 || now - gesture.samples[0].time > 160) {
gesture.samples.shift();
}
}, { passive: false });
const finish = (event, cancelled = false) => {
if (!gesture) return;
const touch = findTouch(event.changedTouches, gesture.touchId);
if (!touch) return;
const hadDrag = Boolean(gesture.axis);
if (gesture.axis === "horizontal") {
const samples = gesture.samples;
const first = samples[0];
const last = samples[samples.length - 1];
const velocityX = first && last && last.time > first.time
? (last.x - first.x) / (last.time - first.time)
: 0;
if (gesture.turnsPanel) {
const deltaX = touch.clientX - gesture.startX;
const direction = cancelled || lastShieldedPressAt >= gesture.startTime - 100
? 0
: pageSwipeDirection({
deltaX,
deltaY: touch.clientY - gesture.startY,
furthestX: deltaX < 0 ? Math.min(gesture.leftmostX, deltaX) : Math.max(gesture.rightmostX, deltaX),
velocityX: releaseVelocity(samples, performance.now()),
});
if (direction && canTurnPanel(panelState, direction)) slidePageTurn(panelState, direction, gesture.offset);
else slidePageBack(panelState, gesture.offset);
} else if (fullscreenPanelId != null) {
} else if (snapTouchPanelsAfterSwipe({
velocityX: cancelled ? 0 : velocityX,
startIndex: gesture.startIndex,
totalDeltaX: touch.clientX - gesture.startX,
})) {
} else if (!cancelled && first && last && last.time > first.time) {
startPanelGlide(-velocityX);
}
suppressClick = true;
window.setTimeout(() => {
suppressClick = false;
}, 400);
} else if (hadDrag) {
suppressClick = true;
window.setTimeout(() => {
suppressClick = false;
}, 300);
}
document.body.classList.remove("swiping-panels");
gesture = null;
};
panel.addEventListener("touchend", (event) => finish(event));
panel.addEventListener("touchcancel", (event) => finish(event, true));
}
function bookItems() {
return manifest.books.map((book, index) => ({
value: index,
ko: book.ko,
en: book.en,
testament: index < 39 ? "old" : "new",
}));
}
function chapterItems(bookIndex) {
return Array.from({ length: manifest.books[bookIndex].chapters }, (_, index) => ({
value: index + 1,
label: String(index + 1),
}));
}
function verseItems(panelState) {
const verses = panelState.data?.v?.map(([verse]) => Number(verse)).filter(Number.isFinite)
?? [Math.max(1, Number(panelState.verse) || 1)];
return verses.map((verse) => ({ value: verse, label: String(verse) }));
}
function normalizePassage(book, chapter, verse = 1) {
const normalizedBook = Math.max(0, Math.min(Number(book) || 0, manifest.books.length - 1));
const normalizedChapter = Math.max(
1,
Math.min(Number(chapter) || 1, manifest.books[normalizedBook].chapters),
);
return {
book: normalizedBook,
chapter: normalizedChapter,
verse: Math.max(1, Number(verse) || 1),
};
}
function samePassage(a, b) {
return Boolean(a && b && a.book === b.book && a.chapter === b.chapter && a.verse === b.verse);
}
function currentPassage(panelState) {
return normalizePassage(panelState.book, panelState.chapter, panelState.verse);
}
function ensurePanelHistory(panelState) {
if (!Array.isArray(panelState.history) || !panelState.history.length) {
panelState.history = [currentPassage(panelState)];
panelState.historyIndex = 0;
}
panelState.historyIndex = Math.max(
0,
Math.min(Number(panelState.historyIndex) || 0, panelState.history.length - 1),
);
}
function recordPanelHistory(panelState, passage = currentPassage(panelState), { force = false } = {}) {
ensurePanelHistory(panelState);
if (!force && samePassage(panelState.history[panelState.historyIndex], passage)) return;
if (panelState.historyIsProvisional) {
panelState.historyIsProvisional = false;
panelState.history[panelState.historyIndex] = passage;
return;
}
panelState.history = panelState.history.slice(0, panelState.historyIndex + 1);
panelState.history.push(passage);
if (panelState.history.length > 100) panelState.history.shift();
panelState.historyIndex = panelState.history.length - 1;
}
function lastReadPassage(book) {
const saved = state.lastRead?.[book];
return normalizePassage(book, saved?.chapter ?? 1, saved?.verse ?? 1);
}
function noteLastRead(passage) {
if (!passage || !state.lastRead) return false;
const saved = state.lastRead[passage.book];
if (saved && saved.chapter === passage.chapter && saved.verse === passage.verse) return false;
state.lastRead[passage.book] = { chapter: passage.chapter, verse: passage.verse };
return true;
}
function scrolledReadingPassage(panelState) {
if (isPaging(panelState) || panelState.activeStudyTool) return null;
const content = panelElements.get(panelState.id)?.content;
if (!content || content.offsetParent === null || !content.clientHeight) return null;
if (isFlowing(panelState)) {
if (flowStillWherePut(panelState)) return null;
const top = flowTopRef(content);
return top ? normalizePassage(panelState.book, top.chapter, top.verse) : null;
}
if (!content.querySelector(".verse-group[data-verse]")) return null;
if (!panelState.scrolledFromPut) {
const put = panelState.lastTopAnchor;
const row = put && put.verse === panelState.verse
? content.querySelector(`.verse-group[data-verse="${put.verse}"]`)
: null;
if (row && Math.abs(row.getBoundingClientRect().top - content.getBoundingClientRect().top - put.offset) <= 2) {
return null;
}
panelState.scrolledFromPut = true;
}
const verse = topVisibleVerse(panelState);
return verse == null ? null : normalizePassage(panelState.book, panelState.chapter, verse);
}
const READING_NOTE_DELAY = 400;
function scheduleReadingNote(panelState) {
clearTimeout(panelState.readingNoteTimer);
panelState.readingNoteTimer = setTimeout(() => takeReadingNote(panelState), READING_NOTE_DELAY);
}
function takeReadingNote(panelState) {
if (!panelState.readingNoteTimer) return;
clearTimeout(panelState.readingNoteTimer);
panelState.readingNoteTimer = 0;
if (!state.panels.includes(panelState)) return;
if (noteLastRead(scrolledReadingPassage(panelState))) saveState();
}
function maximumPanelWidth() {
return Math.max(MIN_PANEL_WIDTH, panelAvailableWidth());
}
function setupPanelResize(panel, handle, panelState) {
handle.addEventListener("pointerdown", (event) => {
if (event.button !== 0) return;
event.preventDefault();
event.stopPropagation();
const startX = event.clientX;
const startWidth = panel.getBoundingClientRect().width;
document.body.classList.add("resizing-panel");
handle.setPointerCapture(event.pointerId);
const resize = (moveEvent) => {
const width = Math.max(MIN_PANEL_WIDTH, Math.min(startWidth + moveEvent.clientX - startX, maximumPanelWidth()));
panelState.width = Math.round(width);
applyPanelWidth(panel, panelState.width);
clearDesktopPanelMode();
};
const finish = () => {
document.body.classList.remove("resizing-panel");
handle.removeEventListener("pointermove", resize);
handle.removeEventListener("pointerup", finish);
handle.removeEventListener("pointercancel", finish);
saveState();
};
handle.addEventListener("pointermove", resize);
handle.addEventListener("pointerup", finish);
handle.addEventListener("pointercancel", finish);
});
handle.addEventListener("dblclick", () => {
panelState.width = null;
panel.style.removeProperty("flex-basis");
panel.style.removeProperty("width");
clearDesktopPanelMode();
saveState();
});
}
function setupPanelMoveReveal(panel, moveLeft, moveRight) {
const clear = () => {
moveLeft.classList.remove("revealed");
moveRight.classList.remove("revealed");
};
panel.addEventListener("pointermove", (event) => {
if (event.pointerType !== "mouse") return;
const rect = panel.getBoundingClientRect();
const nearMiddle = Math.abs(event.clientY - (rect.top + rect.height / 2)) <= 82;
moveLeft.classList.toggle("revealed", nearMiddle && event.clientX - rect.left <= 64);
moveRight.classList.toggle("revealed", nearMiddle && rect.right - event.clientX <= 64);
});
panel.addEventListener("pointerleave", clear);
}
function createPanelElement(panelState) {
const id = `panel-${++panelIdCounter}`;
panelState.id = id;
const fragment = panelTemplate.content.cloneNode(true);
if (inKorean()) translateUnder(fragment);
const panel = fragment.querySelector(".bible-panel");
const header = fragment.querySelector(".panel-header");
const bookInput = fragment.querySelector(".book-input");
const chapterInput = fragment.querySelector(".chapter-input");
const verseInput = fragment.querySelector(".verse-input");
const content = fragment.querySelector(".panel-content");
const translationPickerEl = fragment.querySelector(".panel-translation-picker");
const translationPickerToggleEl = fragment.querySelector(".panel-translation-picker-toggle");
const translationPickerMenuEl = fragment.querySelector(".panel-translation-picker-menu");
const translationListEl = fragment.querySelector(".panel-translation-list");
const translationListScrollbarEl = fragment.querySelector(".translation-list-scrollbar");
const translationListScrollbarThumbEl = fragment.querySelector(".translation-list-scrollbar-thumb");
const translationListScrollbarReachEl = fragment.querySelector(".translation-list-scrollbar-reach");
const verseLayoutStackedEl = fragment.querySelector(".panel-verse-layout-stacked");
const verseLayoutColumnsEl = fragment.querySelector(".panel-verse-layout-columns");
const columnHeaderEl = fragment.querySelector(".panel-column-header");
const verseDivisionOnEl = fragment.querySelector(".panel-verse-division-on");
const verseDivisionOffEl = fragment.querySelector(".panel-verse-division-off");
const numberingToggle = fragment.querySelector(".panel-numbering-toggle");
const pageModeScrollEl = fragment.querySelector(".panel-page-mode-scroll");
const pageModeBookEl = fragment.querySelector(".panel-page-mode-book");
const pageModeOneEl = fragment.querySelector(".panel-page-mode-one");
const pageModeTwoEl = fragment.querySelector(".panel-page-mode-two");
const verseSelectionToggleEl = fragment.querySelector(".panel-verse-selection-toggle");
const linkModeToggleEl = fragment.querySelector(".panel-link-mode-toggle");
const fullscreenToggleEl = fragment.querySelector(".panel-fullscreen-toggle");
const fontSizeDownEl = fragment.querySelector(".panel-font-size-down");
const fontSizeUpEl = fragment.querySelector(".panel-font-size-up");
const fontSizeValueEl = fragment.querySelector(".panel-font-size-value");
const translationNameToggleEl = fragment.querySelector(".panel-translation-name-toggle");
const moreControlEl = fragment.querySelector(".panel-more-control");
const moreToggleEl = fragment.querySelector(".panel-more-toggle");
const moreMenuEl = fragment.querySelector(".panel-more-menu");
const linkVisibilityControlEl = fragment.querySelector(".panel-link-visibility-control");
const linkVisibilityToggleEl = fragment.querySelector(".panel-link-visibility-toggle");
const linkOverlay = fragment.querySelector(".panel-link-overlay");
const verseActions = fragment.querySelector(".verse-actions");
const verseActionsPopup = fragment.querySelector(".verse-actions-popup");
const verseActionsOptions = fragment.querySelector(".verse-actions-options");
const verseActionsHighlight = fragment.querySelector(".verse-actions-highlight");
const verseActionsBookmark = fragment.querySelector(".verse-actions-bookmark");
const verseActionsNote = fragment.querySelector(".verse-actions-note");
const copy = fragment.querySelector(".copy-selection");
const tskSelection = fragment.querySelector(".tsk-selection");
const selectionModeControl = fragment.querySelector(".selection-mode-control");
const selectionModeRange = fragment.querySelector(".selection-mode-range");
const selectionModeIndividual = fragment.querySelector(".selection-mode-individual");
const cancelSelection = fragment.querySelector(".cancel-selection");
const wordActions = fragment.querySelector(".word-actions");
const wordDictionary = fragment.querySelector(".word-dictionary");
const wordCopy = fragment.querySelector(".word-copy");
const wordCancel = fragment.querySelector(".word-cancel");
const remove = fragment.querySelector(".remove-panel");
const historyBack = fragment.querySelector(".panel-history-back");
const historyForward = fragment.querySelector(".panel-history-forward");
const moveLeft = fragment.querySelector(".panel-move-left");
const moveRight = fragment.querySelector(".panel-move-right");
const moveOverlay = fragment.querySelector(".panel-move-overlay");
const previous = fragment.querySelector(".previous-chapter");
const next = fragment.querySelector(".next-chapter");
const resizeHandle = fragment.querySelector(".panel-resize-handle");
const strongsNavHistoryBack = fragment.querySelector(".panel-strongs-history-back");
const strongsNavHistoryForward = fragment.querySelector(".panel-strongs-history-forward");
const strongsNavLangPicker = fragment.querySelector(".panel-strongs-lang-picker");
const strongsNavLangToggle = strongsNavLangPicker.querySelector(".strongs-lang-toggle");
const strongsNavLangToggleLabel = fragment.querySelector(".panel-strongs-lang-toggle-label");
const strongsNavLangMenu = strongsNavLangPicker.querySelector(".strongs-lang-menu");
const strongsNavNumberInput = fragment.querySelector(".panel-strongs-nav-number");
const strongsNavEnglishInput = fragment.querySelector(".panel-strongs-nav-english");
const strongsNavEnglishClear = fragment.querySelector(".panel-strongs-nav-english-clear");
const strongsNavEnglishWrap = fragment.querySelector(".panel-strongs-nav-english-wrap");
const strongsNavSuggestions = fragment.querySelector(".panel-strongs-nav-suggestions");
const strongsNavSearchButton = fragment.querySelector(".panel-strongs-nav-search");
const strongsNavRemove = fragment.querySelector(".panel-strongs-remove");
panel.dataset.panelId = id;
panelState.selectionAnchor = null;
panelState.selectionEnd = null;
panelState.selectedVerses = new Set();
panelState.selectionMode = state.copySelectionMode;
panelState.selectedWord = null;
panelState.verse = Number(panelState.verse) || 1;
ensurePanelHistory(panelState);
if (panelState.width) {
const renderedWidth = desktopLikePanels()
? Math.min(panelState.width, maximumPanelWidth())
: panelState.width;
applyPanelWidth(panel, renderedWidth, mobileLayout.matches && !desktopLikePanels());
}
panel.addEventListener("pointerdown", () => setActivePanel(id));
panel.addEventListener("focusin", () => setActivePanel(id));
content.addEventListener("focus", () => content.classList.toggle("tab-focused", lastKeyWasTab));
content.addEventListener("blur", () => content.classList.remove("tab-focused"));
content.addEventListener("pointerdown", () => content.classList.remove("tab-focused"));
const bookCombo = setupCombobox({
input: bookInput,
menu: fragment.querySelector(".book-combo .combo-menu"),
items: bookItems(),
selectedValue: panelState.book,
matches: matchesBook,
onSelect: (book) => {
takeReadingNote(panelState);
goToPassage(panelState, lastReadPassage(book), { record: true });
},
});
const chapterCombo = setupCombobox({
input: chapterInput,
menu: fragment.querySelector(".chapter-combo .combo-menu"),
items: chapterItems(panelState.book),
selectedValue: panelState.chapter,
matches: (item, query) => !query.trim() || item.label.startsWith(query.trim()),
onSelect: (chapter) => {
goToPassage(panelState, { book: panelState.book, chapter, verse: 1 }, { record: true });
},
});
const verseCombo = setupCombobox({
input: verseInput,
menu: fragment.querySelector(".verse-combo .combo-menu"),
items: [{ value: panelState.verse, label: String(panelState.verse) }],
selectedValue: panelState.verse,
matches: (item, query) => !query.trim() || item.label.startsWith(query.trim()),
onSelect: (verse) => {
goToPassage(
panelState,
{ book: panelState.book, chapter: panelState.chapter, verse },
{ record: true },
);
},
});
setupHorizontalDragScrollbar({
list: translationListEl,
track: translationListScrollbarEl,
thumb: translationListScrollbarThumbEl,
reach: translationListScrollbarReachEl,
});
const translationControl = setupDialogTranslationControl({
picker: translationPickerEl,
toggle: translationPickerToggleEl,
menu: translationPickerMenuEl,
list: translationListEl,
getOrder: () => panelState.enabledTranslations,
setOrder: (order) => applyTranslationOrder(panelState, order),
getOriginalLanguageTestament: () => testamentForBook(panelState.book),
showStudyTools: true,
singleSelect: () => isFlowing(panelState),
onSinglePick: () => {
if (openPanelMoreMenuId === panelState.id) closePanelMoreMenu();
},
getEmphasis: (id) => (
panelState.dimmedTranslations.includes(id) || (EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id) && panelState.originalLanguageHidden)
? "dim"
: "normal"
),
onToggleActive: (id, options) => {
if (isFlowing(panelState) && !options?.isNewlyAdded) {
translationControl.open();
return;
}
toggleTranslationChip(panelState, id, options);
},
onOpenModePopup: (id, chipEl) => showChipModePopup(chipEl, panelState, id),
onChange: () => {
saveState();
renderPanelBody(panelState);
refreshTskCrossColumnTranslations(panelState);
},
});
panelState.strNav = createPanelStrongsNav(panelState, {
historyBack: strongsNavHistoryBack,
historyForward: strongsNavHistoryForward,
langToggle: strongsNavLangToggle,
langToggleLabel: strongsNavLangToggleLabel,
langMenu: strongsNavLangMenu,
langPicker: strongsNavLangPicker,
numberInput: strongsNavNumberInput,
englishInput: strongsNavEnglishInput,
englishClear: strongsNavEnglishClear,
englishWrap: strongsNavEnglishWrap,
suggestions: strongsNavSuggestions,
searchButton: strongsNavSearchButton,
});
pageModeScrollEl.addEventListener("click", () => pickPageMode(panelState, 0));
pageModeBookEl.addEventListener("click", () => pickPageMode(panelState, 1));
pageModeOneEl.addEventListener("click", () => pickPageMode(panelState, 1));
pageModeTwoEl.addEventListener("click", () => pickPageMode(panelState, 2));
verseLayoutStackedEl.addEventListener("click", () => setPanelVerseLayout(panelState, "stacked"));
verseLayoutColumnsEl.addEventListener("click", () => setPanelVerseLayout(panelState, "columns"));
verseSelectionToggleEl.addEventListener("click", () => toggleVerseSelection(panelState));
verseDivisionOnEl.addEventListener("click", () => setVerseDivision(panelState, true));
verseDivisionOffEl.addEventListener("click", () => setVerseDivision(panelState, false));
numberingToggle.addEventListener("click", () => toggleVerseNumbers(panelState));
linkModeToggleEl.addEventListener("click", () => {
closePanelMoreMenu();
toggleLinkMode(panelState);
});
fullscreenToggleEl.addEventListener("click", () => {
closePanelMoreMenu();
togglePanelFullscreen(panelState);
});
translationNameToggleEl.addEventListener("click", () => toggleTranslationNamesShown(panelState));
fontSizeDownEl.addEventListener("click", () => changePanelFontSize(panelState, -1));
fontSizeUpEl.addEventListener("click", () => changePanelFontSize(panelState, 1));
moreToggleEl.addEventListener("click", () => togglePanelMoreMenu(panelState));
linkVisibilityToggleEl.addEventListener("click", () => toggleLinkedPartnersVisibility(panelState));
copy.addEventListener("click", () => openCopyDialog(panelState));
tskSelection.addEventListener("click", () => openTskDialog(panelState));
verseActionsOptions.addEventListener("click", () => toggleVerseActionsPopup(panelState));
verseActionsHighlight.addEventListener("click", () => openHighlightDialog(panelState));
verseActionsBookmark.addEventListener("click", () => toggleBookmarkForSelection(panelState));
verseActionsNote.addEventListener("click", () => openNoteDialog(panelState));
selectionModeRange.addEventListener("click", () => setPanelSelectionMode(panelState, "range"));
selectionModeIndividual.addEventListener("click", () => setPanelSelectionMode(panelState, "individual"));
cancelSelection.addEventListener("click", () => letGoOfSelection(panelState));
wordDictionary.addEventListener("click", () => openStrongsDialog(panelState));
wordCopy.addEventListener("click", () => copySelectedWord(panelState));
wordCancel.addEventListener("click", () => clearWordLookup(panelState));
remove.addEventListener("click", () => removePanel(id));
strongsNavRemove.addEventListener("click", () => removePanel(id));
historyBack.addEventListener("click", () => navigatePanelHistory(panelState, -1));
historyForward.addEventListener("click", () => navigatePanelHistory(panelState, 1));
moveLeft.addEventListener("click", (event) => {
event.stopPropagation();
movePanelBy(panelState, -1);
});
moveRight.addEventListener("click", (event) => {
event.stopPropagation();
movePanelBy(panelState, 1);
});
moveOverlay.addEventListener("click", (event) => {
event.stopPropagation();
moveToPanel(panelState);
});
linkOverlay.addEventListener("click", (event) => {
event.stopPropagation();
linkToPanel(panelState);
});
content.addEventListener("wheel", (event) => handleLinkedPanelWheel(panelState, content, event), { passive: false });
content.addEventListener("keydown", (event) => handleLinkedPanelKey(panelState, content, event));
setupLinkedTouchScroll(panelState, content);
const scrollProxy = document.createElement("div");
scrollProxy.className = "panel-scroll-proxy";
scrollProxy.hidden = true;
scrollProxy.setAttribute("aria-hidden", "true");
const scrollProxySpacer = document.createElement("div");
scrollProxy.append(scrollProxySpacer);
content.after(scrollProxy);
scrollProxy.addEventListener("scroll", () => {
const elements = panelElements.get(id);
if (!elements || scrollProxy.hidden) return;
const top = scrollProxy.scrollTop;
if (Math.abs(top - (elements.scrollProxyTop ?? 0)) < 0.5) return;
elements.scrollProxyTop = top;
scrollLinkedGroupFromProxy(panelState, top);
});
scrollProxy.addEventListener("wheel", (event) => handleLinkedPanelWheel(panelState, content, event, true), { passive: false });
scrollProxy.addEventListener("pointerdown", (event) => {
const elements = panelElements.get(id);
if (!elements) return;
mirrorScrollProxy(panelState);
elements.scrollProxyPressed = true;
const release = (releaseEvent) => {
if (releaseEvent.pointerId != null && releaseEvent.pointerId !== event.pointerId) return;
elements.scrollProxyPressed = false;
for (const type of ["pointerup", "pointercancel", "mouseup"]) {
document.removeEventListener(type, release, true);
}
window.removeEventListener("blur", release);
};
for (const type of ["pointerup", "pointercancel", "mouseup"]) {
document.addEventListener(type, release, true);
}
window.addEventListener("blur", release);
});
content.addEventListener("scroll", () => {
scheduleReadingNote(panelState);
letPlaceScroll(panelState, content);
if (isLinkedGlideActive(panelState)) {
groupScrollSyncTarget.delete(id);
return;
}
mirrorScrollProxy(panelState);
if (isFlowing(panelState) && !isPaging(panelState)) scheduleFlowScrollCheck(panelState);
const expected = groupScrollSyncTarget.get(id);
if (expected != null && Math.abs(content.scrollTop - expected) < 1) {
groupScrollSyncTarget.delete(id);
return;
}
if (
panelState.linkGroupId != null
&& panelShowsVerseText(panelState)
&& !isSuppressingGroupScrollSync(id)
&& !isLinkedPanelLeftOut(panelState)
) {
syncGroupScroll(panelState, content.scrollTop);
}
});
previous.addEventListener("click", () => stepPanel(panelState, -1));
next.addEventListener("click", () => stepPanel(panelState, 1));
content.addEventListener("click", (event) => pressTurnsPanel(panelState, event));
setupPanelResize(panel, resizeHandle, panelState);
setupPanelMoveReveal(panel, moveLeft, moveRight);
setupPanelSwipe(panel, panelState, content);
panelElements.set(id, {
panel,
header,
bookCombo,
chapterCombo,
verseCombo,
content,
verseActions,
verseActionsPopup,
verseActionsOptions,
scrollProxy,
scrollProxySpacer,
copy,
tskSelection,
selectionModeControl,
selectionModeRange,
selectionModeIndividual,
cancelSelection,
wordActions,
wordDictionary,
wordCopy,
wordCancel,
remove,
historyBack,
historyForward,
moveLeft,
moveRight,
moveOverlay,
previous,
next,
translationControl,
verseLayoutStacked: verseLayoutStackedEl,
verseLayoutColumns: verseLayoutColumnsEl,
columnHeader: columnHeaderEl,
verseDivisionOn: verseDivisionOnEl,
verseDivisionOff: verseDivisionOffEl,
numberingToggle,
pageModeScroll: pageModeScrollEl,
pageModeBook: pageModeBookEl,
pageModeOne: pageModeOneEl,
pageModeTwo: pageModeTwoEl,
verseSelectionToggle: verseSelectionToggleEl,
linkModeToggle: linkModeToggleEl,
fullscreenToggle: fullscreenToggleEl,
translationNameToggle: translationNameToggleEl,
moreControl: moreControlEl,
moreToggle: moreToggleEl,
moreMenu: moreMenuEl,
linkVisibilityControl: linkVisibilityControlEl,
linkVisibilityToggle: linkVisibilityToggleEl,
linkOverlay,
fontSizeDown: fontSizeDownEl,
fontSizeUp: fontSizeUpEl,
fontSizeValue: fontSizeValueEl,
});
applyPanelFontSize(panelState);
const actionBarResizeObserver = new ResizeObserver(() => {
updateActionBarScoping(panelState);
if (panelState.linkGroupId != null) scheduleGroupRowHeightSync(panelState.linkGroupId);
scheduleLinkedScrollRefresh();
updatePageModeControls(panelState);
});
actionBarResizeObserver.observe(panel);
panelElements.get(id).actionBarResizeObserver = actionBarResizeObserver;
let laidOutWidth = 0;
const pageResizeObserver = new ResizeObserver(() => {
if (!isPaging(panelState)) {
const reflowed = content.clientWidth !== laidOutWidth;
laidOutWidth = content.clientWidth;
holdPlaceThroughResize(panelState, reflowed);
return;
}
if (fullscreenMoving && isPanelFullscreen(panelState)) return;
if (panelState.pageRenderedSize === pageBoxSize(content)) return;
resetPageRun(panelState);
schedulePageRender(panelState);
});
pageResizeObserver.observe(content);
panelElements.get(id).pageResizeObserver = pageResizeObserver;
panelTrack.append(fragment);
translationControl.render();
updateVerseDivisionControls(panelState);
updatePageModeControls(panelState);
updateVerseSelectionControls(panelState);
updatePanelNumbers();
updatePanelMoveButtons();
updateRemoveButtons();
updatePanelCountControls();
setActivePanel(id);
loadPanel(panelState, panelState.verse);
return panel;
}
function setActivePanel(id) {
activePanelId = id;
const clicked = state.panels.find((panel) => panel.id === id);
const groupId = clicked?.linkGroupId ?? null;
for (const [panelId, elements] of panelElements) {
const isActive = groupId != null
? state.panels.find((panel) => panel.id === panelId)?.linkGroupId === groupId
: panelId === id;
elements.panel.classList.toggle("active", isActive);
}
}
function activeOrFirstPanel() {
return state.panels.find((panel) => panel.id === activePanelId) ?? state.panels[0];
}
function inheritedTranslationSettings(source) {
const chips = source?.dividedChips ?? source;
const hidden = chips?.activeStudyTool
? [...(chips.preStudyToolDimmed ?? []), ...STUDY_TOOL_IDS]
: chips?.dimmedTranslations ?? [];
return {
enabledTranslations: [...(chips?.enabledTranslations ?? [])],
boldTranslations: [...(source?.boldTranslations ?? [])],
italicTranslations: [...(source?.italicTranslations ?? [])],
underlineTranslations: [...(source?.underlineTranslations ?? [])],
translationTextColors: { ...source?.translationTextColors },
dimmedTranslations: [...hidden],
originalLanguageHidden: Boolean(chips?.originalLanguageHidden),
originalLanguageHiddenParts: [...(source?.originalLanguageHiddenParts ?? [])],
};
}
function addPanel({ suppressScroll = false, openBookPicker = true } = {}) {
if (panelMutationInProgress) return;
let source = null;
for (let i = state.panels.length - 1; i >= 0; i -= 1) {
if (!panelElements.get(state.panels[i].id)?.panel.hidden) {
source = state.panels[i];
break;
}
}
source ??= state.panels.at(-1);
const panelState = {
book: source?.book ?? 0,
chapter: source?.chapter ?? 1,
verse: source?.verse ?? 1,
width: source?.width ?? null,
...inheritedTranslationSettings(source),
activeStudyTool: null,
verseDivision: true,
verseNumbers: source?.verseNumbers ?? true,
dividedChips: null,
pageMode: 0,
verseSelection: true,
translationNamesShown: source?.translationNamesShown ?? true,
verseLayout: source?.verseLayout === "columns" ? "columns" : "stacked",
fontSize: clampFontSize(source?.fontSize),
};
applyTranslationOrder(panelState, panelState.enabledTranslations);
state.panels.push(panelState);
saveState();
const twoPanelTouchMode = isTwoPanelTouchMode();
const panel = createPanelElement(panelState);
const openPicker = () => {
if (!openBookPicker) return;
const elements = panelElements.get(panelState.id);
if (!elements || panelState.activeStudyTool === "STR") return;
const touchLike = mobileLayout.matches && coarsePointer.matches;
elements.bookCombo.open(touchLike, !touchLike);
};
if (twoPanelTouchMode) {
panel.animate(
[
{ opacity: 0, transform: "translateX(24px)" },
{ opacity: 1, transform: "translateX(0)" },
],
{ duration: reducedMotion.matches ? 0 : 280, easing: "cubic-bezier(.2,.75,.25,1)" },
);
}
if (suppressScroll) {
openPicker();
return panelState;
}
const paddingRight = Number.parseFloat(getComputedStyle(panelTrack).paddingRight) || 0;
const maxScroll = Math.max(0, panelTrack.scrollWidth - panelTrack.clientWidth);
const targetLeft = Math.min(
maxScroll,
Math.max(0, panel.offsetLeft + panel.offsetWidth + paddingRight - panelTrack.clientWidth),
);
animateTrackScroll(targetLeft, 280, openPicker);
return panelState;
}
function removePanel(id) {
if (state.panels.length === 1 || panelMutationInProgress) return;
exitPanelFullscreen();
const index = state.panels.findIndex((panel) => panel.id === id);
if (index < 0) return;
panelMutationInProgress = true;
const isLast = index === state.panels.length - 1;
const wasViewingRemoved = panelIndexAtViewportStart() === index;
const removedElements = panelElements.get(id);
const removedPanel = removedElements?.panel;
const removedPanelState = state.panels[index];
removedElements?.actionBarResizeObserver.disconnect();
removedElements?.pageResizeObserver.disconnect();
removedElements?.translationControl.destroy();
removedPanelState.strNav?.destroy();
destroyStudyToolInstances(removedPanelState);
if (pendingLinkSource === removedPanelState) exitLinkPicking();
if (openPanelMoreMenuId === id) closePanelMoreMenu();
groupScrollSyncTarget.delete(id);
linkVisibilityAnimationTokens.delete(id);
linkVisibilityTargetHidden.delete(id);
state.panels.splice(index, 1);
panelElements.delete(id);
hidingLinkedPartners.delete(id);
if (removedPanelState.linkGroupId != null) {
const remaining = state.panels.filter((panel) => panel.linkGroupId === removedPanelState.linkGroupId);
if (remaining.length === 1) {
remaining[0].linkGroupId = null;
updateLinkModeControls(remaining[0]);
clearPanelRowHeightOverrides(remaining[0]);
} else if (remaining.length >= 2) {
scheduleGroupRowHeightSync(removedPanelState.linkGroupId);
applyLinkedPartnersVisibility(removedPanelState.linkGroupId);
}
}
if (activePanelId === id) setActivePanel(state.panels[Math.min(index, state.panels.length - 1)].id);
scheduleLinkedScrollRefresh();
syncPageFontSize();
saveState();
updatePanelNumbers();
updateRemoveButtons();
updatePanelMoveButtons();
updatePanelCountControls();
if (!removedPanel || reducedMotion.matches) {
removedPanel?.remove();
panelMutationInProgress = false;
return;
}
try {
removedPanel.style.pointerEvents = "none";
const collapse = () =>
collapsePanel(removedPanel, () => {
panelMutationInProgress = false;
});
if (isLast && mobileLayout.matches && wasViewingRemoved) {
panelTrack.classList.add("removing-panel");
const target = isTwoPanelTouchMode() ? state.panels.length - 2 : state.panels.length - 1;
animateTrackScroll(panelScrollLeft(Math.max(0, target)), 320, collapse);
} else {
collapse();
}
} catch {
removedPanel.remove();
panelMutationInProgress = false;
}
}
let panelTrackMoves = 0;
let panelTrackGlides = 0;
function holdPanelTrackScroll() {
const scrollLeft = panelTrack.scrollLeft;
const moves = panelTrackMoves;
const gliding = panelTrackGlides > 0;
const putBack = () => {
if (gliding || panelTrackMoves !== moves) return;
panelTrack.scrollLeft = scrollLeft;
};
return () => {
putBack();
requestAnimationFrame(() => {
putBack();
requestAnimationFrame(putBack);
});
};
}
function animateTrackScroll(targetLeft, duration, done) {
panelTrackMoves += 1;
const startLeft = panelTrack.scrollLeft;
const distance = targetLeft - startLeft;
if (!distance || reducedMotion.matches) {
panelTrack.scrollLeft = targetLeft;
done?.();
return;
}
panelTrack.style.scrollBehavior = "auto";
panelTrackGlides += 1;
const startTime = performance.now();
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const step = (now) => {
const progress = Math.min((now - startTime) / duration, 1);
panelTrack.scrollLeft = startLeft + distance * easeOutCubic(progress);
if (progress < 1) {
requestAnimationFrame(step);
} else {
panelTrackGlides -= 1;
panelTrack.style.scrollBehavior = "";
done?.();
}
};
requestAnimationFrame(step);
}
function collapsePanel(panel, done) {
const width = panel.getBoundingClientRect().width;
const gap = Number.parseFloat(getComputedStyle(panelTrack).columnGap) || 0;
panel.style.setProperty("flex-basis", `${width}px`, "important");
panel.style.setProperty("width", `${width}px`, "important");
panel.style.setProperty("--removed-gap", `${gap}px`);
panel.style.setProperty("--removed-width", `${width}px`);
panelTrack.classList.add("removing-panel");
panel.getBoundingClientRect();
panel.classList.add("panel-removing");
panel.style.setProperty("flex-basis", "0px", "important");
panel.style.setProperty("width", "0px", "important");
let finished = false;
const finish = () => {
if (finished) return;
finished = true;
panel.remove();
if (!panelTrack.querySelector(".panel-removing")) panelTrack.classList.remove("removing-panel");
done?.();
};
panel.addEventListener("transitionend", (event) => {
if (event.target === panel && event.propertyName === "flex-basis") finish();
});
window.setTimeout(finish, 460);
}
function movePanels(start, end, to, { animate = true } = {}) {
const count = end - start + 1;
if (to === start || start < 0 || count < 1 || end >= state.panels.length || to < 0 || to + count > state.panels.length) return;
const previousLefts = new Map(
state.panels.map((panelState) => [
panelState.id,
panelElements.get(panelState.id).panel.getBoundingClientRect().left,
]),
);
const moved = state.panels.splice(start, count);
state.panels.splice(to, 0, ...moved);
const nextState = state.panels[to + count];
const nextPanel = nextState ? panelElements.get(nextState.id).panel : null;
const savedScrollLeft = panelTrack.scrollLeft;
panelTrack.classList.add("panel-count-changing");
for (const panelState of moved) panelTrack.insertBefore(panelElements.get(panelState.id).panel, nextPanel);
panelTrack.scrollLeft = savedScrollLeft;
requestAnimationFrame(() => {
panelTrack.scrollLeft = savedScrollLeft;
panelTrack.classList.remove("panel-count-changing");
panelTrack.scrollLeft = savedScrollLeft;
});
saveState();
updatePanelNumbers();
updatePanelMoveButtons();
if (!animate || reducedMotion.matches) return;
for (const [panelId, oldLeft] of previousLefts) {
const panel = panelElements.get(panelId)?.panel;
if (!panel) continue;
const delta = oldLeft - panel.getBoundingClientRect().left;
if (Math.abs(delta) < 1) continue;
panel.animate(
[{ transform: `translateX(${delta}px)` }, { transform: "translateX(0)" }],
{ duration: 260, easing: "cubic-bezier(.2,.75,.25,1)" },
);
}
}
function movePanelBy(panelState, direction) {
if (panelMutationInProgress) return;
const from = state.panels.indexOf(panelState);
if (from < 0) return;
let other = from + direction;
while (state.panels[other] && panelHeldHidden(state.panels[other])) other += direction;
if (!state.panels[other]) return;
const [start, end] = panelMoveBlock(from);
const [otherStart, otherEnd] = direction > 0
? panelMoveBlock(other, end + 1, state.panels.length - 1)
: panelMoveBlock(other, 0, start - 1);
movePanels(start, end, direction > 0 ? otherEnd - (end - start) : otherStart);
}
function panelHeldHidden(panelState) {
if (linkVisibilityTargetHidden.has(panelState.id)) return linkVisibilityTargetHidden.get(panelState.id);
return Boolean(panelElements.get(panelState.id)?.panel.hidden);
}
function panelMoveBlock(index, low = 0, high = state.panels.length - 1) {
const { linkGroupId } = state.panels[index];
let first = index;
let last = index;
if (linkGroupId != null) {
const hiddenPartner = (at) => state.panels[at].linkGroupId === linkGroupId && panelHeldHidden(state.panels[at]);
while (first > low && hiddenPartner(first - 1)) first -= 1;
while (last < high && hiddenPartner(last + 1)) last += 1;
}
return [first, last];
}
function updatePanelNumbers() {
}
function updatePanelMoveButtons() {
const shown = state.panels.filter((panelState) => !panelHeldHidden(panelState));
for (const panelState of state.panels) {
const elements = panelElements.get(panelState.id);
if (!elements) continue;
const at = shown.indexOf(panelState);
elements.moveLeft.disabled = at <= 0;
elements.moveRight.disabled = at < 0 || at === shown.length - 1;
}
}
function updateRemoveButtons() {
const disabled = state.panels.length === 1;
for (const { remove } of panelElements.values()) {
remove.disabled = disabled;
}
}
function chapterPath(bookIndex, chapter) {
return `./data/chapters/${manifest.books[bookIndex].slug}/${chapter}.json?v=${DATA_VERSION}`;
}
function fetchData(url) {
const early = window.earlyFetches?.get(url);
if (!early) return fetch(url);
window.earlyFetches.delete(url);
return early.catch(() => fetch(url));
}
const START_FILES_KEY = "side-by-side-bible:start-files";
const MAX_START_FILES = 6;
function noteStartFiles() {
const files = new Set();
for (const panel of state.panels) {
files.add(chapterPath(panel.book, panel.chapter));
for (const id of panel.enabledTranslations) {
if (ORIGINAL_LANGUAGE_IDS.includes(id)) files.add(interlinearPath(panel.book, panel.chapter, id));
}
}
const noted = JSON.stringify([...files].slice(0, MAX_START_FILES).map((url) => url.slice("./data/".length, url.indexOf(".json"))));
if (localStorage.getItem(START_FILES_KEY) !== noted) localStorage.setItem(START_FILES_KEY, noted);
}
const chapterFetches = new Map();
function getChapter(bookIndex, chapter) {
const key = `${bookIndex}:${chapter}`;
if (chapterCache.has(key)) return Promise.resolve(chapterCache.get(key));
if (!chapterFetches.has(key)) {
const fetching = (async () => {
const response = await fetchData(chapterPath(bookIndex, chapter));
if (!response.ok) throw new Error(`Could not load this chapter (${response.status})`);
const data = await response.json();
chapterCache.set(key, data);
if (chapterCache.size > 40) chapterCache.delete(chapterCache.keys().next().value);
return data;
})();
chapterFetches.set(key, fetching);
const done = () => chapterFetches.delete(key);
fetching.then(done, done);
}
return chapterFetches.get(key);
}
function interlinearPath(bookIndex, chapter, langId) {
const dir = langId === "LXX" ? "interlinear-lxx" : "interlinear";
return `./data/${dir}/${manifest.books[bookIndex].slug}/${chapter}.json?v=${DATA_VERSION}`;
}
async function getInterlinearChapter(bookIndex, chapter, langId = originalLanguageForTestament(testamentForBook(bookIndex))) {
const key = `${langId}:${bookIndex}:${chapter}`;
if (interlinearCache.has(key)) return interlinearCache.get(key);
const response = await fetchData(interlinearPath(bookIndex, chapter, langId));
const data = response.ok ? await response.json() : { v: [] };
interlinearCache.set(key, data);
if (interlinearCache.size > 40) interlinearCache.delete(interlinearCache.keys().next().value);
return data;
}
function ensureInterlinearData(panelState) {
const activeIds = panelState.enabledTranslations.filter((id) => ORIGINAL_LANGUAGE_IDS.includes(id));
if (!activeIds.length) {
panelState.interlinearVerses = null;
return;
}
const cache = panelState.interlinearVerses ?? {};
panelState.interlinearVerses = cache;
for (const id of Object.keys(cache)) {
if (!activeIds.includes(id)) delete cache[id];
}
for (const id of activeIds) {
const entry = cache[id];
if (entry && entry.book === panelState.book && entry.chapter === panelState.chapter) continue;
const requestBook = panelState.book;
const requestChapter = panelState.chapter;
cache[id] = { book: requestBook, chapter: requestChapter, loading: true, map: new Map() };
getInterlinearChapter(requestBook, requestChapter, id)
.then((data) => {
if (panelState.book !== requestBook || panelState.chapter !== requestChapter) return;
if (!panelState.enabledTranslations.includes(id)) return;
panelState.interlinearVerses[id] = { book: requestBook, chapter: requestChapter, loading: false, map: new Map(data.v) };
renderPanelBody(panelState);
})
.catch(() => {
if (panelState.book !== requestBook || panelState.chapter !== requestChapter) return;
panelState.interlinearVerses[id] = { book: requestBook, chapter: requestChapter, loading: false, map: new Map() };
renderPanelBody(panelState);
});
}
}
function interlinearTokensForVerse(panelState, verseNumber, translationId) {
const cache = panelState.interlinearVerses?.[translationId];
if (!cache || cache.loading || cache.book !== panelState.book || cache.chapter !== panelState.chapter) return null;
return cache.map.get(verseNumber) ?? null;
}
function getStrongsData() {
if (!strongsDataPromise) {
strongsDataPromise = fetchJsonPersisted(`./data/strongs.json?v=${DATA_VERSION}`)
.catch((error) => {
strongsDataPromise = null;
throw error;
});
}
return strongsDataPromise;
}
const DATA_CACHE_PREFIX = "data-v:";
let dataCachePruned = false;
async function fetchJsonPersisted(url) {
const cacheName = `${DATA_CACHE_PREFIX}${DATA_VERSION}`;
let cache = null;
try {
if (typeof caches !== "undefined") {
cache = await caches.open(cacheName);
if (!dataCachePruned) {
dataCachePruned = true;
caches.keys()
.then((names) => Promise.all(names
.filter((name) => name.startsWith(DATA_CACHE_PREFIX) && name !== cacheName)
.map((name) => caches.delete(name))))
.catch(() => {});
}
}
} catch {
cache = null;
}
if (cache) {
try {
const hit = await cache.match(url);
if (hit) return await hit.json();
} catch {
}
}
const response = await fetch(url);
if (!response.ok) throw new Error(`Could not load ${url} (${response.status})`);
if (cache) cache.put(url, response.clone()).catch(() => {});
return response.json();
}
async function getEnglishmansEntry(code) {
if (!isClassicalStrongsCode(code)) return null;
if (englishmansCache.has(code)) return englishmansCache.get(code);
const response = await fetch(`./data/englishmans/${code}.json?v=${DATA_VERSION}`);
const data = response.ok ? await response.json() : null;
englishmansCache.set(code, data);
return data;
}
function tskPath(bookIndex, chapter) {
return `./data/tsk/${manifest.books[bookIndex].slug}/${chapter}.json?v=${DATA_VERSION}`;
}
async function getTskChapter(bookIndex, chapter) {
const key = `${bookIndex}:${chapter}`;
if (tskCache.has(key)) return tskCache.get(key);
const response = await fetch(tskPath(bookIndex, chapter));
const data = response.ok ? await response.json() : { v: [] };
tskCache.set(key, data);
if (tskCache.size > 40) tskCache.delete(tskCache.keys().next().value);
return data;
}
const INTERLINEAR_MARK_RUN_RE = /([⧼⧽〈〉‹›«»⇔‿¦{}()[\]*]+)/;
function fillInterlinearOriginal(element, text) {
for (const part of text.split(INTERLINEAR_MARK_RUN_RE)) {
if (!part) continue;
if (INTERLINEAR_MARK_RUN_RE.test(part)) {
const mark = document.createElement("span");
mark.className = "interlinear-mark";
mark.textContent = part;
element.append(mark);
} else {
element.append(part);
}
}
}
function buildInterlinearWordRow(tokens, lang, onWordClick, isSelected, translationId, highlight = null) {
const row = document.createElement("div");
row.className = "interlinear-word-row";
row.dir = lang === "he" ? "rtl" : "ltr";
for (const token of tokens) {
const [original, transliteration, gloss, strongs, morphology] = token;
const word = document.createElement("span");
word.className = "interlinear-word";
word.classList.toggle("selected", Boolean(isSelected?.(token)));
word.lang = lang;
const translitEl = document.createElement("span");
translitEl.className = "interlinear-translit";
translitEl.textContent = transliteration;
const originalEl = document.createElement("span");
originalEl.className = "interlinear-original";
if (highlight) {
const mark = document.createElement("span");
mark.className = "translation-text-highlight";
styleHighlightMark(mark, highlight.fill, highlight.pick);
fillInterlinearOriginal(mark, original);
originalEl.append(mark);
} else {
fillInterlinearOriginal(originalEl, original);
}
const glossEl = document.createElement("span");
glossEl.className = "interlinear-gloss";
glossEl.textContent = gloss;
word.append(translitEl, originalEl, glossEl);
word.addEventListener("click", (event) => {
event.stopPropagation();
onWordClick?.(word, { original, transliteration, gloss, strongs, lang, morphology, translation: translationId });
});
row.append(word);
}
return row;
}
function selectionBounds(panelState) {
const { selectionAnchor: anchor, selectionEnd: end } = panelState;
if (!anchor || !end) return null;
return compareVerseRefs(anchor, end) <= 0 ? [anchor, end] : [end, anchor];
}
function panelChapterData(panelState, chapter) {
if (chapter === panelState.chapter) return panelState.data;
const key = `${panelState.book}:${chapter}`;
const flowBook = panelState.flowBook?.book === panelState.book ? panelState.flowBook : null;
return panelState.pageSources?.get(key)?.data ?? flowBook?.data.get(chapter) ?? chapterCache.get(key) ?? null;
}
function verseRefsBetween(panelState, from, to) {
const refs = [];
for (let chapter = from.chapter; chapter <= to.chapter; chapter += 1) {
const data = panelChapterData(panelState, chapter);
const verses = data
? data.v.map(([verse]) => Number(verse))
: Array.from({ length: Math.max(0, to.verse - from.verse + 1) }, (_, index) => from.verse + index);
for (const verse of verses) {
if (chapter === from.chapter && verse < from.verse) continue;
if (chapter === to.chapter && verse > to.verse) continue;
refs.push({ chapter, verse });
}
}
return refs;
}
function rangeVerseRefs(panelState) {
const bounds = selectionBounds(panelState);
return bounds ? verseRefsBetween(panelState, bounds[0], bounds[1]) : [];
}
function selectedVerseRefs(panelState) {
if (panelState.selectionMode === "individual") {
return [...(panelState.selectedVerses ?? new Set())].map(parseVerseRefKey).sort(compareVerseRefs);
}
return rangeVerseRefs(panelState);
}
function hasVerseSelection(panelState) {
return panelState.selectionMode === "individual"
? (panelState.selectedVerses?.size ?? 0) > 0
: Boolean(selectionBounds(panelState));
}
function syncSelectedVersesFromRange(panelState) {
panelState.selectedVerses = new Set(rangeVerseRefs(panelState).map(verseRefKey));
}
function selectionModeButtonState(elements, mode) {
elements.selectionModeRange.classList.toggle("selected", mode === "range");
elements.selectionModeIndividual.classList.toggle("selected", mode === "individual");
elements.selectionModeRange.setAttribute("aria-pressed", String(mode === "range"));
elements.selectionModeIndividual.setAttribute("aria-pressed", String(mode === "individual"));
}
function updatePanelSelection(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
const selected = new Set(selectedVerseRefs(panelState).map(verseRefKey));
const hasSelection = selected.size > 0 && !panelShowsNoText(panelState);
elements.content.querySelectorAll(".verse-group").forEach((group) => {
const verse = Number(group.dataset.verse);
const chapter = group.dataset.chapter ? Number(group.dataset.chapter) : panelState.chapter;
group.classList.toggle("selected", selected.has(verseRefKey({ chapter, verse })));
});
const flow = elements.content.querySelector(".flow");
if (flow) syncFlowSelection(flow, selected);
elements.panel.classList.toggle("selection-active", hasSelection);
elements.verseActions.hidden = !hasSelection && !isPanelFullscreen(panelState);
if (hasSelection) showFullscreenChromeFor(panelState);
if (isPanelFullscreen(panelState)) restartFullscreenIdle(false);
elements.verseActionsPopup.hidden = true;
elements.verseActionsOptions.setAttribute("aria-expanded", "false");
selectionModeButtonState(elements, panelState.selectionMode);
updateActionBarScoping(panelState);
for (const panel of [panelState, ...linkGroupPartners(panelState)]) schedulePlaceNote(panel);
}
function syncFlowSelection(flow, selected) {
let previous = false;
let between = [];
for (const node of flow.querySelectorAll(".flow-verse, .flow-gap, .flow-chapter-head")) {
if (!node.classList.contains("flow-verse")) {
between.push(node);
continue;
}
const on = selected.has(`${node.dataset.chapter}:${node.dataset.verse}`);
node.classList.toggle("selected", on);
for (const item of between) item.classList.toggle("selected", previous && on);
between = [];
previous = on;
}
for (const item of between) item.classList.remove("selected");
}
function syncFlowFill(flow) {
if (!flow || flow.classList.contains("flow--interlinear")) return;
const rect = flow.querySelector(".flow-verse")?.getClientRects()[0];
if (!rect?.height) return;
const style = getComputedStyle(flow);
const size = Number.parseFloat(style.fontSize);
const line = Number.parseFloat(style.lineHeight);
if (!size || !line) return;
flow.style.setProperty("--flow-fill", `${(Math.max(0, line - rect.height) / 2 / size).toFixed(4)}em`);
}
function toggleVerseActionsPopup(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
const opening = elements.verseActionsPopup.hidden;
elements.verseActionsPopup.hidden = !opening;
elements.verseActionsOptions.setAttribute("aria-expanded", String(opening));
}
function updateWordLookup(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
const active = Boolean(panelState.selectedWord);
elements.panel.classList.toggle("word-lookup-active", active);
elements.wordActions.hidden = !active;
updateActionBarScoping(panelState);
}
function hasNoPlainTextColumn(panelState) {
return Boolean(panelState.activeStudyTool);
}
function panelHasNoTranslations(panelState) {
return !panelState.enabledTranslations.some((id) => (
!STUDY_TOOL_IDS.includes(id)
&& !(panelState.originalLanguageHidden && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id))
&& !panelState.dimmedTranslations.includes(id)
));
}
function panelShowsNoText(panelState) {
if (panelState.activeStudyTool) return false;
return isFlowing(panelState) ? !flowTranslationOf(panelState) : panelHasNoTranslations(panelState);
}
function panelShowsVerseText(panelState) {
return !panelState.activeStudyTool && !panelShowsNoText(panelState);
}
function renderBlankPanel(panelState, elements) {
if (panelState.linkGroupId == null && !panelState.pageMode && !elements.showsBlank) {
const anchor = isFlowing(panelState)
? captureFlowAnchor(elements.content, panelState)
: captureVerseAnchor(elements.content, panelState);
if (anchor) holdPlace(panelState, anchor, null);
}
if (panelState.linkGroupId == null && !isFlowing(panelState) && !panelState.pageMode
&& elements.content.querySelector(".verse-group[data-verse]")) {
settleTopVerse(panelState);
}
elements.showsBlank = true;
elements.panel.classList.remove("str-nav-active", "no-plain-text-column", "study-tool-active", "page-overflowing");
elements.panel.classList.add("panel-no-translations");
clearWordLookup(panelState);
resetPageRun(panelState);
elements.content.replaceChildren();
elements.content.scrollTop = 0;
clearPanelSelection(panelState);
updatePanelControls(panelState);
if (panelState.linkGroupId != null) scheduleGroupRowHeightSync(panelState.linkGroupId);
}
function updateActionBarScoping(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
elements.panel.classList.toggle("no-plain-text-column", hasNoPlainTextColumn(panelState));
elements.panel.classList.toggle("study-tool-active", Boolean(panelState.activeStudyTool));
elements.panel.classList.toggle("panel-no-translations", panelHasNoTranslations(panelState));
}
function clearWordLookup(panelState) {
if (!panelState.selectedWord) return;
panelState.selectedWord = null;
const elements = panelElements.get(panelState.id);
elements?.content.querySelectorAll(".interlinear-word.selected").forEach((el) => el.classList.remove("selected"));
updateWordLookup(panelState);
}
function selectInterlinearWord(panelState, verseNumber, wordEl, word, chapter = panelState.chapter) {
if (wordEl.classList.contains("selected")) {
clearWordLookup(panelState);
return;
}
clearPanelSelection(panelState);
const elements = panelElements.get(panelState.id);
elements?.content.querySelectorAll(".interlinear-word.selected").forEach((el) => el.classList.remove("selected"));
wordEl.classList.add("selected");
panelState.selectedWord = { verse: verseNumber, chapter, ...word };
updateWordLookup(panelState);
}
function revealVerseAboveActions(panelState, verse, chapter = panelState.chapter) {
if (isPaging(panelState)) return;
const elements = panelElements.get(panelState.id);
const group = isFlowing(panelState)
? elements?.content.querySelector(`.flow-verse[data-chapter="${chapter}"][data-verse="${verse}"]`)
: elements?.content.querySelector(`.verse-group[data-verse="${verse}"]`);
if (!group) return;
if (fullscreenMoving && isPanelFullscreen(panelState)) {
holdVerseAboveActions(panelState, group);
return;
}
const contentRect = elements.content.getBoundingClientRect();
const groupRect = group.getBoundingClientRect();
const clearance = Number.parseFloat(getComputedStyle(group).scrollMarginBottom) || 0;
const overlap = groupRect.bottom - (contentRect.bottom - clearance);
if (overlap <= 0) return;
const maxUpward = Math.max(0, groupRect.top - contentRect.top - 8);
const content = elements.content;
beginSuppressingGroupScrollSync(panelState.id);
const stopSuppressing = () => {
content.removeEventListener("scrollend", stopSuppressing);
endSuppressingGroupScrollSync(panelState.id);
};
content.addEventListener("scrollend", stopSuppressing, { once: true });
setTimeout(stopSuppressing, 500);
content.scrollBy({
top: Math.min(overlap, maxUpward),
behavior: reducedMotion.matches ? "auto" : "smooth",
});
}
function holdVerseAboveActions(panelState, target) {
const elements = panelElements.get(panelState.id);
const { content, verseActions } = elements;
beginSuppressingGroupScrollSync(panelState.id);
const step = () => {
if (target.isConnected) {
const contentRect = content.getBoundingClientRect();
const rect = target.getBoundingClientRect();
const clearance = Number.parseFloat(getComputedStyle(target).scrollMarginBottom) || 0;
const below = new DOMMatrixReadOnly(getComputedStyle(verseActions).transform).m42;
const overlap = rect.bottom - (contentRect.bottom - clearance + below);
const maxUpward = Math.max(0, rect.top - contentRect.top - 8);
if (overlap > 0.5 && maxUpward > 0) {
panelState.heldPlace = null;
content.scrollTop += Math.min(overlap, maxUpward);
}
}
if (fullscreenMoving && isPanelFullscreen(panelState) && target.isConnected) {
requestAnimationFrame(step);
return;
}
requestAnimationFrame(() => requestAnimationFrame(() => endSuppressingGroupScrollSync(panelState.id)));
};
step();
}
function clearPanelSelection(panelState) {
panelState.selectionAnchor = null;
panelState.selectionEnd = null;
panelState.selectedVerses = new Set();
updatePanelSelection(panelState);
}
function verseSelectionOn(panelState) {
return isPanelFullscreen(panelState) ? fullscreenVerseSelection : panelState.verseSelection !== false;
}
function updateVerseSelectionControls(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
const on = verseSelectionOn(panelState);
elements.verseSelectionToggle.classList.toggle("selected", on);
elements.verseSelectionToggle.setAttribute("aria-pressed", String(on));
elements.panel.classList.toggle("verse-selection-off", !on);
}
function toggleVerseSelection(panelState) {
const on = !verseSelectionOn(panelState);
if (isPanelFullscreen(panelState)) {
fullscreenVerseSelection = on;
} else {
panelState.verseSelection = on;
saveState();
}
if (!on) clearPanelSelection(panelState);
updateVerseSelectionControls(panelState);
}
function setPanelSelectionMode(panelState, mode) {
if (mode !== "range" && mode !== "individual") return;
const previous = panelState.selectionMode;
panelState.selectionMode = mode;
state.copySelectionMode = mode;
if (mode === "individual" && previous !== "individual") {
syncSelectedVersesFromRange(panelState);
} else if (mode === "range" && previous !== "range") {
const refs = [...(panelState.selectedVerses ?? new Set())].map(parseVerseRefKey).sort(compareVerseRefs);
if (refs.length) {
panelState.selectionAnchor = refs[0];
panelState.selectionEnd = refs.at(-1);
}
syncSelectedVersesFromRange(panelState);
}
saveState();
updatePanelSelection(panelState);
}
function selectVerse(panelState, verse, chapter = panelState.chapter) {
const ref = { chapter, verse };
panelState.lastClickedVerse = verse;
panelState.lastClickedChapter = chapter;
clearWordLookup(panelState);
if (!hasVerseSelection(panelState)) {
panelState.selectionMode = state.copySelectionMode;
}
if (panelState.selectionMode === "individual") {
if (!panelState.selectedVerses) panelState.selectedVerses = new Set();
const key = verseRefKey(ref);
if (panelState.selectedVerses.has(key)) panelState.selectedVerses.delete(key);
else panelState.selectedVerses.add(key);
const refs = [...panelState.selectedVerses].map(parseVerseRefKey).sort(compareVerseRefs);
panelState.selectionAnchor = refs[0] ?? null;
panelState.selectionEnd = refs.at(-1) ?? null;
updatePanelSelection(panelState);
if (hasVerseSelection(panelState)) revealVerseAboveActions(panelState, verse, chapter);
else hideFullscreenChromeFor(panelState);
return;
}
const bounds = selectionBounds(panelState);
if (!bounds) {
panelState.selectionAnchor = ref;
panelState.selectionEnd = ref;
} else if (sameVerseRef(panelState.selectionAnchor, panelState.selectionEnd)) {
if (sameVerseRef(panelState.selectionAnchor, ref)) {
panelState.selectionAnchor = null;
panelState.selectionEnd = null;
} else {
panelState.selectionEnd = ref;
}
} else {
panelState.selectionAnchor = ref;
panelState.selectionEnd = ref;
}
syncSelectedVersesFromRange(panelState);
updatePanelSelection(panelState);
if (hasVerseSelection(panelState)) revealVerseAboveActions(panelState, verse, chapter);
else hideFullscreenChromeFor(panelState);
}
function scrollVerseToTop(panelState, verse) {
panelState.heldPlace = null;
if (isFlowing(panelState)) {
scrollFlowVerseToTop(panelState, panelState.chapter, verse);
return;
}
const elements = panelElements.get(panelState.id);
const group = elements?.content.querySelector(`.verse-group[data-verse="${verse}"]`);
if (!group) return;
const content = elements.content;
beginSuppressingGroupScrollSync(panelState.id);
const stopSuppressing = () => {
content.removeEventListener("scrollend", stopSuppressing);
endSuppressingGroupScrollSync(panelState.id);
};
content.addEventListener("scrollend", stopSuppressing, { once: true });
setTimeout(stopSuppressing, 500);
group.scrollIntoView({ behavior: "auto", block: "start" });
const contentRect = content.getBoundingClientRect();
panelState.lastTopAnchor = { verse, offset: group.getBoundingClientRect().top - contentRect.top };
panelState.scrolledFromPut = false;
}
async function loadPanel(panelState, targetVerse = null) {
const elements = panelElements.get(panelState.id);
if (!elements) return false;
const requestKey = `${panelState.book}:${panelState.chapter}:${Date.now()}`;
elements.panel.dataset.requestKey = requestKey;
panelState.heldPlace = null;
clearPanelSelection(panelState);
clearWordLookup(panelState);
const paging = isPaging(panelState);
const flowBook = !paging && isFlowing(panelState) && flowShowsWholeBook(panelState, elements.content)
? panelState.flowBook
: null;
if (!flowBook && !panelShowsNoText(panelState) && (!paging || !elements.content.querySelector(".verse-group, .flow-verse"))) {
elements.content.innerHTML = `<div class="panel-message">${uiWords("Loading…")}</div>`;
}
updatePanelControls(panelState);
try {
const data = flowBook?.data.get(panelState.chapter) ?? await getChapter(panelState.book, panelState.chapter);
if (elements.panel.dataset.requestKey !== requestKey) return false;
if (paging) {
await preparePageData(panelState, panelState.book, panelState.chapter, panelState.pageBackward ? -1 : 1);
if (elements.panel.dataset.requestKey !== requestKey) return false;
}
panelState.data = data;
panelState.verse = targetVerse || 1;
panelState.scrollTargetVerse = panelState.verse;
renderPanelBody(panelState);
return true;
} catch (error) {
elements.content.innerHTML = `<div class="panel-message error">${escapeHtml(error.message)}<br />Use a local HTTP server when previewing.</div>`;
return false;
}
}
let syncingGroupNavigation = false;
async function goToPassage(panelState, passage, { record = true, page = null } = {}) {
const target = normalizePassage(passage.book, passage.chapter, passage.verse);
takeReadingNote(panelState);
const chapterChanged = panelState.book !== target.book || panelState.chapter !== target.chapter || !panelState.data;
panelState.book = target.book;
panelState.chapter = target.chapter;
panelState.verse = target.verse;
panelState.tskPassage = null;
panelState.pageEnd = page?.end ?? null;
panelState.pageBackward = Boolean(page?.end && page.backward);
panelState.pageMustReach = Boolean(page?.end && page.mustReach);
panelState.pageOffset = page?.offset ?? 0;
panelState.pageOffsetBasis = page?.basis ?? null;
if (!page) panelState.pageTrail = null;
panelState.pageFetchFailed = null;
panelState.flowBook?.failed.clear();
saveState();
if (record && page) recordPanelHistory(panelState, target, { force: true });
let loaded = true;
if (chapterChanged) {
loaded = await loadPanel(panelState, target.verse);
} else if (isPaging(panelState)) {
clearPanelSelection(panelState);
clearWordLookup(panelState);
await preparePageData(panelState, panelState.book, panelState.chapter, panelState.pageBackward ? -1 : 1);
renderPanelBody(panelState);
} else {
updatePanelControls(panelState);
scrollVerseToTop(panelState, target.verse);
syncTskPane(panelState);
}
if (!loaded) return false;
if (record && !page) recordPanelHistory(panelState, target);
updatePanelControls(panelState);
noteLastRead(currentPassage(panelState));
saveState();
if (!syncingGroupNavigation) {
const members = linkGroupPartners(panelState);
const partners = members.filter(
(partner) => partner.book !== target.book || partner.chapter !== target.chapter || partner.verse !== target.verse,
);
for (const member of members) {
if (!member.tskPassage || partners.includes(member)) continue;
member.tskPassage = null;
syncTskPane(member);
}
if (partners.length) {
syncingGroupNavigation = true;
try {
await Promise.all(partners.map((partner) => goToPassage(partner, target, { record })));
} finally {
syncingGroupNavigation = false;
}
}
}
return true;
}
function navigatePanelHistory(panelState, direction) {
ensurePanelHistory(panelState);
const nextIndex = panelState.historyIndex + direction;
if (nextIndex < 0 || nextIndex >= panelState.history.length) return;
panelState.historyIndex = nextIndex;
goToPassage(panelState, panelState.history[nextIndex], { record: false });
}
const PLACE_EDGE = 4;
const PLACE_NOTE_DELAY = 100;
function pickHeldVerse(verses, height, key, held, selection) {
if (!verses.length) return null;
const starts = (item) => item.top >= -PLACE_EDGE;
const selected = verses.filter((item) => item.selected);
if (held && (!selected.length || held.selection === selection || selected.some((item) => sameVerseRef(item, held)))) {
return { ...held, selection };
}
const picked = selected.length
? selected.find(starts) ?? selected[0]
: verses.find((item) => starts(item) && item.top <= height / 2) ?? verses[0];
return {
key,
chapter: picked.chapter,
verse: picked.verse,
offset: picked.top,
depth: starts(picked) ? null : -picked.top / (picked.bottom - picked.top),
selection,
landed: picked.top,
};
}
function heldTop(place, stand) {
return place.depth == null ? place.offset : -place.depth * (stand.bottom - stand.top);
}
function stillHeld(place, top) {
return Boolean(place) && place.landed != null && top != null && Math.abs(top - place.landed) <= 1.5;
}
function holdPlace(panelState, place, landed) {
const content = panelState && panelElements.get(panelState.id)?.content;
if (!content) return;
const { scrollTop, clientWidth: width, clientHeight: height } = content;
panelState.heldPlace = { ...place, landed, scrollTop, width, height, moved: false };
}
function scrolledFromPlace(place, content) {
const { scrollTop } = content;
if (place.moved) return true;
if (Math.abs(scrollTop - place.scrollTop) <= 1 || content.clientWidth !== place.width) return false;
return scrollTop > place.scrollTop || scrollTop < content.scrollHeight - content.clientHeight - 1;
}
function placeAwaitsBox(place, key, content) {
return place?.key === key && place.landed != null
&& (content.clientWidth !== place.width || content.clientHeight !== place.height)
&& !scrolledFromPlace(place, content);
}
function letPlaceScroll(panelState, content) {
if (!panelShowsVerseText(panelState)) return;
const place = panelState.heldPlace;
if (place?.landed != null) {
if (!scrolledFromPlace(place, content)) return;
place.moved = true;
}
schedulePlaceNote(panelState);
}
function schedulePlaceNote(panelState) {
window.clearTimeout(panelState.placeNoteTimer);
panelState.placeNoteTimer = window.setTimeout(() => {
if (fullscreenMoving && isPanelFullscreen(panelState)) schedulePlaceNote(panelState);
else if (state.panels.includes(panelState)) notePlace(panelState);
}, PLACE_NOTE_DELAY);
}
function notePlace(panelState) {
const content = panelElements.get(panelState.id)?.content;
if (!content || content.offsetParent === null || !panelShowsVerseText(panelState)) return;
if (isPaging(panelState) || isLinkedPanelLeftOut(panelState)) {
panelState.heldPlace = null;
return;
}
const place = isFlowing(panelState)
? captureFlowAnchor(content, panelState)
: captureVerseAnchor(content, panelState);
if (place && place.landed != null) holdPlace(panelState, place, place.landed);
}
function layTextOutAfresh(content) {
if (navigator.vendor !== "Apple Computer, Inc.") return;
content.style.tabSize = content.style.tabSize ? "" : "7.99";
}
function holdPlaceThroughResize(panelState, reflowed) {
const content = panelElements.get(panelState.id)?.content;
if (!content || content.offsetParent === null || !panelShowsVerseText(panelState)) return;
const place = panelState.heldPlace;
const flowing = isFlowing(panelState);
const held = place?.landed != null && !scrolledFromPlace(place, content)
&& place.key === (flowing ? flowPlaceKey : rowPlaceKey)(panelState)
&& !isPaging(panelState) && !isLinkedGlideActive(panelState) && !isLinkedPanelLeftOut(panelState);
if (reflowed) layTextOutAfresh(content);
if (place && place.landed == null) return;
if (!held) {
panelState.heldPlace = null;
schedulePlaceNote(panelState);
return;
}
if (flowing) {
restoreFlowAnchor(content, place, panelState);
return;
}
if (panelState.linkGroupId != null && reflowed) {
leadGroupPlace(panelState);
scheduleGroupRowHeightSync(panelState.linkGroupId);
}
restoreVerseAnchor(content, place, panelState);
}
function placeWithTextGone(panelState, key) {
const place = panelState.heldPlace;
return place?.key === key && place.landed == null ? place : null;
}
function rowPlaceKey(panelState) {
return `rows:${panelState.book}:${panelState.chapter}`;
}
function captureVerseAnchor(content, panelState) {
const contentRect = content.getBoundingClientRect();
if (!contentRect.height) return null;
const key = rowPlaceKey(panelState);
const groups = content.querySelectorAll(".verse-group");
if (!groups.length) return placeWithTextGone(panelState, key);
if (placeAwaitsBox(panelState.heldPlace, key, content)) return panelState.heldPlace;
const { chapter } = panelState;
const selected = new Set([panelState, ...linkGroupPartners(panelState)]
.filter((panel) => panel.book === panelState.book && !isLinkedPanelLeftOut(panel))
.flatMap(selectedVerseRefs)
.filter((ref) => ref.chapter === chapter)
.map((ref) => ref.verse));
const { heldPlace, lastTopAnchor } = panelState;
let held = null;
let put = null;
const verses = [];
for (const group of groups) {
const rect = group.getBoundingClientRect();
const verse = Number(group.dataset.verse);
const top = rect.top - contentRect.top;
if (heldPlace?.key === key && heldPlace.verse === verse && stillHeld(heldPlace, top)) held = heldPlace;
if (rect.bottom <= contentRect.top + PLACE_EDGE || rect.top >= contentRect.bottom - PLACE_EDGE) continue;
if (lastTopAnchor && verse === lastTopAnchor.verse && Math.abs(top - lastTopAnchor.offset) <= 2) {
put = { key, chapter, verse, offset: top, depth: null, landed: top };
}
verses.push({ chapter, verse, top, bottom: rect.bottom - contentRect.top, selected: selected.has(verse) });
}
return pickHeldVerse(verses, contentRect.height, key, held ?? put, [...selected].join());
}
function restoreVerseAnchor(content, anchor, panelState = null) {
if (!anchor) return;
if (content.offsetParent === null) return;
const group = content.querySelector(`.verse-group[data-verse="${anchor.verse}"]`);
if (!group) return;
const stand = () => {
const rect = group.getBoundingClientRect();
const { top } = content.getBoundingClientRect();
return { top: rect.top - top, bottom: rect.bottom - top };
};
const before = stand();
const drift = before.top - heldTop(anchor, before);
if (Math.abs(drift) > 1) content.scrollTop += drift;
holdPlace(panelState, anchor, stand().top);
}
function keepReadingPlace(panelState) {
const content = panelElements.get(panelState.id)?.content;
if (!content || isPaging(panelState) || !panelShowsVerseText(panelState)) return () => {};
if (isFlowing(panelState)) {
const anchor = captureFlowAnchor(content, panelState);
return () => restoreFlowAnchor(content, anchor, panelState);
}
const anchor = captureVerseAnchor(content, panelState);
return () => {
if (anchor) leadGroupPlace(panelState);
restoreVerseAnchor(content, anchor, panelState);
};
}
function leadGroupPlace(panelState) {
const { linkGroupId, id } = panelState;
if (linkGroupId == null || isLinkedGlideActive(panelState)) return;
if (!pendingGroupScrollAlignment.has(linkGroupId)) pendingGroupScrollAlignment.set(linkGroupId, id);
beginSuppressingGroupScrollSync(id);
requestAnimationFrame(() => requestAnimationFrame(() => endSuppressingGroupScrollSync(id)));
}
function panelShowsChapter(panel, book, chapter) {
if (panel.book !== book) return false;
if (panel.chapter === chapter) return true;
if (isFlowing(panel) && !isPaging(panel)) return true;
return isPaging(panel) && Boolean(panel.pageInfo?.chapters.includes(chapter));
}
function rerenderPanelsPreservingVerseAnchor(book, chapter, verseNumber) {
const restores = [];
for (const panel of state.panels) {
if (!panelShowsChapter(panel, book, chapter)) continue;
const elements = panelElements.get(panel.id);
if (!elements) continue;
const group = isPaging(panel) ? null : elements.content.querySelector(`.verse-group[data-verse="${verseNumber}"]`);
const anchor = group
? { verse: verseNumber, offset: group.getBoundingClientRect().top - elements.content.getBoundingClientRect().top }
: null;
renderPanelBody(panel);
restoreVerseAnchor(elements.content, anchor);
restores.push({ content: elements.content, anchor });
}
requestAnimationFrame(() => {
for (const { content, anchor } of restores) restoreVerseAnchor(content, anchor);
});
}
function syncOriginalLanguageForTestamentSide(panelState, enabledKey, styleKeys, dimmedKey) {
const enabled = panelState[enabledKey];
const bookTestament = testamentForBook(panelState.book);
const active = activeOriginalLanguageId(enabled);
if (active) {
if (ORIGINAL_LANGUAGE_META[active].testament !== bookTestament) {
const desired = originalLanguageForTestament(bookTestament);
enabled[enabled.indexOf(active)] = desired;
for (const key of [...styleKeys, dimmedKey]) {
panelState[key] = panelState[key].map((id) => (id === active ? desired : id));
}
if (Object.hasOwn(panelState.translationTextColors, active)) {
const { [active]: color, ...rest } = panelState.translationTextColors;
panelState.translationTextColors = { ...rest, [desired]: color };
}
if (chipModeTarget?.panelState === panelState && chipModeTarget.id === active) hideChipModePopup();
}
}
if (bookTestament !== "old" && enabled.includes("LXX")) {
if (!active) insertTranslationInOrder(enabled, "GRK");
panelState[enabledKey] = enabled.filter((id) => id !== "LXX");
for (const key of [...styleKeys, dimmedKey]) {
panelState[key] = panelState[key].filter((id) => id !== "LXX");
}
if (Object.hasOwn(panelState.translationTextColors, "LXX")) {
const { LXX: _color, ...rest } = panelState.translationTextColors;
panelState.translationTextColors = rest;
}
if (chipModeTarget?.panelState === panelState && chipModeTarget.id === "LXX") hideChipModePopup();
}
}
function syncOriginalLanguageForTestament(panelState) {
syncOriginalLanguageForTestamentSide(
panelState, "enabledTranslations", Object.values(TEXT_STYLE_FIELDS), "dimmedTranslations",
);
const elements = panelElements.get(panelState.id);
elements?.translationControl.render();
}
function hasVerseText(text) {
return Boolean(text) && text.trim() !== "(없음)";
}
function bookmarkKey(book, chapter, verse) {
return `${book}:${chapter}:${verse}`;
}
function toggleBookmarkForSelection(panelState) {
const refs = selectedVerseRefs(panelState);
if (!refs.length) return;
const { book } = panelState;
const allBookmarked = refs.every(({ chapter, verse }) => state.bookmarks[bookmarkKey(book, chapter, verse)]);
for (const { chapter, verse } of refs) {
const key = bookmarkKey(book, chapter, verse);
if (allBookmarked) delete state.bookmarks[key];
else state.bookmarks[key] = true;
}
saveState();
renderPanelsShowing(book, refs.map((ref) => ref.chapter));
letGoOfSelection(panelState);
}
function highlightKey(translation, book, chapter, verse) {
return `${translation}:${book}:${chapter}:${verse}`;
}
function noteKey(book, chapter, verse) {
return `${book}:${chapter}:${verse}`;
}
function applyTranslationPicks(line, label, panelState, translation) {
const color = panelState.translationTextColors[translation];
for (const [style, field] of Object.entries(TEXT_STYLE_FIELDS)) {
line.classList.toggle(`translation-line--${style}`, panelState[field].includes(translation));
}
applyTextColorPick(line, "translation-line--color-pick", color);
applyTextColorPick(label, "translation-label--pick", chromaticTextColor(color));
}
function buildTranslationLinesInto(pane, panelState, verseNumber, texts, list, dimmedList, originalLanguageHidden, textColors, source = null) {
const chapter = source?.chapter ?? panelState.chapter;
const tokensFor = source?.tokensFor ?? ((id, verse) => interlinearTokensForVerse(panelState, verse, id));
list = list.filter((translation) => (
!STUDY_TOOL_IDS.includes(translation)
&& !(originalLanguageHidden && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(translation))
&& !dimmedList.includes(translation)
));
list.forEach((translation) => {
if (translation === "NOTE") {
buildNoteTranslationLinesInto(pane, panelState, verseNumber, chapter);
return;
}
const isOriginalLanguage = ORIGINAL_LANGUAGE_IDS.includes(translation);
const tokens = isOriginalLanguage ? tokensFor(translation, verseNumber) : null;
const translationText = isOriginalLanguage ? null : texts[translation];
const hasContent = isOriginalLanguage ? Boolean(tokens?.length) : hasVerseText(translationText);
const line = document.createElement("div");
line.className = "translation-line";
if (isOriginalLanguage) {
const hiddenParts = panelState.originalLanguageHiddenParts ?? [];
line.classList.toggle("translation-line--translit-hidden", hiddenParts.includes("translit"));
line.classList.toggle("translation-line--gloss-hidden", hiddenParts.includes("gloss"));
}
line.classList.toggle("translation-line--name-hidden", !panelState.translationNamesShown);
line.lang = translationLanguage(translation);
setTranslationColor(line, translation);
const label = document.createElement("span");
label.className = "translation-label";
label.textContent = translationMeta(translation).label;
applyTranslationPicks(line, label, panelState, translation);
line.append(label);
if (isOriginalLanguage) {
if (tokens?.length) {
const originalFill = state.highlights[highlightKey(translation, panelState.book, chapter, verseNumber)];
line.append(buildInterlinearWordRow(
tokens,
translationLanguage(translation),
interlinearWordClickHandler(panelState, verseNumber, chapter),
interlinearWordSelectedTest(panelState, verseNumber, chapter),
translation,
originalFill ? { fill: originalFill, pick: textColors[translation] } : null,
));
}
} else {
const text = document.createElement("p");
text.className = "translation-text";
const highlightFill = state.highlights[highlightKey(translation, panelState.book, chapter, verseNumber)];
if (highlightFill && hasContent) {
const mark = document.createElement("span");
mark.className = "translation-text-highlight";
styleHighlightMark(mark, highlightFill, textColors[translation]);
mark.textContent = translationText;
mark.addEventListener("click", (event) => {
event.stopPropagation();
showHighlightManagePopup(mark, translation, panelState.book, chapter, verseNumber, highlightFill);
});
text.append(mark);
} else {
text.textContent = hasContent ? translationText : "";
}
line.append(text);
}
pane.append(line);
});
if (!list.length) {
const empty = document.createElement("p");
empty.className = "empty-translation";
pane.append(empty);
}
}
function interlinearWordClickHandler(panelState, verseNumber, chapter) {
return (wordEl, word) => {
selectInterlinearWord(panelState, verseNumber, wordEl, word, chapter);
const clicked = { verse: verseNumber, ...word };
for (const target of [panelState, ...linkGroupPartners(panelState)]) {
const hasStr = target.enabledTranslations.includes("STR")
|| Boolean(target.dividedChips?.enabledTranslations.includes("STR"));
if (!hasStr) continue;
if (target.activeStudyTool === "STR") getStudyToolInstance(target, "STR").showWord(clicked);
else target.pendingStrWord = clicked;
}
};
}
function interlinearWordSelectedTest(panelState, verseNumber, chapter) {
return ([original, , , strongs]) => (
panelState.selectedWord?.verse === verseNumber
&& (panelState.selectedWord?.chapter ?? panelState.chapter) === chapter
&& panelState.selectedWord?.original === original
&& panelState.selectedWord?.strongs === strongs
);
}
function buildNoteTranslationLinesInto(pane, panelState, verseNumber, chapter = panelState.chapter) {
const line = document.createElement("div");
line.className = "translation-line translation-line--note";
line.classList.toggle("translation-line--name-hidden", !panelState.translationNamesShown);
setTranslationColor(line, "NOTE");
const label = document.createElement("span");
label.className = "translation-label";
label.lang = translationLanguage("NOTE");
label.textContent = translationMeta("NOTE").label;
applyTranslationPicks(line, label, panelState, "NOTE");
line.append(label);
const key = noteKey(panelState.book, chapter, verseNumber);
const onText = (text) => {
line.lang = noteLanguage(text);
};
onText(state.notes[key] ?? "");
const onSaved = () => rerenderPanelsPreservingVerseAnchor(panelState.book, chapter, verseNumber);
line.append(buildEditableNoteField(key, state.notes[key], onSaved, { onText }));
pane.append(line);
}
function noteLanguage(text) {
if (/\p{Script=Hangul}/u.test(text)) return "ko";
return /\p{Script=Han}/u.test(text) ? "zh" : "en";
}
function measureNaturalTextWidth(text, referenceEl) {
const measurer = document.createElement("span");
measurer.style.cssText = "position:fixed; visibility:hidden; top:-9999px; left:-9999px; white-space:pre;";
measurer.style.font = getComputedStyle(referenceEl).font;
document.body.append(measurer);
let widest = 0;
for (const line of text.split("\n")) {
measurer.textContent = line || " ";
widest = Math.max(widest, measurer.getBoundingClientRect().width);
}
measurer.remove();
return widest;
}
function buildEditableNoteField(noteKeyString, noteText, onSaved, { autoWidth = false, maxWidth, onText } = {}) {
const field = document.createElement("p");
field.className = "translation-text translation-note-field";
field.textContent = noteText ?? "";
field.addEventListener("click", (event) => {
event.stopPropagation();
const textarea = document.createElement("textarea");
textarea.className = "translation-text translation-note-editor";
textarea.rows = 1;
textarea.cols = 1;
textarea.value = noteText ?? "";
const resize = () => {
onText?.(textarea.value);
if (autoWidth) {
const natural = measureNaturalTextWidth(textarea.value, textarea);
const limit = typeof maxWidth === "function" ? maxWidth() : maxWidth;
textarea.style.width = `${Math.min(natural, limit)}px`;
}
textarea.style.height = "auto";
const lineHeight = Number.parseFloat(getComputedStyle(textarea).lineHeight);
const lines = Math.max(1, Math.round(textarea.scrollHeight / lineHeight));
textarea.style.height = `${lines * lineHeight}px`;
};
textarea.addEventListener("input", resize);
textarea.addEventListener("click", (innerEvent) => innerEvent.stopPropagation());
textarea.addEventListener("blur", () => {
const value = textarea.value.trim();
if (value) state.notes[noteKeyString] = value;
else delete state.notes[noteKeyString];
saveState();
onSaved();
});
field.replaceWith(textarea);
resize();
textarea.focus();
textarea.setSelectionRange(textarea.value.length, textarea.value.length);
});
return field;
}
function studyToolPaneBaseClass(toolId) {
return `study-tool-pane study-tool-${toolId.toLowerCase()}`;
}
function embeddedDefaultTranslations(panelState) {
return panelState.enabledTranslations.filter(isDialogTranslationId);
}
function refreshTskCrossColumnTranslations(panelState) {
if (panelState.activeStudyTool !== "TSK") return;
panelState.studyToolInstances?.TSK?.refreshTranslations();
}
function getStudyToolInstance(panelState, toolId) {
if (!panelState.studyToolInstances) panelState.studyToolInstances = {};
const cache = panelState.studyToolInstances;
if (!cache[toolId]) {
const factory = toolId === "STR" ? createEmbeddedStrongsTool : createEmbeddedTskTool;
cache[toolId] = factory(panelState);
cache[toolId].toolId = toolId;
rememberStudyToolScroll(cache[toolId]);
}
return cache[toolId];
}
function rememberStudyToolScroll(instance) {
const offsets = new Map();
instance.element.addEventListener("scroll", (event) => {
const box = event.target;
if (box instanceof Element && instance.element.isConnected) offsets.set(box, [box.scrollTop, box.scrollLeft]);
}, true);
instance.restoreScroll = () => {
for (const [box, [top, left]] of offsets) {
if (!instance.element.contains(box)) offsets.delete(box);
else if (box.scrollTop !== top || box.scrollLeft !== left) box.scrollTo({ top, left, behavior: "instant" });
}
};
}
function pruneStudyToolInstances(panelState) {
if (!panelState.enabledTranslations.includes("STR")) panelState.pendingStrWord = null;
if (!panelState.enabledTranslations.includes("TSK")) panelState.tskPassage = null;
const cache = panelState.studyToolInstances;
if (!cache) return;
for (const toolId of Object.keys(cache)) {
if (!panelState.enabledTranslations.includes(toolId)) {
cache[toolId].destroy();
delete cache[toolId];
}
}
}
function destroyStudyToolInstances(panelState) {
const cache = panelState.studyToolInstances;
if (!cache) return;
for (const instance of Object.values(cache)) instance.destroy();
panelState.studyToolInstances = {};
}
async function openCrossReferencesFromPanel(panelState, book, chapter, verse) {
const partner = linkedPanelShowingTsk(panelState);
if (!partner) return openTskFromResult(book, chapter, verse, panelState);
await pointTskAt(partner, { book, chapter, verse });
scrollPanelIntoViewIfOffScreen(partner);
}
function linkedPanelShowingTsk(panelState) {
const showing = linkGroupPartners(panelState).filter(
(partner) => partner.activeStudyTool === "TSK" && !isLinkedPanelLeftOut(partner),
);
return showing.find(isPanelInSight) ?? showing[0] ?? null;
}
function isPanelInSight(panelState) {
const panel = panelElements.get(panelState.id)?.panel;
if (!panel || panel.hidden) return false;
const track = panelTrack.getBoundingClientRect();
const rect = panel.getBoundingClientRect();
return rect.left >= track.left - 2 && rect.right <= track.right + 2;
}
function scrollPanelIntoViewIfOffScreen(panelState) {
const panel = panelElements.get(panelState.id)?.panel;
if (!panel || panel.hidden || isPanelInSight(panelState)) return;
const alignStart = phonePortraitLayout.matches || panel.getBoundingClientRect().left < panelTrack.getBoundingClientRect().left;
const target = alignStart
? panelScrollLeft(state.panels.indexOf(panelState))
: panel.offsetLeft + panel.offsetWidth + (Number.parseFloat(getComputedStyle(panelTrack).paddingRight) || 0) - panelTrack.clientWidth;
animateTrackScroll(Math.max(0, Math.min(target, panelTrack.scrollWidth - panelTrack.clientWidth)), 280);
}
function tskPassageOf(panelState) {
return panelState.tskPassage ?? currentPassage(panelState);
}
function pointTskAt(panelState, passage) {
const picked = normalizePassage(passage.book, passage.chapter, passage.verse);
const group = [panelState, ...linkGroupPartners(panelState)].filter((member) => member.enabledTranslations.includes("TSK"));
for (const member of group) member.tskPassage = picked;
return Promise.all(group.map((member) => syncTskPane(member)));
}
function syncTskPane(panelState) {
if (panelState.activeStudyTool !== "TSK") return Promise.resolve();
const instance = getStudyToolInstance(panelState, "TSK");
if (!instance.element.isConnected) return Promise.resolve();
const { book, chapter, verse } = tskPassageOf(panelState);
return instance.goToVerse(book, chapter, verse);
}
function buildEmbeddedTskLinkButton(panelState, bookId, chapter, verse) {
const button = document.createElement("button");
button.type = "button";
button.className = "button button-secondary icon-only-button search-result-action";
say(button, "aria-label", "Cross references for {}", [bookId, chapter, verse]);
setRowIconButtonContent(button, `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
    </svg>
  `);
button.addEventListener("click", (event) => {
event.stopPropagation();
openCrossReferencesFromPanel(panelState, bookId, chapter, verse);
});
return button;
}
function createEmbeddedTskTool(panelState) {
const element = document.createElement("div");
element.className = studyToolPaneBaseClass("TSK");
const shell = document.createElement("div");
shell.className = "lookup-shell tsk-dialog-shell";
element.append(shell);
const verseSection = document.createElement("div");
verseSection.className = "tsk-verse-section";
const verseText = document.createElement("div");
verseText.className = "tsk-verse-text";
verseSection.append(verseText);
appendTskVerseFoldBar(verseSection, { collapsed: false });
const body = document.createElement("div");
body.className = "lookup-body";
shell.append(verseSection, body);
const currentTranslationOrder = () => embeddedDefaultTranslations(panelState);
const start = tskPassageOf(panelState);
const viewState = { book: start.book, chapter: start.chapter, verse: start.verse, data: null, anchors: [] };
let hasNavigated = false;
const renderVerseText = () => {
verseText.replaceChildren();
const verseEntry = viewState.data?.v.find(([v]) => v === viewState.verse);
appendTskVerseLines(verseText, verseEntry ? verseEntry[1] : {}, viewState.anchors);
};
function buildResultRow(bookId, chapter, verse, translationOrder) {
const item = document.createElement("article");
item.className = "search-result";
const content = document.createElement("div");
content.className = "search-result-content";
const reference = document.createElement("div");
reference.className = "search-reference";
const referenceTitle = document.createElement("div");
referenceTitle.className = "search-reference-title";
const referenceText = document.createElement("span");
say(referenceText, "text", "{}", [bookId, chapter, verse]);
referenceTitle.append(referenceText);
reference.append(referenceTitle);
content.append(reference);
const rowBody = document.createElement("div");
rowBody.className = "search-result-body";
content.append(rowBody);
const fill = (chapterData) => {
const texts = verseTextsOf(chapterData, verse);
appendTranslationMatchLines(rowBody, texts, translationOrder, {
boldTranslations: panelState.boldTranslations,
italicTranslations: panelState.italicTranslations,
underlineTranslations: panelState.underlineTranslations,
translationTextColors: panelState.translationTextColors,
dimmedTranslations: panelHiddenTranslations(panelState),
}, { book: bookId });
};
const actions = document.createElement("div");
actions.className = "search-result-actions";
const viewButton = document.createElement("button");
viewButton.type = "button";
viewButton.className = "button button-primary icon-only-button search-result-action";
say(viewButton, "aria-label", "View {}", [bookId, chapter, verse]);
setRowIconButtonContent(viewButton, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"></path><path d="m13 6 6 6-6 6"></path></svg>`);
viewButton.addEventListener("click", (event) => {
event.stopPropagation();
enterMovePicking(bookId, chapter, verse);
});
const copyButton = document.createElement("button");
copyButton.type = "button";
copyButton.className = "button button-secondary icon-only-button search-result-action";
say(copyButton, "aria-label", "Copy {}", [bookId, chapter, verse]);
setRowIconButtonContent(copyButton, `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="11" rx="2"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path></svg>`);
copyButton.addEventListener("click", async (event) => {
event.stopPropagation();
await openCopyDialogForVerse(bookId, chapter, verse, translationOrder, panelHiddenTranslations(panelState));
});
const linkButton = document.createElement("button");
linkButton.type = "button";
linkButton.className = "button button-secondary icon-only-button search-result-action";
say(linkButton, "aria-label", "Cross references for {}", [bookId, chapter, verse]);
setRowIconButtonContent(linkButton, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>`);
linkButton.addEventListener("click", async (event) => {
event.stopPropagation();
await pointTskAt(panelState, { book: bookId, chapter, verse });
});
actions.append(viewButton, copyButton, linkButton);
reference.append(actions);
item.append(content);
return { item, fill };
}
let listHydrator = null;
async function renderReferenceList() {
listHydrator?.dispose();
listHydrator = null;
const anchors = viewState.anchors;
if (!anchors.length) {
showLookupEmpty(body, "No cross references found.");
return;
}
if (!element.isConnected) return;
const translationOrder = currentTranslationOrder();
const results = document.createElement("div");
results.className = "tsk-results";
const navRow = document.createElement("div");
navRow.className = "tsk-word-nav-row";
const nav = document.createElement("div");
nav.className = "tsk-word-nav";
navRow.append(nav);
const list = document.createElement("div");
list.className = "tsk-anchor-list";
const hydrator = createLazyRowHydrator({
root: list,
isStillWanted: () => element.isConnected && list.isConnected,
load: (key) => loadChapterForRow(key, translationOrder),
});
listHydrator = hydrator;
anchors.forEach(([anchor, refs], index) => {
const anchorId = `embedded-tsk-anchor-${panelState.id}-${index}`;
const navButton = document.createElement("button");
navButton.type = "button";
navButton.className = "tsk-word-nav-item";
const word = document.createElement("span");
word.className = "tsk-word-nav-word";
word.textContent = anchor;
const count = document.createElement("span");
count.className = "tsk-word-nav-count";
count.textContent = ` (${refs.length})`;
navButton.append(word, count);
navButton.addEventListener("click", () => {
scrollListItemIntoView(list, list.querySelector(`[data-anchor-id="${anchorId}"]`));
});
nav.append(navButton);
const section = document.createElement("section");
section.className = "tsk-anchor-section";
section.dataset.anchorId = anchorId;
const heading = document.createElement("h3");
heading.className = "tsk-anchor-heading";
heading.textContent = anchor;
section.append(heading);
for (const [refBook, refChapter, refVerse] of refs) {
const row = buildResultRow(refBook, refChapter, refVerse, translationOrder);
hydrator.register(row.item, `${refBook}:${refChapter}`, row.fill);
section.append(row.item);
}
list.append(section);
});
results.append(navRow, list);
body.replaceChildren(results);
}
let loadSerial = 0;
let requested = null;
async function loadChapter() {
const serial = ++loadSerial;
const { book, chapter } = viewState;
try {
const data = await getChapter(book, chapter);
if (serial !== loadSerial) return;
viewState.data = data;
} catch (error) {
if (serial === loadSerial) showLookupEmpty(body, error.message);
return;
}
if (!element.isConnected) {
requested = null;
return;
}
const verses = verseItems(viewState);
const maxVerse = verses.at(-1)?.value ?? 1;
viewState.verse = Math.max(1, Math.min(viewState.verse, maxVerse));
const tskChapterData = await getTskChapter(book, chapter);
if (serial !== loadSerial) return;
if (!element.isConnected) {
requested = null;
return;
}
const verseTsk = tskChapterData.v.find(([verse]) => verse === viewState.verse);
viewState.anchors = verseTsk ? verseTsk[1] : [];
renderVerseText();
await renderReferenceList();
}
async function goToVerse(book, chapter, verse) {
const normalized = normalizePassage(book, chapter, verse);
if (viewState.data && samePassage(requested, normalized)) return;
if (hasNavigated) recordTskHistory(normalized);
hasNavigated = true;
requested = normalized;
viewState.book = normalized.book;
viewState.chapter = normalized.chapter;
viewState.verse = normalized.verse;
await loadChapter();
}
loadChapter();
hasNavigated = true;
return {
element,
destroy: () => {},
goToVerse,
refreshTranslations: () => renderReferenceList(),
};
}
function createPanelStrongsNav(panelState, {
historyBack, historyForward, langToggle, langToggleLabel, langMenu, langPicker,
numberInput, englishInput, englishClear, englishWrap, suggestions, searchButton,
}) {
let langCurrent = "H";
let englishCommitted = "";
let suggestionItems = [];
let suggestionHighlighted = -1;
let suggestionPointerActive = false;
const langValue = () => langCurrent;
function codePlaceholder(lang) {
return `1 - ${STRONGS_MAX_NUMBER[lang]}`;
}
function setLangValue(lang) {
langCurrent = lang;
langToggleLabel.textContent = STRONGS_LANG_LABEL[lang];
numberInput.placeholder = codePlaceholder(lang);
for (const option of langMenu.querySelectorAll(".strongs-lang-option")) {
const selected = option.dataset.lang === lang;
option.classList.toggle("selected", selected);
option.setAttribute("aria-selected", String(selected));
}
}
function openLangMenu() {
if (!langMenu.hidden) return;
langMenu.hidden = false;
langToggle.setAttribute("aria-expanded", "true");
}
function closeLangMenu() {
if (langMenu.hidden) return;
langMenu.hidden = true;
langToggle.setAttribute("aria-expanded", "false");
}
langToggle.addEventListener("click", () => {
if (langMenu.hidden) openLangMenu();
else closeLangMenu();
});
langMenu.querySelectorAll(".strongs-lang-option").forEach((option) => {
option.addEventListener("click", () => {
setLangValue(option.dataset.lang);
closeLangMenu();
});
});
const onDocPointerDown = (event) => {
if (langMenu.hidden || langPicker.contains(event.target)) return;
closeLangMenu();
shieldOutsidePress(event);
};
const onDocKeydown = (event) => {
if (event.key === "Escape" && !langMenu.hidden) closeLangMenu();
};
document.addEventListener("pointerdown", onDocPointerDown, true);
document.addEventListener("keydown", onDocKeydown);
async function updateNav(word) {
const lang = word.strongs ? word.strongs[0] : (word.lang === "he" ? "H" : "G");
const number = isClassicalStrongsCode(word.strongs) ? Number(word.strongs.slice(1)) : null;
setLangValue(lang);
numberInput.value = number ?? "";
if (number == null) {
setEnglishCommitted("");
return;
}
const entries = await getStrongsData().catch(() => ({}));
const entry = entries[word.strongs];
setEnglishCommitted(entry?.translit ?? "");
}
function showCode(code) {
getStudyToolInstance(panelState, "STR").showWord({
strongs: code, original: code, lang: code.startsWith("H") ? "he" : "grc",
});
}
function goToNumber(number) {
const lang = langValue();
const clamped = Math.min(Math.max(1, number), STRONGS_MAX_NUMBER[lang]);
showCode(strongsCodeFromParts(lang, clamped));
}
let numberBeforeFocus = "";
numberInput.addEventListener("focus", () => {
numberBeforeFocus = numberInput.value;
numberInput.value = "";
});
numberInput.addEventListener("blur", () => {
if (!numberInput.value) {
numberInput.value = numberBeforeFocus;
return;
}
fillEnglishFromCode();
});
numberInput.addEventListener("keydown", (event) => {
if (event.key !== "Enter") return;
event.preventDefault();
searchButton.click();
});
async function fillEnglishFromCode() {
const lang = langValue();
const number = Number(numberInput.value);
if (!number) return;
const clamped = Math.min(Math.max(1, number), STRONGS_MAX_NUMBER[lang]);
const entries = await getStrongsData().catch(() => ({}));
const entry = entries[strongsCodeFromParts(lang, clamped)];
if (entry?.translit) setEnglishCommitted(entry.translit);
}
function setEnglishCommitted(value) {
englishCommitted = value;
englishInput.value = value;
}
function resetSuggestionsPosition() {
suggestions.style.removeProperty("left");
suggestions.style.removeProperty("right");
suggestions.style.removeProperty("width");
suggestions.style.removeProperty("min-width");
}
function positionSuggestions() {
if (mobileLayout.matches) {
const navRow = englishWrap.closest(".panel-strongs-selectors");
const wrapRect = englishWrap.getBoundingClientRect();
const navRect = navRow?.getBoundingClientRect();
if (!navRect || !wrapRect.width || !navRect.width) return;
suggestions.style.left = `${Math.round(navRect.left - wrapRect.left)}px`;
suggestions.style.right = "auto";
suggestions.style.width = `${Math.floor(navRect.width)}px`;
suggestions.style.removeProperty("min-width");
return;
}
const panel = englishWrap.closest(".bible-panel");
const wrapRect = englishWrap.getBoundingClientRect();
const panelRect = panel?.getBoundingClientRect();
if (!panelRect || !wrapRect.width) {
resetSuggestionsPosition();
return;
}
const margin = 8;
const available = Math.max(120, Math.floor(panelRect.width - margin * 2));
suggestions.style.left = `${Math.round(panelRect.left - wrapRect.left + margin)}px`;
suggestions.style.right = "auto";
suggestions.style.width = `${available}px`;
suggestions.style.minWidth = "0px";
}
function closeSuggestions() {
suggestions.hidden = true;
suggestions.replaceChildren();
suggestionItems = [];
suggestionHighlighted = -1;
resetSuggestionsPosition();
}
function updateSuggestionHighlight() {
suggestions.querySelectorAll(".strongs-nav-suggestion-option").forEach((option, index) => {
option.classList.toggle("highlighted", index === suggestionHighlighted);
});
}
function chooseSuggestion(item) {
setEnglishCommitted(item.translit);
numberInput.value = String(Number(item.code.slice(1)));
closeSuggestions();
}
async function renderSuggestions(query) {
const trimmed = strongsSearchKey(query.trim());
if (!trimmed) {
closeSuggestions();
return;
}
const index = await getStrongsTranslitIndex().catch(() => ({ H: [], G: [] }));
if (strongsSearchKey(englishInput.value.trim()) !== trimmed) return;
const matches = index[langValue()].filter((item) => item.key.startsWith(trimmed));
suggestionItems = matches.slice(0, STRONGS_SUGGESTION_LIMIT);
suggestions.replaceChildren();
if (!suggestionItems.length) {
closeSuggestions();
return;
}
suggestionHighlighted = 0;
for (const [optionIndex, item] of suggestionItems.entries()) {
const option = document.createElement("button");
option.type = "button";
option.className = "strongs-nav-suggestion-option";
option.setAttribute("role", "option");
if (optionIndex === 0) option.classList.add("highlighted");
const code = document.createElement("span");
code.className = "strongs-nav-suggestion-code";
code.textContent = item.code;
const lemma = document.createElement("span");
lemma.className = "strongs-nav-suggestion-lemma";
lemma.lang = item.code[0] === "H" ? "he" : "grc";
lemma.textContent = item.lemma;
const translitWord = document.createElement("span");
translitWord.className = "strongs-nav-suggestion-word";
translitWord.textContent = item.translit;
option.append(code, lemma, translitWord);
option.addEventListener("mousedown", (event) => event.preventDefault());
option.addEventListener("click", () => chooseSuggestion(item));
suggestions.append(option);
}
positionSuggestions();
suggestions.hidden = false;
const exact = suggestionItems.find((item) => item.key === trimmed);
if (exact) {
englishCommitted = exact.translit;
numberInput.value = String(Number(exact.code.slice(1)));
}
}
englishInput.addEventListener("focus", () => {
englishInput.value = "";
});
englishInput.addEventListener("input", () => renderSuggestions(englishInput.value));
englishClear.addEventListener("mousedown", (event) => event.preventDefault());
englishClear.addEventListener("click", () => {
englishInput.value = "";
englishInput.dispatchEvent(new Event("input", { bubbles: true }));
englishInput.focus();
});
englishInput.addEventListener("blur", () => {
window.setTimeout(() => {
if (suggestionPointerActive) return;
closeSuggestions();
if (englishInput.value.trim().toLocaleLowerCase() !== englishCommitted.toLocaleLowerCase()) {
englishInput.value = englishCommitted;
}
}, 100);
});
englishInput.addEventListener("keydown", (event) => {
if (event.key === "ArrowDown" || event.key === "ArrowUp") {
event.preventDefault();
if (!suggestionItems.length) return;
const direction = event.key === "ArrowDown" ? 1 : -1;
suggestionHighlighted = (suggestionHighlighted + direction + suggestionItems.length) % suggestionItems.length;
updateSuggestionHighlight();
} else if (event.key === "Enter") {
event.preventDefault();
if (suggestionItems.length && suggestionHighlighted >= 0) {
chooseSuggestion(suggestionItems[suggestionHighlighted]);
}
searchButton.click();
} else if (event.key === "Escape") {
closeSuggestions();
englishInput.value = englishCommitted;
englishInput.blur();
}
});
suggestions.addEventListener("pointerdown", () => {
suggestionPointerActive = true;
const release = () => {
suggestionPointerActive = false;
document.removeEventListener("pointerup", release, true);
};
document.addEventListener("pointerup", release, true);
});
searchButton.addEventListener("click", async () => {
const number = Number(numberInput.value);
if (number) {
goToNumber(number);
return;
}
const query = strongsSearchKey(englishInput.value.trim());
if (!query) return;
const index = await getStrongsTranslitIndex().catch(() => ({ H: [], G: [] }));
const match = index[langValue()].find((item) => item.key === query);
if (match) showCode(match.code);
});
historyBack.addEventListener("click", () => {
const word = moveStrongsHistory(-1);
if (word) getStudyToolInstance(panelState, "STR").showWord(word);
});
historyForward.addEventListener("click", () => {
const word = moveStrongsHistory(1);
if (word) getStudyToolInstance(panelState, "STR").showWord(word);
});
const unregisterStrongsHistoryButtons = registerStrongsHistoryButtons(historyBack, historyForward);
return {
notifyWordShown(word, { silent = false } = {}) {
updateNav(word);
if (!silent) recordStrongsHistory(word);
},
destroy() {
document.removeEventListener("pointerdown", onDocPointerDown, true);
document.removeEventListener("keydown", onDocKeydown);
unregisterStrongsHistoryButtons();
},
};
}
function createEmbeddedStrongsTool(panelState) {
const element = document.createElement("div");
element.className = studyToolPaneBaseClass("STR");
const shell = document.createElement("div");
shell.className = "lookup-shell word-dictionary-shell";
element.append(shell);
const biblehubLink = document.createElement("a");
biblehubLink.className = "biblehub-link";
biblehubLink.target = "_blank";
biblehubLink.rel = "noopener noreferrer";
biblehubLink.setAttribute("aria-label", "View on Bible Hub");
biblehubLink.hidden = true;
biblehubLink.innerHTML = `<span class="biblehub-link-label">Bible Hub</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><path d="M15 3h6v6"></path><path d="M10 14 21 3"></path></svg>`;
const fieldsSlot = document.createElement("div");
fieldsSlot.className = "word-dictionary-slot";
const body = document.createElement("div");
body.className = "lookup-body";
shell.append(fieldsSlot, body);
let currentWord = null;
const details = { collapsed: false };
const goToCode = (code) => {
showEntry({ strongs: code, original: code, lang: code.startsWith("H") ? "he" : "grc" });
};
async function showEntry(word, { silent = false } = {}) {
currentWord = word;
panelState.strNav?.notifyWordShown(word, { silent });
body.replaceChildren();
if (!isClassicalStrongsCode(word.strongs)) {
biblehubLink.hidden = true;
showNoStrongsNumberEntry(fieldsSlot, word, biblehubLink, details);
return;
}
showLookupEmpty(fieldsSlot, "Loading…");
const [entriesResult, concordanceResult] = await Promise.allSettled([
getStrongsData(),
getEnglishmansEntry(word.strongs),
]);
if (!element.isConnected || currentWord !== word) return;
const entries = entriesResult.status === "fulfilled" ? entriesResult.value : {};
const concordance = concordanceResult.status === "fulfilled" ? concordanceResult.value : null;
const entry = entries[word.strongs];
biblehubLink.hidden = !entry;
if (entry) biblehubLink.href = biblehubUrl(word.strongs);
const fields = document.createElement("div");
fields.className = "word-dictionary-fields";
if (entry) {
appendOriginalWordField(fields, entry.lemma, biblehubLink, { lang: word.lang });
appendLookupField(fields, "Transliteration", entry.translit);
appendLookupField(fields, "KJV", entry.kjv);
appendStrongsLinkedField(fields, "Word Origin", entry.derivation, word.lang, goToCode);
appendStrongsLinkedField(fields, "Definition", entry.def, word.lang, goToCode);
appendLookupField(fields, "Morphology", wordMorphologyDisplay(word));
} else if (word.gloss || word.transliteration) {
appendOriginalWordField(fields, word.original, biblehubLink, { lang: word.lang });
appendLookupField(fields, "Transliteration", word.transliteration);
appendLookupField(fields, "In This Verse", word.gloss);
appendLookupField(fields, "Morphology", wordMorphologyDisplay(word));
const note = document.createElement("p");
note.className = "lookup-empty";
note.textContent = `No Strong's Concordance entry for ${word.strongs}.`;
fields.append(note);
} else {
const empty = document.createElement("p");
empty.className = "lookup-empty";
empty.textContent = "No dictionary entry found.";
fields.append(empty);
}
fieldsSlot.replaceChildren(buildStrongsSection(fields, entry || word.gloss || word.transliteration ? details : null));
await renderConcordanceSection(panelState, word, concordance, body, () => element.isConnected && currentWord === word, true);
}
showEntry(panelState.selectedWord ?? { strongs: "H0001", original: "H0001", lang: "he" }, {
silent: !panelState.selectedWord,
});
return {
element,
destroy: () => {},
showWord: (word) => showEntry(word),
getWord: () => currentWord,
};
}
function buildVerseGroup(panelState, source, verseNumber, texts, enabled) {
const { book } = panelState;
const { chapter } = source;
const group = document.createElement("section");
group.className = "verse-group";
group.dataset.verse = String(verseNumber);
if (source.paged) group.dataset.chapter = String(chapter);
const number = document.createElement("span");
number.className = "verse-number";
number.classList.toggle("verse-number--bookmarked", Boolean(state.bookmarks[bookmarkKey(book, chapter, verseNumber)]));
if (source.paged && Number(source.data.v[0]?.[0]) === Number(verseNumber)) {
number.classList.add("verse-number--chapter");
number.style.setProperty("--chapter-digits", String(String(chapter).length));
const digits = document.createElement("span");
digits.className = "verse-number-chapter-digits";
digits.textContent = String(chapter);
number.append(digits);
} else {
number.textContent = String(verseNumber);
}
number.addEventListener("click", (event) => {
if (!number.classList.contains("verse-number--bookmarked")) return;
event.stopPropagation();
showBookmarkManagePopup(number, book, chapter, verseNumber);
});
group.append(number);
const noteText = state.notes[noteKey(book, chapter, verseNumber)];
if (noteText) {
const noteIcon = buildVerseNoteIcon(book, chapter, verseNumber, noteText);
noteIcon.classList.add("verse-note-icon--pending");
group.append(noteIcon);
}
group.addEventListener("click", () => {
if (!verseSelectionOn(panelState)) return;
selectVerse(panelState, verseNumber, chapter);
pointTskAt(panelState, { book, chapter, verse: verseNumber });
});
buildTranslationLinesInto(
group, panelState, verseNumber, texts,
enabled, panelState.dimmedTranslations,
panelState.originalLanguageHidden, panelState.translationTextColors,
source,
);
return group;
}
const PAGE_BUILD_BATCH = 8;
const PAGE_COLUMN_MIN_WIDTH = 300;
const PAGE_COLUMN_GAP = 25;
function pageModeEligible(panelState) {
return panelState.linkGroupId == null;
}
function isPaging(panelState) {
return Boolean(panelState.pageMode) && pageModeEligible(panelState) && !panelState.activeStudyTool
&& !panelShowsNoText(panelState);
}
function twoPageColumnsFit(panelState) {
if (phonePortraitLayout.matches) return false;
const elements = panelElements.get(panelState.id);
return Boolean(elements) && elements.panel.clientWidth >= PAGE_COLUMN_MIN_WIDTH * 2 + PAGE_COLUMN_GAP;
}
function pageColumnsOf(panelState) {
return panelState.pageMode === 2 && twoPageColumnsFit(panelState) ? 2 : 1;
}
function updatePageModeControls(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
const eligible = pageModeEligible(panelState);
const columns = eligible && panelState.pageMode ? pageColumnsOf(panelState) : 0;
const twoFit = twoPageColumnsFit(panelState);
const canChoose = eligible && !phonePortraitLayout.matches;
const choosing = canChoose && Boolean(elements.choosingPageColumns);
elements.pageModeScroll.parentElement.classList.toggle("choosing", choosing);
[elements.pageModeScroll, elements.pageModeOne, elements.pageModeTwo].forEach((button, count) => {
button.disabled = !eligible || (choosing && count === 2 && !twoFit);
button.classList.toggle("selected", count === columns);
button.setAttribute("aria-pressed", String(count === columns));
button.hidden = count > 0 && !choosing && count !== columns;
});
elements.pageModeBook.disabled = !eligible;
elements.pageModeBook.hidden = choosing || columns > 0;
for (const button of [elements.pageModeBook, elements.pageModeOne, elements.pageModeTwo]) {
if (canChoose && !choosing) button.setAttribute("aria-expanded", "false");
else button.removeAttribute("aria-expanded");
}
}
function pickPageMode(panelState, mode) {
if (!pageModeEligible(panelState)) return;
const elements = panelElements.get(panelState.id);
const focused = document.activeElement;
const shown = panelState.pageMode ? pageColumnsOf(panelState) : 0;
elements.choosingPageColumns = mode > 0 && !elements.choosingPageColumns && !phonePortraitLayout.matches;
if (elements.choosingPageColumns || shown === mode) updatePageModeControls(panelState);
else setPageMode(panelState, mode);
if (focused?.hidden && elements.moreMenu.contains(focused)) {
const { pageModeOne, pageModeTwo } = elements;
(pageModeTwo.classList.contains("selected") ? pageModeTwo : pageModeOne).focus({ preventScroll: true });
}
}
function settleTopVerse(panelState) {
if (isFlowing(panelState)) {
if (!flowStillWherePut(panelState)) adoptFlowTop(panelState);
return;
}
const top = topVisibleVerse(panelState);
if (top != null) panelState.verse = top;
}
function topVisibleVerse(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return null;
if (isFlowing(panelState)) return flowTopVerse(elements.content);
const contentTop = elements.content.getBoundingClientRect().top;
for (const group of elements.content.querySelectorAll(".verse-group[data-verse]")) {
if (group.getBoundingClientRect().bottom > contentTop + 12) return Number(group.dataset.verse);
}
return null;
}
async function setPageMode(panelState, mode) {
if (!pageModeEligible(panelState)) return;
const wasOn = Boolean(panelState.pageMode);
const turningOn = !wasOn && mode > 0;
const turningOff = wasOn && mode === 0;
if (turningOn && !panelState.activeStudyTool) settleTopVerse(panelState);
if (turningOn) panelState.pageOffset = 0;
panelState.pageMode = mode;
resetPageRun(panelState);
if (turningOn || turningOff) {
clearPanelSelection(panelState);
clearWordLookup(panelState);
}
if (turningOff) {
panelState.scrollTargetVerse = panelState.verse;
panelState.pagePending = false;
}
saveState();
updatePageModeControls(panelState);
if (mode > 0 && isPaging(panelState)) {
await preparePageData(panelState, panelState.book, panelState.chapter, 1);
if (panelState.pageMode !== mode) return;
}
renderPanelBody(panelState);
if (turningOn) syncPageHistory(panelState);
}
function resetPageRun(panelState) {
panelState.pageEnd = null;
panelState.pageBackward = false;
panelState.pageMustReach = false;
panelState.pageTrail = null;
}
function pageBoxSize(content) {
return `${content.clientWidth}x${content.clientHeight}`;
}
function schedulePageRender(panelState) {
if (panelState.pageRenderScheduled) return;
panelState.pageRenderScheduled = true;
requestAnimationFrame(() => {
panelState.pageRenderScheduled = false;
if (isPaging(panelState) && panelElements.has(panelState.id)) renderPanelBody(panelState);
});
}
function pageOriginalLanguageIds(panelState) {
return panelState.enabledTranslations.filter((id) => (
ORIGINAL_LANGUAGE_IDS.includes(id)
&& !(panelState.originalLanguageHidden && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id))
&& !panelState.dimmedTranslations.includes(id)
));
}
async function preparePageData(panelState, book, chapter, direction, count = 3) {
const last = manifest.books[book].chapters;
const chapters = Array.from({ length: count }, (_, step) => chapter + step * direction)
.filter((item) => item >= 1 && item <= last);
const testamentOriginal = originalLanguageForTestament(testamentForBook(book));
const ids = [...new Set(pageOriginalLanguageIds(panelState).map((id) => (
EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id) ? testamentOriginal : id
)))].filter((id) => originalLanguageCovers(id, book));
await Promise.allSettled(chapters.flatMap((item) => [
getChapter(book, item),
...ids.map((id) => getInterlinearChapter(book, item, id)),
]));
}
function requestPageData(panelState, key, load) {
panelState.pageFetches ??= new Set();
if (panelState.pageFetches.has(key) || panelState.pageFetchFailed?.has(key)) return;
panelState.pageFetches.add(key);
const { book } = panelState;
load()
.catch(() => {
panelState.pageFetchFailed ??= new Set();
panelState.pageFetchFailed.add(key);
})
.finally(() => {
panelState.pageFetches.delete(key);
if (isPaging(panelState) && panelState.book === book) schedulePageRender(panelState);
});
}
function pageChapterSource(panelState, chapter) {
const { book } = panelState;
const key = `${book}:${chapter}`;
const own = chapter === panelState.chapter;
const kept = panelState.pageSources?.get(key) ?? panelState.pageSourcesBefore?.get(key);
const data = own ? panelState.data : chapterCache.get(key) ?? kept?.data;
if (!data) {
if (panelState.pageFetchFailed?.has(key)) return { chapter, unavailable: true };
requestPageData(panelState, key, () => getChapter(book, chapter));
return null;
}
const maps = {};
for (const id of pageOriginalLanguageIds(panelState)) {
const cached = interlinearCache.get(`${id}:${key}`);
if (cached) {
maps[id] = new Map(cached.v);
continue;
}
if (kept?.maps[id]) {
maps[id] = kept.maps[id];
continue;
}
const entry = own ? panelState.interlinearVerses?.[id] : null;
if (entry && !entry.loading && entry.book === book && entry.chapter === chapter) {
maps[id] = entry.map;
continue;
}
if (panelState.pageFetchFailed?.has(`${id}:${key}`)) {
maps[id] = new Map();
continue;
}
if (!entry?.loading) requestPageData(panelState, `${id}:${key}`, () => getInterlinearChapter(book, chapter, id));
return null;
}
return { chapter, data, maps, paged: true, tokensFor: (id, verse) => maps[id]?.get(verse) ?? null };
}
function keepPageSource(panelState, source) {
panelState.pageSources.set(`${panelState.book}:${source.chapter}`, { data: source.data, maps: source.maps });
}
function pageMetrics(content) {
const style = getComputedStyle(content);
return {
top: content.getBoundingClientRect().top + content.clientTop,
limit: content.clientHeight - (Number.parseFloat(style.paddingBottom) || 0),
};
}
function buildPageSpread(content, count, metrics) {
const element = document.createElement("div");
element.className = "page-spread";
element.classList.toggle("page-spread--two", count === 2);
element.style.minHeight = `${Math.max(0, metrics.limit)}px`;
const columns = Array.from({ length: count }, () => {
const column = document.createElement("div");
column.className = "page-column";
element.append(column);
return column;
});
content.replaceChildren(element);
return columns;
}
function placePendingNoteIcons(container) {
for (const icon of container.querySelectorAll(".verse-note-icon--pending")) {
finalizeVerseNoteIconPlacement(icon);
}
}
function passageAfterChapter(book, chapter) {
if (chapter < manifest.books[book].chapters) return { book, chapter: chapter + 1, verse: 1 };
if (book < manifest.books.length - 1) return { book: book + 1, chapter: 1, verse: 1 };
return null;
}
function verseRowCuts(row) {
const box = row.getBoundingClientRect();
const spans = [];
const starts = [];
const add = (top, bottom, line = false) => {
if (bottom - top <= 0.01) return;
spans.push([top - box.top, bottom - box.top]);
if (line) starts.push(top - box.top);
};
for (const text of row.querySelectorAll(".translation-text")) {
const rect = text.getBoundingClientRect();
if (!rect.height) continue;
const style = getComputedStyle(text);
const top = rect.top + (Number.parseFloat(style.borderTopWidth) || 0) + (Number.parseFloat(style.paddingTop) || 0);
const bottom = rect.bottom - (Number.parseFloat(style.borderBottomWidth) || 0) - (Number.parseFloat(style.paddingBottom) || 0);
const lineHeight = Number.parseFloat(style.lineHeight);
const lines = lineHeight > 0 ? Math.max(1, Math.round((bottom - top) / lineHeight)) : 1;
const step = (bottom - top) / lines;
for (let line = 0; line < lines; line += 1) add(top + line * step, top + (line + 1) * step, true);
}
for (const words of row.querySelectorAll(".interlinear-word-row")) {
const lines = [];
for (const word of words.children) {
const rect = word.getBoundingClientRect();
if (!rect.height) continue;
const line = lines.find((item) => Math.abs(item.top - rect.top) < 1);
if (line) line.bottom = Math.max(line.bottom, rect.bottom);
else lines.push({ top: rect.top, bottom: rect.bottom });
}
for (const line of lines) add(line.top, line.bottom, true);
}
for (const label of row.querySelectorAll(".translation-label")) {
const rect = label.getBoundingClientRect();
add(rect.top, rect.bottom);
}
const icon = row.querySelector(":scope > .verse-note-icon--below")?.getBoundingClientRect();
if (icon) add(icon.top, icon.bottom);
const first = Math.min(...spans.map(([top]) => top));
const marks = new Set([0, box.height]);
for (const y of starts) if (y > first + 0.5) marks.add(y);
return [...marks]
.filter((y) => y >= 0 && y <= box.height + 0.01 && !spans.some(([top, bottom]) => y > top + 0.5 && y < bottom - 0.5))
.sort((a, b) => a - b)
.map((at) => {
const above = spans.filter(([, bottom]) => bottom <= at + 0.5).map(([, bottom]) => bottom);
return { at, end: above.length ? Math.max(...above) : at };
});
}
function rowCutEnd(row, at) {
return verseRowCuts(row).find((cut) => Math.abs(cut.at - at) < 0.5)?.end ?? at;
}
function verseRowBasis(row) {
const rect = row.getBoundingClientRect();
return `${Math.round(rect.width * 64)}x${Math.round(rect.height * 64)}`;
}
function snapRowOffset(row, offset) {
if (!(offset > 0)) return 0;
const height = row.getBoundingClientRect().height;
return verseRowCuts(row).filter((cut) => cut.at <= offset + 0.5 && cut.at < height - 0.5).at(-1)?.at ?? 0;
}
function pageRowStart(row, offset, basis) {
if (!(offset > 0) || verseRowBasis(row) !== basis) return 0;
return snapRowOffset(row, offset);
}
function showPageRowFrom(piece) {
piece.el.classList.toggle("verse-group--continued", piece.from > 0);
piece.el.style.marginTop = piece.from > 0 ? `${-piece.from}px` : "";
}
function pagePiecePosition(layout, piece) {
const position = flowPosition(layout.book, piece.chapter, piece.verse, piece.from);
if (piece.from > 0) position.basis = piece.basis;
return position;
}
function placePageBatch(layout, batch) {
let moving = batch;
for (;;) {
if (layout.index >= layout.columns.length) return pagePiecePosition(layout, moving[0]);
const column = layout.columns[layout.index];
const placed = layout.placed[layout.index];
for (const piece of moving) piece.el ??= piece.build();
column.append(...moving.map((piece) => piece.el));
placed.push(...moving);
placePendingNoteIcons(column);
for (const piece of moving) {
if (piece.claim) {
piece.from = pageRowStart(piece.el, piece.claim.offset, piece.claim.basis);
piece.basis = piece.from > 0 ? verseRowBasis(piece.el) : null;
piece.claim = null;
layout.top = { offset: piece.from, basis: piece.basis };
}
if (piece.to != null) piece.to = snapRowOffset(piece.el, piece.to);
showPageRowFrom(piece);
}
const columnTop = column.getBoundingClientRect().top;
const foot = columnTop + layout.metrics.limit;
const shownEnd = (piece, rect) => (piece.to != null ? Math.min(piece.to, rect.height) : rect.height);
let at = -1;
let rect = null;
for (let index = 0; index < placed.length; index += 1) {
rect = placed[index].el.getBoundingClientRect();
if (rect.top + shownEnd(placed[index], rect) > foot + 0.5) {
at = index;
break;
}
}
if (at < 0) {
const last = placed.at(-1);
if (last?.to != null) {
const box = last.el.getBoundingClientRect();
if (last.to < box.height - 0.5) column.style.height = `${box.top + rowCutEnd(last.el, last.to) - columnTop}px`;
}
return null;
}
const piece = placed[at];
const end = shownEnd(piece, rect);
const cuts = verseRowCuts(piece.el);
const whole = cuts.find((item) => Math.abs(item.at - end) < 0.5) ?? { at: end, end };
const inside = cuts.filter((item) => item.at > piece.from + 0.5 && item.at < end - 0.5);
let cut = rect.top + whole.end <= foot + 0.5 ? whole : inside.filter((item) => rect.top + item.end <= foot + 0.5).at(-1);
if (cut == null && at === 0 && layout.index === 0) {
cut = inside[0] ?? whole;
layout.overflowing = true;
}
let left;
if (cut == null) {
left = placed.splice(at);
} else {
column.style.height = `${rect.top + cut.end - columnTop}px`;
left = placed.splice(at + 1);
if (cut.at < end - 0.5) {
left.unshift({
el: null, build: piece.build, chapter: piece.chapter, verse: piece.verse,
from: cut.at, to: piece.to, basis: verseRowBasis(piece.el),
});
}
}
for (const item of left) item.el?.remove();
layout.index += 1;
if (!left.length) return null;
moving = left;
}
}
function buildPageForward(panelState, content, enabled, metrics, columnCount) {
const { book } = panelState;
const lastChapter = manifest.books[book].chapters;
const top = flowPageTop(panelState);
let chapter = top.chapter;
let fromVerse = top.verse;
const end = panelState.pageEnd;
const cap = end && compareFlowPositions(end, top) > 0 ? end : null;
const columns = buildPageSpread(content, columnCount, metrics);
const layout = {
book, columns, index: 0, placed: columns.map(() => []), metrics, overflowing: false,
top: { offset: 0, basis: null },
};
let pending = false;
let next = null;
let first = true;
for (;;) {
const source = pageChapterSource(panelState, chapter);
if (!source) {
pending = true;
break;
}
if (source.unavailable) {
next = flowPosition(book, chapter, 1);
break;
}
keepPageSource(panelState, source);
const verses = source.data.v;
let index = verses.findIndex(([verse]) => Number(verse) >= fromVerse);
if (index < 0) index = verses.length;
let done = false;
while (!done && index < verses.length) {
const batch = [];
let capped = false;
for (let count = 0; count < PAGE_BUILD_BATCH && index < verses.length; count += 1, index += 1) {
const [verseNumber, texts] = verses[index];
const verse = Number(verseNumber);
const position = flowPosition(book, chapter, verse);
if (cap && compareFlowPositions(position, cap) >= 0) {
capped = true;
break;
}
if (layout.index >= columns.length) {
next = position;
done = true;
break;
}
const piece = {
el: null, build: () => buildVerseGroup(panelState, source, verse, texts, enabled), chapter, verse, from: 0, to: null,
};
if (first && chapter === top.chapter && verse === top.verse && top.offset > 0) {
piece.claim = { offset: top.offset, basis: top.basis };
}
first = false;
if (cap && cap.chapter === chapter && cap.verse === verse) {
piece.to = cap.offset;
capped = true;
}
batch.push(piece);
if (capped) break;
}
if (done) break;
const dropped = batch.length ? placePageBatch(layout, batch) : null;
if (dropped) {
next = dropped;
done = true;
} else if (capped) {
next = cap;
done = true;
}
}
if (done) break;
if (chapter >= lastChapter) {
const after = passageAfterChapter(book, chapter);
next = after && flowPosition(after.book, after.chapter, after.verse);
break;
}
const following = flowPosition(book, chapter + 1, 1);
if (cap && compareFlowPositions(cap, following) <= 0) {
next = cap;
break;
}
if (layout.index >= columns.length) {
next = following;
break;
}
chapter += 1;
fromVerse = 0;
}
return { pieces: layout.placed.flat(), next, overflowing: layout.overflowing, pending, top: layout.top };
}
function findPageTopBackward(panelState, content, enabled, metrics, columnCount) {
const { book } = panelState;
const end = panelState.pageEnd;
const [column] = buildPageSpread(content, columnCount, metrics);
const capacity = metrics.limit * columnCount;
let pieces = [];
let chapter = Number.isFinite(end.chapter) ? end.chapter : manifest.books[book].chapters;
let full = false;
let endOffset = null;
let endShown = 0;
const foot = () => pieces.at(-1).el.getBoundingClientRect().top + endShown;
while (!full) {
const source = pageChapterSource(panelState, chapter);
if (!source) return { pending: true };
if (source.unavailable) break;
keepPageSource(panelState, source);
const verses = source.data.v;
let index = verses.length - 1;
if (chapter === end.chapter) {
while (index >= 0) {
const verse = Number(verses[index][0]);
if (verse < end.verse || (verse === end.verse && end.offset > 0)) break;
index -= 1;
}
}
while (index >= 0) {
const batch = [];
for (let count = 0; count < PAGE_BUILD_BATCH && index >= 0; count += 1, index -= 1) {
const [verseNumber, texts] = verses[index];
const verse = Number(verseNumber);
batch.unshift({ el: buildVerseGroup(panelState, source, verse, texts, enabled), chapter, verse });
}
column.prepend(...batch.map((piece) => piece.el));
placePendingNoteIcons(column);
if (!pieces.length) {
const last = batch.at(-1);
if (chapter === end.chapter && last.verse === end.verse && end.offset > 0) endOffset = snapRowOffset(last.el, end.offset);
endShown = endOffset != null ? rowCutEnd(last.el, endOffset) : verseRowCuts(last.el).at(-1).end;
}
pieces = [...batch, ...pieces];
if (foot() - pieces[0].el.getBoundingClientRect().top > capacity + 0.5) {
full = true;
break;
}
}
if (full || chapter <= 1) break;
chapter -= 1;
}
if (!pieces.length) {
return { top: Number.isFinite(end.chapter) ? end : flowPosition(book, manifest.books[book].chapters, 1) };
}
const columnTop = column.getBoundingClientRect().top;
const rows = pieces.map((piece) => {
const rect = piece.el.getBoundingClientRect();
return { piece, top: rect.top - columnTop, bottom: rect.bottom - columnTop, cuts: null };
});
const cutsOf = (index) => {
const row = rows[index];
row.cuts ??= verseRowCuts(row.piece.el).map((cut) => ({
at: row.top + cut.at,
end: cut.at > 0.5 || index === 0 ? row.top + cut.end : cutsOf(index - 1).at(-1).end,
}));
return row.cuts;
};
const first = rows[0].top;
let stop = endOffset != null ? rows.at(-1).top + endOffset : rows.at(-1).bottom;
let columnFoot = foot() - columnTop;
let top = first;
for (let filled = 0; filled < columnCount; filled += 1) {
const want = columnFoot - metrics.limit;
if (want <= first + 0.5) {
top = first;
break;
}
let start = null;
for (let index = 0; index < rows.length; index += 1) {
const row = rows[index];
if (row.bottom < want - 0.5) continue;
if (row.top >= stop - 0.5) break;
start = cutsOf(index).find((cut) => cut.at >= want - 0.5 && cut.at < stop - 0.5) ?? null;
if (start != null) break;
}
if (start == null) {
for (let index = rows.length - 1; index >= 0 && start == null; index -= 1) {
if (rows[index].top >= stop - 0.5) continue;
start = cutsOf(index).filter((cut) => cut.at < stop - 0.5).at(-1) ?? null;
}
start ??= { at: first, end: first };
}
top = start.at;
stop = start.at;
columnFoot = start.end;
}
const row = rows.find((item) => top < item.bottom - 0.5) ?? rows.at(-1);
const position = flowPosition(book, row.piece.chapter, row.piece.verse);
if (top - row.top >= 0.5) {
position.offset = top - row.top;
position.basis = verseRowBasis(row.piece.el);
}
return { top: position };
}
function settlePageTop(panelState, top) {
panelState.chapter = top.chapter;
panelState.verse = top.verse;
panelState.pageOffset = top.offset;
panelState.pageOffsetBasis = top.basis ?? null;
panelState.data = panelState.pageSources.get(`${panelState.book}:${top.chapter}`)?.data ?? panelState.data;
panelState.pageBackward = false;
saveState();
syncPageHistory(panelState);
}
function pageReaches(panelState, next, end) {
if (!Number.isFinite(end.chapter)) return !next || next.book !== panelState.book;
return sameFlowPosition(next, end);
}
function renderPage(panelState, elements, enabled) {
const { content } = elements;
const shown = [...content.childNodes];
const shownSources = panelState.pageSources;
panelState.pageSourcesBefore = panelState.pageSources;
panelState.pageSources = new Map();
const metrics = pageMetrics(content);
const columnCount = pageColumnsOf(panelState);
let result = { pending: true };
if (panelState.pageBackward && panelState.pageEnd) {
const found = findPageTopBackward(panelState, content, enabled, metrics, columnCount);
if (!found.pending) {
settlePageTop(panelState, found.top);
result = buildPageForward(panelState, content, enabled, metrics, columnCount);
}
} else {
result = buildPageForward(panelState, content, enabled, metrics, columnCount);
if (panelState.pageMustReach && !result.pending) {
const end = panelState.pageEnd;
panelState.pageMustReach = false;
if (end && !pageReaches(panelState, result.next, end)) {
panelState.pageBackward = true;
panelState.pageSourcesBefore = new Map([...(panelState.pageSourcesBefore ?? []), ...panelState.pageSources]);
panelState.pageSources = new Map();
const found = findPageTopBackward(panelState, content, enabled, metrics, columnCount);
result = { pending: true };
if (!found.pending) {
settlePageTop(panelState, found.top);
result = buildPageForward(panelState, content, enabled, metrics, columnCount);
}
}
}
}
panelState.pagePending = Boolean(result.pending);
if (result.pending) {
content.replaceChildren(...shown);
panelState.pageSources = shownSources;
panelState.pageSourcesBefore = null;
if (!content.firstChild) content.innerHTML = `<div class="panel-message">${uiWords("Loading…")}</div>`;
return;
}
elements.panel.classList.toggle("page-overflowing", result.overflowing);
panelState.pageOffset = result.top.offset;
panelState.pageOffsetBasis = result.top.basis;
panelState.pageInfo = {
chapters: [...new Set(result.pieces.map((piece) => piece.chapter))],
next: result.next,
end: result.next && result.next.book === panelState.book ? result.next : flowBookEnd(panelState.book),
};
panelState.pageRenderedSize = pageBoxSize(content);
panelState.pageSourcesBefore = null;
prefetchAroundPage(panelState);
}
function syncPageHistory(panelState) {
ensurePanelHistory(panelState);
const passage = currentPassage(panelState);
const noted = noteLastRead(passage);
if (samePassage(panelState.history[panelState.historyIndex], passage)) {
if (noted) saveState();
return;
}
panelState.history[panelState.historyIndex] = passage;
saveState();
}
function prefetchAroundPage(panelState) {
const next = panelState.pageInfo?.next;
if (next) preparePageData(panelState, next.book, next.chapter, 1);
if (panelState.chapter > 1) {
preparePageData(panelState, panelState.book, panelState.chapter - 1, -1);
} else if (panelState.book > 0) {
const book = panelState.book - 1;
preparePageData(panelState, book, manifest.books[book].chapters, -1);
}
}
function pageTrailOf(panelState) {
panelState.pageTrail ??= { back: [], forward: [] };
return panelState.pageTrail;
}
async function turnPage(panelState, direction) {
if (panelState.pageTurning || panelState.pagePending) return;
panelState.pageTurning = true;
try {
await turnPageFrom(panelState, direction);
syncPageHistory(panelState);
} finally {
panelState.pageTurning = false;
}
}
async function turnPageFrom(panelState, direction) {
const trail = pageTrailOf(panelState);
const top = flowPageTop(panelState);
const leaving = panelState.pageInfo?.end ? { top, end: panelState.pageInfo.end } : null;
if (direction > 0) {
const next = panelState.pageInfo?.next;
if (!next) return;
const remembered = trail.forward.at(-1);
const known = Boolean(remembered && sameFlowPosition(remembered.top, next));
if (known) trail.forward.pop();
else trail.forward = [];
if (leaving) trail.back.push(leaving);
await goToPassage(panelState, next, {
record: true,
page: { offset: next.offset, basis: next.basis, end: known ? remembered.end : null },
});
return;
}
const opens = Number(panelState.data?.v?.[0]?.[0] ?? 1);
const bookStart = top.chapter === 1 && top.offset === 0 && top.verse <= opens;
if (bookStart && top.book === 0) return;
const end = bookStart ? flowBookEnd(top.book - 1) : top;
const remembered = trail.back.at(-1);
const known = Boolean(remembered && sameFlowPosition(remembered.end, end));
if (known) trail.back.pop();
else trail.back = [];
if (leaving) trail.forward.push(leaving);
if (known) {
await goToPassage(panelState, remembered.top, {
record: true,
page: { offset: remembered.top.offset, basis: remembered.top.basis, end, mustReach: true },
});
return;
}
const chapter = Number.isFinite(end.chapter) ? end.chapter : manifest.books[end.book].chapters;
const verse = Number.isFinite(end.chapter) ? end.verse : 1;
await goToPassage(panelState, { book: end.book, chapter, verse }, { record: true, page: { end, backward: true } });
}
function renderPanelBody(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements || !panelState.data) return;
const restoreScrollLeft = holdPanelTrackScroll();
if (!panelState.verseDivision && !flowModeEligible(panelState)) {
leaveFlowChips(panelState);
panelState.verseDivision = true;
elements.translationControl.render();
}
pruneStudyToolInstances(panelState);
syncOriginalLanguageForTestament(panelState);
if (isFlowing(panelState)) prefillFlowWords(panelState);
ensureInterlinearData(panelState);
const enabled = enabledTranslationIds(panelState);
if (panelState.pageMode && !pageModeEligible(panelState)) panelState.pageMode = 0;
updateVerseDivisionControls(panelState);
updatePageModeControls(panelState);
updateLinkModeControls(panelState);
updateTranslationNameToggleControls(panelState);
updatePanelVerseLayoutControls(panelState);
const paging = isPaging(panelState);
elements.panel.classList.toggle("page-mode-active", paging);
elements.panel.classList.toggle("page-columns-two", paging && pageColumnsOf(panelState) === 2);
if (!paging) elements.panel.classList.remove("page-overflowing");
if (panelShowsNoText(panelState)) {
renderBlankPanel(panelState, elements);
restoreScrollLeft();
return;
}
if (elements.showsBlank) {
elements.showsBlank = false;
const partner = panelState.linkGroupId == null
? null
: linkGroupPartners(panelState).find((other) => panelShowsVerseText(other) && !isLinkedPanelLeftOut(other));
if (partner) {
panelState.scrollTargetVerse = null;
pendingGroupScrollAlignment.set(panelState.linkGroupId, partner.id);
} else if (placeWithTextGone(panelState, isFlowing(panelState) ? flowPlaceKey(panelState) : rowPlaceKey(panelState))) {
panelState.scrollTargetVerse = null;
} else {
panelState.scrollTargetVerse = panelState.verse;
}
}
if (isFlowing(panelState)) {
elements.panel.classList.remove("str-nav-active", "no-plain-text-column", "study-tool-active");
elements.panel.classList.toggle("panel-no-translations", !flowTranslationOf(panelState));
renderFlow(panelState, elements);
updatePanelSelection(panelState);
updatePanelControls(panelState);
restoreScrollLeft();
return;
}
elements.panel.classList.toggle("str-nav-active", panelState.activeStudyTool === "STR");
const fragment = document.createDocumentFragment();
if (panelState.activeStudyTool) {
const instance = getStudyToolInstance(panelState, panelState.activeStudyTool);
instance.element.className = studyToolPaneBaseClass(panelState.activeStudyTool);
if (panelState.activeStudyTool === "TSK") {
const { book, chapter, verse } = tskPassageOf(panelState);
instance.goToVerse(book, chapter, verse);
} else if (panelState.activeStudyTool === "STR" && panelState.pendingStrWord) {
instance.showWord(panelState.pendingStrWord);
panelState.pendingStrWord = null;
}
fragment.append(instance.element);
} else {
const visibleTranslations = enabled.filter((translation) => (
!STUDY_TOOL_IDS.includes(translation)
&& !(panelState.originalLanguageHidden && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(translation))
&& !panelState.dimmedTranslations.includes(translation)
));
elements.panel.style.setProperty("--translation-count", String(Math.max(visibleTranslations.length, 1)));
elements.columnHeader.classList.toggle("panel-column-header--names-hidden", !panelState.translationNamesShown);
const buildHeadings = () => visibleTranslations.map((translation) => {
const heading = document.createElement("span");
heading.className = "translation-label panel-column-heading";
heading.lang = translationLanguage(translation);
heading.textContent = translationMeta(translation).label;
setTranslationColor(heading, translation);
applyTextColorPick(
heading,
"translation-label--pick",
chromaticTextColor(panelState.translationTextColors[translation]),
);
return heading;
});
const twoPageColumns = paging && pageColumnsOf(panelState) === 2;
elements.columnHeader.classList.toggle("panel-column-header--pages", twoPageColumns);
if (twoPageColumns) {
elements.columnHeader.replaceChildren(...[0, 1].map(() => {
const half = document.createElement("div");
half.className = "panel-column-header-page";
half.append(...buildHeadings());
return half;
}));
} else {
elements.columnHeader.replaceChildren(...buildHeadings());
}
if (!paging) {
const ownSource = { chapter: panelState.chapter };
for (const [verseNumber, texts] of panelState.data.v) {
fragment.append(buildVerseGroup(panelState, ownSource, verseNumber, texts, enabled));
}
}
}
if (paging) {
elements.panel.classList.toggle("no-plain-text-column", hasNoPlainTextColumn(panelState));
elements.panel.classList.toggle("study-tool-active", false);
elements.panel.classList.toggle("panel-no-translations", panelHasNoTranslations(panelState));
panelState.scrollTargetVerse = null;
renderPage(panelState, elements, enabled);
updatePanelSelection(panelState);
updatePanelControls(panelState);
restoreScrollLeft();
return;
}
const pendingScrollVerse = panelState.scrollTargetVerse ?? null;
const interlinearLoadPending = Object.values(panelState.interlinearVerses ?? {}).some((entry) => entry.loading);
const anchor = pendingScrollVerse == null ? captureVerseAnchor(elements.content, panelState) : null;
elements.content.replaceChildren(fragment);
for (const icon of elements.content.querySelectorAll(".verse-note-icon--pending")) {
finalizeVerseNoteIconPlacement(icon);
}
elements.panel.classList.toggle("no-plain-text-column", hasNoPlainTextColumn(panelState));
elements.panel.classList.toggle("study-tool-active", Boolean(panelState.activeStudyTool));
elements.panel.classList.toggle("panel-no-translations", panelHasNoTranslations(panelState));
if (panelState.activeStudyTool && panelState.linkGroupId != null) panelState.heldPlace = null;
if (pendingScrollVerse != null) {
scrollVerseToTop(panelState, pendingScrollVerse);
if (!interlinearLoadPending) panelState.scrollTargetVerse = null;
} else {
if (anchor) leadGroupPlace(panelState);
restoreVerseAnchor(elements.content, anchor, panelState);
}
updatePanelSelection(panelState);
updatePanelControls(panelState);
if (!panelState.activeStudyTool) {
const heights = {};
for (const row of elements.content.querySelectorAll(".verse-group[data-verse]")) {
heights[row.dataset.verse] = row.getBoundingClientRect().height;
}
panelState.frozenRowHeights = { book: panelState.book, chapter: panelState.chapter, heights };
}
if (panelState.activeStudyTool) getStudyToolInstance(panelState, panelState.activeStudyTool).restoreScroll?.();
if (panelState.linkGroupId != null) scheduleGroupRowHeightSync(panelState.linkGroupId);
restoreScrollLeft();
}
function refreshPanelBodies() {
for (const panel of state.panels) renderPanelBody(panel);
}
function updatePanelControls(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
elements.bookCombo.setValue(panelState.book);
elements.chapterCombo.setItems(chapterItems(panelState.book));
elements.chapterCombo.setValue(panelState.chapter);
const verses = verseItems(panelState);
const maxVerse = verses.at(-1)?.value ?? 1;
panelState.verse = Math.max(1, Math.min(Number(panelState.verse) || 1, maxVerse));
elements.verseCombo.setItems(verses);
elements.verseCombo.setValue(panelState.verse);
ensurePanelHistory(panelState);
elements.historyBack.disabled = panelState.historyIndex <= 0;
elements.historyForward.disabled = panelState.historyIndex >= panelState.history.length - 1;
const paging = isPaging(panelState);
if (paging) {
say(elements.previous, "aria-label", "Previous page");
say(elements.next, "aria-label", "Next page");
const opens = Number(panelState.data?.v?.[0]?.[0] ?? 1);
elements.previous.disabled = Boolean(panelState.pagePending)
|| (panelState.book === 0 && panelState.chapter === 1 && panelState.verse <= opens && !panelState.pageOffset);
elements.next.disabled = Boolean(panelState.pagePending) || !panelState.pageInfo?.next;
return;
}
updateChapterChevrons(panelState, elements);
}
function updateChapterChevrons(panelState, elements) {
if (isPaging(panelState)) return;
const flowing = isFlowing(panelState);
say(elements.previous, "aria-label", flowing ? "Previous book" : "Previous chapter");
say(elements.next, "aria-label", flowing ? "Next book" : "Next chapter");
const finalBook = manifest.books.length - 1;
if (flowing) {
elements.previous.disabled = panelState.book === 0;
elements.next.disabled = panelState.book === finalBook;
return;
}
elements.previous.disabled = panelState.book === 0 && panelState.chapter === 1;
elements.next.disabled = panelState.book === finalBook && panelState.chapter === manifest.books[finalBook].chapters;
}
function stepPanel(panelState, direction) {
if (isPaging(panelState)) return turnPage(panelState, direction);
if (isFlowing(panelState)) return navigateBook(panelState, direction);
return navigateChapter(panelState, direction);
}
function adjacentChapter(panelState, direction) {
let { book, chapter } = panelState;
chapter += direction;
if (chapter < 1) {
if (book === 0) return null;
book -= 1;
chapter = manifest.books[book].chapters;
} else if (chapter > manifest.books[book].chapters) {
if (book === manifest.books.length - 1) return null;
book += 1;
chapter = 1;
}
return { book, chapter };
}
async function navigateChapter(panelState, direction) {
const target = adjacentChapter(panelState, direction);
if (!target) return false;
return goToPassage(panelState, { ...target, verse: 1 }, { record: true });
}
async function navigateBook(panelState, direction) {
const book = panelState.book + direction;
if (book < 0 || book >= manifest.books.length) return false;
return goToPassage(panelState, { book, chapter: 1, verse: 1 }, { record: true });
}
const FONT_SIZE_DISPLAY_OFFSET = 3;
const DEFAULT_FONT_SIZE = 14;
const MIN_FONT_SIZE = 10;
const MAX_FONT_SIZE = 23;
function clampFontSize(size) {
return Math.max(MIN_FONT_SIZE, Math.min(Math.round(Number(size)) || DEFAULT_FONT_SIZE, MAX_FONT_SIZE));
}
function applyPanelFontSize(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
elements.panel.style.setProperty("--verse-font-size", `${panelState.fontSize}px`);
elements.fontSizeValue.value = String(panelState.fontSize - FONT_SIZE_DISPLAY_OFFSET);
elements.fontSizeDown.disabled = panelState.fontSize <= MIN_FONT_SIZE;
elements.fontSizeUp.disabled = panelState.fontSize >= MAX_FONT_SIZE;
}
const THEME_COLOR_BY_THEME = { light: "#284f43", dark: "#15130f" };
function applyTheme() {
const isDark = state.theme === "dark";
if (isDark) document.documentElement.setAttribute("data-theme", "dark");
else document.documentElement.removeAttribute("data-theme");
themeLightButton.classList.toggle("selected", !isDark);
themeDarkButton.classList.toggle("selected", isDark);
themeLightButton.setAttribute("aria-pressed", String(!isDark));
themeDarkButton.setAttribute("aria-pressed", String(isDark));
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
if (themeColorMeta) themeColorMeta.content = THEME_COLOR_BY_THEME[state.theme];
if (chipModeTarget) syncChipModeColorSelection(chipModeTarget.panelState, chipModeTarget.id);
}
function setTheme(theme) {
if (state.theme === theme) return;
state.theme = theme;
applyTheme();
saveState();
}
function applyLanguage() {
languageEnglishButton.classList.toggle("selected", !inKorean());
languageKoreanButton.classList.toggle("selected", inKorean());
languageEnglishButton.setAttribute("aria-pressed", String(!inKorean()));
languageKoreanButton.setAttribute("aria-pressed", String(inKorean()));
translateUnder(document);
for (const panelState of state.panels) {
for (const { element } of Object.values(panelState.studyToolInstances ?? {})) {
if (!element.isConnected) translateUnder(element);
}
}
for (const combo of document.querySelectorAll(".book-combo")) combo.dispatchEvent(new CustomEvent("combo-restore"));
if (panelOptionsDialog.open) positionPanelOptionsDialog();
}
function setLanguage(language) {
if (state.language === language) return;
state.language = language;
applyLanguage();
showInfoLanguage();
saveState();
}
function applyPageFontSize() {
pageFontSizeValue.value = String(state.fontSize - FONT_SIZE_DISPLAY_OFFSET);
pageFontSizeDownButton.disabled = state.fontSize <= MIN_FONT_SIZE;
pageFontSizeUpButton.disabled = state.fontSize >= MAX_FONT_SIZE;
}
function changePageFontSize(delta) {
const size = clampFontSize(state.fontSize + delta);
if (size === state.fontSize) return;
state.fontSize = size;
applyPageFontSize();
for (const panelState of state.panels) setPanelFontSize(panelState, size);
saveState();
}
function syncPageFontSize() {
const shown = state.panels.filter((panelState) => !panelHeldHidden(panelState));
if (shown.length !== 1 || shown[0].fontSize === state.fontSize) return;
state.fontSize = shown[0].fontSize;
applyPageFontSize();
saveState();
}
function changePanelFontSize(panelState, delta) {
setPanelFontSize(panelState, clampFontSize(panelState.fontSize + delta));
syncPageFontSize();
saveState();
}
function setPanelFontSize(panelState, size) {
if (size === panelState.fontSize) return;
const putPlaceBack = keepReadingPlace(panelState);
panelState.fontSize = size;
applyPanelFontSize(panelState);
if (panelState.linkGroupId != null) scheduleGroupRowHeightSync(panelState.linkGroupId);
if (isPaging(panelState)) {
resetPageRun(panelState);
renderPanelBody(panelState);
return;
}
if (!isFlowing(panelState) && panelState.linkGroupId == null) {
const content = panelElements.get(panelState.id)?.content;
for (const icon of content?.querySelectorAll(".verse-note-icon") ?? []) finalizeVerseNoteIconPlacement(icon);
}
putPlaceBack();
}
function verseRefKey(ref) {
return `${ref.chapter}:${ref.verse}`;
}
function parseVerseRefKey(key) {
const [chapter, verse] = key.split(":").map(Number);
return { chapter, verse };
}
function compareVerseRefs(a, b) {
return a.chapter - b.chapter || a.verse - b.verse;
}
function sameVerseRef(a, b) {
return Boolean(a && b) && a.chapter === b.chapter && a.verse === b.verse;
}
function formatVerseRefs(refs, lastVerseOf = () => Number.NaN) {
const runs = [];
for (const ref of refs) {
const run = runs.at(-1);
const previous = run?.end;
const follows = Boolean(previous) && (
(ref.chapter === previous.chapter && ref.verse === previous.verse + 1)
|| (ref.chapter === previous.chapter + 1 && ref.verse === 1 && previous.verse === lastVerseOf(previous.chapter))
);
if (follows) run.end = ref;
else runs.push({ start: ref, end: ref });
}
let text = "";
let chapter = null;
for (const { start, end } of runs) {
text += start.chapter === chapter ? `, ${start.verse}` : `${text ? "; " : ""}${start.chapter}:${start.verse}`;
if (!sameVerseRef(start, end)) text += end.chapter === start.chapter ? `-${end.verse}` : `-${end.chapter}:${end.verse}`;
chapter = end.chapter;
}
return text;
}
function createPassageRange({ bookInput, startChapterInput, startVerseInput, endChapterInput, endVerseInput }) {
let book = 0;
let start = { chapter: 1, verse: 1 };
let end = { chapter: 1, verse: 1 };
let picked = null;
const chapters = new Map();
const versesOf = (chapter) => chapters.get(chapter)?.v.map(([verse]) => Number(verse)) ?? [1];
const verseItems = (chapter) => versesOf(chapter).map((verse) => ({ value: verse, label: String(verse) }));
const firstVerse = (chapter) => versesOf(chapter)[0] ?? 1;
const lastVerse = (chapter) => versesOf(chapter).at(-1) ?? 1;
const load = async (chapter) => {
if (!chapters.has(chapter)) chapters.set(chapter, await getChapter(book, chapter));
return chapters.get(chapter);
};
const numberCombo = (input, onSelect) => setupCombobox({
input,
menu: input.closest(".combo").querySelector(".combo-menu"),
items: [{ value: 1, label: "1" }],
selectedValue: 1,
matches: (item, query) => !query.trim() || item.label.startsWith(query.trim()),
onSelect,
});
const bookCombo = setupCombobox({
input: bookInput,
menu: bookInput.closest(".book-combo").querySelector(".combo-menu"),
items: bookItems(),
selectedValue: 0,
matches: matchesBook,
onSelect: async (value) => {
book = value;
chapters.clear();
await load(1);
start = { chapter: 1, verse: firstVerse(1) };
end = { chapter: 1, verse: lastVerse(1) };
sync();
},
});
const startChapterCombo = numberCombo(startChapterInput, async (chapter) => {
await load(chapter);
start = { chapter, verse: firstVerse(chapter) };
if (compareVerseRefs(end, start) < 0) end = { chapter, verse: lastVerse(chapter) };
sync();
});
const startVerseCombo = numberCombo(startVerseInput, (verse) => {
start = { chapter: start.chapter, verse };
if (compareVerseRefs(end, start) < 0) end = { ...start };
sync();
});
const endChapterCombo = numberCombo(endChapterInput, async (chapter) => {
await load(chapter);
end = { chapter, verse: lastVerse(chapter) };
if (compareVerseRefs(start, end) > 0) start = { chapter, verse: firstVerse(chapter) };
sync();
});
const endVerseCombo = numberCombo(endVerseInput, (verse) => {
end = { chapter: sameVerseRef(start, end) ? start.chapter : end.chapter, verse };
if (compareVerseRefs(start, end) > 0) start = { ...end };
sync();
});
function sync() {
const chapterList = chapterItems(book);
bookCombo.setValue(book);
startChapterCombo.setItems(chapterList);
startChapterCombo.setValue(start.chapter);
startVerseCombo.setItems(verseItems(start.chapter));
startVerseCombo.setValue(start.verse);
endChapterCombo.setItems(chapterList);
if (sameVerseRef(start, end)) {
endChapterCombo.setValue(null);
endChapterInput.value = "";
endVerseCombo.setItems(verseItems(start.chapter));
endVerseCombo.setValue(null);
endVerseInput.value = "";
} else {
endChapterCombo.setValue(end.chapter);
endVerseCombo.setItems(verseItems(end.chapter));
endVerseCombo.setValue(end.verse);
}
}
return {
get book() {
return book;
},
async open(bookIndex, refs) {
book = bookIndex;
chapters.clear();
const sorted = [...refs].sort(compareVerseRefs);
start = { ...sorted[0] };
end = { ...sorted.at(-1) };
picked = { book, start: { ...start }, end: { ...end }, refs: sorted };
await Promise.all([...new Set([start.chapter, end.chapter])].map(load));
sync();
},
async refs() {
if (picked && picked.book === book && sameVerseRef(picked.start, start) && sameVerseRef(picked.end, end)) {
await Promise.all([...new Set(picked.refs.map((ref) => ref.chapter))].map(load));
return picked.refs;
}
const refs = [];
for (let chapter = start.chapter; chapter <= end.chapter; chapter += 1) {
await load(chapter);
for (const verse of versesOf(chapter)) {
if (chapter === start.chapter && verse < start.verse) continue;
if (chapter === end.chapter && verse > end.verse) continue;
refs.push({ chapter, verse });
}
}
return refs;
},
lastVerseOf: lastVerse,
};
}
function renderPanelsShowing(book, chapters) {
const list = [...new Set(chapters)];
for (const panel of state.panels) {
if (list.some((chapter) => panelShowsChapter(panel, book, chapter))) renderPanelBody(panel);
}
}
function setCopyTranslations(order, dimmed = []) {
copyTranslationOrder = order;
copyTranslationStyle.dimmedTranslations = dimmed.filter((id) => order.includes(id));
}
function showCopyDialog() {
copyTranslationControl?.render();
copyDialog.showModal();
copyDialog.focus();
}
async function openCopyDialog(panelState) {
const refs = selectedVerseRefs(panelState);
if (!refs.length) return;
copyPanelState = panelState;
copyStatus.textContent = "";
setCopyReadingModeOn(isFlowing(panelState));
const enabled = enabledTranslationIds(panelState);
const offered = enabled.filter(isDialogTranslationId);
setCopyTranslations(offered.length ? offered : enabled, panelHiddenTranslations(panelState));
await copyRange.open(panelState.book, refs);
showCopyDialog();
}
async function openCopyDialogForVerse(bookId, chapter, verse, translations, dimmed = []) {
copyPanelState = activeOrFirstPanel();
copyStatus.textContent = "";
setCopyReadingModeOn(false);
setCopyTranslations([...translations], dimmed);
await copyRange.open(bookId, [{ chapter, verse }]);
showCopyDialog();
}
function closeCopyDialog() {
copyTranslationControl?.close();
copyDialog.close();
copyPanelState = null;
}
function setHighlightTranslations(order, dimmed = []) {
highlightTranslationOrder = order;
highlightTranslationStyle.dimmedTranslations = dimmed.filter((id) => order.includes(id));
}
async function openHighlightDialog(panelState) {
const refs = selectedVerseRefs(panelState);
if (!refs.length) return;
highlightPanelState = panelState;
highlightStatus.textContent = "";
const enabled = enabledTranslationIds(panelState);
const offered = enabled.filter(isDialogTranslationId);
setHighlightTranslations(offered.length ? offered : enabled, panelHiddenTranslations(panelState));
await highlightRange.open(panelState.book, refs);
highlightTranslationControl?.render();
highlightDialog.showModal();
highlightDialog.focus();
}
function closeHighlightDialog() {
highlightTranslationControl?.close();
highlightDialog.close();
highlightPanelState = null;
}
const highlightDialogColorCells = HIGHLIGHT_PALETTE_COLORS.map((hex) => {
const cell = buildColorCell(hex, hex, "radio");
highlightColorGrid.append(cell);
return cell;
});
function setHighlightColor(color) {
highlightColor = color;
syncColorGridSelection(highlightDialogColorCells, color);
}
setHighlightColor(DEFAULT_HIGHLIGHT_COLOR);
async function applyHighlight() {
if (!highlightPanelState) return;
const book = highlightRange.book;
const chosen = highlightTranslationOrder.filter((id) => !highlightTranslationStyle.dimmedTranslations.includes(id));
const translations = chosen.filter((id) => !ORIGINAL_LANGUAGE_IDS.includes(id) || originalLanguageCovers(id, book));
if (!translations.length) {
highlightStatus.textContent = uiWords(chosen.length
? `Nothing to highlight here: ${ORIGINAL_LANGUAGE_TESTAMENT_NOTE}`
: "Select a version.");
return;
}
const refs = await highlightRange.refs();
for (const translation of translations) {
for (const { chapter, verse } of refs) {
state.highlights[highlightKey(translation, book, chapter, verse)] = highlightColor;
}
}
saveState();
renderPanelsShowing(book, refs.map((ref) => ref.chapter));
const highlightedPanelState = highlightPanelState;
if (highlightedPanelState) letGoOfSelection(highlightedPanelState);
closeHighlightDialog();
}
async function openNoteDialog(panelState) {
const refs = selectedVerseRefs(panelState);
if (!refs.length) return;
notePanelState = panelState;
noteStatus.textContent = "";
noteTextarea.value = "";
await noteRange.open(panelState.book, refs);
noteDialog.showModal();
noteDialog.focus();
}
function closeNoteDialog() {
noteDialog.close();
notePanelState = null;
}
async function applyNote() {
if (!notePanelState) return;
const text = noteTextarea.value.trim();
if (!text) {
noteStatus.textContent = uiWords("Type a memo.");
return;
}
const book = noteRange.book;
const refs = await noteRange.refs();
for (const { chapter, verse } of refs) {
state.notes[noteKey(book, chapter, verse)] = text;
}
saveState();
renderPanelsShowing(book, refs.map((ref) => ref.chapter));
const notedPanelState = notePanelState;
if (notedPanelState) letGoOfSelection(notedPanelState);
closeNoteDialog();
}
function lastHighlightCharacterRect(textEl) {
const textNode = [...textEl.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
if (!textNode || !textNode.textContent.length) return textEl.getBoundingClientRect();
const length = textNode.textContent.length;
const range = document.createRange();
range.setStart(textNode, Math.max(0, length - 1));
range.setEnd(textNode, length);
return range.getBoundingClientRect();
}
function positionHighlightManagePopup() {
if (!highlightManageAnchorRect) return;
const bounds = highlightManagePanelEl
? highlightManagePanelEl.getBoundingClientRect()
: { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
const popupRect = highlightManagePopup.getBoundingClientRect();
let left = highlightManageAnchorRect.right + 4;
let top = highlightManageAnchorRect.top;
left = Math.min(left, bounds.right - popupRect.width - 4);
left = Math.max(left, bounds.left + 4);
top = Math.min(top, bounds.bottom - popupRect.height - 4);
top = Math.max(top, bounds.top + 4);
highlightManagePopup.style.left = `${left}px`;
highlightManagePopup.style.top = `${top}px`;
}
const highlightPopupColorCells = HIGHLIGHT_PALETTE_COLORS.map((hex) => {
const cell = buildColorCell(hex, hex, "radio");
highlightColorPopup.append(cell);
return cell;
});
function positionHighlightColorPopup() {
positionColorGrid(highlightManagePopup, highlightColorPopup, highlightManagePanelEl);
}
function setHighlightColorGridOpen(open) {
highlightColorPopup.hidden = !open;
highlightManageSwatch.setAttribute("aria-expanded", String(open));
if (open) positionHighlightColorPopup();
}
function syncHighlightManageColor(color) {
highlightManageSwatch.style.background = color;
syncColorGridSelection(highlightPopupColorCells, color);
}
function showHighlightManagePopup(textEl, translation, book, chapter, verse, color) {
highlightDeleteConfirm.setOpen(false);
highlightManageTarget = { translation, book, chapter, verse };
syncHighlightManageColor(color);
highlightManagePanelEl = textEl.closest(".bible-panel");
highlightManageAnchorRect = lastHighlightCharacterRect(textEl);
highlightManagePopup.hidden = false;
positionHighlightManagePopup();
setHighlightColorGridOpen(false);
}
function hideHighlightManagePopup() {
highlightDeleteConfirm.setOpen(false);
setHighlightColorGridOpen(false);
highlightManagePopup.hidden = true;
highlightManageTarget = null;
highlightManageAnchorRect = null;
highlightManagePanelEl = null;
}
function removeHighlight() {
if (!highlightManageTarget) return;
const { translation, book, chapter, verse } = highlightManageTarget;
delete state.highlights[highlightKey(translation, book, chapter, verse)];
saveState();
hideHighlightManagePopup();
rerenderPanelsPreservingVerseAnchor(book, chapter, verse);
}
function setHighlightManageColor(color) {
if (!highlightManageTarget) return;
const { translation, book, chapter, verse } = highlightManageTarget;
state.highlights[highlightKey(translation, book, chapter, verse)] = color;
saveState();
syncHighlightManageColor(color);
rerenderPanelsPreservingVerseAnchor(book, chapter, verse);
}
function positionBookmarkManagePopup() {
if (!bookmarkManageAnchorRect) return;
const bounds = bookmarkManagePanelEl
? bookmarkManagePanelEl.getBoundingClientRect()
: { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
const popupRect = bookmarkManagePopup.getBoundingClientRect();
let left = bookmarkManageAnchorRect.right + 4;
let top = bookmarkManageAnchorRect.top + (bookmarkManageAnchorRect.height - popupRect.height) / 2;
left = Math.min(left, bounds.right - popupRect.width - 4);
left = Math.max(left, bounds.left + 4);
top = Math.min(top, bounds.bottom - popupRect.height - 4);
top = Math.max(top, bounds.top + 4);
bookmarkManagePopup.style.left = `${left}px`;
bookmarkManagePopup.style.top = `${top}px`;
}
function showBookmarkManagePopup(badgeEl, book, chapter, verse) {
bookmarkDeleteConfirm.setOpen(false);
bookmarkManageTarget = { book, chapter, verse };
bookmarkManagePanelEl = badgeEl.closest(".bible-panel");
bookmarkManageAnchorRect = badgeEl.getBoundingClientRect();
bookmarkManagePopup.hidden = false;
positionBookmarkManagePopup();
}
function hideBookmarkManagePopup() {
bookmarkDeleteConfirm.setOpen(false);
bookmarkManagePopup.hidden = true;
bookmarkManageTarget = null;
bookmarkManageAnchorRect = null;
bookmarkManagePanelEl = null;
}
function removeBookmark() {
if (!bookmarkManageTarget) return;
const { book, chapter, verse } = bookmarkManageTarget;
delete state.bookmarks[bookmarkKey(book, chapter, verse)];
saveState();
hideBookmarkManagePopup();
rerenderPanelsPreservingVerseAnchor(book, chapter, verse);
}
function positionChipModePopup() {
if (!chipModeAnchorRect) return;
const bounds = chipModePanelEl
? chipModePanelEl.getBoundingClientRect()
: { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
const popupRect = chipModePopup.getBoundingClientRect();
let left = chipModeAnchorRect.left;
let top = chipModeAnchorRect.bottom + 4;
left = Math.min(left, bounds.right - popupRect.width - 4);
left = Math.max(left, bounds.left + 4);
top = Math.min(top, bounds.bottom - popupRect.height - 4);
top = Math.max(top, bounds.top + 4);
chipModePopup.style.left = `${left}px`;
chipModePopup.style.top = `${top}px`;
}
function positionChipColorPopup() {
positionColorGrid(chipModePopup, chipColorPopup, chipModePanelEl);
}
function positionColorGrid(popupEl, gridEl, panelEl) {
if (gridEl.hidden) return;
const bounds = panelEl
? panelEl.getBoundingClientRect()
: { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
const popupRect = popupEl.getBoundingClientRect();
const gridRect = gridEl.getBoundingClientRect();
let left = popupRect.left;
left = Math.min(left, bounds.right - gridRect.width - 4);
left = Math.max(left, bounds.left + 4);
let top = popupRect.bottom + 4;
if (top + gridRect.height > window.innerHeight - 4) {
const above = popupRect.top - gridRect.height - 4;
top = above >= 4 ? above : Math.max(4, window.innerHeight - gridRect.height - 4);
}
gridEl.style.left = `${left}px`;
gridEl.style.top = `${top}px`;
}
function setChipColorGridOpen(open) {
chipColorPopup.hidden = !open;
chipModeColorButton.setAttribute("aria-expanded", String(open));
if (open) positionChipColorPopup();
}
function buildColorCell(hex, name, role) {
const cell = document.createElement("button");
cell.type = "button";
cell.className = "chip-color-cell";
cell.dataset.color = hex;
cell.dataset.check = contrastRatio(hex, "#ffffff") >= contrastRatio(hex, "#25231f") ? "light" : "dark";
cell.dataset.name = name;
cell.setAttribute("role", role);
cell.setAttribute("aria-checked", "false");
cell.setAttribute("aria-label", name);
const swatch = document.createElement("span");
swatch.className = "chip-color-swatch";
swatch.style.backgroundColor = hex;
cell.append(swatch);
return cell;
}
function syncColorGridSelection(cells, color) {
for (const cell of cells) {
const selected = cell.dataset.color === color;
cell.classList.toggle("selected", selected);
cell.setAttribute("aria-checked", String(selected));
}
}
for (const row of TEXT_COLOR_PALETTE) {
for (const hex of row) {
const name = hex === BLACK_TEXT_COLOR ? "Black (default on the light theme)"
: hex === WHITE_TEXT_COLOR ? "White (default on the dark theme)"
: hex;
const cell = buildColorCell(hex, name, "menuitemradio");
chipColorPopup.append(cell);
chipColorCells.push(cell);
}
}
function syncChipModeStyleSelection(panelState, id) {
for (const button of chipModeStyleButtons) {
const on = panelState[TEXT_STYLE_FIELDS[button.dataset.style]].includes(id);
button.classList.toggle("selected", on);
button.setAttribute("aria-pressed", String(on));
}
}
function syncChipModeColorSelection(panelState, id) {
const saved = panelState.translationTextColors[id];
const picked = typeof saved === "string" && HEX_COLOR_PATTERN.test(saved);
const color = picked ? saved : themeTextColor();
if (picked) {
chipModePopup.style.setProperty("--chip-mode-color", color);
chipModePopup.style.setProperty("--chip-mode-color-dark", darkThemeTextColor(color));
} else {
chipModePopup.style.removeProperty("--chip-mode-color");
chipModePopup.style.removeProperty("--chip-mode-color-dark");
}
const themeColor = TRANSLATION_COLORS[id];
for (const cell of chipColorCells) {
const selected = cell.dataset.color === color;
const isTheme = cell.dataset.color === themeColor;
cell.classList.toggle("selected", selected);
cell.classList.toggle("theme", isTheme);
cell.setAttribute("aria-checked", String(selected));
cell.setAttribute(
"aria-label",
isTheme ? `${cell.dataset.name}, ${translationMeta(id)?.label ?? id} color` : cell.dataset.name,
);
}
}
function syncChipModePartSelection(panelState) {
const hiddenParts = panelState.originalLanguageHiddenParts ?? [];
for (const button of chipModeParts.querySelectorAll(".chip-mode-part")) {
const shown = !hiddenParts.includes(button.dataset.part);
button.classList.toggle("selected", shown);
button.setAttribute("aria-pressed", String(shown));
}
}
function showChipModePopup(chipEl, panelState, id, { onChange } = {}) {
chipModeTarget = { panelState, id, onChange, chipEl };
syncChipModeStyleSelection(panelState, id);
syncChipModeColorSelection(panelState, id);
const dialog = chipEl.closest("dialog");
const showsParts = ORIGINAL_LANGUAGE_IDS.includes(id) && !dialog;
chipModeParts.hidden = !showsParts;
if (showsParts) syncChipModePartSelection(panelState);
const host = dialog ?? chipModePopupHome;
if (chipModePopup.parentElement !== host) host.append(chipModePopup);
if (chipColorPopup.parentElement !== host) host.append(chipColorPopup);
if (dialog) dialog.addEventListener("close", hideChipModePopup, { once: true });
chipModeAnchorRect = chipEl.getBoundingClientRect();
chipModePanelEl = chipEl.closest(".bible-panel") ?? dialog;
chipModePopup.hidden = false;
positionChipModePopup();
setChipColorGridOpen(false);
}
function hideChipModePopup() {
setChipColorGridOpen(false);
chipModePopup.hidden = true;
chipModeTarget = null;
chipModeAnchorRect = null;
chipModePanelEl = null;
}
function isChipModeOpener(target) {
if (!chipModeTarget || !(target instanceof Element)) return false;
const dots = target.closest(".chip-mode-toggle");
const chipEl = dots?.closest(".translation-chip");
if (!chipEl || chipEl.dataset.translation !== chipModeTarget.id) return false;
return (dots.closest(".bible-panel") ?? dots.closest("dialog")) === chipModePanelEl;
}
const CHIP_MODE_SETTLE_QUIET_FRAMES = 3;
const CHIP_MODE_SETTLE_MAX_FRAMES = 30;
function holdChipModeScrollClose() {
chipModeScrollCloseSuppressed += 1;
let scrolled = false;
let quietFrames = 0;
let frames = 0;
const noteScroll = () => {
scrolled = true;
};
document.addEventListener("scroll", noteScroll, true);
const settle = () => {
frames += 1;
quietFrames = scrolled ? 0 : quietFrames + 1;
scrolled = false;
if (quietFrames >= CHIP_MODE_SETTLE_QUIET_FRAMES || frames >= CHIP_MODE_SETTLE_MAX_FRAMES) {
document.removeEventListener("scroll", noteScroll, true);
chipModeScrollCloseSuppressed -= 1;
return;
}
requestAnimationFrame(settle);
};
requestAnimationFrame(settle);
}
function toggleChipModeStyle(style) {
if (!chipModeTarget) return;
const { panelState, id } = chipModeTarget;
toggleTranslationTextStyle(panelState, id, style);
syncChipModeStyleSelection(panelState, id);
applyChipModeChange();
}
function applyChipModeChange() {
const { panelState, onChange } = chipModeTarget;
if (onChange) {
onChange();
return;
}
saveState();
holdChipModeScrollClose();
renderPanelBody(panelState);
refreshTskCrossColumnTranslations(panelState);
}
function applyChipModeColor(color) {
if (!chipModeTarget) return;
const { panelState, id } = chipModeTarget;
setTranslationTextColor(panelState, id, color);
syncChipModeColorSelection(panelState, id);
applyChipModeChange();
}
function toggleChipModePart(part) {
if (!chipModeTarget) return;
const { panelState } = chipModeTarget;
toggleOriginalLanguagePart(panelState, part);
syncChipModePartSelection(panelState);
saveState();
holdChipModeScrollClose();
renderPanelBody(panelState);
}
function buildVerseNoteIcon(book, chapter, verse, text) {
const button = document.createElement("button");
button.type = "button";
button.className = "translation-note-marker verse-note-icon";
say(button, "aria-label", "View memo");
button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3,4 A1,1 0 0 1 4,3 H15 L21,9 V20 A1,1 0 0 1 20,21 H4 A1,1 0 0 1 3,20 Z"></path><path d="M15,3 V9 H21"></path><path d="M8 13h8M8 16.5h5"></path></svg>';
button.addEventListener("click", (event) => {
event.stopPropagation();
showNoteViewPopup(button, book, chapter, verse, text);
});
return button;
}
function finalizeVerseNoteIconPlacement(icon) {
const spacer = icon.classList.contains("verse-note-icon--inline") ? icon.nextSibling : null;
if (spacer?.nodeType === Node.TEXT_NODE && spacer.textContent === " ") spacer.remove();
icon.classList.remove("verse-note-icon--pending", "verse-note-icon--inline", "verse-note-icon--below");
icon.style.left = "";
icon.style.width = "";
icon.style.top = "";
const group = icon.closest(".verse-group");
const number = group?.querySelector(".verse-number");
if (!group || !number) return;
if (group.closest(".verse-numbers-hidden")) {
const start = group.querySelector(".translation-text, .translation-note-field, .interlinear-word-row");
if (start) {
icon.remove();
icon.classList.add("verse-note-icon--inline");
start.prepend(icon, " ");
return;
}
}
icon.remove();
const groupBox = group.getBoundingClientRect();
const groupTop = groupBox.top;
const groupHeight = groupBox.height;
const numberBox = number.getBoundingClientRect();
const numberStyle = getComputedStyle(number);
const numberBottom = numberBox.bottom - groupTop;
const digitsBottom = numberBox.top - groupTop + (Number.parseFloat(numberStyle.paddingTop) || 0)
+ (Number.parseFloat(numberStyle.lineHeight) || numberBox.height);
const field = group.querySelector(".translation-text, .translation-note-field");
const shownCount = group.querySelectorAll(":scope > .translation-line").length;
const sideBySide = group.closest(".bible-panel")?.dataset.verseLayout === "columns";
let placeInline = false;
if ((shownCount === 1 || sideBySide) && field) {
const lineHeight = Number.parseFloat(getComputedStyle(field).lineHeight) || 20;
const gapBelowNumber = groupHeight - digitsBottom;
placeInline = gapBelowNumber < lineHeight * 0.9;
}
const gap = number.classList.contains("verse-number--bookmarked") ? 2 : 4;
if (!placeInline) {
icon.classList.add("verse-note-icon--below");
group.append(icon);
if (field && numberBottom + gap + icon.getBoundingClientRect().height > groupHeight + 0.05) {
icon.remove();
icon.classList.remove("verse-note-icon--below");
placeInline = true;
}
}
if (placeInline) {
icon.classList.add("verse-note-icon--inline");
field.prepend(icon, " ");
return;
}
icon.style.left = `${number.offsetLeft}px`;
icon.style.width = `${number.offsetWidth}px`;
icon.style.top = `${numberBottom + gap}px`;
}
function showNoteViewPopup(anchorEl, book, chapter, verse, text) {
noteDeleteConfirm.setOpen(false);
noteViewTarget = { book, chapter, verse };
say(noteViewTitle, "text", "{}", [book, chapter, verse]);
noteViewBody.replaceChildren(
buildEditableNoteField(
noteKey(book, chapter, verse),
text,
() => {
for (const panel of state.panels) {
if (panelShowsChapter(panel, book, chapter)) renderPanelBody(panel);
}
},
{ autoWidth: true, maxWidth: () => Number.parseFloat(noteViewPopup.style.maxWidth) - 24 },
),
);
noteViewPanelEl = anchorEl.closest(".bible-panel");
noteViewAnchorRect = anchorEl.getBoundingClientRect();
noteViewPopup.hidden = false;
positionNoteViewPopup();
}
function hideNoteViewPopup() {
noteDeleteConfirm.setOpen(false);
noteViewPopup.hidden = true;
noteViewTarget = null;
noteViewAnchorRect = null;
noteViewPanelEl = null;
}
function removeNote() {
if (!noteViewTarget) return;
const { book, chapter, verse } = noteViewTarget;
delete state.notes[noteKey(book, chapter, verse)];
saveState();
hideNoteViewPopup();
for (const panel of state.panels) {
if (panelShowsChapter(panel, book, chapter)) renderPanelBody(panel);
}
}
function positionNoteViewPopup() {
if (!noteViewAnchorRect) return;
const bounds = noteViewPanelEl
? noteViewPanelEl.getBoundingClientRect()
: { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight, width: window.innerWidth, height: window.innerHeight };
const margin = 8;
noteViewPopup.style.maxWidth = `${Math.max(140, bounds.width - margin * 2)}px`;
noteViewBody.style.maxHeight = `${Math.max(60, bounds.height - 90)}px`;
const popupRect = noteViewPopup.getBoundingClientRect();
let left = noteViewAnchorRect.left;
let top = noteViewAnchorRect.bottom + 4;
left = Math.min(left, bounds.right - popupRect.width - margin);
left = Math.max(left, bounds.left + margin);
top = Math.min(top, bounds.bottom - popupRect.height - margin);
top = Math.max(top, bounds.top + margin);
noteViewPopup.style.left = `${left}px`;
noteViewPopup.style.top = `${top}px`;
}
function enterMovePicking(bookId, chapter, verse, closeSource) {
pendingMoveReference = { bookId, chapter, verse };
closeSource?.();
document.documentElement.classList.add("move-picking-active");
cancelMovePickingButton.hidden = false;
for (const elements of panelElements.values()) elements.moveOverlay.hidden = false;
}
function exitMovePicking() {
if (!pendingMoveReference) return;
pendingMoveReference = null;
document.documentElement.classList.remove("move-picking-active");
cancelMovePickingButton.hidden = true;
for (const elements of panelElements.values()) elements.moveOverlay.hidden = true;
}
function moveToPanel(targetPanelState, { added = false } = {}) {
if (!pendingMoveReference || !targetPanelState) return;
const { bookId, chapter, verse } = pendingMoveReference;
exitMovePicking();
setActivePanel(targetPanelState.id);
if (added) scrollPanelIntoViewIfOffScreen(targetPanelState);
else panelElements.get(targetPanelState.id)?.panel.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
goToPassage(targetPanelState, { book: bookId, chapter, verse }, { record: true });
}
function moveToNewPanel() {
if (!pendingMoveReference) return;
moveToPanel(addPanel({ suppressScroll: true, openBookPicker: false }), { added: true });
}
document.addEventListener("keydown", (event) => {
if (event.key === "Escape" && pendingMoveReference) exitMovePicking();
});
function linkGroupPartners(panelState) {
if (panelState.linkGroupId == null) return [];
return state.panels.filter((other) => other !== panelState && other.linkGroupId === panelState.linkGroupId);
}
const LINK_VISIBILITY_ARROWS = {
shown: { left: "M1 12 L7 12 M3 8.5 L7 12 L3 15.5", right: "M23 12 L17 12 M21 8.5 L17 12 L21 15.5" },
hidden: { left: "M7 12 L1 12 M5 8.5 L1 12 L5 15.5", right: "M17 12 L23 12 M19 8.5 L23 12 L19 15.5" },
};
const hidingLinkedPartners = new Set();
const LINK_VISIBILITY_SLIDE_OFFSET = 36;
const linkVisibilityAnimationTokens = new Map();
const linkVisibilityTargetHidden = new Map();
function isLinkedPanelLeftOut(panelState) {
const panel = panelElements.get(panelState.id)?.panel;
if (!panel) return false;
if (panel.classList.contains("panel-link-visibility-transition")) return true;
if (linkVisibilityTargetHidden.has(panelState.id)) return linkVisibilityTargetHidden.get(panelState.id);
return panel.hidden;
}
function nextLinkVisibilityAnimationToken(panelId) {
const token = (linkVisibilityAnimationTokens.get(panelId) ?? 0) + 1;
linkVisibilityAnimationTokens.set(panelId, token);
return token;
}
function reapplyPersistedPanelWidth(panel, panelState) {
if (!panelState.width) return;
const renderedWidth = desktopLikePanels()
? Math.min(panelState.width, maximumPanelWidth())
: panelState.width;
applyPanelWidth(panel, renderedWidth, mobileLayout.matches && !desktopLikePanels());
}
function syncPersistedPanelWidth(panel, panelState) {
if (!panelState.width) return;
const renderedWidth = desktopLikePanels()
? Math.min(panelState.width, maximumPanelWidth())
: panelState.width;
if (Math.abs(Number.parseFloat(panel.style.flexBasis) - renderedWidth) < 0.5) return;
reapplyPersistedPanelWidth(panel, panelState);
}
function finishLinkVisibilityTransition(panel) {
panel.classList.remove("panel-link-visibility-transition");
panel.style.removeProperty("flex-basis");
panel.style.removeProperty("width");
panel.style.removeProperty("margin-inline-end");
panel.style.removeProperty("opacity");
panel.style.removeProperty("transform");
if (!panelTrack.querySelector(".panel-link-visibility-transition")) {
panelTrack.classList.remove("link-visibility-changing");
}
scheduleLinkedScrollRefresh();
}
function animateLinkedPanelHide(panelState, offsetPx) {
const elements = panelElements.get(panelState.id);
if (!elements) return false;
const panel = elements.panel;
const width = panel.getBoundingClientRect().width;
if (!width) return false;
const gap = Number.parseFloat(getComputedStyle(panelTrack).columnGap) || 0;
const token = nextLinkVisibilityAnimationToken(panelState.id);
panel.style.setProperty("flex-basis", `${width}px`, "important");
panel.style.setProperty("width", `${width}px`, "important");
panel.style.marginInlineEnd = "0px";
panel.style.opacity = "1";
panel.style.transform = "translateX(0px)";
panelTrack.classList.add("link-visibility-changing");
panel.getBoundingClientRect();
panel.classList.add("panel-link-visibility-transition");
panel.style.setProperty("flex-basis", "0px", "important");
panel.style.setProperty("width", "0px", "important");
panel.style.marginInlineEnd = `${-gap}px`;
panel.style.opacity = "0";
panel.style.transform = `translateX(${offsetPx}px)`;
let finished = false;
const onTransitionEnd = (event) => {
if (event.target === panel && event.propertyName === "flex-basis") finish();
};
const finish = () => {
if (finished || linkVisibilityAnimationTokens.get(panelState.id) !== token) return;
finished = true;
panel.removeEventListener("transitionend", onTransitionEnd);
panel.hidden = true;
finishLinkVisibilityTransition(panel);
scheduleGroupRowHeightSync(panelState.linkGroupId);
};
panel.addEventListener("transitionend", onTransitionEnd);
window.setTimeout(finish, 460);
return true;
}
function animateLinkedPanelShow(panelState, offsetPx, alignToPanelId = null) {
const elements = panelElements.get(panelState.id);
if (!elements) return false;
const panel = elements.panel;
const gap = Number.parseFloat(getComputedStyle(panelTrack).columnGap) || 0;
panel.hidden = false;
const targetWidth = panelState.width
? (desktopLikePanels() ? Math.min(panelState.width, maximumPanelWidth()) : panelState.width)
: Number.parseFloat(getComputedStyle(panel).flexBasis) || 320;
const important = Boolean(panelState.width) && mobileLayout.matches && !desktopLikePanels();
const token = nextLinkVisibilityAnimationToken(panelState.id);
panel.style.setProperty("flex-basis", "0px", "important");
panel.style.setProperty("width", "0px", "important");
panel.style.marginInlineEnd = `${-gap}px`;
panel.style.opacity = "0";
panel.style.transform = `translateX(${offsetPx}px)`;
panelTrack.classList.add("link-visibility-changing");
panel.getBoundingClientRect();
panel.classList.add("panel-link-visibility-transition");
panel.style.setProperty("flex-basis", `${targetWidth}px`, "important");
panel.style.setProperty("width", `${targetWidth}px`, important ? "important" : "");
panel.style.marginInlineEnd = "0px";
panel.style.opacity = "1";
panel.style.transform = "translateX(0px)";
let finished = false;
const onTransitionEnd = (event) => {
if (event.target === panel && event.propertyName === "flex-basis") finish();
};
const finish = () => {
if (finished || linkVisibilityAnimationTokens.get(panelState.id) !== token) return;
finished = true;
panel.removeEventListener("transitionend", onTransitionEnd);
finishLinkVisibilityTransition(panel);
reapplyPersistedPanelWidth(panel, panelState);
if (alignToPanelId != null) pendingGroupScrollAlignment.set(panelState.linkGroupId, alignToPanelId);
scheduleGroupRowHeightSync(panelState.linkGroupId);
};
panel.addEventListener("transitionend", onTransitionEnd);
window.setTimeout(finish, 460);
return true;
}
function applyLinkedPartnersVisibility(groupId, { centerPanelId = null } = {}) {
if (groupId == null) return;
scheduleGroupRowHeightSync(groupId);
const members = state.panels.filter((panel) => panel.linkGroupId === groupId);
const hiding = members.some((panel) => hidingLinkedPartners.has(panel.id));
const centerIndex = centerPanelId == null ? -1 : state.panels.findIndex((panel) => panel.id === centerPanelId);
let activeInitiator = null;
let shownOnTheSpot = false;
for (const panel of members) {
const elements = panelElements.get(panel.id);
if (!elements) continue;
const isInitiator = hidingLinkedPartners.has(panel.id);
if (isInitiator) activeInitiator = panel;
const shouldHide = hiding && !isInitiator;
const wasHidden = linkVisibilityTargetHidden.has(panel.id)
? linkVisibilityTargetHidden.get(panel.id)
: elements.panel.hidden;
linkVisibilityTargetHidden.set(panel.id, shouldHide);
const stateChanged = shouldHide !== wasHidden;
if (stateChanged && centerIndex >= 0 && !reducedMotion.matches) {
const offsetPx = state.panels.indexOf(panel) < centerIndex ? LINK_VISIBILITY_SLIDE_OFFSET : -LINK_VISIBILITY_SLIDE_OFFSET;
const animated = shouldHide
? animateLinkedPanelHide(panel, offsetPx)
: animateLinkedPanelShow(panel, offsetPx, centerPanelId);
if (!animated) {
elements.panel.hidden = shouldHide;
if (!shouldHide) shownOnTheSpot = true;
}
} else if (stateChanged) {
elements.panel.hidden = shouldHide;
if (!shouldHide) shownOnTheSpot = true;
}
const arrows = isInitiator ? LINK_VISIBILITY_ARROWS.hidden : LINK_VISIBILITY_ARROWS.shown;
elements.linkVisibilityToggle.querySelector(".panel-link-visibility-arrow-left").setAttribute("d", arrows.left);
elements.linkVisibilityToggle.querySelector(".panel-link-visibility-arrow-right").setAttribute("d", arrows.right);
elements.linkVisibilityToggle.setAttribute("aria-pressed", String(isInitiator));
say(elements.linkVisibilityToggle, "aria-label", isInitiator ? "Show linked panels" : "Hide linked panels");
}
if (shownOnTheSpot && centerPanelId != null) pendingGroupScrollAlignment.set(groupId, centerPanelId);
if (hiding && activeInitiator) {
const activeMember = members.find((panel) => panel.id === activePanelId);
if (activeMember && !hidingLinkedPartners.has(activeMember.id)) setActivePanel(activeInitiator.id);
}
updatePanelMoveButtons();
syncPageFontSize();
}
function toggleLinkedPartnersVisibility(panelState) {
if (panelState.linkGroupId == null) return;
if (hidingLinkedPartners.has(panelState.id)) hidingLinkedPartners.delete(panelState.id);
else hidingLinkedPartners.add(panelState.id);
applyLinkedPartnersVisibility(panelState.linkGroupId, { centerPanelId: panelState.id });
}
function linkedHidingNeedsClearing(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return false;
return hidingLinkedPartners.has(panelState.id)
|| linkVisibilityTargetHidden.get(panelState.id) === true
|| elements.panel.hidden
|| elements.panel.classList.contains("panel-link-visibility-transition");
}
function clearLinkedPartnersHiding(panelState) {
const elements = panelElements.get(panelState.id);
if (elements) {
nextLinkVisibilityAnimationToken(panelState.id);
finishLinkVisibilityTransition(elements.panel);
elements.panel.hidden = false;
reapplyPersistedPanelWidth(elements.panel, panelState);
}
linkVisibilityTargetHidden.set(panelState.id, false);
hidingLinkedPartners.delete(panelState.id);
updatePanelMoveButtons();
syncPageFontSize();
}
const groupScrollSyncTarget = new Map();
function syncGroupScroll(sourcePanelState, scrollTop) {
for (const partner of linkGroupPartners(sourcePanelState)) {
const elements = panelElements.get(partner.id);
if (!elements) continue;
if (!panelShowsVerseText(partner)) continue;
groupScrollSyncTarget.set(partner.id, scrollTop);
elements.content.scrollTop = scrollTop;
}
}
const suppressedGroupScrollSyncCounts = new Map();
function isSuppressingGroupScrollSync(id) {
return (suppressedGroupScrollSyncCounts.get(id) ?? 0) > 0;
}
function beginSuppressingGroupScrollSync(id) {
suppressedGroupScrollSyncCounts.set(id, (suppressedGroupScrollSyncCounts.get(id) ?? 0) + 1);
const groupId = state.panels.find((panel) => panel.id === id)?.linkGroupId;
if (groupId != null) stopLinkedGlide(groupId);
}
function endSuppressingGroupScrollSync(id) {
const count = suppressedGroupScrollSyncCounts.get(id) ?? 0;
if (count <= 1) suppressedGroupScrollSyncCounts.delete(id);
else suppressedGroupScrollSyncCounts.set(id, count - 1);
}
const LINKED_GLIDE_X1 = 0.42;
const LINKED_GLIDE_X2 = 0.58;
const LINKED_GLIDE_KEY_MS = 150;
const LINKED_GLIDE_LINE_STEP = 40;
const LINKED_GLIDE_PAGE_FRACTION = 0.875;
const linkedGlides = new Map();
function bezierPoint(s, p1, p2) {
const u = 1 - s;
return 3 * u * u * s * p1 + 3 * u * s * s * p2 + s * s * s;
}
function bezierSlope(s, p1, p2) {
const u = 1 - s;
return 3 * u * u * p1 + 6 * u * s * (p2 - p1) + 3 * s * s * (1 - p2);
}
function bezierParameterAt(progress, x1, x2) {
let s = progress;
for (let i = 0; i < 8; i += 1) {
const error = bezierPoint(s, x1, x2) - progress;
if (Math.abs(error) < 1e-7) return s;
const slope = bezierSlope(s, x1, x2);
if (Math.abs(slope) < 1e-6) break;
s = Math.min(1, Math.max(0, s - error / slope));
}
let low = 0;
let high = 1;
s = progress;
for (let i = 0; i < 48; i += 1) {
const value = bezierPoint(s, x1, x2);
if (Math.abs(value - progress) < 1e-7) break;
if (value > progress) high = s;
else low = s;
s = (low + high) / 2;
}
return s;
}
function sampleLinkedGlide(glide, now) {
const elapsed = now - glide.start;
if (elapsed >= glide.duration) return { position: glide.to, velocity: 0, done: true };
const s = bezierParameterAt(Math.max(0, elapsed) / glide.duration, LINKED_GLIDE_X1, LINKED_GLIDE_X2);
const distance = glide.to - glide.from;
const slope = bezierSlope(s, glide.y1, 1) / bezierSlope(s, LINKED_GLIDE_X1, LINKED_GLIDE_X2);
return {
position: glide.from + distance * bezierPoint(s, glide.y1, 1),
velocity: (slope * distance) / glide.duration,
done: false,
};
}
function wheelGlideDuration(distance) {
return (Math.min(12, Math.max(6, 14 - Math.abs(distance) / 60)) * 1000) / 60;
}
function linkedGlideMembers(groupId) {
return state.panels.filter((panel) => (
panel.linkGroupId === groupId
&& panelShowsVerseText(panel)
&& !isLinkedPanelLeftOut(panel)
&& panelElements.has(panel.id)
));
}
function linkedScrollTakeover(panelState) {
if (panelState.linkGroupId == null || !panelShowsVerseText(panelState)) return false;
if (isLinkedPanelLeftOut(panelState)) return false;
return linkedGlideMembers(panelState.linkGroupId).length > 1;
}
function linkedGlideApplies(panelState) {
return linkedScrollTakeover(panelState) && !isSuppressingGroupScrollSync(panelState.id);
}
function isLinkedGlideActive(panelState) {
return panelState.linkGroupId != null && linkedGlides.has(panelState.linkGroupId);
}
function putLinkedGroupAt(groupId, position, sourcePanelId = null) {
for (const panel of linkedGlideMembers(groupId)) {
panelElements.get(panel.id).content.scrollTo({ top: position, behavior: "instant" });
if (panel.id !== sourcePanelId) mirrorScrollProxy(panel);
}
}
function startLinkedMotion(groupId, motion) {
const previous = linkedGlides.get(groupId);
if (previous) cancelAnimationFrame(previous.frame);
motion.groupId = groupId;
motion.finished = false;
motion.lastTop ??= null;
motion.velocity ??= 0;
linkedGlides.set(groupId, motion);
motion.frame = requestAnimationFrame(() => stepLinkedGlide(motion));
return motion;
}
function stepLinkedGlide(motion) {
motion.frame = 0;
if (linkedGlides.get(motion.groupId) !== motion) return;
if (motion.finished) {
linkedGlides.delete(motion.groupId);
if (motion.kind === "fling") touchFlingBoost.current = 0;
return;
}
if (motion.kind === "hold") {
motion.finished = true;
motion.frame = requestAnimationFrame(() => stepLinkedGlide(motion));
return;
}
const { reference } = motion;
const members = linkedGlideMembers(motion.groupId);
if (
!reference.isConnected
|| reference.offsetParent === null
|| !members.some((panel) => panelElements.get(panel.id).content === reference)
) {
linkedGlides.delete(motion.groupId);
return;
}
if (motion.lastTop != null) {
const drift = reference.scrollTop - motion.lastTop;
if (Math.abs(drift) > 1) motion.shift(drift);
}
const { position, velocity, done } = motion.sample(performance.now());
const max = Math.max(0, reference.scrollHeight - reference.clientHeight);
const clamped = Math.min(max, Math.max(0, position));
putLinkedGroupAt(motion.groupId, clamped);
motion.lastTop = reference.scrollTop;
motion.velocity = velocity;
if (done || (motion.kind === "fling" && clamped !== position)) motion.finished = true;
motion.frame = requestAnimationFrame(() => stepLinkedGlide(motion));
}
function glideLinkedGroup(panelState, content, target, durationFor) {
const groupId = panelState.linkGroupId;
const max = Math.max(0, content.scrollHeight - content.clientHeight);
const to = Math.min(max, Math.max(0, target));
const now = performance.now();
const current = linkedGlides.get(groupId);
let glide = current?.kind === "glide" ? current : null;
const { position, velocity } = glide
? sampleLinkedGlide(glide, now)
: { position: content.scrollTop, velocity: 0 };
const distance = to - position;
let duration = Math.abs(distance) < 0.5 || reducedMotion.matches ? 0 : durationFor(distance);
if (duration > 0 && Math.abs(velocity) > 1e-5) {
const bound = (distance / velocity) * 2.5;
if (bound > 0) duration = Math.min(duration, bound);
}
const slope = duration > 0 ? Math.max(-1000, Math.min(1000, (velocity * duration) / distance)) : 0;
if (!glide) {
glide = startLinkedMotion(groupId, {
kind: "glide",
sample(now) {
return sampleLinkedGlide(this, now);
},
shift(delta) {
this.from += delta;
this.to += delta;
},
});
}
Object.assign(glide, { reference: content, from: position, to, start: now, duration, y1: LINKED_GLIDE_X1 * slope, finished: false });
if (!glide.frame) glide.frame = requestAnimationFrame(() => stepLinkedGlide(glide));
resetTouchFlingBoost();
}
function linkedGlideBase(panelState, content) {
const motion = linkedGlides.get(panelState.linkGroupId);
return motion?.kind === "glide" ? motion.to : content.scrollTop;
}
function wheelScrollsInnerElement(target, content, deltaY) {
for (let el = target instanceof Element ? target : null; el && el !== content; el = el.parentElement) {
if (el.scrollHeight <= el.clientHeight + 1) continue;
const overflowY = getComputedStyle(el).overflowY;
if (overflowY !== "auto" && overflowY !== "scroll") continue;
if (deltaY > 0 ? el.scrollTop < el.scrollHeight - el.clientHeight - 1 : el.scrollTop > 0) return true;
}
return false;
}
function handleLinkedPanelWheel(panelState, content, event, overScrollbar = false) {
if (event.ctrlKey || !event.cancelable || !linkedGlideApplies(panelState)) return;
const mode = event.deltaMode;
if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
if (!overScrollbar && wheelScrollsInnerElement(event.target, content, event.deltaY)) return;
const unit = mode === 1
? LINKED_GLIDE_LINE_STEP
: mode === 2
? content.clientHeight * LINKED_GLIDE_PAGE_FRACTION
: 1;
const ticks = event.wheelDeltaY;
const notch = mode !== 0 || (Number.isFinite(ticks) && ticks !== 0 && ticks % 120 === 0);
event.preventDefault();
glideLinkedGroup(
panelState,
content,
linkedGlideBase(panelState, content) + event.deltaY * unit,
notch ? wheelGlideDuration : () => 0,
);
}
function handleLinkedPanelKey(panelState, content, event) {
if (event.target !== content || event.defaultPrevented) return;
if (event.altKey || event.ctrlKey || event.metaKey) return;
if (!linkedGlideApplies(panelState)) return;
const base = linkedGlideBase(panelState, content);
const page = content.clientHeight * LINKED_GLIDE_PAGE_FRACTION;
let target = null;
if (event.key === "ArrowDown" && !event.shiftKey) target = base + LINKED_GLIDE_LINE_STEP;
else if (event.key === "ArrowUp" && !event.shiftKey) target = base - LINKED_GLIDE_LINE_STEP;
else if (event.key === "PageDown") target = base + page;
else if (event.key === "PageUp") target = base - page;
else if (event.key === " ") target = event.shiftKey ? base - page : base + page;
else if (event.key === "Home") target = 0;
else if (event.key === "End") target = content.scrollHeight;
if (target == null) return;
event.preventDefault();
glideLinkedGroup(panelState, content, target, () => LINKED_GLIDE_KEY_MS);
}
function stopLinkedGlide(groupId) {
const glide = linkedGlides.get(groupId);
if (!glide) return;
cancelAnimationFrame(glide.frame);
linkedGlides.delete(groupId);
}
const motionsStoppedByPress = new Map();
document.addEventListener("pointerdown", (event) => {
motionsStoppedByPress.clear();
for (const [groupId, motion] of [...linkedGlides]) {
if (motion.kind === "follow") continue;
if (motion.kind === "fling" && !motion.finished) {
motionsStoppedByPress.set(groupId, { kind: "fling", timeStamp: event.timeStamp });
noteBoostFlingCancel(event.timeStamp);
}
stopLinkedGlide(groupId);
}
}, true);
function mirrorScrollProxy(panelState) {
const elements = panelElements.get(panelState.id);
const proxy = elements?.scrollProxy;
if (!proxy || proxy.hidden) return;
const { content } = elements;
const height = content.scrollHeight;
if (elements.scrollProxyHeight !== height) {
elements.scrollProxySpacer.style.height = `${height}px`;
elements.scrollProxyHeight = height;
}
if (elements.scrollProxyPressed) return;
const top = content.scrollTop;
if (Math.abs(proxy.scrollTop - top) >= 0.5) proxy.scrollTop = top;
elements.scrollProxyTop = proxy.scrollTop;
}
function refreshLinkedScrollTakeover(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements?.scrollProxy) return;
const { content, scrollProxy } = elements;
const takeover = linkedScrollTakeover(panelState);
content.classList.toggle("linked-touch-scroll", takeover);
const gutter = takeover && content.offsetParent !== null ? content.offsetWidth - content.clientWidth : 0;
if (gutter <= 0) {
if (!scrollProxy.hidden) scrollProxy.hidden = true;
content.classList.remove("scrollbar-proxied");
return;
}
const width = `${gutter}px`;
if (scrollProxy.style.width !== width) scrollProxy.style.width = width;
if (scrollProxy.hidden) scrollProxy.hidden = false;
content.classList.add("scrollbar-proxied");
mirrorScrollProxy(panelState);
}
let linkedScrollRefreshFrame = 0;
function scheduleLinkedScrollRefresh() {
if (linkedScrollRefreshFrame) return;
linkedScrollRefreshFrame = requestAnimationFrame(() => {
linkedScrollRefreshFrame = 0;
for (const panel of state.panels) refreshLinkedScrollTakeover(panel);
});
}
function scrollLinkedGroupFromProxy(panelState, top) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
if (!linkedGlideApplies(panelState)) {
elements.content.scrollTop = top;
return;
}
const groupId = panelState.linkGroupId;
resetTouchFlingBoost();
startLinkedMotion(groupId, { kind: "hold", reference: elements.content, sample: null, shift() {} });
putLinkedGroupAt(groupId, top, panelState.id);
}
const TOUCH_SCROLL_PLATFORM = (() => {
const agent = navigator.userAgent;
if (/Android/i.test(agent)) return "android";
if (/iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) return "ios";
if (/CrOS/.test(agent)) return "chromeos";
return "desktop";
})();
const TOUCH_SCROLL_CONFIG = {
android: { slop: 8, minFling: 50, maxFling: 8000, restricted: false },
ios: { slop: 10, minFling: 30, maxFling: 17000, restricted: false },
chromeos: { slop: 6, minFling: 30, maxFling: 17000, restricted: true },
desktop: { slop: 15, minFling: 30, maxFling: 17000, restricted: true },
}[TOUCH_SCROLL_PLATFORM];
const TOUCH_LAYOUT_SLOP = 8;
const TOUCH_LONG_PRESS_MS = 500;
function estimateTouchVelocity(samples, restricted) {
const newest = samples[samples.length - 1];
if (!newest) return 0;
const points = [];
let first = newest;
for (let i = samples.length - 1; i >= 0 && points.length < 20; i -= 1) {
first = samples[i];
const age = newest.time - samples[i].time;
if (age > 100) break;
points.push({ t: -age / 1000, y: samples[i].y });
}
const degree = Math.min(2, points.length - 1);
if (degree < 1) return 0;
const velocity = leastSquaresSlope(points, degree);
if (velocity == null) return 0;
if (restricted && velocity * (newest.y - first.y) < 0) return 0;
return velocity;
}
function leastSquaresSlope(points, degree) {
const n = degree + 1;
const matrix = Array.from({ length: n }, () => new Array(n).fill(0));
const vector = new Array(n).fill(0);
for (const { t, y } of points) {
const powers = [1, t, t * t];
for (let row = 0; row < n; row += 1) {
vector[row] += powers[row] * y;
for (let column = 0; column < n; column += 1) matrix[row][column] += powers[row] * powers[column];
}
}
for (let column = 0; column < n; column += 1) {
let pivot = column;
for (let row = column + 1; row < n; row += 1) {
if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column])) pivot = row;
}
if (Math.abs(matrix[pivot][column]) < 1e-12) return null;
[matrix[column], matrix[pivot]] = [matrix[pivot], matrix[column]];
[vector[column], vector[pivot]] = [vector[pivot], vector[column]];
for (let row = column + 1; row < n; row += 1) {
const factor = matrix[row][column] / matrix[column][column];
for (let k = column; k < n; k += 1) matrix[row][k] -= factor * matrix[column][k];
vector[row] -= factor * vector[column];
}
}
const coefficients = new Array(n).fill(0);
for (let row = n - 1; row >= 0; row -= 1) {
let sum = vector[row];
for (let k = row + 1; k < n; k += 1) sum -= matrix[row][k] * coefficients[k];
coefficients[row] = sum / matrix[row][row];
}
return coefficients[1];
}
const touchFlingBoost = { start: 0, current: 0, cutoff: 0, lastScroll: 0 };
function resetTouchFlingBoost() {
touchFlingBoost.start = 0;
touchFlingBoost.current = 0;
touchFlingBoost.cutoff = 0;
touchFlingBoost.lastScroll = 0;
}
function boostChanceExpired(time) {
if (!touchFlingBoost.start) return true;
if (touchFlingBoost.cutoff && time > touchFlingBoost.cutoff) {
resetTouchFlingBoost();
return true;
}
return false;
}
function noteBoostFlingCancel(time) {
if (boostChanceExpired(time)) return;
touchFlingBoost.lastScroll = 0;
touchFlingBoost.cutoff = time + 50;
}
function noteBoostScrollBegin(time) {
if (boostChanceExpired(time)) return;
touchFlingBoost.cutoff = time + 50;
}
function noteBoostScrollUpdate(delta, time) {
if (boostChanceExpired(time) || !touchFlingBoost.cutoff) return;
if (touchFlingBoost.start * delta <= 0) {
resetTouchFlingBoost();
return;
}
if (touchFlingBoost.lastScroll) {
const seconds = (time - touchFlingBoost.lastScroll) / 1000;
if (seconds >= 0.001 && Math.abs(delta / seconds) < 150) {
resetTouchFlingBoost();
return;
}
}
touchFlingBoost.lastScroll = time;
touchFlingBoost.cutoff = time + 50;
}
function boostTouchFlingVelocity(velocity, time) {
const boost = touchFlingBoost;
let result = velocity;
if (
boost.start && boost.cutoff && time <= boost.cutoff
&& boost.start * velocity > 0
&& Math.abs(boost.current) >= 350 && Math.abs(velocity) >= 350
) {
result += boost.start;
}
resetTouchFlingBoost();
boost.start = result;
boost.current = result;
return result;
}
function createTouchFlingCurve(velocity, boostMultiplier) {
if (TOUCH_SCROLL_PLATFORM === "android") return mobileFlingCurve(velocity);
if (TOUCH_SCROLL_PLATFORM === "ios") return decelerationFlingCurve(velocity);
if (TOUCH_SCROLL_PLATFORM === "chromeos") return legacyFlingCurve(velocity);
return physicsFlingCurve(velocity, boostMultiplier);
}
const MOBILE_FLING_FRICTION = 0.015;
const MOBILE_FLING_TUNING = 9.80665 * 39.37 * 160 * 0.84;
const MOBILE_FLING_DECELERATION_RATE = 2.3582018;
const MOBILE_FLING_INFLEXION = 0.35;
let mobileFlingSpline = null;
function buildMobileFlingSpline() {
const startTension = 0.5;
const endTension = 1;
const p1 = startTension * MOBILE_FLING_INFLEXION;
const p2 = 1 - endTension * (1 - MOBILE_FLING_INFLEXION);
const positions = new Float64Array(101);
let xMin = 0;
for (let i = 0; i < 100; i += 1) {
const alpha = i / 100;
let xMax = 1;
let x;
let coefficient;
for (;;) {
x = xMin + (xMax - xMin) / 2;
coefficient = 3 * x * (1 - x);
const tx = coefficient * ((1 - x) * p1 + x * p2) + x * x * x;
if (Math.abs(tx - alpha) < 1e-5) break;
if (tx > alpha) xMax = x;
else xMin = x;
}
positions[i] = coefficient * ((1 - x) * startTension + x) + x * x * x;
}
positions[100] = 1;
return positions;
}
function mobileFlingCurve(velocity) {
mobileFlingSpline ??= buildMobileFlingSpline();
const spline = mobileFlingSpline;
const l = Math.log((MOBILE_FLING_INFLEXION * Math.abs(velocity)) / (MOBILE_FLING_FRICTION * MOBILE_FLING_TUNING));
const duration = Math.exp(l / (MOBILE_FLING_DECELERATION_RATE - 1)) * 1000;
const distance = Math.sign(velocity) * MOBILE_FLING_FRICTION * MOBILE_FLING_TUNING
* Math.exp((MOBILE_FLING_DECELERATION_RATE / (MOBILE_FLING_DECELERATION_RATE - 1)) * l);
return (elapsed) => {
if (elapsed >= duration) return { offset: distance, velocity: 0, done: true };
const u = elapsed / duration;
const index = Math.floor(100 * u);
let distanceCoefficient = 1;
let velocityCoefficient = 0;
if (index < 100) {
velocityCoefficient = (spline[index + 1] - spline[index]) * 100;
distanceCoefficient = spline[index] + (u - index / 100) * velocityCoefficient;
}
const offset = distanceCoefficient * distance;
return {
offset,
velocity: (velocityCoefficient * distance) / duration,
done: Math.abs(offset - distance) < 0.1,
};
};
}
const IOS_DECELERATION_RATE = 0.998;
function decelerationFlingCurve(velocity) {
const initial = velocity / 1000;
const k = Math.log(IOS_DECELERATION_RATE);
return (elapsed) => {
const factor = IOS_DECELERATION_RATE ** elapsed;
const speed = initial * factor;
return { offset: (initial * (factor - 1)) / k, velocity: speed, done: Math.abs(speed / k) < 0.5 };
};
}
const FLING_CURVE_ALPHA = -5707.62;
const FLING_CURVE_BETA = 172;
const FLING_CURVE_GAMMA = 3.7;
function legacyFlingCurve(velocity) {
const positionAt = (t) => FLING_CURVE_ALPHA * Math.exp(-FLING_CURVE_GAMMA * t) - FLING_CURVE_BETA * t - FLING_CURVE_ALPHA;
const speedAt = (t) => -FLING_CURVE_ALPHA * FLING_CURVE_GAMMA * Math.exp(-FLING_CURVE_GAMMA * t) - FLING_CURVE_BETA;
const timeAt = (speed) => -Math.log((speed + FLING_CURVE_BETA) / (-FLING_CURVE_ALPHA * FLING_CURVE_GAMMA)) / FLING_CURVE_GAMMA;
const end = timeAt(0);
const startSpeed = Math.min(Math.abs(velocity), speedAt(0));
const ratio = velocity / startSpeed;
const timeOffset = timeAt(startSpeed);
const positionOffset = positionAt(timeOffset);
return (elapsed) => {
const t = elapsed / 1000 + timeOffset;
if (t >= end) return { offset: ratio * (positionAt(end) - positionOffset), velocity: 0, done: true };
return { offset: ratio * (positionAt(t) - positionOffset), velocity: (ratio * speedAt(t)) / 1000, done: false };
};
}
const TOUCH_SCREEN_PPI_PER_DEVICE_PIXEL = 120;
function physicsFlingCurve(velocity, boostMultiplier) {
const deceleration = TOUCH_SCREEN_PPI_PER_DEVICE_PIXEL * (window.devicePixelRatio || 1) * 2.7559e-5;
const speed = Math.abs(velocity) / 1000;
const brake = speed / deceleration;
const bound = Math.floor(window.innerHeight * boostMultiplier * 3);
const distance = Math.sign(velocity) * Math.min(bound, (speed - deceleration * brake * 0.5) * brake);
const duration = Math.min(2, Math.abs(velocity) / 2300) * 1000;
const slope = Math.abs((velocity * (duration / 1000)) / distance);
let p1x = 0.2;
let p1y = 1;
if (slope * p1x < 1) p1y = p1x * slope;
else p1x = p1y / slope;
const p2x = 0.55;
const p2y = 1;
return (elapsed) => {
const x = elapsed / duration;
if (x >= 1) return { offset: distance, velocity: 0, done: true };
const s = bezierParameterAt(x, p1x, p2x);
return {
offset: distance * bezierPoint(s, p1y, p2y),
velocity: (bezierSlope(s, p1y, p2y) / bezierSlope(s, p1x, p2x)) * (distance / duration),
done: false,
};
};
}
function touchStartsInInnerScroller(target, content) {
for (let el = target instanceof Element ? target : null; el && el !== content; el = el.parentElement) {
if (el.matches("input, textarea, select")) return true;
if (el.scrollHeight <= el.clientHeight + 1) continue;
const overflowY = getComputedStyle(el).overflowY;
if (overflowY === "auto" || overflowY === "scroll") return true;
}
return false;
}
function setupLinkedTouchScroll(panelState, content) {
let gesture = null;
let swallowClickBefore = 0;
content.addEventListener("click", (event) => {
if (event.timeStamp > swallowClickBefore) return;
swallowClickBefore = 0;
event.preventDefault();
event.stopImmediatePropagation();
}, true);
const record = (event) => {
const list = typeof event.getCoalescedEvents === "function" ? event.getCoalescedEvents() : [];
for (const sample of list.length ? list : [event]) {
const last = gesture.samples[gesture.samples.length - 1];
if (last && sample.timeStamp - last.time >= 40) gesture.samples.length = 0;
gesture.samples.push({ time: sample.timeStamp, y: sample.clientY });
if (gesture.samples.length > 20) gesture.samples.shift();
}
};
const follow = (delta, time) => {
const motion = gesture.motion;
const max = Math.max(0, content.scrollHeight - content.clientHeight);
motion.target = Math.min(max, Math.max(0, motion.target + delta));
if (delta) noteBoostScrollUpdate(delta, time);
};
const startDrag = (event, dx, dy) => {
const distance = Math.hypot(dx, dy);
gesture.motion = startLinkedMotion(panelState.linkGroupId, {
kind: "follow",
reference: content,
target: content.scrollTop,
released: false,
sample() {
return { position: this.target, velocity: 0, done: this.released };
},
shift(delta) {
this.target += delta;
},
});
try {
content.setPointerCapture(gesture.pointerId);
} catch {
}
gesture.lastY = event.clientY;
noteBoostScrollBegin(event.timeStamp);
follow(-dy * (Math.max(0, distance - gesture.slop) / distance), event.timeStamp);
};
const release = (ended, event) => {
const { motion, samples } = ended;
if (linkedGlides.get(panelState.linkGroupId) !== motion) return;
const last = samples[samples.length - 1];
let fingerVelocity = last && event.timeStamp - last.time < 80
? estimateTouchVelocity(samples, TOUCH_SCROLL_CONFIG.restricted)
: 0;
fingerVelocity = Math.max(-TOUCH_SCROLL_CONFIG.maxFling, Math.min(TOUCH_SCROLL_CONFIG.maxFling, fingerVelocity));
if (Math.abs(fingerVelocity) <= TOUCH_SCROLL_CONFIG.minFling) {
motion.released = true;
return;
}
const raw = -fingerVelocity;
const velocity = boostTouchFlingVelocity(raw, event.timeStamp);
const curve = createTouchFlingCurve(velocity, Math.abs(velocity / raw));
const now = performance.now();
const released = now - Math.min(20, Math.max(0, now - event.timeStamp));
startLinkedMotion(panelState.linkGroupId, {
kind: "fling",
reference: content,
from: motion.target,
lastTop: motion.lastTop,
sample(now) {
const course = curve(Math.max(0, now - released));
if (touchFlingBoost.start) touchFlingBoost.current = course.velocity * 1000;
return { position: this.from + course.offset, velocity: course.velocity, done: course.done };
},
shift(delta) {
this.from += delta;
},
});
};
const drop = () => {
if (gesture?.motion && linkedGlides.get(panelState.linkGroupId) === gesture.motion) {
gesture.motion.released = true;
}
gesture = null;
};
content.addEventListener("pointerdown", (event) => {
swallowClickBefore = 0;
if (event.pointerType === "mouse") return;
if (!event.isPrimary) {
drop();
return;
}
gesture = null;
if (!content.classList.contains("linked-touch-scroll") || !linkedScrollTakeover(panelState)) return;
if (touchStartsInInnerScroller(event.target, content)) return;
const stopped = motionsStoppedByPress.get(panelState.linkGroupId);
gesture = {
pointerId: event.pointerId,
startX: event.clientX,
startY: event.clientY,
startTime: event.timeStamp,
lastY: event.clientY,
samples: [{ time: event.timeStamp, y: event.clientY }],
slop: mobileLayout.matches ? TOUCH_LAYOUT_SLOP : TOUCH_SCROLL_CONFIG.slop,
stoppedFling: stopped?.kind === "fling" && stopped.timeStamp === event.timeStamp,
motion: null,
ignored: false,
};
});
content.addEventListener("pointermove", (event) => {
if (!gesture || event.pointerId !== gesture.pointerId || gesture.ignored) return;
record(event);
if (!gesture.motion) {
const dx = event.clientX - gesture.startX;
const dy = event.clientY - gesture.startY;
const crossed = mobileLayout.matches
? Math.max(Math.abs(dx), Math.abs(dy)) >= gesture.slop
: Math.hypot(dx, dy) > gesture.slop;
if (!crossed) return;
if (
Math.abs(dx) > Math.abs(dy)
|| event.timeStamp - gesture.startTime >= TOUCH_LONG_PRESS_MS
|| !linkedScrollTakeover(panelState)
) {
gesture.ignored = true;
return;
}
startDrag(event, dx, dy);
return;
}
if (linkedGlides.get(panelState.linkGroupId) !== gesture.motion) {
gesture.ignored = true;
return;
}
const delta = gesture.lastY - event.clientY;
gesture.lastY = event.clientY;
follow(delta, event.timeStamp);
});
content.addEventListener("pointerup", (event) => {
if (!gesture || event.pointerId !== gesture.pointerId) return;
const ended = gesture;
gesture = null;
if (ended.motion) {
if (!ended.ignored) release(ended, event);
swallowClickBefore = event.timeStamp + 400;
} else if (ended.stoppedFling && event.timeStamp - ended.startTime < TOUCH_LONG_PRESS_MS) {
swallowClickBefore = event.timeStamp + 400;
}
});
for (const type of ["pointercancel", "lostpointercapture"]) {
content.addEventListener(type, (event) => {
if (!gesture || event.pointerId !== gesture.pointerId) return;
if (type === "lostpointercapture" && event.target !== content) return;
drop();
});
}
}
function equalizeGroupRowHeights(groupId) {
if (groupId == null) return;
const members = state.panels.filter((panel) => panel.linkGroupId === groupId);
if (members.length < 2) return;
const showing = members.filter((panel) => !isLinkedPanelLeftOut(panel));
const rowSets = [];
for (const panelState of showing) {
const elements = panelElements.get(panelState.id);
if (!elements) continue;
rowSets.push(elements.content.querySelectorAll(".verse-group[data-verse]"));
}
for (const rows of rowSets) {
for (const row of rows) row.style.removeProperty("min-height");
}
if (showing.length < 2) return;
const maxHeightByVerse = new Map();
for (const rows of rowSets) {
for (const row of rows) {
const verse = row.dataset.verse;
const height = row.getBoundingClientRect().height;
if (!maxHeightByVerse.has(verse) || height > maxHeightByVerse.get(verse)) {
maxHeightByVerse.set(verse, height);
}
}
}
for (const panelState of showing) {
const frozen = panelState.frozenRowHeights;
if (!panelState.activeStudyTool || !frozen || frozen.book !== panelState.book || frozen.chapter !== panelState.chapter) {
continue;
}
for (const [verse, height] of Object.entries(frozen.heights)) {
if (!maxHeightByVerse.has(verse) || height > maxHeightByVerse.get(verse)) {
maxHeightByVerse.set(verse, height);
}
}
}
for (const rows of rowSets) {
for (const row of rows) {
const max = maxHeightByVerse.get(row.dataset.verse);
if (max) row.style.minHeight = `${max}px`;
}
}
}
function equalizeGroupHeaderHeights(groupId) {
if (groupId == null) return;
const members = state.panels.filter((panel) => panel.linkGroupId === groupId);
if (members.length < 2) return;
const showing = members.filter((panel) => !isLinkedPanelLeftOut(panel));
const rows = [];
for (const panelState of showing) {
const row = panelElements.get(panelState.id)?.panel.querySelector(".panel-translation-controls");
if (row) rows.push(row);
}
for (const row of rows) row.style.removeProperty("min-height");
if (showing.length < 2) return;
let max = 0;
for (const row of rows) {
const height = row.getBoundingClientRect().height;
if (height > max) max = height;
}
for (const row of rows) row.style.minHeight = `${max}px`;
}
function clearPanelRowHeightOverrides(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
for (const row of elements.content.querySelectorAll(".verse-group[data-verse]")) {
row.style.removeProperty("min-height");
}
elements.panel.querySelector(".panel-translation-controls")?.style.removeProperty("min-height");
}
function refinalizeGroupNoteIcons(groupId) {
for (const panel of state.panels) {
if (panel.linkGroupId !== groupId) continue;
const elements = panelElements.get(panel.id);
if (!elements) continue;
for (const icon of elements.content.querySelectorAll(".verse-note-icon")) {
finalizeVerseNoteIconPlacement(icon);
}
}
}
const pendingGroupRowHeightSync = new Set();
function scheduleGroupRowHeightSync(groupId) {
if (groupId == null || pendingGroupRowHeightSync.has(groupId)) return;
pendingGroupRowHeightSync.add(groupId);
requestAnimationFrame(() => {
pendingGroupRowHeightSync.delete(groupId);
const anchors = [];
for (const panel of state.panels) {
if (panel.linkGroupId !== groupId || isLinkedPanelLeftOut(panel)) continue;
const elements = panelElements.get(panel.id);
if (!elements) continue;
anchors.push({ panel, content: elements.content, anchor: captureVerseAnchor(elements.content, panel) });
}
equalizeGroupHeaderHeights(groupId);
equalizeGroupRowHeights(groupId);
refinalizeGroupNoteIcons(groupId);
for (const { panel, content, anchor } of anchors) restoreVerseAnchor(content, anchor, panel);
const alignTo = pendingGroupScrollAlignment.get(groupId);
if (alignTo != null) {
pendingGroupScrollAlignment.delete(groupId);
alignGroupScroll(groupId, alignTo);
}
for (const panel of state.panels) {
if (panel.linkGroupId === groupId) refreshLinkedScrollTakeover(panel);
}
});
}
const pendingGroupScrollAlignment = new Map();
function alignGroupScroll(groupId, preferredPanelId) {
const candidates = state.panels.filter((panel) => (
panel.linkGroupId === groupId && panelShowsVerseText(panel) && !isLinkedPanelLeftOut(panel)
));
const source = candidates.find((panel) => panel.id === preferredPanelId) ?? candidates[0];
const content = source ? panelElements.get(source.id)?.content : null;
if (!content || content.offsetParent === null) return;
syncGroupScroll(source, content.scrollTop);
const place = source.heldPlace;
for (const panel of candidates) {
if (panel === source || !place) continue;
const box = panelElements.get(panel.id)?.content;
const row = box?.querySelector(`.verse-group[data-verse="${place.verse}"]`);
if (row) holdPlace(panel, place, row.getBoundingClientRect().top - box.getBoundingClientRect().top);
}
}
function updateLinkModeControls(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
const active = panelState.linkGroupId != null;
elements.linkModeToggle.classList.toggle("selected", active);
elements.linkModeToggle.setAttribute("aria-pressed", String(active));
elements.linkModeToggle.disabled = phonePortraitLayout.matches
|| (!active && (isFlowing(panelState) || panelState.pageMode || isPanelFullscreen(panelState)));
elements.linkVisibilityControl.hidden = !active;
if (!active) {
if (linkedHidingNeedsClearing(panelState)) clearLinkedPartnersHiding(panelState);
else syncPersistedPanelWidth(elements.panel, panelState);
}
scheduleLinkedScrollRefresh();
}
function toggleLinkMode(panelState) {
if (panelState.linkGroupId != null) unlinkPanel(panelState);
else enterLinkPicking(panelState);
}
function updateTranslationNameToggleControls(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
const shown = Boolean(panelState.translationNamesShown);
elements.translationNameToggle.classList.toggle("selected", shown);
elements.translationNameToggle.setAttribute("aria-pressed", String(shown));
}
function toggleTranslationNamesShown(panelState) {
panelState.translationNamesShown = !panelState.translationNamesShown;
updateTranslationNameToggleControls(panelState);
saveState();
renderPanelBody(panelState);
}
function updatePanelVerseLayoutControls(panelState) {
const elements = panelElements.get(panelState.id);
if (!elements) return;
const columns = panelState.verseLayout === "columns";
elements.verseLayoutStacked.classList.toggle("selected", !columns);
elements.verseLayoutColumns.classList.toggle("selected", columns);
elements.verseLayoutStacked.setAttribute("aria-pressed", String(!columns));
elements.verseLayoutColumns.setAttribute("aria-pressed", String(columns));
elements.panel.dataset.verseLayout = columns && !phonePortraitLayout.matches ? "columns" : "stacked";
}
function setPanelVerseLayout(panelState, layout) {
if (layout !== "stacked" && layout !== "columns") return;
const putPlaceBack = keepReadingPlace(panelState);
panelState.verseLayout = layout;
updatePanelVerseLayoutControls(panelState);
saveState();
renderPanelBody(panelState);
putPlaceBack();
}
function closePanelMoreMenu() {
if (openPanelMoreMenuId == null) return;
const closedId = openPanelMoreMenuId;
const elements = panelElements.get(closedId);
openPanelMoreMenuId = null;
if (!elements) return;
elements.moreMenu.hidden = true;
elements.moreToggle.setAttribute("aria-expanded", "false");
elements.moreToggle.closest(".panel-translation-controls")?.classList.remove("panel-more-menu-open");
const panelState = state.panels.find((panel) => panel.id === closedId);
if (elements.choosingPageColumns && panelState) {
elements.choosingPageColumns = false;
updatePageModeControls(panelState);
}
}
function togglePanelMoreMenu(panelState) {
if (openPanelMoreMenuId === panelState.id) {
closePanelMoreMenu();
return;
}
closePanelMoreMenu();
const elements = panelElements.get(panelState.id);
if (!elements) return;
openPanelMoreMenuId = panelState.id;
elements.moreMenu.hidden = false;
elements.moreToggle.setAttribute("aria-expanded", "true");
elements.moreToggle.closest(".panel-translation-controls")?.classList.add("panel-more-menu-open");
fitPanelMoreMenu(elements);
}
function fitPanelMoreMenu(elements) {
const menu = elements.moreMenu;
menu.style.maxHeight = "";
let foot = window.innerHeight;
for (let box = menu.parentElement; box && box !== document.body; box = box.parentElement) {
const style = getComputedStyle(box);
if (style.overflowX !== "visible" || style.overflowY !== "visible") {
foot = Math.min(foot, box.getBoundingClientRect().bottom);
}
}
const room = Math.floor(foot - menu.getBoundingClientRect().top - 8);
if (menu.offsetHeight > room) menu.style.maxHeight = `${Math.max(room, 64)}px`;
}
window.addEventListener("resize", () => {
const elements = openPanelMoreMenuId == null ? null : panelElements.get(openPanelMoreMenuId);
if (elements) fitPanelMoreMenu(elements);
});
document.addEventListener(
"pointerdown",
(event) => {
if (openPanelMoreMenuId == null) return;
const elements = panelElements.get(openPanelMoreMenuId);
if (elements && elements.moreControl.contains(event.target)) return;
closePanelMoreMenu();
shieldOutsidePress(event);
},
true,
);
document.addEventListener("keydown", (event) => {
if (event.key === "Escape" && openPanelMoreMenuId != null) closePanelMoreMenu();
});
function enterLinkPicking(sourcePanelState) {
pendingLinkSource = sourcePanelState;
document.documentElement.classList.add("link-picking-active");
cancelLinkPickingButton.hidden = false;
for (const panel of state.panels) {
const elements = panelElements.get(panel.id);
if (!elements) continue;
elements.linkOverlay.hidden = panel.id === sourcePanelState.id;
elements.linkOverlay.disabled = panel.id !== sourcePanelState.id && (isFlowing(panel) || panel.pageMode);
}
}
function exitLinkPicking() {
if (!pendingLinkSource) return;
pendingLinkSource = null;
document.documentElement.classList.remove("link-picking-active");
cancelLinkPickingButton.hidden = true;
for (const elements of panelElements.values()) {
elements.linkOverlay.hidden = true;
elements.linkOverlay.disabled = false;
}
}
function linkToPanel(targetPanelState) {
if (!pendingLinkSource || !targetPanelState || targetPanelState === pendingLinkSource) return;
const sourcePanelState = pendingLinkSource;
exitLinkPicking();
const groupId = targetPanelState.linkGroupId ?? ++linkGroupIdCounter;
sourcePanelState.linkGroupId = groupId;
targetPanelState.linkGroupId = groupId;
updateLinkModeControls(sourcePanelState);
updateLinkModeControls(targetPanelState);
updateVerseDivisionControls(sourcePanelState);
updateVerseDivisionControls(targetPanelState);
updatePageModeControls(sourcePanelState);
updatePageModeControls(targetPanelState);
setActivePanel(sourcePanelState.id);
goToPassage(
sourcePanelState,
{ book: targetPanelState.book, chapter: targetPanelState.chapter, verse: targetPanelState.verse },
{ record: true },
);
scheduleGroupRowHeightSync(groupId);
applyLinkedPartnersVisibility(groupId);
}
function linkToNewPanel() {
if (!pendingLinkSource) return;
linkToPanel(addPanel({ openBookPicker: false }));
}
function unlinkPanel(panelState) {
const groupId = panelState.linkGroupId;
if (groupId == null) return;
panelState.linkGroupId = null;
updateLinkModeControls(panelState);
updateVerseDivisionControls(panelState);
updatePageModeControls(panelState);
clearPanelRowHeightOverrides(panelState);
const remaining = state.panels.filter((other) => other.linkGroupId === groupId);
if (remaining.length === 1) {
remaining[0].linkGroupId = null;
updateLinkModeControls(remaining[0]);
updateVerseDivisionControls(remaining[0]);
updatePageModeControls(remaining[0]);
clearPanelRowHeightOverrides(remaining[0]);
} else if (remaining.length >= 2) {
scheduleGroupRowHeightSync(groupId);
applyLinkedPartnersVisibility(groupId);
}
setActivePanel(activePanelId);
saveState();
}
document.addEventListener("keydown", (event) => {
if (event.key === "Escape" && pendingLinkSource) exitLinkPicking();
});
async function getInterlinearVerseTextMap(bookIndex, chapter, langId) {
const data = await getInterlinearChapter(bookIndex, chapter, langId);
return new Map(data.v.map(([verse, tokens]) => [verse, joinInterlinearWords(tokens.map((token) => token[0]))]));
}
function joinInterlinearWords(words) {
return words.reduce((text, word, index) => (
index === 0 ? word : `${text}${text.endsWith("\u05BE") ? "" : " "}${word}`
), "");
}
const originalVerseTextCache = new Map();
function originalLanguageCovers(id, bookIndex) {
const meta = ORIGINAL_LANGUAGE_META[id];
return Boolean(meta) && meta.testament === testamentForBook(bookIndex);
}
function getOriginalVerseTexts(bookIndex, chapter, id) {
const key = `${id}:${bookIndex}:${chapter}`;
let promise = originalVerseTextCache.get(key);
if (!promise) {
promise = getInterlinearVerseTextMap(bookIndex, chapter, id).catch(() => {
originalVerseTextCache.delete(key);
return new Map();
});
originalVerseTextCache.set(key, promise);
if (originalVerseTextCache.size > 400) originalVerseTextCache.delete(originalVerseTextCache.keys().next().value);
}
return promise;
}
async function getChapterWithOriginals(bookIndex, chapter, order) {
const data = await getChapter(bookIndex, chapter);
const ids = [...new Set(order)].filter((id) => originalLanguageCovers(id, bookIndex));
if (!ids.length) return data;
const maps = await Promise.all(ids.map((id) => getOriginalVerseTexts(bookIndex, chapter, id)));
return { ...data, originalTexts: Object.fromEntries(ids.map((id, index) => [id, maps[index]])) };
}
function verseTextsOf(chapterData, verse) {
const entry = chapterData?.v.find(([v]) => v === verse);
const texts = entry ? entry[1] : {};
const originals = chapterData?.originalTexts;
if (!originals) return texts;
const merged = { ...texts };
for (const [id, byVerse] of Object.entries(originals)) {
const text = byVerse.get(verse);
if (text) merged[id] = text;
}
return merged;
}
function fillOriginalLanguageText(container, id, text, target = container) {
container.lang = translationLanguage(id);
if (id === "HEB") container.dir = "rtl";
fillInterlinearOriginal(target, text);
}
function buildCopyText(translations, order, bookIndex, entries, reference) {
const book = manifest.books[bookIndex];
const lines = [];
const bookNameFor = (translation) =>
translationLanguage(translation) === "en" ? book.en : book.ko;
const severalChapters = new Set(entries.map((entry) => entry.chapter)).size > 1;
const numberOf = (entry) => (severalChapters ? `${entry.chapter}:${entry.verse}` : String(entry.verse));
if (order === "translation") {
for (const translation of translations) {
const block = [];
for (const entry of entries) {
const text = entry.texts[translation];
if (text) block.push(`${numberOf(entry)} ${text}`);
}
if (!block.length && ORIGINAL_LANGUAGE_IDS.includes(translation)) continue;
lines.push(`${bookNameFor(translation)} ${reference}, ${translationMeta(translation).label}`, ...block, "");
}
} else {
const bookName = bookNameFor(translations[0]);
const translationNames = translations.map((translation) => translationMeta(translation).label).join("-");
lines.push(`${bookName} ${reference}, ${translationNames}`);
for (const entry of entries) {
for (const translation of translations) {
const text = entry.texts[translation];
if (text) lines.push(`${numberOf(entry)} ${text}`);
}
if (translations.length > 1) lines.push("");
}
}
return lines.join("\n").trim();
}
function buildReadingStyleCopyText(translations, numbering, bookIndex, entries, reference) {
const book = manifest.books[bookIndex];
const bookNameFor = (translation) =>
translationLanguage(translation) === "en" ? book.en : book.ko;
const lines = [];
for (const translation of translations) {
lines.push(`${bookNameFor(translation)} ${reference}, ${translationMeta(translation).label}`);
const chapters = [];
for (const entry of entries) {
let chapter = chapters.at(-1);
if (chapter?.chapter !== entry.chapter) {
chapter = { chapter: entry.chapter, verses: [] };
chapters.push(chapter);
}
chapter.verses.push({ verse: entry.verse, text: entry.texts[translation] || "" });
}
const body = buildReadingCopyBody(chapters, entries[0], entries.at(-1), numbering);
if (body) lines.push(body);
lines.push("");
}
return lines.join("\n").trim();
}
async function writeClipboard(text) {
if (navigator.clipboard && window.isSecureContext) {
await navigator.clipboard.writeText(text);
return;
}
const textarea = document.createElement("textarea");
textarea.value = text;
textarea.setAttribute("readonly", "");
textarea.style.position = "fixed";
textarea.style.opacity = "0";
document.body.append(textarea);
textarea.select();
const copied = document.execCommand("copy");
textarea.remove();
if (!copied) throw new Error("Clipboard access was denied.");
}
async function copySelectedVerses() {
if (!copyPanelState) return;
const book = copyRange.book;
const chosen = copyTranslationOrder.filter((id) => !copyTranslationStyle.dimmedTranslations.includes(id));
const translations = chosen.filter((id) => !ORIGINAL_LANGUAGE_IDS.includes(id) || originalLanguageCovers(id, book));
if (!translations.length) {
copyStatus.textContent = uiWords(chosen.length
? `Nothing to copy here: ${ORIGINAL_LANGUAGE_TESTAMENT_NOTE}`
: "Select a version.");
return;
}
const refs = await copyRange.refs();
const chapterData = new Map(await Promise.all(
[...new Set(refs.map((ref) => ref.chapter))].map(async (chapter) => [chapter, await getChapterWithOriginals(book, chapter, translations)]),
));
const entries = refs.map((ref) => ({ ...ref, texts: verseTextsOf(chapterData.get(ref.chapter), ref.verse) }));
const reference = formatVerseRefs(refs, copyRange.lastVerseOf);
const text = copyReadingModeOn
? buildReadingStyleCopyText(translations, copyReadingNumbering === "on", book, entries, reference)
: buildCopyText(translations, copyOrder, book, entries, reference);
try {
await writeClipboard(text);
copyStatus.textContent = uiWords("Copied");
const copiedPanelState = copyPanelState;
if (copiedPanelState) letGoOfSelection(copiedPanelState);
window.setTimeout(closeCopyDialog, 450);
} catch (error) {
copyStatus.textContent = error.message;
}
}
function appendLookupField(container, label, value, { lang } = {}) {
if (!value) return;
const block = document.createElement("div");
block.className = "lookup-entry";
const labelEl = document.createElement("div");
labelEl.className = "lookup-label";
labelEl.textContent = label;
const valueEl = document.createElement("p");
valueEl.className = "lookup-value";
if (lang) valueEl.lang = lang;
valueEl.textContent = value;
block.append(labelEl, valueEl);
container.append(block);
}
function showNoStrongsNumberEntry(container, word, biblehubLink, details) {
if (!word.gloss && !word.transliteration) {
showLookupEmpty(container, "No Strong's number for this word.");
return;
}
const fields = document.createElement("div");
fields.className = "word-dictionary-fields";
appendOriginalWordField(fields, word.original, biblehubLink, { lang: word.lang });
appendLookupField(fields, "Transliteration", word.transliteration);
appendLookupField(fields, "In This Verse", word.gloss);
appendLookupField(fields, "Morphology", wordMorphologyDisplay(word));
const note = document.createElement("p");
note.className = "lookup-empty";
note.textContent = "No Strong's number for this word.";
fields.append(note);
container.replaceChildren(buildStrongsSection(fields, details));
}
function appendOriginalWordField(container, value, biblehubLink, { lang } = {}) {
if (!value) return;
const block = document.createElement("div");
block.className = "lookup-entry lookup-original-word-entry";
const labelEl = document.createElement("div");
labelEl.className = "lookup-label";
labelEl.textContent = "Original Word";
const valueRow = document.createElement("div");
valueRow.className = "lookup-original-word-row";
const valueEl = document.createElement("p");
valueEl.className = "lookup-value";
if (lang) valueEl.lang = lang;
valueEl.textContent = value;
const tools = document.createElement("div");
tools.className = "lookup-original-word-tools";
tools.append(biblehubLink);
valueRow.append(valueEl, tools);
block.append(labelEl, valueRow);
container.append(block);
}
const FOLD_BAR_ICONS = {
expanded: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"></path></svg>',
collapsed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>',
};
function buildFoldBar(state, { hideLabel, showLabel, apply }) {
const bar = document.createElement("div");
bar.className = "fold-bar";
const button = document.createElement("button");
button.type = "button";
button.className = "fold-bar-button";
const sync = () => {
apply(state.collapsed);
const label = state.collapsed ? showLabel : hideLabel;
say(button, "aria-label", label);
button.setAttribute("aria-expanded", String(!state.collapsed));
say(button, "title", label);
button.innerHTML = FOLD_BAR_ICONS[state.collapsed ? "collapsed" : "expanded"];
};
button.addEventListener("click", () => {
state.collapsed = !state.collapsed;
sync();
});
bar.append(button);
sync();
return bar;
}
function buildStrongsSection(fields, details) {
const section = document.createElement("div");
section.className = "word-dictionary-section";
section.append(fields);
if (details) {
section.append(buildFoldBar(details, {
hideLabel: "Hide Strong's details",
showLabel: "Show Strong's details",
apply: (collapsed) => section.classList.toggle("word-dictionary-section--collapsed", collapsed),
}));
}
return section;
}
function appendTskVerseFoldBar(section, state) {
section.append(buildFoldBar(state, {
hideLabel: "Hide verse text",
showLabel: "Show verse text",
apply: (collapsed) => section.classList.toggle("tsk-verse-section--collapsed", collapsed),
}));
}
const STRONGS_CODE_RE = /([GH])(\d{1,6})/g;
function normalizeStrongsCode(letter, digits) {
return `${letter}${String(Number(digits)).padStart(4, "0")}`;
}
function appendStrongsLinkedField(container, label, value, lang, onCodeClick = openStrongsDialogForCode) {
if (!value) return;
const block = document.createElement("div");
block.className = "lookup-entry";
const labelEl = document.createElement("div");
labelEl.className = "lookup-label";
labelEl.textContent = label;
const valueEl = document.createElement("p");
valueEl.className = "lookup-value";
if (lang) valueEl.lang = lang;
STRONGS_CODE_RE.lastIndex = 0;
let lastIndex = 0;
let match;
while ((match = STRONGS_CODE_RE.exec(value))) {
if (match.index > lastIndex) valueEl.append(document.createTextNode(value.slice(lastIndex, match.index)));
const code = normalizeStrongsCode(match[1], match[2]);
const link = document.createElement("button");
link.type = "button";
link.className = "lookup-strongs-link";
link.textContent = match[0];
link.addEventListener("click", () => onCodeClick(code));
valueEl.append(link);
lastIndex = match.index + match[0].length;
}
valueEl.append(document.createTextNode(value.slice(lastIndex)));
block.append(labelEl, valueEl);
container.append(block);
}
function showLookupEmpty(container, message) {
container.replaceChildren();
const empty = document.createElement("p");
empty.className = "lookup-empty";
say(empty, "text", message);
container.append(empty);
}
function syncDialogHeightToPanel(dialogEl) {
if (mobileLayout.matches) {
dialogEl.style.removeProperty("height");
dialogEl.style.removeProperty("max-height");
const shell = dialogEl.querySelector(".lookup-shell, .search-shell");
shell?.style.removeProperty("height");
shell?.style.removeProperty("max-height");
return;
}
const panel = panelElements.get(activePanelId)?.panel ?? document.querySelector(".bible-panel");
const height = panel?.getBoundingClientRect().height;
if (!height) return;
dialogEl.style.height = `${height}px`;
dialogEl.style.maxHeight = `${height}px`;
const shell = dialogEl.querySelector(".lookup-shell, .search-shell");
if (shell) {
const dialogStyle = getComputedStyle(dialogEl);
const inner = height
- (Number.parseFloat(dialogStyle.borderTopWidth) || 0)
- (Number.parseFloat(dialogStyle.borderBottomWidth) || 0);
shell.style.height = `${inner}px`;
shell.style.maxHeight = `${inner}px`;
}
}
window.addEventListener("resize", () => {
if (searchDialog.open) syncDialogHeightToPanel(searchDialog);
if (tskDialog.open) syncDialogHeightToPanel(tskDialog);
if (strongsDialog.open) syncDialogHeightToPanel(strongsDialog);
if (highlightListDialog.open) syncDialogHeightToPanel(highlightListDialog);
if (bookmarkListDialog.open) syncDialogHeightToPanel(bookmarkListDialog);
if (noteListDialog.open) syncDialogHeightToPanel(noteListDialog);
if (infoDialog.open) syncDialogHeightToPanel(infoDialog);
});
function biblehubUrl(code) {
const language = code[0] === "H" ? "hebrew" : "greek";
return `https://biblehub.com/${language}/${Number(code.slice(1))}.htm`;
}
function strongsCodeFromParts(lang, number) {
return `${lang}${String(number).padStart(4, "0")}`;
}
const STRONGS_LANG_LABEL = { H: "Hebrew", G: "Greek" };
let strongsLangCurrent = "H";
function strongsLangValue() {
return strongsLangCurrent;
}
function strongsCodePlaceholder(lang) {
const max = STRONGS_MAX_NUMBER[lang];
return mobileLayout.matches ? `1 - ${max}` : `0001 - ${max}`;
}
function setStrongsLangValue(lang) {
strongsLangCurrent = lang;
strongsLangToggleLabel.textContent = STRONGS_LANG_LABEL[lang];
strongsNavNumber.placeholder = strongsCodePlaceholder(lang);
for (const option of strongsLangMenu.querySelectorAll(".strongs-lang-option")) {
const selected = option.dataset.lang === lang;
option.classList.toggle("selected", selected);
option.setAttribute("aria-selected", String(selected));
}
}
mobileLayout.addEventListener("change", () => {
strongsNavNumber.placeholder = strongsCodePlaceholder(strongsLangValue());
});
function openStrongsLangMenu() {
if (!strongsLangMenu.hidden) return;
strongsLangMenu.hidden = false;
strongsLangToggle.setAttribute("aria-expanded", "true");
}
function closeStrongsLangMenu() {
if (strongsLangMenu.hidden) return;
strongsLangMenu.hidden = true;
strongsLangToggle.setAttribute("aria-expanded", "false");
}
strongsLangToggle.addEventListener("click", () => {
if (strongsLangMenu.hidden) openStrongsLangMenu();
else closeStrongsLangMenu();
});
strongsLangMenu.querySelectorAll(".strongs-lang-option").forEach((option) => {
option.addEventListener("click", () => {
setStrongsLangValue(option.dataset.lang);
closeStrongsLangMenu();
});
});
document.addEventListener("pointerdown", (event) => {
if (strongsLangMenu.hidden || strongsLangPicker.contains(event.target)) return;
closeStrongsLangMenu();
});
document.addEventListener("keydown", (event) => {
if (event.key === "Escape" && !strongsLangMenu.hidden) closeStrongsLangMenu();
});
async function updateStrongsNav(word) {
const lang = word.strongs ? word.strongs[0] : (word.lang === "he" ? "H" : "G");
const number = isClassicalStrongsCode(word.strongs) ? Number(word.strongs.slice(1)) : null;
setStrongsLangValue(lang);
strongsNavNumber.value = number ?? "";
if (number == null) {
setStrongsEnglishCommitted("");
return;
}
const entries = await getStrongsData().catch(() => ({}));
const entry = entries[word.strongs];
setStrongsEnglishCommitted(entry?.translit ?? "");
}
function goToStrongsNavNumber(number) {
const lang = strongsLangValue();
const clamped = Math.min(Math.max(1, number), STRONGS_MAX_NUMBER[lang]);
openStrongsDialogForCode(strongsCodeFromParts(lang, clamped));
}
let strongsNavNumberBeforeFocus = "";
strongsNavNumber.addEventListener("focus", () => {
strongsNavNumberBeforeFocus = strongsNavNumber.value;
strongsNavNumber.value = "";
});
strongsNavNumber.addEventListener("blur", () => {
if (!strongsNavNumber.value) {
strongsNavNumber.value = strongsNavNumberBeforeFocus;
return;
}
fillStrongsEnglishFromCode();
});
strongsNavNumber.addEventListener("keydown", (event) => {
if (event.key !== "Enter") return;
event.preventDefault();
strongsNavSearch.click();
});
async function fillStrongsEnglishFromCode() {
const lang = strongsLangValue();
const number = Number(strongsNavNumber.value);
if (!number) return;
const clamped = Math.min(Math.max(1, number), STRONGS_MAX_NUMBER[lang]);
const entries = await getStrongsData().catch(() => ({}));
const entry = entries[strongsCodeFromParts(lang, clamped)];
if (entry?.translit) setStrongsEnglishCommitted(entry.translit);
}
const STRONGS_SEARCH_KEY_FOLD = { é: "e", ó: "o", "'": "", "’": "", "`": "" };
function strongsSearchKey(text) {
return text.toLocaleLowerCase().replace(/[éó'’`]/g, (ch) => STRONGS_SEARCH_KEY_FOLD[ch]);
}
let strongsTranslitIndexPromise = null;
function getStrongsTranslitIndex() {
if (!strongsTranslitIndexPromise) {
strongsTranslitIndexPromise = getStrongsData().then((entries) => {
const index = { H: [], G: [] };
for (const code in entries) {
const { lemma, translit } = entries[code];
if (!translit) continue;
index[code[0]].push({ code, lemma, translit, key: strongsSearchKey(translit) });
}
index.H.sort((a, b) => a.key.localeCompare(b.key));
index.G.sort((a, b) => a.key.localeCompare(b.key));
return index;
}).catch((error) => {
strongsTranslitIndexPromise = null;
throw error;
});
}
return strongsTranslitIndexPromise;
}
const STRONGS_SUGGESTION_LIMIT = 30;
let strongsEnglishCommitted = "";
let strongsSuggestionItems = [];
let strongsSuggestionHighlighted = -1;
let strongsSuggestionPointerActive = false;
function setStrongsEnglishCommitted(value) {
strongsEnglishCommitted = value;
strongsNavEnglish.value = value;
}
function resetStrongsSuggestionsPosition() {
strongsNavSuggestions.style.removeProperty("left");
strongsNavSuggestions.style.removeProperty("right");
strongsNavSuggestions.style.removeProperty("width");
}
function positionStrongsSuggestions() {
if (!mobileLayout.matches) {
resetStrongsSuggestionsPosition();
return;
}
const wrapRect = strongsNavEnglishWrap.getBoundingClientRect();
const navRect = strongsNav.getBoundingClientRect();
if (!wrapRect.width || !navRect.width) return;
strongsNavSuggestions.style.left = `${Math.round(navRect.left - wrapRect.left)}px`;
strongsNavSuggestions.style.right = "auto";
strongsNavSuggestions.style.width = `${Math.floor(navRect.width)}px`;
}
function closeStrongsSuggestions() {
strongsNavSuggestions.hidden = true;
strongsNavSuggestions.replaceChildren();
strongsSuggestionItems = [];
strongsSuggestionHighlighted = -1;
resetStrongsSuggestionsPosition();
}
function updateStrongsSuggestionHighlight() {
strongsNavSuggestions.querySelectorAll(".strongs-nav-suggestion-option").forEach((option, index) => {
option.classList.toggle("highlighted", index === strongsSuggestionHighlighted);
});
}
function chooseStrongsSuggestion(item) {
setStrongsEnglishCommitted(item.translit);
strongsNavNumber.value = String(Number(item.code.slice(1)));
closeStrongsSuggestions();
}
async function renderStrongsSuggestions(query) {
const trimmed = strongsSearchKey(query.trim());
if (!trimmed) {
closeStrongsSuggestions();
return;
}
const index = await getStrongsTranslitIndex().catch(() => ({ H: [], G: [] }));
if (strongsSearchKey(strongsNavEnglish.value.trim()) !== trimmed) return;
const matches = index[strongsLangValue()].filter((item) => item.key.startsWith(trimmed));
strongsSuggestionItems = matches.slice(0, STRONGS_SUGGESTION_LIMIT);
strongsNavSuggestions.replaceChildren();
if (!strongsSuggestionItems.length) {
closeStrongsSuggestions();
return;
}
strongsSuggestionHighlighted = 0;
for (const [index, item] of strongsSuggestionItems.entries()) {
const option = document.createElement("button");
option.type = "button";
option.className = "strongs-nav-suggestion-option";
option.setAttribute("role", "option");
if (index === 0) option.classList.add("highlighted");
const code = document.createElement("span");
code.className = "strongs-nav-suggestion-code";
code.textContent = item.code;
const lemma = document.createElement("span");
lemma.className = "strongs-nav-suggestion-lemma";
lemma.lang = item.code[0] === "H" ? "he" : "grc";
lemma.textContent = item.lemma;
const translitWord = document.createElement("span");
translitWord.className = "strongs-nav-suggestion-word";
translitWord.textContent = item.translit;
option.append(code, lemma, translitWord);
option.addEventListener("mousedown", (event) => event.preventDefault());
option.addEventListener("click", () => chooseStrongsSuggestion(item));
strongsNavSuggestions.append(option);
}
positionStrongsSuggestions();
strongsNavSuggestions.hidden = false;
const exact = strongsSuggestionItems.find((item) => item.key === trimmed);
if (exact) {
strongsEnglishCommitted = exact.translit;
strongsNavNumber.value = String(Number(exact.code.slice(1)));
}
}
strongsNavEnglish.addEventListener("focus", () => {
strongsNavEnglish.value = "";
});
strongsNavEnglish.addEventListener("input", () => {
renderStrongsSuggestions(strongsNavEnglish.value);
});
strongsNavEnglishClear.addEventListener("mousedown", (event) => event.preventDefault());
strongsNavEnglishClear.addEventListener("click", () => {
strongsNavEnglish.value = "";
strongsNavEnglish.dispatchEvent(new Event("input", { bubbles: true }));
strongsNavEnglish.focus();
});
strongsNavEnglish.addEventListener("blur", () => {
window.setTimeout(() => {
if (strongsSuggestionPointerActive) return;
closeStrongsSuggestions();
if (strongsNavEnglish.value.trim().toLocaleLowerCase() !== strongsEnglishCommitted.toLocaleLowerCase()) {
strongsNavEnglish.value = strongsEnglishCommitted;
}
}, 100);
});
strongsNavEnglish.addEventListener("keydown", (event) => {
if (event.key === "ArrowDown" || event.key === "ArrowUp") {
event.preventDefault();
if (!strongsSuggestionItems.length) return;
const direction = event.key === "ArrowDown" ? 1 : -1;
strongsSuggestionHighlighted =
(strongsSuggestionHighlighted + direction + strongsSuggestionItems.length) % strongsSuggestionItems.length;
updateStrongsSuggestionHighlight();
} else if (event.key === "Enter") {
event.preventDefault();
if (strongsSuggestionItems.length && strongsSuggestionHighlighted >= 0) {
chooseStrongsSuggestion(strongsSuggestionItems[strongsSuggestionHighlighted]);
}
strongsNavSearch.click();
} else if (event.key === "Escape") {
closeStrongsSuggestions();
strongsNavEnglish.value = strongsEnglishCommitted;
strongsNavEnglish.blur();
}
});
strongsNavSuggestions.addEventListener("pointerdown", () => {
strongsSuggestionPointerActive = true;
const release = () => {
strongsSuggestionPointerActive = false;
document.removeEventListener("pointerup", release, true);
};
document.addEventListener("pointerup", release, true);
});
strongsNavSearch.addEventListener("click", async () => {
const number = Number(strongsNavNumber.value);
if (number) {
goToStrongsNavNumber(number);
return;
}
const query = strongsSearchKey(strongsNavEnglish.value.trim());
if (!query) return;
const index = await getStrongsTranslitIndex().catch(() => ({ H: [], G: [] }));
const match = index[strongsLangValue()].find((item) => item.key === query);
if (match) openStrongsDialogForCode(match.code);
});
let strongsHistory = [];
let strongsHistoryIndex = -1;
const strongsHistoryButtonPairs = [];
function recordStrongsHistory(word) {
const current = strongsHistoryIndex >= 0 ? strongsHistory[strongsHistoryIndex] : null;
if (current && word.strongs && current.strongs === word.strongs) return;
strongsHistory = strongsHistory.slice(0, strongsHistoryIndex + 1);
strongsHistory.push(word);
if (strongsHistory.length > 100) strongsHistory.shift();
strongsHistoryIndex = strongsHistory.length - 1;
updateStrongsHistoryButtons();
}
function moveStrongsHistory(direction) {
const nextIndex = strongsHistoryIndex + direction;
if (nextIndex < 0 || nextIndex >= strongsHistory.length) return null;
strongsHistoryIndex = nextIndex;
updateStrongsHistoryButtons();
return strongsHistory[nextIndex];
}
function updateStrongsHistoryButtons() {
for (const { back, forward } of strongsHistoryButtonPairs) {
back.disabled = strongsHistoryIndex <= 0;
forward.disabled = strongsHistoryIndex < 0 || strongsHistoryIndex >= strongsHistory.length - 1;
}
}
function registerStrongsHistoryButtons(back, forward) {
const pair = { back, forward };
strongsHistoryButtonPairs.push(pair);
back.disabled = strongsHistoryIndex <= 0;
forward.disabled = strongsHistoryIndex < 0 || strongsHistoryIndex >= strongsHistory.length - 1;
return () => {
const index = strongsHistoryButtonPairs.indexOf(pair);
if (index >= 0) strongsHistoryButtonPairs.splice(index, 1);
};
}
registerStrongsHistoryButtons(strongsNavPrev, strongsNavNext);
strongsNavPrev.addEventListener("click", () => {
const word = moveStrongsHistory(-1);
if (word) renderStrongsDialog(word, activeOrFirstPanel(), { record: false });
});
strongsNavNext.addEventListener("click", () => {
const word = moveStrongsHistory(1);
if (word) renderStrongsDialog(word, activeOrFirstPanel(), { record: false });
});
const strongsDialogDetails = { collapsed: false };
async function renderStrongsDialog(word, panelState, { record = true } = {}) {
if (record) recordStrongsHistory(word);
strongsDialogTitle.textContent = "Strong's Concordance";
updateStrongsNav(word);
if (!isClassicalStrongsCode(word.strongs)) {
strongsBiblehubLink.hidden = true;
setStrongsEnglishCommitted("");
showNoStrongsNumberEntry(strongsDialogBody, word, strongsBiblehubLink, strongsDialogDetails);
return;
}
showLookupEmpty(strongsDialogBody, "Loading…");
const [entriesResult, concordanceResult] = await Promise.allSettled([
getStrongsData(),
getEnglishmansEntry(word.strongs),
]);
if (!strongsDialog.open) return;
const entries = entriesResult.status === "fulfilled" ? entriesResult.value : {};
const concordance = concordanceResult.status === "fulfilled" ? concordanceResult.value : null;
const entry = entries[word.strongs];
setStrongsEnglishCommitted(entry?.translit ?? "");
strongsBiblehubLink.hidden = !entry;
if (entry) strongsBiblehubLink.href = biblehubUrl(word.strongs);
const fields = document.createElement("div");
fields.className = "word-dictionary-fields";
if (entry) {
appendOriginalWordField(fields, entry.lemma, strongsBiblehubLink, { lang: word.lang });
appendLookupField(fields, "Transliteration", entry.translit);
appendLookupField(fields, "KJV", entry.kjv);
appendStrongsLinkedField(fields, "Word Origin", entry.derivation, word.lang);
appendStrongsLinkedField(fields, "Definition", entry.def, word.lang);
appendLookupField(fields, "Morphology", wordMorphologyDisplay(word));
} else if (word.gloss || word.transliteration) {
appendOriginalWordField(fields, word.original, strongsBiblehubLink, { lang: word.lang });
appendLookupField(fields, "Transliteration", word.transliteration);
appendLookupField(fields, "In This Verse", word.gloss);
appendLookupField(fields, "Morphology", wordMorphologyDisplay(word));
const note = document.createElement("p");
note.className = "lookup-empty";
note.textContent = `No Strong's Concordance entry for ${word.strongs}.`;
fields.append(note);
} else {
const empty = document.createElement("p");
empty.className = "lookup-empty";
empty.textContent = "No dictionary entry found.";
fields.append(empty);
}
strongsDialogBody.replaceChildren(
buildStrongsSection(fields, entry || word.gloss || word.transliteration ? strongsDialogDetails : null),
);
strongsDialogBody.scrollTop = 0;
await renderConcordanceSection(panelState, word, concordance);
}
async function openStrongsDialog(panelState) {
const word = panelState.selectedWord;
if (!word) return;
strongsDialog.showModal();
strongsDialog.focus();
syncDialogHeightToPanel(strongsDialog);
await renderStrongsDialog(word, panelState);
}
async function openStrongsDialogForCode(code) {
await renderStrongsDialog(
{ strongs: code, original: code, lang: code.startsWith("H") ? "he" : "grc" },
activeOrFirstPanel(),
);
}
function closeStrongsDialog() {
strongsDialog.close();
}
async function renderConcordanceSection(panelState, word, concordance, container = strongsDialogBody, isStillWanted = () => strongsDialog.open, side) {
const section = document.createElement("div");
section.className = "word-concordance";
container.append(section);
if (!concordance || !concordance.occ.length) {
showLookupEmpty(section, "No concordance entries found.");
return;
}
const resultsContainer = document.createElement("div");
resultsContainer.className = "concordance-results-slot";
section.append(resultsContainer);
await renderConcordanceResults(resultsContainer, concordance.occ, word.lang, isStillWanted, panelState, side, word.strongs);
}
function scrollListItemIntoView(list, target) {
if (!target) return;
const hydrator = lazyRowHydrators.get(list);
hydrator?.hold();
hydrator?.pin(target);
const delta = target.getBoundingClientRect().top - list.getBoundingClientRect().top;
list.scrollTo({ top: list.scrollTop + delta, behavior: "smooth" });
}
const lazyRowHydrators = new WeakMap();
function createLazyRowHydrator({ root, load, isStillWanted = () => true, concurrency = 6, lookahead = 800 }) {
const rowsByKey = new Map();
const rowByElement = new Map();
const nearByKey = new Map();
const nearElements = new Set();
const status = new Map();
const waiting = [];
let active = 0;
let held = false;
let releaseTimer = 0;
let disposed = false;
let pinned = null;
const SLIVER = 8;
function alignPinned() {
const offset = pinned.getBoundingClientRect().top - root.getBoundingClientRect().top;
if (Math.abs(offset) < 0.5) return;
if (held) root.scrollTo({ top: root.scrollTop + offset, behavior: "smooth" });
else root.scrollTop += offset;
}
function fillRows(key, data) {
const rows = rowsByKey.get(key);
if (!rows) return;
if (pinned && !pinned.isConnected) pinned = null;
if (pinned) {
for (const row of rows) row.fill(data);
alignPinned();
return;
}
const rootTop = root.getBoundingClientRect().top;
let anchor = null;
let anchorTop = Infinity;
for (const element of nearElements) {
if (!element.isConnected) continue;
const rect = element.getBoundingClientRect();
if (rect.bottom > rootTop + SLIVER && rect.top < anchorTop) {
anchor = element;
anchorTop = rect.top;
}
}
for (const row of rows) row.fill(data);
if (anchor) {
const shift = anchor.getBoundingClientRect().top - anchorTop;
if (Math.abs(shift) >= 0.5) root.scrollTop += shift;
}
}
function pump() {
while (!held && !disposed && active < concurrency && waiting.length) {
const key = waiting.pop();
if (status.get(key) !== "waiting") continue;
status.set(key, "loading");
active += 1;
Promise.resolve().then(() => load(key)).then(
(data) => finish(key, data),
() => finish(key, null),
);
}
}
function finish(key, data) {
active -= 1;
status.set(key, "done");
if (disposed) return;
if (!isStillWanted()) {
api.dispose();
return;
}
try {
fillRows(key, data);
} finally {
pump();
}
}
function want(key) {
if (status.has(key)) return;
status.set(key, "waiting");
waiting.push(key);
pump();
}
function unwant(key) {
if (status.get(key) !== "waiting") return;
status.delete(key);
const index = waiting.lastIndexOf(key);
if (index >= 0) waiting.splice(index, 1);
}
function onIntersect(entries) {
if (disposed) return;
for (const entry of entries) {
const row = rowByElement.get(entry.target);
if (!row) continue;
let near = nearByKey.get(row.key);
if (entry.isIntersecting) {
if (!near) nearByKey.set(row.key, near = new Set());
near.add(entry.target);
nearElements.add(entry.target);
want(row.key);
} else {
nearElements.delete(entry.target);
if (near) {
near.delete(entry.target);
if (!near.size) unwant(row.key);
}
}
}
}
const observer = typeof IntersectionObserver === "function"
? new IntersectionObserver(onIntersect, { root, rootMargin: `0px 0px ${lookahead}px 0px` })
: null;
function release() {
held = false;
clearTimeout(releaseTimer);
pump();
}
root.addEventListener("scroll", () => {
if (!held) return;
clearTimeout(releaseTimer);
releaseTimer = setTimeout(release, 140);
}, { passive: true });
const unpin = () => {
pinned = null;
};
for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
root.addEventListener(type, unpin, { passive: true });
}
const api = {
register(element, key, fill) {
const row = { element, key, fill };
rowByElement.set(element, row);
if (!rowsByKey.has(key)) rowsByKey.set(key, []);
rowsByKey.get(key).push(row);
if (observer) observer.observe(element);
else want(key);
},
hold() {
held = true;
clearTimeout(releaseTimer);
releaseTimer = setTimeout(release, 600);
},
pin(element) {
pinned = element;
},
dispose() {
disposed = true;
pinned = null;
observer?.disconnect();
waiting.length = 0;
clearTimeout(releaseTimer);
rowsByKey.clear();
rowByElement.clear();
nearByKey.clear();
nearElements.clear();
if (lazyRowHydrators.get(root) === api) lazyRowHydrators.delete(root);
},
};
lazyRowHydrators.set(root, api);
return api;
}
function loadChapterForRow(key, order = []) {
const [bookId, chapter] = key.split(":").map(Number);
return getChapterWithOriginals(bookId, chapter, order).catch(() => null);
}
const rowIconTemplates = new Map();
function setRowIconButtonContent(button, html) {
let template = rowIconTemplates.get(html);
if (!template) {
template = document.createElement("template");
template.innerHTML = html;
rowIconTemplates.set(html, template);
}
button.append(template.content.cloneNode(true));
}
async function renderConcordanceResults(container, occurrences, lang, isStillWanted = () => strongsDialog.open, panelState, side, code) {
const embedded = side !== undefined;
if (!isStillWanted()) return;
if (!occurrences.length) {
showLookupEmpty(container, "No occurrences for this form.");
return;
}
const byBook = new Map();
for (const occurrence of occurrences) {
const bookId = occurrence[0];
if (!byBook.has(bookId)) byBook.set(bookId, []);
byBook.get(bookId).push(occurrence);
}
const bookIds = [...byBook.keys()].sort((a, b) => a - b);
for (const bookOccurrences of byBook.values()) {
bookOccurrences.sort((a, b) => a[1] - b[1] || a[2] - b[2]);
}
function groupByVerse(bookOccurrences) {
const order = [];
const byVerse = new Map();
for (const [bookId, chapter, verse, english, morphology, korean] of bookOccurrences) {
const key = `${chapter}:${verse}`;
let group = byVerse.get(key);
if (!group) {
group = { bookId, chapter, verse, matches: [] };
byVerse.set(key, group);
order.push(group);
}
group.matches.push({ english, korean });
}
return order;
}
const results = document.createElement("div");
results.className = "concordance-results";
const nav = document.createElement("div");
nav.className = "concordance-nav";
const list = document.createElement("div");
list.className = "concordance-list";
const hydrator = createLazyRowHydrator({
root: list,
isStillWanted: () => isStillWanted() && list.isConnected,
load: async (key) => {
const [bookId, chapter] = key.split(":").map(Number);
const [chapterResult, interlinearResult] = await Promise.allSettled([
getChapter(bookId, chapter),
getInterlinearChapter(bookId, chapter),
]);
return {
chapter: chapterResult.status === "fulfilled" ? chapterResult.value : null,
interlinear: interlinearResult.status === "fulfilled" ? interlinearResult.value : null,
};
},
});
const total = document.createElement("div");
total.className = "concordance-nav-total";
const totalName = document.createElement("span");
totalName.className = "concordance-nav-name";
say(totalName, "text", "Total");
const totalCount = document.createElement("span");
totalCount.className = "concordance-nav-count";
totalCount.textContent = ` (${occurrences.length})`;
total.append(totalName, totalCount);
nav.append(total);
for (const bookId of bookIds) {
const bookOccurrences = byBook.get(bookId);
const groupId = `concordance-book-${bookId}`;
const navButton = document.createElement("button");
navButton.type = "button";
navButton.className = "concordance-nav-item";
const name = document.createElement("span");
name.className = "concordance-nav-name";
say(name, "text", "{}", [bookId]);
const count = document.createElement("span");
count.className = "concordance-nav-count";
count.textContent = ` (${bookOccurrences.length})`;
navButton.append(name, count);
navButton.addEventListener("click", () => {
scrollListItemIntoView(list, list.querySelector(`[data-group-id="${groupId}"]`));
});
nav.append(navButton);
const group = document.createElement("section");
group.className = "concordance-group";
group.dataset.groupId = groupId;
for (const verseGroup of groupByVerse(bookOccurrences)) {
const row = buildConcordanceResultRow(
verseGroup.bookId, verseGroup.chapter, verseGroup.verse, verseGroup.matches,
lang, panelState, side, code,
);
hydrator.register(row.item, `${verseGroup.bookId}:${verseGroup.chapter}`, row.fill);
group.append(row.item);
}
list.append(group);
}
if (embedded) {
const navRow = document.createElement("div");
navRow.className = "concordance-nav-row";
navRow.append(nav);
results.append(navRow, list);
} else {
results.append(nav, list);
}
container.replaceChildren(results);
}
function escapeRegExp(value) {
return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
const APOSTROPHE_RE = /['‘’]/g;
const APOSTROPHE_CLASS = "['‘’]";
function findWordMatches(text, needle) {
if (!needle) return [];
const escaped = escapeRegExp(needle).replace(APOSTROPHE_RE, APOSTROPHE_CLASS);
const leadBoundary = /^\w/.test(needle) ? "\\b" : "";
const trailBoundary = /\w$/.test(needle) ? "\\b" : "";
const pattern = new RegExp(`${leadBoundary}${escaped}${trailBoundary}`, "gi");
return Array.from(text.matchAll(pattern), (match) => [match.index, match.index + match[0].length]);
}
function findPhraseMatch(text, needle) {
if (!needle) return null;
const index = text.indexOf(needle);
return index === -1 ? null : [index, index + needle.length];
}
function appendWithHighlightAll(element, text, phrases, exact = false) {
const ranges = [];
for (const phrase of phrases) {
const pattern = exact
? new RegExp(escapeRegExp(phrase), "g")
: new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "gi");
for (const match of text.matchAll(pattern)) {
ranges.push([match.index, match.index + match[0].length]);
}
}
if (!ranges.length) {
element.textContent = text;
return;
}
ranges.sort((a, b) => a[0] - b[0]);
const merged = [ranges[0]];
for (const [start, end] of ranges.slice(1)) {
const last = merged[merged.length - 1];
if (start <= last[1]) last[1] = Math.max(last[1], end);
else merged.push([start, end]);
}
let cursor = 0;
for (const [start, end] of merged) {
element.append(document.createTextNode(text.slice(cursor, start)));
const span = document.createElement("span");
span.className = "concordance-highlight";
span.textContent = text.slice(start, end);
element.append(span);
cursor = end;
}
element.append(document.createTextNode(text.slice(cursor)));
}
const GREEK_POS_ABBREV = {
N: "N", A: "Adj", T: "Art", D: "DPro", P: "PPro", S: "PPro", K: "IPro", I: "IPro", X: "IPro",
R: "RelPro", C: "RecPro", F: "RefPro", Q: "IPro", V: "V", ADV: "Adv", PREP: "Prep", CONJ: "Conj",
PRT: "Prtcl", INJ: "I", COND: "Prtcl", ARAM: "Aram", HEB: "Heb",
};
const GREEK_POS_NAMES = {
N: "Noun", Adj: "Adjective", Art: "Article", DPro: "Demonstrative Pronoun", PPro: "Personal/Possessive Pronoun",
IPro: "Interrogative/Indefinite Pronoun", RelPro: "Relative Pronoun", RecPro: "Reciprocal Pronoun",
RefPro: "Reflexive Pronoun", V: "Verb", Adv: "Adverb", Prep: "Preposition", Conj: "Conjunction",
Prtcl: "Particle", I: "Interjection", Aram: "Aramaic Word", Heb: "Hebrew Word",
};
const GREEK_TENSE_NAMES = {
P: "Present", I: "Imperfect", F: "Future", A: "Aorist", R: "Perfect", L: "Pluperfect",
X: "No Tense Stated",
};
const GREEK_VOICE_NAMES = {
A: "Active", M: "Middle", P: "Passive",
E: "Either Middle or Passive", D: "Middle Deponent", O: "Passive Deponent",
N: "Middle or Passive Deponent", Q: "Impersonal Active", X: "No Voice Stated",
};
const GREEK_MOOD_NAMES = { I: "Indicative", M: "Imperative", S: "Subjunctive", O: "Optative", N: "Infinitive", P: "Participle" };
const GREEK_CASE_NAMES = { N: "Nominative", G: "Genitive", D: "Dative", A: "Accusative", V: "Vocative" };
const GREEK_GENDER_NAMES = { M: "Masculine", F: "Feminine", N: "Neuter" };
const GREEK_PERSON_NAMES = { 1: "1st Person", 2: "2nd Person", 3: "3rd Person" };
const GREEK_NUMBER_NAMES = { S: "Singular", P: "Plural" };
const GREEK_DEGREE_NAMES = { C: "Comparative", S: "Superlative" };
const GREEK_INDECLINABLE_NAMES = {
PRI: "Proper Noun, Indeclinable",
OI: "Numeral, Indeclinable",
LI: "Letter, Indeclinable",
TI: "Title, Indeclinable",
};
function toBibleHubGreekCode(robinsonCode) {
return robinsonCode
.split(" ")
.map((part) => {
const [posRaw, ...rest] = part.split("-");
const posMatch = /^(\d?)(.*)$/.exec(posRaw);
const abbrev = GREEK_POS_ABBREV[posMatch[2]];
if (!abbrev) return part;
const newPart = [`${posMatch[1]}${abbrev}`];
if (posMatch[2] === "V" && rest.length) {
const tvm = /^(\d?)([A-Z])([A-Z])([A-Z])$/.exec(rest[0]);
if (!tvm) return part;
const [, irregular, tense, voice, mood] = tvm;
newPart.push(`${irregular}${tense}${mood}${voice}`);
if (rest[1] && GREEK_MOOD_NAMES[mood] === "Participle") {
const cng = /^([A-Z])([A-Z])([A-Z])$/.exec(rest[1]);
if (cng) newPart.push(`${cng[1]}${cng[3]}${cng[2]}`);
} else if (rest[1]) {
newPart.push(rest[1]);
}
} else if (rest.length) {
if (GREEK_INDECLINABLE_NAMES[rest[0]]) {
newPart.push(rest[0]);
} else {
const cng = /^([A-Z])([A-Z])([A-Z])$/.exec(rest[0]);
newPart.push(cng ? `${cng[1]}${cng[3]}${cng[2]}` : rest[0]);
}
if (rest[1]) newPart.push(rest[1]);
}
return newPart.join("-");
})
.join(" ");
}
function expandGreekMorphologyPart(part) {
const [posRaw, ...rest] = part.split("-");
const posMatch = /^(\d?)(.*)$/.exec(posRaw);
const posName = GREEK_POS_NAMES[posMatch[2]];
if (!posName) return part;
const segments = [posName];
if (posMatch[2] === "V" && rest.length) {
const tmv = /^(\d?)([A-Z])([A-Z])([A-Z])$/.exec(rest[0]);
if (tmv) {
const [, irregular, tense, mood, voice] = tmv;
const tenseName = GREEK_TENSE_NAMES[tense];
const moodName = GREEK_MOOD_NAMES[mood];
const voiceName = GREEK_VOICE_NAMES[voice];
if (tenseName && moodName && voiceName) {
segments.push(`${irregular ? `${irregular === "2" ? "2nd" : `${irregular}th`} ` : ""}${tenseName} ${moodName} ${voiceName}`);
const trailing = rest[1];
if (moodName === "Participle" && trailing) {
const cgn = /^([A-Z])([A-Z])([A-Z])$/.exec(trailing);
if (cgn) segments.push(expandGreekCaseGenderNumber(cgn[1], cgn[2], cgn[3]));
} else if (moodName !== "Infinitive" && trailing) {
const pn = /^(\d)([A-Z])$/.exec(trailing);
if (pn) segments.push(`${GREEK_PERSON_NAMES[pn[1]]} ${GREEK_NUMBER_NAMES[pn[2]]}`);
}
}
}
} else if (rest.length) {
if (GREEK_INDECLINABLE_NAMES[rest[0]]) {
segments.push(GREEK_INDECLINABLE_NAMES[rest[0]]);
} else {
const cgn = /^([A-Z])([A-Z])([A-Z])$/.exec(rest[0]);
if (cgn) segments.push(expandGreekCaseGenderNumber(cgn[1], cgn[2], cgn[3]));
}
if (rest[1] && GREEK_DEGREE_NAMES[rest[1]]) segments.push(GREEK_DEGREE_NAMES[rest[1]]);
}
return segments.join(" - ");
}
function expandGreekCaseGenderNumber(caseLetter, genderLetter, numberLetter) {
return [GREEK_CASE_NAMES[caseLetter], GREEK_GENDER_NAMES[genderLetter], GREEK_NUMBER_NAMES[numberLetter]]
.filter(Boolean)
.join(" ");
}
const HEBREW_STEM_NAMES = { Qal: "Qal", Nifal: "Nifal", Piel: "Piel", Pual: "Pual", Hiphil: "Hiphil", Hophal: "Hophal", Hithpael: "Hithpael" };
const HEBREW_ASPECT_NAMES = {
Perf: "Perfect", Imperf: "Imperfect", Imp: "Imperative", Inf: "Infinitive Construct",
InfAbs: "Infinitive Absolute", Prtcpl: "Participle", "Prtcpl-Pass": "Participle (Passive)",
};
function expandHebrewMorphology(code) {
const match = /^V-([A-Za-z]+)-([A-Za-z-]+)$/.exec(code);
if (!match) return code;
const stemName = HEBREW_STEM_NAMES[match[1]] ?? match[1];
const aspectName = HEBREW_ASPECT_NAMES[match[2]] ?? match[2];
return `Verb - ${stemName} - ${aspectName}`;
}
const HEBREW_STEM_LETTER_NAMES = {
H: {
q: "Qal", N: "Niphal", p: "Piel", P: "Pual", h: "Hiphil", H: "Hophal", t: "Hithpael", v: "Hishtaphel",
D: "Nithpael", O: "Polal", c: "Tiphil", u: "Hothpaal",
},
A: { a: "Aphel", e: "Shaphel", h: "Haphel", H: "Hophal", i: "Hitpeel", M: "Hitpaal", P: "Hitpeel", p: "Pael", Q: "Peil", q: "Peal", u: "Hitpael", v: "Ishtaphel" },
};
const HEBREW_VERB_FORM_LETTER_NAMES = {
p: "Perfect", q: "Conjunctive Perfect", n: "Imperfect", i: "Imperfect",
j: "Jussive", c: "Cohortative", u: "Conjunctive Imperfect", w: "Consecutive Imperfect", v: "Imperative",
};
const HEBREW_PERSON_LETTER_NAMES = { 1: "First", 2: "Second", 3: "Third" };
const HEBREW_GENDER_LETTER_NAMES = { m: "Masculine", f: "Feminine", b: "Either gender", c: "Either gender" };
const HEBREW_NUMBER_LETTER_NAMES = { s: "Singular", p: "Plural", d: "Dual" };
const HEBREW_STATE_LETTER_NAMES = { a: "Absolute", c: "Construct", d: "Definite" };
const HEBREW_NOUN_SUBTYPE_LETTER_NAMES = { g: "Gentilic", t: "Title" };
const HEBREW_PROPER_NOUN_GENDER_LETTER_NAMES = { f: "Feminine", l: "Location", m: "Masculine", t: "Title" };
const HEBREW_ADJECTIVE_SUBTYPE_LETTER_NAMES = { c: "Numeral", o: "Ordinal" };
const HEBREW_PARTICLE_LETTER_NAMES = {
a: "Article", d: "Article", c: "Conditional Particle", i: "Interrogative Particle",
j: "Interjection", m: "Demonstrative", n: "Negative Particle", o: "Direct Object Marker", r: "Relative Particle",
};
const HEBREW_SUFFIX_FORM_LETTER_NAMES = { d: "Directional Suffix", h: "Paragogic He", n: "Paragogic Nun" };
function describeHebrewGenderNumberState(letters) {
const [gender, number, state] = letters;
return [HEBREW_GENDER_LETTER_NAMES[gender], HEBREW_NUMBER_LETTER_NAMES[number], HEBREW_STATE_LETTER_NAMES[state]]
.filter(Boolean)
.join(" ");
}
function describeHebrewPersonGenderNumber(letters) {
const [person, gender, number] = letters;
return [HEBREW_PERSON_LETTER_NAMES[person], HEBREW_GENDER_LETTER_NAMES[gender], HEBREW_NUMBER_LETTER_NAMES[number]]
.filter(Boolean)
.join(" ");
}
function describeStepBibleHebrewVerb(lang, rest) {
const stemLetter = rest[0];
const formLetter = rest[1];
const tail = rest.slice(2);
const stemName = HEBREW_STEM_LETTER_NAMES[lang]?.[stemLetter] ?? stemLetter;
let formName;
let pgn = "";
if (formLetter === "r" || formLetter === "s") {
formName = formLetter === "s" ? "Participle Passive" : "Participle";
pgn = describeHebrewGenderNumberState(tail);
} else if (tail.length === 1) {
formName = formLetter === "a" ? "Infinitive Absolute" : "Infinitive Construct";
} else {
formName = HEBREW_VERB_FORM_LETTER_NAMES[formLetter] ?? formLetter;
pgn = describeHebrewPersonGenderNumber(tail);
}
return ["Verb", stemName, formName, pgn].filter(Boolean).join(" - ");
}
function describeStepBibleHebrewNoun(rest) {
const subtype = rest[0];
if (subtype === "p") {
return ["Proper Noun", HEBREW_PROPER_NOUN_GENDER_LETTER_NAMES[rest[1]]].filter(Boolean).join(" - ");
}
const qualifier = HEBREW_NOUN_SUBTYPE_LETTER_NAMES[subtype];
const label = qualifier ? `Noun (${qualifier})` : "Noun";
return [label, describeHebrewGenderNumberState(rest.slice(1))].filter(Boolean).join(" - ");
}
function describeStepBibleHebrewAdjective(rest) {
const qualifier = HEBREW_ADJECTIVE_SUBTYPE_LETTER_NAMES[rest[0]];
const label = qualifier ? `Adjective (${qualifier})` : "Adjective";
return [label, describeHebrewGenderNumberState(rest.slice(1))].filter(Boolean).join(" - ");
}
function describeStepBibleHebrewPronoun(rest) {
if (rest[0] !== "p") return "Interrogative Pronoun";
return ["Pronoun", describeHebrewPersonGenderNumber(rest.slice(1))].filter(Boolean).join(" - ");
}
function describeStepBibleHebrewSuffix(rest) {
if (rest[0] === "p") return ["Suffix", describeHebrewPersonGenderNumber(rest.slice(1))].filter(Boolean).join(" - ");
return HEBREW_SUFFIX_FORM_LETTER_NAMES[rest] ?? "Suffix";
}
function describeStepBibleHebrewMorpheme(code) {
const lang = code[0];
const func = code[1];
const rest = code.slice(2);
switch (func) {
case "V": return describeStepBibleHebrewVerb(lang, rest);
case "N": return describeStepBibleHebrewNoun(rest);
case "A": return describeStepBibleHebrewAdjective(rest);
case "T": return HEBREW_PARTICLE_LETTER_NAMES[rest] ?? code;
case "P": return describeStepBibleHebrewPronoun(rest);
case "S": return describeStepBibleHebrewSuffix(rest);
case "C": return "Conjunction";
case "c": return "Conjunction (Sequential)";
case "D": return "Adverb";
case "R": return rest === "d" ? "Preposition (Definite)" : "Preposition";
default: return code;
}
}
function expandStepBibleHebrewMorphology(code) {
const parts = code.split("/").filter(Boolean);
const lang = parts[0][0];
return parts.map((part, i) => describeStepBibleHebrewMorpheme(i === 0 ? part : lang + part)).join(" / ");
}
function expandMorphologyCode(code, lang) {
if (lang === "he") {
return code[0] === "H" || code[0] === "A" ? expandStepBibleHebrewMorphology(code) : expandHebrewMorphology(code);
}
return code.split(" ").map(expandGreekMorphologyPart).join(" / ");
}
const GREEK_LOANWORD_ONLY_NAMES = { HEB: "Hebrew Word", ARAM: "Aramaic Word" };
function wordMorphologyDisplay(word) {
if (!word.morphology) return "-";
if (word.translation === "LXX") return word.morphology;
let code = word.morphology;
const loanword = word.lang === "grc" ? /^(?:(.*)-)?(HEB|ARAM)$/.exec(code) : null;
if (loanword) {
if (!loanword[1] || loanword[1] === "INJ") return GREEK_LOANWORD_ONLY_NAMES[loanword[2]];
code = loanword[1];
}
return expandMorphologyCode(toBibleHubGreekCode(code), word.lang);
}
function buildConcordanceMatchLine(translation, langCode, text, phrases, exact) {
const row = document.createElement("div");
row.className = "search-match-line";
setTranslationColor(row, translation);
const label = document.createElement("span");
label.className = "search-match-label";
label.lang = langCode;
label.textContent = translationMeta(translation).label;
const textEl = document.createElement("span");
textEl.lang = langCode;
appendWithHighlightAll(textEl, text, phrases, exact);
row.append(label, textEl);
return row;
}
function buildConcordanceOriginalLine(lang, forms) {
if (!forms.length) return null;
const row = document.createElement("div");
row.className = "search-match-line search-match-line-original";
setTranslationColor(row, lang === "he" ? "HEB" : "GRK");
const label = document.createElement("span");
label.className = "search-match-label";
label.lang = lang;
label.textContent = lang === "he" ? "HEB" : "GRK";
const textEl = document.createElement("span");
textEl.lang = lang;
forms.forEach(({ word, translit }, index) => {
if (index > 0) {
const separator = document.createElement("span");
separator.className = "concordance-original-separator";
separator.textContent = " / ";
textEl.append(separator);
}
const strong = document.createElement("strong");
strong.className = "concordance-original-word";
strong.textContent = word;
textEl.append(strong);
if (translit) {
textEl.append(document.createTextNode(" "));
const translitEl = document.createElement("span");
translitEl.className = "concordance-original-translit";
translitEl.textContent = `(${translit})`;
textEl.append(translitEl);
}
});
row.append(label, textEl);
return row;
}
function buildConcordanceResultRow(bookId, chapter, verse, matches, lang, panelState, side, code) {
const item = document.createElement("article");
item.className = "search-result";
const content = document.createElement("div");
content.className = "search-result-content";
const reference = document.createElement("div");
reference.className = "search-reference";
const referenceTitle = document.createElement("div");
referenceTitle.className = "search-reference-title";
const referenceText = document.createElement("span");
referenceText.className = "search-reference-text";
say(referenceText, "text", "{}", [bookId, chapter, verse]);
referenceTitle.append(referenceText);
reference.append(referenceTitle);
content.append(reference);
const body = document.createElement("div");
body.className = "search-result-body";
content.append(body);
const fill = ({ chapter: chapterData, interlinear: interlinearData } = {}) => {
const verseTokens = interlinearData?.v.find(([v]) => v === verse)?.[1] ?? [];
const seenForms = new Set();
const originalForms = [];
for (const token of verseTokens) {
if (token[3] !== code) continue;
const key = `${token[0]}|${token[1]}`;
if (seenForms.has(key)) continue;
seenForms.add(key);
originalForms.push({ word: token[0], translit: token[1] });
}
const originalLine = buildConcordanceOriginalLine(lang, originalForms);
if (originalLine) body.append(originalLine);
const verseEntry = chapterData?.v.find(([v]) => v === verse);
const texts = verseEntry?.[1];
const englishPhrases = [...new Set(matches.map((match) => match.english).filter(Boolean))];
const koreanPhrases = [...new Set(matches.map((match) => match.korean).filter(Boolean))];
let shown = false;
if (englishPhrases.length && texts?.KJV) {
body.append(buildConcordanceMatchLine("KJV", "en", texts.KJV, englishPhrases, false));
shown = true;
}
if (koreanPhrases.length && texts?.GAE) {
body.append(buildConcordanceMatchLine("GAE", "ko", texts.GAE, koreanPhrases, true));
shown = true;
}
if (!shown && !originalLine) {
const empty = document.createElement("p");
empty.className = "empty-translation";
say(empty, "text", "Verse text unavailable.");
body.append(empty);
}
};
const actions = document.createElement("div");
actions.className = "search-result-actions";
const viewButton = document.createElement("button");
viewButton.type = "button";
viewButton.className = "button button-primary icon-only-button search-result-action";
say(viewButton, "aria-label", "View {}", [bookId, chapter, verse]);
setRowIconButtonContent(viewButton, `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14"></path>
      <path d="m13 6 6 6-6 6"></path>
    </svg>
  `);
viewButton.addEventListener("click", (event) => {
event.stopPropagation();
if (side) enterMovePicking(bookId, chapter, verse);
else openConcordanceResult(bookId, chapter, verse);
});
const copyButton = document.createElement("button");
copyButton.type = "button";
copyButton.className = "button button-secondary icon-only-button search-result-action";
say(copyButton, "aria-label", "Copy {}", [bookId, chapter, verse]);
setRowIconButtonContent(copyButton, `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="8" y="8" width="11" height="11" rx="2"></rect>
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path>
    </svg>
  `);
copyButton.addEventListener("click", (event) => {
event.stopPropagation();
copyConcordanceResult(bookId, chapter, verse);
});
actions.append(viewButton, copyButton, side
? buildEmbeddedTskLinkButton(panelState, bookId, chapter, verse)
: buildTskLinkButton(bookId, chapter, verse));
reference.append(actions);
item.append(content);
return { item, fill };
}
function openConcordanceResult(bookId, chapter, verse) {
enterMovePicking(bookId, chapter, verse, closeStrongsDialog);
}
async function copyConcordanceResult(bookId, chapter, verse) {
const panelState = activeOrFirstPanel();
const elements = panelElements.get(panelState.id);
elements.panel.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
const loaded = await goToPassage(panelState, { book: bookId, chapter, verse }, { record: true });
if (!loaded) return;
panelState.selectionMode = state.copySelectionMode;
const ref = { chapter, verse };
panelState.selectionAnchor = ref;
panelState.selectionEnd = ref;
panelState.selectedVerses = new Set([verseRefKey(ref)]);
updatePanelSelection(panelState);
await openCopyDialog(panelState);
setCopyTranslations(["KJV", "GAE"]);
copyTranslationControl?.render();
}
async function copySelectedWord(panelState) {
const word = panelState.selectedWord;
if (!word) return;
try {
await writeClipboard(`${word.original} (${word.transliteration})`);
clearWordLookup(panelState);
} catch {
}
}
async function updateTskBookOrChapter(book, chapter) {
const normalizedBook = Math.max(0, Math.min(Number(book) || 0, manifest.books.length - 1));
const normalizedChapter = Math.max(1, Math.min(Number(chapter) || 1, manifest.books[normalizedBook].chapters));
tskViewState.book = normalizedBook;
tskViewState.chapter = normalizedChapter;
tskBookCombo.setValue(normalizedBook);
tskChapterCombo.setItems(chapterItems(normalizedBook));
tskChapterCombo.setValue(normalizedChapter);
const data = await getChapter(normalizedBook, normalizedChapter);
if (tskViewState.book !== normalizedBook || tskViewState.chapter !== normalizedChapter) return;
const verses = data.v.map(([verse]) => ({ value: Number(verse), label: String(verse) }));
tskVerseCombo.setItems(verses);
tskVerseCombo.setValue(verses[0]?.value ?? 1);
}
function setupTskControls() {
tskBookCombo = setupCombobox({
input: tskBookInput,
menu: tskBookInput.closest(".book-combo").querySelector(".combo-menu"),
items: bookItems(),
selectedValue: tskViewState.book,
matches: matchesBook,
onSelect: (book) => updateTskBookOrChapter(book, 1),
});
tskChapterCombo = setupCombobox({
input: tskChapterInput,
menu: tskChapterInput.closest(".chapter-combo").querySelector(".combo-menu"),
items: chapterItems(tskViewState.book),
selectedValue: tskViewState.chapter,
matches: (item, query) => !query.trim() || item.label.startsWith(query.trim()),
onSelect: (chapter) => updateTskBookOrChapter(tskViewState.book, chapter),
});
tskVerseCombo = setupCombobox({
input: tskVerseInput,
menu: tskVerseInput.closest(".verse-combo").querySelector(".combo-menu"),
items: [{ value: 1, label: "1" }],
selectedValue: tskViewState.verse,
matches: (item, query) => !query.trim() || item.label.startsWith(query.trim()),
onSelect: (verse) => goToTskPassage({ book: tskViewState.book, chapter: tskViewState.chapter, verse }),
});
setupDialogChipRowScrollbar(tskTranslationList);
tskTranslationControl = setupDialogTranslationControl({
picker: tskTranslationPicker,
toggle: tskTranslationPickerToggle,
menu: tskTranslationPickerMenu,
list: tskTranslationList,
getOrder: () => tskTranslationOrder,
setOrder: (order) => {
tskTranslationOrder = order;
pruneDialogTranslationStyle(tskTranslationStyle, order);
},
...dialogTranslationStyleControls(tskTranslationStyle, () => tskDialogBody),
offerOriginalLanguages: true,
onChange: () => {
renderTskReferenceList();
},
});
tskTranslationControl.render();
appendTskVerseFoldBar(tskVerseSection, { collapsed: false });
}
function updateTskControls() {
tskBookCombo.setValue(tskViewState.book);
tskChapterCombo.setItems(chapterItems(tskViewState.book));
tskChapterCombo.setValue(tskViewState.chapter);
const verses = verseItems(tskViewState);
tskVerseCombo.setItems(verses);
tskVerseCombo.setValue(tskViewState.verse);
}
async function loadTskChapter() {
try {
tskViewState.data = await getChapter(tskViewState.book, tskViewState.chapter);
} catch (error) {
showLookupEmpty(tskDialogBody, error.message);
return;
}
const verses = verseItems(tskViewState);
const maxVerse = verses.at(-1)?.value ?? 1;
tskViewState.verse = Math.max(1, Math.min(tskViewState.verse, maxVerse));
updateTskControls();
const tskChapterData = await getTskChapter(tskViewState.book, tskViewState.chapter);
const verseTsk = tskChapterData.v.find(([verse]) => verse === tskViewState.verse);
tskViewState.anchors = verseTsk ? verseTsk[1] : [];
renderTskVerseText();
await renderTskReferenceList();
}
async function goToTskPassage(passage, { record = true } = {}) {
const normalized = normalizePassage(passage.book, passage.chapter, passage.verse);
tskViewState.book = normalized.book;
tskViewState.chapter = normalized.chapter;
tskViewState.verse = normalized.verse;
if (record) recordTskHistory(normalized);
await loadTskChapter();
}
let tskHistory = [];
let tskHistoryIndex = -1;
const tskHistoryButtonPairs = [];
function recordTskHistory(passage) {
if (tskHistoryIndex >= 0 && samePassage(tskHistory[tskHistoryIndex], passage)) return;
tskHistory = tskHistory.slice(0, tskHistoryIndex + 1);
tskHistory.push(passage);
if (tskHistory.length > 100) tskHistory.shift();
tskHistoryIndex = tskHistory.length - 1;
updateTskHistoryButtons();
}
function moveTskHistory(direction) {
const nextIndex = tskHistoryIndex + direction;
if (nextIndex < 0 || nextIndex >= tskHistory.length) return null;
tskHistoryIndex = nextIndex;
updateTskHistoryButtons();
return tskHistory[nextIndex];
}
function updateTskHistoryButtons() {
for (const { back, forward } of tskHistoryButtonPairs) {
back.disabled = tskHistoryIndex <= 0;
forward.disabled = tskHistoryIndex < 0 || tskHistoryIndex >= tskHistory.length - 1;
}
}
function registerTskHistoryButtons(back, forward) {
tskHistoryButtonPairs.push({ back, forward });
back.disabled = tskHistoryIndex <= 0;
forward.disabled = tskHistoryIndex < 0 || tskHistoryIndex >= tskHistory.length - 1;
}
registerTskHistoryButtons(tskHistoryBackButton, tskHistoryForwardButton);
tskHistoryBackButton.addEventListener("click", () => {
const passage = moveTskHistory(-1);
if (passage) goToTskPassage(passage, { record: false });
});
tskHistoryForwardButton.addEventListener("click", () => {
const passage = moveTskHistory(1);
if (passage) goToTskPassage(passage, { record: false });
});
async function openTskFromResult(bookId, chapter, verse, panelState = activeOrFirstPanel()) {
if (!tskDialog.open) {
tskTranslationOrder = enabledTranslationIds(panelState).filter(isDialogTranslationId);
seedDialogTranslationStyle(tskTranslationStyle, panelState);
tskTranslationControl?.render();
tskDialog.showModal();
syncDialogHeightToPanel(tskDialog);
}
await goToTskPassage({ book: bookId, chapter, verse });
}
function buildTskLinkButton(bookId, chapter, verse) {
const button = document.createElement("button");
button.type = "button";
button.className = "button button-secondary icon-only-button search-result-action";
say(button, "aria-label", "Cross references for {}", [bookId, chapter, verse]);
setRowIconButtonContent(button, `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
    </svg>
  `);
button.addEventListener("click", (event) => {
event.stopPropagation();
openTskFromResult(bookId, chapter, verse);
});
return button;
}
function anchorWords([anchor, , words]) {
return (words ?? anchor).trim();
}
function placeAnchors(text, anchors) {
const matches = anchors
.filter((entry, index) => !(
index > 0 && entry[2] && findWordMatches(anchorWords(anchors[index - 1]), anchorWords(entry)).length
))
.map((entry) => findWordMatches(text, anchorWords(entry)));
const steps = [];
let best = null;
matches.forEach((places, anchor) => {
for (const range of places) {
const step = { anchor, range, count: 1, sum: range[0], previous: null };
for (const earlier of steps) {
if (earlier.anchor === anchor || earlier.range[1] > range[0]) continue;
const count = earlier.count + 1;
const sum = earlier.sum + range[0];
if (count > step.count || (count === step.count && sum < step.sum)) {
Object.assign(step, { count, sum, previous: earlier });
}
}
steps.push(step);
if (!best || step.count > best.count || (step.count === best.count && step.sum < best.sum)) best = step;
}
});
const placed = new Map();
for (let step = best; step; step = step.previous) placed.set(step.anchor, step.range);
matches.forEach((places, anchor) => {
if (placed.has(anchor) || !places.length) return;
const taken = [...placed.values()];
placed.set(anchor, places.find(([start, end]) => taken.every((range) => end <= range[0] || start >= range[1])) ?? places[0]);
});
return [...placed.values()];
}
function findAnchorRanges(text, anchors) {
const ranges = placeAnchors(text, anchors).map((range) => [...range]);
if (!ranges.length) return ranges;
ranges.sort((a, b) => a[0] - b[0]);
const merged = [ranges[0]];
for (const range of ranges.slice(1)) {
const last = merged[merged.length - 1];
if (range[0] <= last[1]) {
last[1] = Math.max(last[1], range[1]);
} else {
merged.push(range);
}
}
return merged;
}
function appendWithAnchors(element, text, anchors) {
const ranges = findAnchorRanges(text, anchors);
if (!ranges.length) {
element.textContent = text;
return;
}
let cursor = 0;
for (const [start, end] of ranges) {
if (start > cursor) element.append(document.createTextNode(text.slice(cursor, start)));
const span = document.createElement("span");
span.className = "tsk-anchor";
span.textContent = text.slice(start, end);
element.append(span);
cursor = end;
}
if (cursor < text.length) element.append(document.createTextNode(text.slice(cursor)));
}
function renderTskVerseText() {
tskVerseText.replaceChildren();
const verseEntry = tskViewState.data?.v.find(([verse]) => verse === tskViewState.verse);
appendTskVerseLines(tskVerseText, verseEntry ? verseEntry[1] : {}, tskViewState.anchors);
}
const TSK_VERSE_TRANSLATIONS = ["KJV", "GAE"];
function appendTskVerseLines(container, texts, anchors) {
for (const translation of TSK_VERSE_TRANSLATIONS) {
const rawText = hasVerseText(texts[translation]) ? texts[translation] : "";
const line = document.createElement("div");
line.className = "translation-line tsk-verse-line";
line.lang = translationLanguage(translation);
setTranslationColor(line, translation);
const label = document.createElement("span");
label.className = "translation-label";
label.textContent = translationMeta(translation).label;
const text = document.createElement("p");
text.className = "translation-text";
if (translation === "KJV" && rawText && anchors.length) {
appendWithAnchors(text, rawText, anchors);
} else {
text.textContent = rawText || "";
}
line.append(label, text);
container.append(line);
}
}
function buildTskResultRow(bookId, chapter, verse) {
const item = document.createElement("article");
item.className = "search-result";
const content = document.createElement("div");
content.className = "search-result-content";
const reference = document.createElement("div");
reference.className = "search-reference";
const referenceTitle = document.createElement("div");
referenceTitle.className = "search-reference-title";
const referenceText = document.createElement("span");
say(referenceText, "text", "{}", [bookId, chapter, verse]);
referenceTitle.append(referenceText);
reference.append(referenceTitle);
content.append(reference);
const body = document.createElement("div");
body.className = "search-result-body";
content.append(body);
const fill = (chapterData) => {
appendTranslationMatchLines(body, verseTextsOf(chapterData, verse), tskTranslationOrder, tskTranslationStyle, { book: bookId });
};
const actions = document.createElement("div");
actions.className = "search-result-actions";
const viewButton = document.createElement("button");
viewButton.type = "button";
viewButton.className = "button button-primary icon-only-button search-result-action";
say(viewButton, "aria-label", "View {}", [bookId, chapter, verse]);
setRowIconButtonContent(viewButton, `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14"></path>
      <path d="m13 6 6 6-6 6"></path>
    </svg>
  `);
viewButton.addEventListener("click", (event) => {
event.stopPropagation();
openTskResult(bookId, chapter, verse);
});
const copyButton = document.createElement("button");
copyButton.type = "button";
copyButton.className = "button button-secondary icon-only-button search-result-action";
say(copyButton, "aria-label", "Copy {}", [bookId, chapter, verse]);
setRowIconButtonContent(copyButton, `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="8" y="8" width="11" height="11" rx="2"></rect>
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path>
    </svg>
  `);
copyButton.addEventListener("click", (event) => {
event.stopPropagation();
copyTskResult(bookId, chapter, verse);
});
actions.append(viewButton, copyButton, buildTskLinkButton(bookId, chapter, verse));
reference.append(actions);
item.append(content);
return { item, fill };
}
let tskListHydrator = null;
async function renderTskReferenceList() {
tskListHydrator?.dispose();
tskListHydrator = null;
const anchors = tskViewState.anchors;
if (!anchors.length) {
showLookupEmpty(tskDialogBody, "No cross references found.");
return;
}
const results = document.createElement("div");
results.className = "tsk-results";
const nav = document.createElement("div");
nav.className = "tsk-word-nav";
const list = document.createElement("div");
list.className = "tsk-anchor-list";
const hydrator = createLazyRowHydrator({
root: list,
isStillWanted: () => tskDialog.open && list.isConnected,
load: (key) => loadChapterForRow(key, tskTranslationOrder),
});
tskListHydrator = hydrator;
anchors.forEach(([anchor, refs], index) => {
const anchorId = `tsk-anchor-${index}`;
const navButton = document.createElement("button");
navButton.type = "button";
navButton.className = "tsk-word-nav-item";
const word = document.createElement("span");
word.className = "tsk-word-nav-word";
word.textContent = anchor;
const count = document.createElement("span");
count.className = "tsk-word-nav-count";
count.textContent = ` (${refs.length})`;
navButton.append(word, count);
navButton.addEventListener("click", () => {
scrollListItemIntoView(list, list.querySelector(`[data-anchor-id="${anchorId}"]`));
});
nav.append(navButton);
const section = document.createElement("section");
section.className = "tsk-anchor-section";
section.dataset.anchorId = anchorId;
const heading = document.createElement("h3");
heading.className = "tsk-anchor-heading";
heading.textContent = anchor;
section.append(heading);
for (const [bookId, chapter, verse] of refs) {
const row = buildTskResultRow(bookId, chapter, verse);
hydrator.register(row.item, `${bookId}:${chapter}`, row.fill);
section.append(row.item);
}
list.append(section);
});
results.append(nav, list);
tskDialogBody.replaceChildren(results);
}
function openTskResult(bookId, chapter, verse) {
enterMovePicking(bookId, chapter, verse, closeTskDialog);
}
async function copyTskResult(bookId, chapter, verse) {
await openCopyDialogForVerse(bookId, chapter, verse, tskTranslationOrder, tskTranslationStyle.dimmedTranslations);
}
async function openTskDialog(panelState) {
if (panelState) {
const verse = panelState.lastClickedVerse ?? panelState.verse;
tskViewState.book = panelState.book;
tskViewState.chapter = panelState.lastClickedVerse != null
? panelState.lastClickedChapter ?? panelState.chapter
: panelState.chapter;
tskViewState.verse = verse;
recordTskHistory(currentPassage(tskViewState));
tskTranslationOrder = enabledTranslationIds(panelState).filter(isDialogTranslationId);
seedDialogTranslationStyle(tskTranslationStyle, panelState);
} else if (tskHistoryIndex < 0) {
tskViewState.book = 0;
tskViewState.chapter = 1;
tskViewState.verse = 1;
const sourcePanel = activeOrFirstPanel();
tskTranslationOrder = enabledTranslationIds(sourcePanel).filter(isDialogTranslationId);
seedDialogTranslationStyle(tskTranslationStyle, sourcePanel);
}
tskTranslationControl?.render();
tskDialog.showModal();
tskDialog.focus();
syncDialogHeightToPanel(tskDialog);
await loadTskChapter();
}
function closeTskDialog() {
tskDialog.close();
}
function positionPanelOptionsDialog() {
panelOptionsDialog.style.maxHeight = "";
panelOptionsDialog.style.overflowY = "";
const anchor = panelOptionsToggle.getBoundingClientRect();
const rect = panelOptionsDialog.getBoundingClientRect();
const gap = 6;
const left = Math.max(8, Math.min(anchor.right, window.innerWidth) - rect.width);
const below = window.innerHeight - anchor.bottom - gap - 8;
const above = anchor.top - gap - 8;
const openAbove = below < rect.height && above > below;
panelOptionsDialog.style.left = `${left}px`;
panelOptionsDialog.style.top = openAbove ? "auto" : `${anchor.bottom + gap}px`;
panelOptionsDialog.style.bottom = openAbove ? `${window.innerHeight - anchor.top + gap}px` : "auto";
const room = Math.floor(openAbove ? above : below);
if (rect.height > room) {
panelOptionsDialog.style.maxHeight = `${Math.max(room, 64)}px`;
panelOptionsDialog.style.overflowY = "auto";
}
}
function openPanelOptionsDialog() {
panelOptionsDialog.show();
positionPanelOptionsDialog();
panelOptionsToggle.setAttribute("aria-expanded", "true");
}
function closePanelOptionsDialog() {
if (!panelOptionsDialog.open) return;
closePanelFitCountList();
panelOptionsDialog.close();
panelOptionsToggle.setAttribute("aria-expanded", "false");
}
function closePanelFitCountList() {
if (panelFitCountMenu.hidden) return;
panelFitCountMenu.hidden = true;
panelFitCountInput.setAttribute("aria-expanded", "false");
panelFitCountInput.closest(".combo").dispatchEvent(new CustomEvent("combo-restore"));
}
async function openDictionaryDialogDefault() {
strongsDialog.showModal();
strongsDialog.focus();
syncDialogHeightToPanel(strongsDialog);
await renderStrongsDialog({ strongs: "H0001", original: "H0001", lang: "he" }, activeOrFirstPanel());
}
panelOptionsToggle.addEventListener("click", () => {
if (panelOptionsDialog.open) closePanelOptionsDialog();
else openPanelOptionsDialog();
});
document.addEventListener(
"pointerdown",
(event) => {
if (!panelOptionsDialog.open) return;
if (panelOptionsDialog.contains(event.target) || panelOptionsToggle.contains(event.target)) return;
closePanelOptionsDialog();
shieldOutsidePress(event);
},
true,
);
document.addEventListener(
"keydown",
(event) => {
if (event.key !== "Escape" || !panelOptionsDialog.open) return;
if (!panelFitCountMenu.hidden) closePanelFitCountList();
else closePanelOptionsDialog();
},
true,
);
window.addEventListener("resize", () => {
if (panelOptionsDialog.open) positionPanelOptionsDialog();
});
panelOptionsHighlightButton.addEventListener("click", () => {
closePanelOptionsDialog();
openHighlightListDialog();
});
panelOptionsBookmarkButton.addEventListener("click", () => {
closePanelOptionsDialog();
openBookmarkListDialog();
});
panelOptionsNoteButton.addEventListener("click", () => {
closePanelOptionsDialog();
openNoteListDialog();
});
panelOptionsDictionaryButton.addEventListener("click", () => {
closePanelOptionsDialog();
openDictionaryDialogDefault();
});
panelOptionsTskButton.addEventListener("click", () => {
closePanelOptionsDialog();
openTskDialog();
});
panelOptionsInfoButton.addEventListener("click", () => {
closePanelOptionsDialog();
openInfoDialog();
});
async function fetchChaptersByKey(chapterKeys, order = []) {
const settled = await Promise.allSettled(
[...chapterKeys].map(async (key) => {
const [bookId, chapter] = key.split(":").map(Number);
return [key, await getChapterWithOriginals(bookId, chapter, order)];
}),
);
return new Map(settled.filter((result) => result.status === "fulfilled").map((result) => result.value));
}
function buildStateListReferenceRow(bookId, chapter, verse, closeDialog) {
const item = document.createElement("article");
item.className = "search-result";
const content = document.createElement("div");
content.className = "search-result-content";
const reference = document.createElement("div");
reference.className = "search-reference";
const referenceTitle = document.createElement("div");
referenceTitle.className = "search-reference-title";
const referenceText = document.createElement("span");
say(referenceText, "text", "{}", [bookId, chapter, verse]);
referenceTitle.append(referenceText);
reference.append(referenceTitle);
content.append(reference);
const body = document.createElement("div");
body.className = "search-result-body";
content.append(body);
const actions = document.createElement("div");
actions.className = "search-result-actions";
const viewButton = document.createElement("button");
viewButton.type = "button";
viewButton.className = "button button-primary icon-only-button search-result-action";
say(viewButton, "aria-label", "View {}", [bookId, chapter, verse]);
viewButton.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14"></path>
      <path d="m13 6 6 6-6 6"></path>
    </svg>
  `;
viewButton.addEventListener("click", (event) => {
event.stopPropagation();
enterMovePicking(bookId, chapter, verse, closeDialog);
});
actions.append(viewButton);
item.append(content);
return { item, body, actions, reference };
}
const DELETE_CONFIRM_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
const DELETE_CANCEL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>';
function attachDeleteConfirm(trashButton, { buttonClass, confirmLabel, cancelLabel, about, onConfirm, onToggle, onCancel }) {
const control = document.createElement("span");
control.className = "delete-control";
if (trashButton.parentNode) trashButton.replaceWith(control);
const group = document.createElement("span");
group.className = "delete-confirm";
group.hidden = true;
const confirmButton = document.createElement("button");
confirmButton.type = "button";
confirmButton.className = `${buttonClass} delete-confirm-yes`;
say(confirmButton, "aria-label", confirmLabel, about);
confirmButton.innerHTML = DELETE_CONFIRM_ICON;
const cancelButton = document.createElement("button");
cancelButton.type = "button";
cancelButton.className = `${buttonClass} delete-confirm-no`;
say(cancelButton, "aria-label", cancelLabel, about);
cancelButton.innerHTML = DELETE_CANCEL_ICON;
group.append(confirmButton, cancelButton);
control.append(trashButton, group);
trashButton.setAttribute("aria-expanded", "false");
const isOpen = () => !group.hidden;
const setOpen = (open) => {
if (open === isOpen()) return;
group.hidden = !open;
control.classList.toggle("delete-confirming", open);
trashButton.setAttribute("aria-expanded", String(open));
onToggle?.(open);
};
trashButton.addEventListener("click", (event) => {
event.stopPropagation();
setOpen(!isOpen());
});
confirmButton.addEventListener("click", (event) => {
event.stopPropagation();
setOpen(false);
onConfirm();
});
cancelButton.addEventListener("click", (event) => {
event.stopPropagation();
setOpen(false);
onCancel?.();
});
return { control, group, setOpen, isOpen };
}
let openResultDeleteConfirm = null;
function buildDeleteResultActionButton(label, about, onDelete) {
const button = document.createElement("button");
button.type = "button";
button.className = "button button-secondary icon-only-button search-result-action";
say(button, "aria-label", label, about);
button.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16"></path>
      <path d="M6 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"></path>
      <path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13"></path>
      <path d="M10 11v6M14 11v6"></path>
    </svg>
  `;
const confirm = attachDeleteConfirm(button, {
buttonClass: "button button-secondary icon-only-button search-result-action",
confirmLabel: `${label}: delete`,
cancelLabel: `${label}: keep`,
about,
onConfirm: onDelete,
onToggle: (open) => {
if (open) {
if (openResultDeleteConfirm && openResultDeleteConfirm !== confirm) openResultDeleteConfirm.setOpen(false);
openResultDeleteConfirm = confirm;
} else if (openResultDeleteConfirm === confirm) {
openResultDeleteConfirm = null;
}
},
});
return confirm.control;
}
function buildCopyResultActionButton(bookId, chapter, verse, onCopy) {
const button = document.createElement("button");
button.type = "button";
button.className = "button button-secondary icon-only-button search-result-action";
say(button, "aria-label", "Copy {}", [bookId, chapter, verse]);
button.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="8" y="8" width="11" height="11" rx="2"></rect>
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path>
    </svg>
  `;
button.addEventListener("click", (event) => {
event.stopPropagation();
onCopy();
});
return button;
}
async function openHighlightListDialog() {
highlightListDialog.showModal();
highlightListDialog.focus();
syncDialogHeightToPanel(highlightListDialog);
await renderHighlightList();
}
function closeHighlightListDialog() {
highlightListDialog.close();
}
function groupedStateEntries(stateMap) {
const groups = new Map();
for (const key of Object.keys(stateMap)) {
const [translation, book, chapter, verse] = key.split(":");
if (!translationMeta(translation)) continue;
const groupKey = `${book}:${chapter}:${verse}`;
if (!groups.has(groupKey)) {
groups.set(groupKey, { book: Number(book), chapter: Number(chapter), verse: Number(verse), entries: [] });
}
groups.get(groupKey).entries.push({ translation, value: stateMap[key] });
}
return [...groups.values()].sort(
(a, b) => a.book - b.book || a.chapter - b.chapter || a.verse - b.verse,
);
}
async function renderHighlightList() {
const groups = groupedStateEntries(state.highlights);
if (!groups.length) {
showLookupEmpty(highlightListBody, "No highlights yet.");
return;
}
showLookupEmpty(highlightListBody, "Loading…");
const chapterKeys = new Set(groups.map((group) => `${group.book}:${group.chapter}`));
const highlightedVersions = groups.flatMap((group) => group.entries.map((entry) => entry.translation));
const chaptersByKey = await fetchChaptersByKey(chapterKeys, highlightedVersions);
if (!highlightListDialog.open) return;
const list = document.createElement("div");
list.className = "tsk-anchor-list";
for (const group of groups) list.append(buildHighlightResultRow(group, chaptersByKey));
highlightListBody.replaceChildren(list);
}
function buildHighlightResultRow(group, chaptersByKey) {
const { book: bookId, chapter, verse, entries } = group;
const { item, body, actions, reference } = buildStateListReferenceRow(bookId, chapter, verse, closeHighlightListDialog);
const texts = verseTextsOf(chaptersByKey.get(`${bookId}:${chapter}`), verse);
for (const entry of entries) {
const text = texts[entry.translation];
const hasContent = hasVerseText(text);
const row = document.createElement("div");
row.className = "search-match-line";
setTranslationColor(row, entry.translation);
const label = document.createElement("span");
label.className = "search-match-label";
label.lang = translationLanguage(entry.translation);
label.textContent = translationMeta(entry.translation).label;
row.append(label);
const textWrap = document.createElement("p");
textWrap.className = "search-match-text";
if (hasContent) {
const mark = document.createElement("span");
mark.className = "translation-text-highlight";
styleHighlightMark(mark, entry.value);
if (ORIGINAL_LANGUAGE_IDS.includes(entry.translation)) {
fillOriginalLanguageText(textWrap, entry.translation, text, mark);
} else {
mark.textContent = text;
}
textWrap.append(mark);
}
row.append(textWrap);
body.append(row);
}
actions.append(
buildCopyResultActionButton(bookId, chapter, verse, () => {
openCopyDialogForVerse(bookId, chapter, verse, entries.map((entry) => entry.translation));
}),
buildTskLinkButton(bookId, chapter, verse),
buildDeleteResultActionButton("Remove highlight for {}", [bookId, chapter, verse], () => {
for (const entry of entries) delete state.highlights[highlightKey(entry.translation, bookId, chapter, verse)];
saveState();
for (const panel of state.panels) {
if (panelShowsChapter(panel, bookId, chapter)) renderPanelBody(panel);
}
renderHighlightList();
}),
);
reference.append(actions);
return item;
}
let bookmarkListTranslationOrder = [];
let bookmarkListTranslationControl;
const bookmarkListTranslationStyle = createDialogTranslationStyle();
function setupBookmarkListControls() {
setupDialogChipRowScrollbar(bookmarkListTranslationList);
bookmarkListTranslationControl = setupDialogTranslationControl({
picker: bookmarkListTranslationPicker,
toggle: bookmarkListTranslationPickerToggle,
menu: bookmarkListTranslationPickerMenu,
list: bookmarkListTranslationList,
getOrder: () => bookmarkListTranslationOrder,
setOrder: (order) => {
bookmarkListTranslationOrder = order;
pruneDialogTranslationStyle(bookmarkListTranslationStyle, order);
},
...dialogTranslationStyleControls(bookmarkListTranslationStyle, () => bookmarkListBody),
offerOriginalLanguages: true,
onChange: () => {
renderBookmarkList();
},
});
bookmarkListTranslationControl.render();
}
async function openBookmarkListDialog() {
if (!bookmarkListTranslationOrder.length) {
const panelState = activeOrFirstPanel();
bookmarkListTranslationOrder = enabledTranslationIds(panelState).filter(isDialogTranslationId);
seedDialogTranslationStyle(bookmarkListTranslationStyle, panelState);
bookmarkListTranslationControl.render();
}
bookmarkListDialog.showModal();
bookmarkListDialog.focus();
syncDialogHeightToPanel(bookmarkListDialog);
await renderBookmarkList();
}
function closeBookmarkListDialog() {
bookmarkListDialog.close();
}
async function renderBookmarkList() {
const verses = Object.keys(state.bookmarks)
.filter((key) => state.bookmarks[key])
.map((key) => {
const [book, chapter, verse] = key.split(":").map(Number);
return { book, chapter, verse };
})
.sort((a, b) => a.book - b.book || a.chapter - b.chapter || a.verse - b.verse);
if (!verses.length) {
showLookupEmpty(bookmarkListBody, "No bookmarks yet.");
return;
}
showLookupEmpty(bookmarkListBody, "Loading…");
const chapterKeys = new Set(verses.map((entry) => `${entry.book}:${entry.chapter}`));
const chaptersByKey = await fetchChaptersByKey(chapterKeys, bookmarkListTranslationOrder);
if (!bookmarkListDialog.open) return;
const list = document.createElement("div");
list.className = "tsk-anchor-list";
for (const { book, chapter, verse } of verses) {
list.append(buildBookmarkResultRow(book, chapter, verse, chaptersByKey));
}
bookmarkListBody.replaceChildren(list);
}
function buildBookmarkResultRow(bookId, chapter, verse, chaptersByKey) {
const { item, body, actions, reference } = buildStateListReferenceRow(bookId, chapter, verse, closeBookmarkListDialog);
const texts = verseTextsOf(chaptersByKey.get(`${bookId}:${chapter}`), verse);
appendTranslationMatchLines(body, texts, bookmarkListTranslationOrder, bookmarkListTranslationStyle, { book: bookId });
actions.append(
buildCopyResultActionButton(bookId, chapter, verse, () => {
openCopyDialogForVerse(bookId, chapter, verse, bookmarkListTranslationOrder, bookmarkListTranslationStyle.dimmedTranslations);
}),
buildTskLinkButton(bookId, chapter, verse),
buildDeleteResultActionButton("Remove bookmark for {}", [bookId, chapter, verse], () => {
delete state.bookmarks[bookmarkKey(bookId, chapter, verse)];
saveState();
for (const panel of state.panels) {
if (panelShowsChapter(panel, bookId, chapter)) renderPanelBody(panel);
}
renderBookmarkList();
}),
);
reference.append(actions);
return item;
}
async function openNoteListDialog() {
noteListDialog.showModal();
noteListDialog.focus();
syncDialogHeightToPanel(noteListDialog);
renderNoteList();
}
function closeNoteListDialog() {
noteListDialog.close();
}
function renderNoteList() {
const verses = Object.entries(state.notes)
.map(([key, text]) => {
const [book, chapter, verse] = key.split(":").map(Number);
return { book, chapter, verse, text };
})
.sort((a, b) => a.book - b.book || a.chapter - b.chapter || a.verse - b.verse);
if (!verses.length) {
showLookupEmpty(noteListBody, "No memos yet.");
return;
}
const list = document.createElement("div");
list.className = "tsk-anchor-list";
for (const entry of verses) list.append(buildNoteResultRow(entry));
noteListBody.replaceChildren(list);
}
function buildNoteResultRow({ book: bookId, chapter, verse, text }) {
const { item, body, actions, reference } = buildStateListReferenceRow(bookId, chapter, verse, closeNoteListDialog);
const key = noteKey(bookId, chapter, verse);
body.append(buildEditableNoteField(key, text, () => renderNoteList()));
actions.append(
buildCopyResultActionButton(bookId, chapter, verse, () => {
const panelState = activeOrFirstPanel();
const enabled = enabledTranslationIds(panelState);
const offered = enabled.filter(isDialogTranslationId);
openCopyDialogForVerse(bookId, chapter, verse, offered.length ? offered : enabled, panelHiddenTranslations(panelState));
}),
buildTskLinkButton(bookId, chapter, verse),
buildDeleteResultActionButton("Remove memo for {}", [bookId, chapter, verse], () => {
delete state.notes[key];
saveState();
for (const panel of state.panels) {
if (panelShowsChapter(panel, bookId, chapter)) renderPanelBody(panel);
}
renderNoteList();
}),
);
reference.append(actions);
return item;
}
function openInfoDialog() {
showInfoLanguage();
infoDialog.showModal();
infoDialog.focus();
syncDialogHeightToPanel(infoDialog);
}
function closeInfoDialog() {
infoDialog.close();
}
const infoContents = { en: infoDialog.querySelector(".info-results"), ko: null };
async function showInfoLanguage() {
if (inKorean() && !infoContents.ko) {
try {
const response = await fetch(`./assets/info/ko.html?v=${ASSET_VERSION}`);
if (!response.ok) return;
const page = document.createElement("template");
page.innerHTML = await response.text();
infoContents.ko ??= page.content.querySelector(".info-results");
} catch {
return;
}
}
const shown = infoDialog.querySelector(".info-results");
if (shown !== infoContents[state.language]) shown.replaceWith(infoContents[state.language]);
}
infoDialog.addEventListener("click", (event) => {
const { infoTarget } = event.target.closest("[data-info-target]")?.dataset ?? {};
if (infoTarget) document.getElementById(infoTarget).scrollIntoView({ behavior: "smooth", block: "start" });
});
function openSearch() {
const activePanel = state.panels.find((panel) => panel.id === activePanelId);
searchTranslationOrder = enabledTranslationIds(activePanel).filter(isDialogTranslationId);
searchTranslationStyle.dimmedTranslations = activePanel ? panelHiddenTranslations(activePanel) : [];
searchTranslationControl?.render();
searchDialog.showModal();
syncDialogHeightToPanel(searchDialog);
requestAnimationFrame(() => searchInput.focus());
}
function closeSearch() {
searchTranslationControl?.close();
searchDialog.close();
}
function runSearch(query) {
const translations = searchTranslationOrder.filter((id) => !searchTranslationStyle.dimmedTranslations.includes(id));
searchBookList.replaceChildren();
searchResults.replaceChildren();
if (!translations.length) {
searchMeta.textContent = uiWords("Select at least one translation.");
return;
}
searchRequestId += 1;
searchMeta.textContent = "";
searchWorker.postMessage({ type: "search", requestId: searchRequestId, query, translations });
}
let searchHistory = [];
let searchHistoryIndex = -1;
const searchHistoryButtonPairs = [];
function recordSearchHistory(query) {
if (searchHistoryIndex >= 0 && searchHistory[searchHistoryIndex] === query) return;
searchHistory = searchHistory.slice(0, searchHistoryIndex + 1);
searchHistory.push(query);
if (searchHistory.length > 100) searchHistory.shift();
searchHistoryIndex = searchHistory.length - 1;
updateSearchHistoryButtons();
}
function moveSearchHistory(direction) {
const nextIndex = searchHistoryIndex + direction;
if (nextIndex < 0 || nextIndex >= searchHistory.length) return null;
searchHistoryIndex = nextIndex;
updateSearchHistoryButtons();
return searchHistory[nextIndex];
}
function updateSearchHistoryButtons() {
for (const { back, forward } of searchHistoryButtonPairs) {
back.disabled = searchHistoryIndex <= 0;
forward.disabled = searchHistoryIndex < 0 || searchHistoryIndex >= searchHistory.length - 1;
}
}
function registerSearchHistoryButtons(back, forward) {
searchHistoryButtonPairs.push({ back, forward });
back.disabled = searchHistoryIndex <= 0;
forward.disabled = searchHistoryIndex < 0 || searchHistoryIndex >= searchHistory.length - 1;
}
registerSearchHistoryButtons(searchHistoryBackButton, searchHistoryForwardButton);
searchHistoryBackButton.addEventListener("click", () => {
const query = moveSearchHistory(-1);
if (query == null) return;
searchInput.value = query;
runSearch(query);
});
searchHistoryForwardButton.addEventListener("click", () => {
const query = moveSearchHistory(1);
if (query == null) return;
searchInput.value = query;
runSearch(query);
});
searchWorker.addEventListener("message", (event) => {
const message = event.data;
if (message.requestId !== searchRequestId) return;
if (message.type === "progress") {
searchMeta.textContent = "";
} else if (message.type === "result") {
renderSearchResults(
message.query,
message.matches,
message.bookCounts,
message.totalTranslationMatches,
message.elapsedMs,
);
} else if (message.type === "error") {
searchMeta.textContent = `Search failed: ${message.error}`;
}
});
const SEARCH_RESULTS_CHUNK = 60;
const SEARCH_RESULTS_JUMP_CHUNK = 150;
let searchRenderToken = 0;
function renderSearchResults(query, matches, bookCounts, totalTranslationMatches, elapsedMs) {
searchBookList.replaceChildren();
searchResults.replaceChildren();
const token = ++searchRenderToken;
const grouped = new Map();
for (const [translation, book, chapter, verse, text] of matches) {
const key = `${book}:${chapter}:${verse}`;
if (!grouped.has(key)) grouped.set(key, { book, chapter, verse, lines: [] });
grouped.get(key).lines.push({ translation, text });
}
const groups = [...grouped.values()].sort(
(a, b) => a.book - b.book || a.chapter - b.chapter || a.verse - b.verse,
);
searchMeta.textContent = "";
if (!groups.length) {
const empty = document.createElement("div");
empty.className = "panel-message";
say(empty, "text", "No results. Try another word or a shorter form.");
searchResults.append(empty);
return;
}
const translationOrder = [...searchTranslationOrder];
let rendered = 0;
const sentinel = document.createElement("div");
sentinel.className = "search-results-sentinel";
sentinel.setAttribute("aria-hidden", "true");
const observer = typeof IntersectionObserver === "function"
? new IntersectionObserver((entries) => {
if (token === searchRenderToken && entries.some((entry) => entry.isIntersecting)) {
renderThrough(rendered + SEARCH_RESULTS_CHUNK);
}
}, { root: searchResults, rootMargin: "0px 0px 1500px 0px" })
: null;
function renderThrough(end) {
if (token !== searchRenderToken) return;
const limit = observer ? Math.min(groups.length, end) : groups.length;
const fragment = document.createDocumentFragment();
for (; rendered < limit; rendered += 1) {
fragment.append(buildSearchResultItem(groups[rendered], query, translationOrder));
}
sentinel.remove();
searchResults.append(fragment);
if (rendered < groups.length) {
searchResults.append(sentinel);
observer.unobserve(sentinel);
observer.observe(sentinel);
} else {
observer?.disconnect();
}
}
async function renderThroughGroup(index) {
while (token === searchRenderToken && rendered <= index) {
renderThrough(rendered + SEARCH_RESULTS_JUMP_CHUNK);
if (rendered <= index) await new Promise((resolve) => requestAnimationFrame(resolve));
}
}
const firstGroupOfBook = new Map();
groups.forEach((result, index) => {
if (!firstGroupOfBook.has(result.book)) firstGroupOfBook.set(result.book, index);
});
const total = document.createElement("div");
total.className = "search-book-total";
const totalName = document.createElement("span");
totalName.className = "search-book-total-name";
say(totalName, "text", "Total");
const totalCount = document.createElement("span");
totalCount.className = "search-book-total-count";
const totalMatches = bookCounts.reduce((sum, [, count]) => sum + count, 0);
totalCount.textContent = ` (${totalMatches.toLocaleString()})`;
total.append(totalName, totalCount);
searchBookList.append(total);
for (const [bookIndex, count] of bookCounts) {
const link = document.createElement("button");
link.className = "search-book-link";
link.type = "button";
say(link, "text", `{} (${count.toLocaleString()})`, [bookIndex]);
link.addEventListener("click", async () => {
searchBookList.querySelectorAll(".search-book-link").forEach((item) => {
item.toggleAttribute("aria-current", item === link);
});
await renderThroughGroup(firstGroupOfBook.get(bookIndex) ?? 0);
if (token !== searchRenderToken) return;
const target = searchResults.querySelector(`.search-result[data-book="${bookIndex}"]`);
target?.scrollIntoView({ behavior: "smooth", block: "start" });
});
searchBookList.append(link);
}
renderThrough(SEARCH_RESULTS_CHUNK);
}
function buildSearchResultItem(result, query, translationOrder) {
const item = document.createElement("article");
item.className = "search-result";
item.dataset.book = String(result.book);
const content = document.createElement("div");
content.className = "search-result-content";
const reference = document.createElement("div");
reference.className = "search-reference";
const referenceTitle = document.createElement("div");
referenceTitle.className = "search-reference-title";
const referenceText = document.createElement("span");
const passage = [result.book, result.chapter, result.verse];
say(referenceText, "text", "{}", passage);
referenceTitle.append(referenceText);
reference.append(referenceTitle);
content.append(reference);
const body = document.createElement("div");
body.className = "search-result-body";
content.append(body);
result.lines.sort(
(a, b) => translationOrder.indexOf(a.translation) - translationOrder.indexOf(b.translation),
);
for (const line of result.lines) {
const row = document.createElement("div");
row.className = "search-match-line";
setTranslationColor(row, line.translation);
const label = document.createElement("span");
label.className = "search-match-label";
label.lang = translationLanguage(line.translation);
label.textContent = translationMeta(line.translation).label;
const text = document.createElement("span");
if (ORIGINAL_LANGUAGE_IDS.includes(line.translation)) {
text.lang = translationLanguage(line.translation);
if (line.translation === "HEB") text.dir = "rtl";
appendHighlightedOriginal(text, line.text, query);
} else {
appendHighlighted(text, line.text, query);
}
row.append(label, text);
body.append(row);
}
const actions = document.createElement("div");
actions.className = "search-result-actions";
const viewButton = document.createElement("button");
viewButton.type = "button";
viewButton.className = "button button-primary icon-only-button search-result-action";
say(viewButton, "aria-label", "View {}", passage);
setRowIconButtonContent(viewButton, `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12h14"></path>
        <path d="m13 6 6 6-6 6"></path>
      </svg>
    `);
viewButton.addEventListener("click", (event) => {
event.stopPropagation();
openSearchResult(result);
});
const copyButton = document.createElement("button");
copyButton.type = "button";
copyButton.className = "button button-secondary icon-only-button search-result-action";
say(copyButton, "aria-label", "Copy {}", passage);
setRowIconButtonContent(copyButton, `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="8" y="8" width="11" height="11" rx="2"></rect>
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path>
      </svg>
    `);
copyButton.addEventListener("click", (event) => {
event.stopPropagation();
copySearchResult(result);
});
actions.append(viewButton, copyButton, buildTskLinkButton(result.book, result.chapter, result.verse));
reference.append(actions);
item.append(content);
return item;
}
function appendHighlighted(element, text, query) {
const normalizedText = text.toLocaleLowerCase();
const terms = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
const ranges = [];
for (const term of terms) {
let cursor = 0;
while (cursor < normalizedText.length) {
const index = normalizedText.indexOf(term, cursor);
if (index < 0) break;
ranges.push([index, index + term.length]);
cursor = index + term.length;
}
}
appendMarkedRanges(element, text, mergeRanges(ranges));
}
function mergeRanges(ranges) {
ranges.sort((a, b) => a[0] - b[0]);
const merged = [];
for (const range of ranges) {
const last = merged[merged.length - 1];
if (last && range[0] <= last[1]) {
last[1] = Math.max(last[1], range[1]);
} else {
merged.push(range);
}
}
return merged;
}
function appendMarkedRanges(element, text, ranges, appendText = (container, piece) => container.append(document.createTextNode(piece))) {
let cursor = 0;
for (const [start, end] of ranges) {
if (start > cursor) appendText(element, text.slice(cursor, start));
const mark = document.createElement("mark");
appendText(mark, text.slice(start, end));
element.append(mark);
cursor = end;
}
if (cursor < text.length) appendText(element, text.slice(cursor));
}
const HEBREW_FINAL_TO_PLAIN = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
function foldOriginalWithMap(text) {
let folded = "";
const starts = [];
const ends = [];
let offset = 0;
for (const char of text) {
const next = offset + char.length;
for (const part of char.normalize("NFD")) {
if (/\p{M}/u.test(part)) {
if (ends.length) ends[ends.length - 1] = next;
continue;
}
let kept = part.toLocaleLowerCase().replace(/ς/g, "σ");
if (HEBREW_FINAL_TO_PLAIN[kept]) kept = HEBREW_FINAL_TO_PLAIN[kept];
if (/[־‐-―-]/.test(kept)) kept = " ";
else if (/[^\p{L}\p{N}\s]/u.test(kept)) continue;
for (let index = 0; index < kept.length; index += 1) {
folded += kept[index];
starts.push(offset);
ends.push(next);
}
}
offset = next;
}
return { folded, starts, ends };
}
function appendHighlightedOriginal(element, text, query) {
const { folded, starts, ends } = foldOriginalWithMap(text);
const terms = foldOriginalWithMap(query.normalize("NFKC")).folded.split(/\s+/).filter(Boolean);
const ranges = [];
for (const term of terms) {
let cursor = 0;
while (cursor < folded.length) {
const index = folded.indexOf(term, cursor);
if (index < 0) break;
ranges.push([starts[index], ends[index + term.length - 1]]);
cursor = index + term.length;
}
}
appendMarkedRanges(element, text, mergeRanges(ranges), fillInterlinearOriginal);
}
function openSearchResult(result) {
enterMovePicking(result.book, result.chapter, result.verse, closeSearch);
}
async function copySearchResult(result) {
await openCopyDialogForVerse(result.book, result.chapter, result.verse, searchTranslationOrder, searchTranslationStyle.dimmedTranslations);
}
function escapeHtml(value) {
return String(value)
.replaceAll("&", "&amp;")
.replaceAll("<", "&lt;")
.replaceAll(">", "&gt;")
.replaceAll('"', "&quot;")
.replaceAll("'", "&#039;");
}
function keepFilesOnDevice() {
if (!("serviceWorker" in navigator) || window.location.hostname === "localhost") return;
const { serviceWorker } = navigator;
const firstVisit = !serviceWorker.controller;
const start = async () => {
try {
await serviceWorker.register("./sw.js");
if (!firstVisit) return;
const { active } = await serviceWorker.ready;
active.postMessage({ type: "keep", urls: performance.getEntriesByType("resource").map(({ name }) => name) });
} catch {
}
};
if (document.readyState === "complete") start();
else window.addEventListener("load", start, { once: true });
}
async function init() {
try {
const response = await fetchData(`./data/manifest.json?v=${DATA_VERSION}`);
if (!response.ok) throw new Error(`Could not load site data (${response.status})`);
manifest = await response.json();
state = loadState();
sanitizeState();
for (const panel of state.panels) {
if (panel.linkGroupId != null && panel.linkGroupId >= linkGroupIdCounter) linkGroupIdCounter = panel.linkGroupId;
}
applyTouchPanelCount();
applyTheme();
applyLanguage();
applyPageFontSize();
setupDialogChipRowScrollbar(copyTranslations);
setupDialogChipRowScrollbar(searchTranslationList);
setupDialogChipRowScrollbar(highlightTranslations);
copyTranslationControl = setupDialogTranslationControl({
picker: copyTranslationPicker,
toggle: copyTranslationPickerToggle,
menu: copyTranslationPickerMenu,
list: copyTranslations,
getOrder: () => copyTranslationOrder,
setOrder: (order) => {
copyTranslationOrder = order;
pruneDialogTranslationStyle(copyTranslationStyle, order);
},
...dialogTranslationHideControls(copyTranslationStyle),
offerOriginalLanguages: true,
onChange: () => {
copyStatus.textContent = "";
},
});
searchTranslationOrder = [...DEFAULT_ENABLED_TRANSLATIONS];
searchTranslationControl = setupDialogTranslationControl({
picker: searchTranslationPicker,
toggle: searchTranslationPickerToggle,
menu: searchTranslationPickerMenu,
list: searchTranslationList,
getOrder: () => searchTranslationOrder,
setOrder: (order) => {
searchTranslationOrder = order;
pruneDialogTranslationStyle(searchTranslationStyle, order);
},
...dialogTranslationHideControls(searchTranslationStyle),
offerOriginalLanguages: true,
onChange: () => {
const query = searchInput.value.trim();
if (searchDialog.open && query) runSearch(query);
},
});
highlightTranslationControl = setupDialogTranslationControl({
picker: highlightTranslationPicker,
toggle: highlightTranslationPickerToggle,
menu: highlightTranslationPickerMenu,
list: highlightTranslations,
getOrder: () => highlightTranslationOrder,
setOrder: (order) => {
highlightTranslationOrder = order;
pruneDialogTranslationStyle(highlightTranslationStyle, order);
},
...dialogTranslationHideControls(highlightTranslationStyle),
offerOriginalLanguages: true,
onChange: () => {
highlightStatus.textContent = "";
},
});
setupTskControls();
setupBookmarkListControls();
copyRange = createPassageRange({
bookInput: copyBookInput,
startChapterInput: copyChapterInput,
startVerseInput: copyStartVerseInput,
endChapterInput: copyEndChapterInput,
endVerseInput: copyEndVerseInput,
});
highlightRange = createPassageRange({
bookInput: highlightBookInput,
startChapterInput: highlightChapterInput,
startVerseInput: highlightStartVerseInput,
endChapterInput: highlightEndChapterInput,
endVerseInput: highlightEndVerseInput,
});
noteRange = createPassageRange({
bookInput: noteBookInput,
startChapterInput: noteChapterInput,
startVerseInput: noteStartVerseInput,
endChapterInput: noteEndChapterInput,
endVerseInput: noteEndVerseInput,
});
setupCombobox({
input: panelFitCountInput,
menu: panelFitCountMenu,
items: Array.from({ length: MAX_PANEL_FIT_COUNT - 1 }, (_, index) => ({ value: index + 2, label: String(index + 2) })),
selectedValue: state.panelFitCount,
matches: (item, query) => !query.trim() || item.label.startsWith(query.trim()),
isDisabled: (item) => exactPanelFitWidth(item.value) < MIN_PANEL_WIDTH,
onSelect: (n) => {
state.panelFitCount = n;
exitPanelFullscreen();
if (desktopLikePanels()) setDesktopPanelMode(n);
else setTouchPanelCount(2);
},
selectOnFocus: false,
closeOnRepress: true,
});
for (const panel of state.panels) createPanelElement(panel);
if (desktopLikePanels()) applyDesktopPanelWidths();
saveState();
keepFilesOnDevice();
if (inKorean()) showInfoLanguage();
} catch (error) {
panelTrack.innerHTML = `<div class="panel-message error">Could not start the site: ${escapeHtml(error.message)}<br />Use a local HTTP server when previewing.</div>`;
}
}
siteBrand.addEventListener("click", resetSite);
siteBrand.addEventListener("keydown", (event) => {
if (event.key !== "Enter" && event.key !== " ") return;
event.preventDefault();
resetSite();
});
addPanelButton.addEventListener("click", () => {
exitPanelFullscreen();
if (pendingMoveReference) moveToNewPanel();
else if (pendingLinkSource) linkToNewPanel();
else addPanel();
});
cancelMovePickingButton.addEventListener("click", exitMovePicking);
cancelLinkPickingButton.addEventListener("click", exitLinkPicking);
panelCountOneButton.addEventListener("click", () => {
exitPanelFullscreen();
if (desktopLikePanels()) setDesktopPanelMode(1);
else setTouchPanelCount(1);
});
panelCountTwoButton.addEventListener("click", () => {
exitPanelFullscreen();
if (desktopLikePanels()) setDesktopPanelMode(state.panelFitCount);
else setTouchPanelCount(2);
});
themeLightButton.addEventListener("click", () => setTheme("light"));
themeDarkButton.addEventListener("click", () => setTheme("dark"));
languageEnglishButton.addEventListener("click", () => setLanguage("en"));
languageKoreanButton.addEventListener("click", () => setLanguage("ko"));
pageFontSizeDownButton.addEventListener("click", () => changePageFontSize(-1));
pageFontSizeUpButton.addEventListener("click", () => changePageFontSize(1));
openSearchButton.addEventListener("click", openSearch);
closeSearchButton.addEventListener("click", closeSearch);
searchDialog.addEventListener("click", (event) => {
if (event.target === searchDialog) closeSearch();
});
closeCopyButton.addEventListener("click", closeCopyDialog);
cancelCopyButton?.addEventListener("click", closeCopyDialog);
confirmCopyButton.addEventListener("click", copySelectedVerses);
function setCopyOrder(order) {
copyOrder = order;
for (const option of copyOrderOptions) {
const selected = option.dataset.copyOrder === order;
option.classList.toggle("selected", selected);
option.setAttribute("aria-pressed", String(selected));
}
}
for (const option of copyOrderOptions) {
option.addEventListener("click", () => setCopyOrder(option.dataset.copyOrder));
}
function setCopyReadingNumbering(value) {
copyReadingNumbering = value;
for (const option of copyNumberingOptions) {
const selected = option.dataset.copyNumbering === value;
option.classList.toggle("selected", selected);
option.setAttribute("aria-pressed", String(selected));
}
}
for (const option of copyNumberingOptions) {
option.addEventListener("click", () => setCopyReadingNumbering(option.dataset.copyNumbering));
}
function setCopyReadingModeOn(on) {
copyReadingModeOn = on;
copyDivisionOn.classList.toggle("selected", !on);
copyDivisionOn.setAttribute("aria-pressed", String(!on));
copyDivisionOff.classList.toggle("selected", on);
copyDivisionOff.setAttribute("aria-pressed", String(on));
copyOrderGroupEl.hidden = on;
copyNumberingGroupEl.hidden = !on;
say(copyOrderLegendEl, "text", on ? "Numbering" : "Order");
}
copyDivisionOn.addEventListener("click", () => setCopyReadingModeOn(false));
copyDivisionOff.addEventListener("click", () => setCopyReadingModeOn(true));
copyDialog.addEventListener("click", (event) => {
if (event.target === copyDialog) closeCopyDialog();
});
closeHighlightButton.addEventListener("click", closeHighlightDialog);
confirmHighlightButton.addEventListener("click", applyHighlight);
highlightColorGrid.addEventListener("click", (event) => {
const cell = event.target.closest(".chip-color-cell");
if (cell) setHighlightColor(cell.dataset.color);
});
highlightDialog.addEventListener("click", (event) => {
if (event.target === highlightDialog) closeHighlightDialog();
});
highlightManagePopup.addEventListener("mousedown", (event) => {
if (event.target === highlightManagePopup) event.preventDefault();
});
highlightColorPopup.addEventListener("mousedown", (event) => {
if (event.target === highlightColorPopup) event.preventDefault();
});
const highlightDeleteConfirm = attachDeleteConfirm(highlightManageRemoveButton, {
buttonClass: "delete-confirm-popup-button",
confirmLabel: "Remove highlight",
cancelLabel: "Keep highlight",
onConfirm: removeHighlight,
onToggle: () => {
positionHighlightManagePopup();
positionHighlightColorPopup();
},
});
highlightManageSwatch.addEventListener("click", () => {
if (highlightManageTarget) setHighlightColorGridOpen(highlightColorPopup.hidden);
});
highlightColorPopup.addEventListener("click", (event) => {
const cell = event.target.closest(".chip-color-cell");
if (cell) setHighlightManageColor(cell.dataset.color);
});
document.addEventListener("pointerdown", (event) => {
if (highlightManagePopup.hidden) return;
if (highlightManagePopup.contains(event.target) || highlightColorPopup.contains(event.target)) return;
hideHighlightManagePopup();
shieldOutsidePress(event);
}, true);
document.addEventListener("scroll", () => {
if (!highlightManagePopup.hidden) hideHighlightManagePopup();
}, true);
bookmarkManagePopup.addEventListener("mousedown", (event) => {
if (event.target === bookmarkManagePopup) event.preventDefault();
});
const bookmarkDeleteConfirm = attachDeleteConfirm(bookmarkManageRemoveButton, {
buttonClass: "delete-confirm-popup-button",
confirmLabel: "Remove bookmark",
cancelLabel: "Keep bookmark",
onConfirm: removeBookmark,
onToggle: () => positionBookmarkManagePopup(),
onCancel: () => hideBookmarkManagePopup(),
});
document.addEventListener("pointerdown", (event) => {
if (bookmarkManagePopup.hidden) return;
if (bookmarkManagePopup.contains(event.target)) return;
hideBookmarkManagePopup();
shieldOutsidePress(event);
}, true);
document.addEventListener("scroll", () => {
if (!bookmarkManagePopup.hidden) hideBookmarkManagePopup();
}, true);
chipModePopup.addEventListener("mousedown", (event) => {
if (event.target === chipModePopup) event.preventDefault();
});
chipColorPopup.addEventListener("mousedown", (event) => {
if (event.target === chipColorPopup) event.preventDefault();
});
for (const button of chipModeStyleButtons) {
button.addEventListener("click", () => toggleChipModeStyle(button.dataset.style));
}
chipModeColorButton.addEventListener("click", () => {
if (chipModeTarget) setChipColorGridOpen(chipColorPopup.hidden);
});
chipColorPopup.addEventListener("click", (event) => {
const cell = event.target.closest(".chip-color-cell");
if (cell) applyChipModeColor(cell.dataset.color);
});
for (const button of chipModeParts.querySelectorAll(".chip-mode-part")) {
button.addEventListener("click", () => toggleChipModePart(button.dataset.part));
}
document.addEventListener("pointerdown", (event) => {
if (chipModePopup.hidden) return;
if (chipModePopup.contains(event.target) || chipColorPopup.contains(event.target)) return;
const onOpener = isChipModeOpener(event.target);
hideChipModePopup();
shieldOutsidePress(event, { onOpener });
}, true);
document.addEventListener("scroll", () => {
if (!chipModePopup.hidden && !chipModeScrollCloseSuppressed) hideChipModePopup();
}, true);
closeNoteButton.addEventListener("click", closeNoteDialog);
confirmNoteButton.addEventListener("click", applyNote);
noteDialog.addEventListener("click", (event) => {
if (event.target === noteDialog) closeNoteDialog();
});
noteViewPopup.addEventListener("mousedown", (event) => {
if (event.target === noteViewPopup) event.preventDefault();
});
const noteDeleteConfirm = attachDeleteConfirm(noteViewRemoveButton, {
buttonClass: "delete-confirm-popup-button",
confirmLabel: "Remove memo",
cancelLabel: "Keep memo",
onConfirm: removeNote,
onToggle: (open) => {
const { group } = noteDeleteConfirm;
const width = group.getBoundingClientRect().width + (Number.parseFloat(getComputedStyle(group).marginLeft) || 0);
noteViewBody.style.marginRight = open ? `${width}px` : "";
positionNoteViewPopup();
},
});
noteViewBody.addEventListener("click", () => noteDeleteConfirm.setOpen(false), true);
document.addEventListener("pointerdown", (event) => {
if (noteViewPopup.hidden) return;
if (noteViewPopup.contains(event.target)) return;
hideNoteViewPopup();
shieldOutsidePress(event);
}, true);
document.addEventListener("scroll", () => {
if (!noteViewPopup.hidden) hideNoteViewPopup();
}, true);
closeStrongsButton.addEventListener("click", closeStrongsDialog);
strongsDialog.addEventListener("click", (event) => {
if (event.target === strongsDialog) closeStrongsDialog();
});
closeTskButton.addEventListener("click", closeTskDialog);
tskDialog.addEventListener("click", (event) => {
if (event.target === tskDialog) closeTskDialog();
});
closeHighlightListButton.addEventListener("click", closeHighlightListDialog);
highlightListDialog.addEventListener("click", (event) => {
if (event.target === highlightListDialog) closeHighlightListDialog();
});
closeBookmarkListButton.addEventListener("click", closeBookmarkListDialog);
bookmarkListDialog.addEventListener("click", (event) => {
if (event.target === bookmarkListDialog) closeBookmarkListDialog();
});
closeNoteListButton.addEventListener("click", closeNoteListDialog);
noteListDialog.addEventListener("click", (event) => {
if (event.target === noteListDialog) closeNoteListDialog();
});
closeInfoButton.addEventListener("click", closeInfoDialog);
infoDialog.addEventListener("click", (event) => {
if (event.target === infoDialog) closeInfoDialog();
});
searchForm.addEventListener("submit", (event) => {
event.preventDefault();
const query = searchInput.value.trim();
if (query.length < 1) return;
runSearch(query);
recordSearchHistory(query);
});
searchInputClear.addEventListener("click", () => {
searchInput.value = "";
searchInput.focus();
});
portraitLayout.addEventListener("change", schedulePanelLayoutAlignment);
phonePortraitLayout.addEventListener("change", schedulePanelLayoutAlignment);
phonePortraitLayout.addEventListener("change", refreshPanelBodies);
touchPanelToggleLayout.addEventListener("change", schedulePanelLayoutAlignment);
touchPanelToggleLayout.addEventListener("change", syncTrackFreeScroll);
init();
