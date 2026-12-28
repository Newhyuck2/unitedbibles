const STORAGE_KEY = "side-by-side-bible:v1";
// Every translation's own accent color -- its chip name, the label above its
// verse text, its row in the picker menus. Each one is a cell of
// TEXT_COLOR_PALETTE below, so the text-color grid can ring the cell that is
// the translation's own (see syncChipModeColorSelection). NIV, ESV, GAE,
// SAENEW, HEB, GRK and LXX sit on the cells nearest the muted colors they used
// to have (blue, brown-orange, teal-green, purple, gold-brown, indigo, olive
// green -- LXX's, a light green, is the faintest on the light page at about
// 2.8:1); the others were picked to stay apart: no two of these twenty are
// closer than about 12 in CIEDE2000, and all but LXX read at 3:1 or better.
// KLB's brick red (dark red berry 1) replaced the vivid #cc0000 for a calmer
// tone; the darker reds (#a61c00, #990000, #660000, #5b0f00) all sit within
// 4-9 of NRSV's #85200c, so this is the calmest red cell that keeps the 12.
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
// The chip mode popup's three independent text-style toggles (B/I/U -- see
// showChipModePopup), by the key each popup button carries in data-style.
// Each is kept as the list of translation ids that have it switched on, on a
// panel and on a dialog's own style object alike (see
// createDialogTranslationStyle) -- so wherever all three have to be saved,
// pruned, copied or remapped together, loop over these field names instead
// of spelling each one out.
const TEXT_STYLE_FIELDS = {
  bold: "boldTranslations",
  italic: "italicTranslations",
  underline: "underlineTranslations",
};

// The text-color picker's palette -- the grid the chip mode popup's color
// circle opens (#chip-color-popup), the same standard palette Google Docs,
// Sheets and Slides use: 10 columns x 8 rows, one swatch per cell, hex values
// as those apps define them. Row 1 is the black-to-white gray ramp. Row 2 holds
// the ten bright base colors (red berry, red, orange, yellow, green, cyan,
// cornflower blue, blue, purple, magenta), rows 3-5 their light 3/2/1 tints
// and rows 6-8 their dark 1/2/3 shades. Every translation's own accent color
// (TRANSLATION_COLORS) is one of these cells.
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
// Row 1 -- black, the grays and white -- is the palette's colorless row: a
// pick from it recolors the text only, while a pick from any other row also
// recolors the translation's name label (see chromaticTextColor).
const NEUTRAL_TEXT_COLORS = new Set(TEXT_COLOR_PALETTE[0]);
// The two ends of the gray ramp -- black (row 1, column 1) and white (row 1,
// column 10) -- are special in one way: whichever matches the current theme
// (black on the light theme, white on the dark one, see themeTextColor) stands
// for the page's own text color, the one a translation shows while it has no
// pick of its own (dark ink on the light theme, near-white on the dark one --
// not a literal #000000 or #ffffff). Picking it removes the translation's
// entry (see setTranslationTextColor), so the text keeps following the theme
// by itself when the theme is switched. The opposite end is an ordinary pick,
// painted exactly as chosen -- white text on the light page, black text on the
// dark one -- even though that is hard to read.
const BLACK_TEXT_COLOR = TEXT_COLOR_PALETTE[0][0];
const WHITE_TEXT_COLOR = TEXT_COLOR_PALETTE[0][9];
// What the old "gray" pick painted on the light theme (its dark-theme value
// was a different token); a save that still holds it moves to the nearest
// gray of the palette.
const LEGACY_GRAY_TEXT_COLOR = "#918c84";
const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/;
// The lightest surface body text sits on in the dark theme (--surface-strong
// there) and the contrast a lifted color has to reach against it.
const DARK_TEXT_SURFACE = "#2c2721";
const DARK_TEXT_MIN_CONTRAST = 4.7;

// A highlight's fill comes from the very same palette as a text color (see
// TEXT_COLOR_PALETTE): 8 rows x 10 columns, 80 cells, the black-to-white gray
// row included. A highlight is saved as the hex of its cell. Unlike a text
// color, no cell stands for "no pick", and none is a translation's own accent
// color to ring: every cell is just a color.
const HIGHLIGHT_PALETTE_COLORS = PALETTE_COLORS;
// The six named colors earlier saves hold (the old picker's pastels: #ffd9d9,
// #ffebd3, #fff9cf, #dbf2d7, #d9ecfb, #eee2f8), each on the cell of the
// palette's first light-tint row ("light ... 3") of the same hue -- the nearest
// in lightness and chroma to what it used to paint, so existing highlights keep
// their look (see normalizedHighlightColor). Picked by hue rather than by
// distance: for such pale colors a lightness match alone puts the old purple
// on the blue cell. The old picker's first color, red, is also what the
// highlight dialog starts on.
const LEGACY_HIGHLIGHT_COLORS = {
  red: "#f4cccc",
  orange: "#fce5cd",
  yellow: "#fff2cc",
  green: "#d9ead3",
  blue: "#cfe2f3",
  purple: "#d9d2e9",
};
const DEFAULT_HIGHLIGHT_COLOR = LEGACY_HIGHLIGHT_COLORS.red;
// Inks to try, in order of preference, for the text on a highlight's fill:
// the usual dark ink first (what every old pastel took), then white and
// black for the darker and the mid-tone cells (see highlightInk).
const HIGHLIGHT_INKS = ["#221f1a", "#ffffff", "#000000"];
const HIGHLIGHT_INK_MIN_CONTRAST = 4.5;
// The least contrast a translation's own text-color pick keeps on a highlight's
// fill (see styleHighlightMark) -- the usual floor for large text and UI parts.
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

// [L, a, b] in OKLab (Ottosson's matrices) -- the space the palette's steps
// were laid out in, so "same hue and chroma, different lightness" holds here.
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

// OKLCH back to a hex color, shrinking the chroma until it fits the sRGB gamut.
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

// What a picked text color paints as in the dark theme: itself if it already
// reads against the dark page, otherwise the same hue and chroma lifted just
// far enough in lightness to reach DARK_TEXT_MIN_CONTRAST. So a dark pick (one
// of the dark shades or dark grays) stays a color of its own family instead
// of disappearing into the page. The light theme paints a pick exactly as
// chosen, and so does a highlighted verse in either theme (the fill under it
// is the same in both, not the dark page -- see styleHighlightMark). A
// translation's accent color (TRANSLATION_COLORS) is lifted the same way for
// the dark theme -- see TRANSLATION_COLORS_DARK. Pure black is the one
// exception: it can only be picked on the dark page on purpose (the grid's
// black cell is "no pick" on the light theme only), so it stays the black that
// was asked for.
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

// A saved text-color pick as the palette stores it: the lowercase hex of one
// of its cells (black and white included -- as the end of the gray row
// opposite the current theme they are real picks, see BLACK_TEXT_COLOR). A
// save from before the palette existed holds "own" (the translation's own
// color) or "gray" instead; each becomes the palette cell nearest to what it
// used to paint -- a colored cell for "own" (rows 2-8, which is the
// translation's own accent cell), a gray for "gray" -- so existing picks keep
// their look. A hex that is no cell of this palette (a pick saved while an
// earlier palette was in use) moves to the nearest cell, so the grid can
// always show which color is applied: a gray to the nearest gray, anything
// else to the nearest of all. Anything that isn't a hex is dropped.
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

// The cell that stands for "no pick" in the grid: the end of the gray ramp that
// matches the text the page paints a translation in while it has none -- black
// on the light theme, white on the dark one. Picking it clears a translation's
// pick (see setTranslationTextColor); picking the other end sets that literal
// color.
function themeTextColor() {
  return state.theme === "dark" ? WHITE_TEXT_COLOR : BLACK_TEXT_COLOR;
}

// The part of a text-color pick that carries over to the translation's name
// label (the "NIV" above its verse text): a pick from any colored cell --
// everything but the colorless first row of black, grays and white -- repaints
// the label too, while no pick at all and that row's grays leave it in the
// translation's own accent color. Returns the pick when it carries over, null
// when it doesn't.
function chromaticTextColor(color) {
  return typeof color === "string" && HEX_COLOR_PATTERN.test(color) && !NEUTRAL_TEXT_COLORS.has(color) ? color : null;
}

// A saved highlight color as the highlight palette stores it: the lowercase
// hex of one of its 80 cells. One of the six names an earlier save holds
// becomes its cell (see LEGACY_HIGHLIGHT_COLORS); a hex that is no cell of the
// palette moves to the nearest cell, so the grid can always show which color a
// highlight has. Anything else is dropped, and the highlight with it.
function normalizedHighlightColor(value) {
  if (typeof value !== "string") return null;
  if (Object.hasOwn(LEGACY_HIGHLIGHT_COLORS, value)) return LEGACY_HIGHLIGHT_COLORS[value];
  const hex = value.toLowerCase();
  if (!HEX_COLOR_PATTERN.test(hex)) return null;
  return HIGHLIGHT_PALETTE_COLORS.includes(hex) ? hex : nearestPaletteColor(hex, HIGHLIGHT_PALETTE_COLORS);
}

const highlightInks = new Map();

// The ink for text sitting on a highlight of this fill color. The old six
// fills were all light pastels, so the text on them was always the same dark
// ink; the palette also has dark and mid-tone cells, where that ink would
// vanish. So: the usual dark ink if it reads on the fill (at least 4.5:1),
// otherwise white, otherwise black -- and if none of the three reaches 4.5
// (it can't happen: black does from 4.6 up wherever white falls short) the best
// of them. The same in both themes, since the fill itself is.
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

// Paints one highlighted run of verse text (a panel's or the highlight list's
// .translation-text-highlight span): its fill, and the ink that reads on it.
// A translation's own text-color pick (`pick`, in a panel) still shows on its
// highlighted verses, exactly as picked in both themes -- it is the reader's
// explicit choice, and the fill under it is theme-independent -- unless it
// would all but vanish on this fill (under 3:1, say a dark blue pick on a dark
// blue highlight), when the run falls back to the ink highlightInk chooses.
function styleHighlightMark(mark, color, pick = null) {
  const keepPick = typeof pick === "string"
    && HEX_COLOR_PATTERN.test(pick)
    && contrastRatio(color, pick) >= HIGHLIGHT_PICK_MIN_CONTRAST;
  mark.style.setProperty("--highlight-color", color);
  mark.style.setProperty("--highlight-ink", keepPick ? pick : highlightInk(color));
}

// LXX (the Septuagint interlinear) is switched off for now. ORIGINAL_LANGUAGE_META
// below leaves it out, and that list is the only way any part of the app
// learns of it: the panels' version picker, the copy/highlight/TSK/search/
// bookmark windows' pickers, the search and a save's panel chips (sanitizeState
// keeps only listed ids, so a panel that had LXX opens without it). Nothing else
// was taken away: its data (data/interlinear-lxx/, data/search/LXX.json, built
// by scripts/build_interlinear_lxx.py and export_original_search.py) and every
// code path that handles it are still here, and highlights made on LXX verses
// stay saved (the highlight list just leaves them out while it is off -- see
// groupedStateEntries). Setting this to true brings it all back.
const LXX_ENABLED = false;

// Hebrew/Greek interlinear "translations" are synthetic: they are not part of
// manifest.translations (no exported text data exists for them yet), so they
// are resolved via ORIGINAL_LANGUAGE_META instead of the manifest lookup.
// Exactly one of the two may be enabled per panel at a time, and it always
// tracks the testament of the panel's current book (see
// syncOriginalLanguageForTestament).
const ORIGINAL_LANGUAGE_META = {
  HEB: { id: "HEB", label: "HEB", name: "Hebrew Interlinear", testament: "old", exclusive: true },
  GRK: { id: "GRK", label: "GRK", name: "Greek Interlinear", testament: "new", exclusive: true },
  // Listed only while LXX_ENABLED (above) is true.
  // A second, independent OT option -- unlike HEB/GRK (exclusive: true),
  // LXX is a full peer of any other translation: it can sit alongside HEB
  // (even both at once), hides/shows with a plain click like a real
  // translation (see toggleTranslationChip's own EXCLUSIVE_ORIGINAL_LANGUAGE_IDS
  // check), and is never removed just because HEB was just added or vice
  // versa (see onToggle below). It still only has OT data of its own (see
  // the picker's testament gating, unaffected by exclusive) and still
  // renders as an interlinear word row rather than plain text (see every
  // *other* ORIGINAL_LANGUAGE_IDS check, which stays the full list of three).
  // Crossing from the NT back into the OT still lands on HEB by default
  // every time, same as before LXX existed (see originalLanguageForTestament,
  // which only ever knows about the exclusive pair) -- LXX is something the
  // reader opts into, never automatic.
  ...(LXX_ENABLED
    ? { LXX: { id: "LXX", label: "LXX", name: "Septuagint Interlinear", testament: "old", exclusive: false } }
    : {}),
};
// Why an original language picked in the copy or highlight window can have
// nothing to give for a passage (see copySelectedVerses, applyHighlight).
const ORIGINAL_LANGUAGE_TESTAMENT_NOTE = LXX_ENABLED
  ? "HEB and LXX are Old Testament texts, GRK the New Testament's."
  : "HEB is an Old Testament text, GRK the New Testament's.";
const ORIGINAL_LANGUAGE_IDS = Object.keys(ORIGINAL_LANGUAGE_META);
// HEB/GRK only -- the one shared "original language" slot (see
// activeOriginalLanguageId, originalLanguageHidden, syncOriginalLanguageForTestament):
// exactly one of these two is ever enabled per panel, auto-tracking the
// book's own testament. LXX sits outside this -- see its own comment above.
const EXCLUSIVE_ORIGINAL_LANGUAGE_IDS = ORIGINAL_LANGUAGE_IDS.filter((id) => ORIGINAL_LANGUAGE_META[id].exclusive);
// The two lines of an interlinear word block (see buildInterlinearWordRow)
// that HEB/GRK's own chip mode popup can hide -- the original-language word
// itself between them always stays. See originalLanguageHiddenParts.
const ORIGINAL_LANGUAGE_PARTS = ["translit", "gloss"];

// STR/TSK are "study tool" slots, not translations: picking one shows that
// tool's own content (Strong's dictionary, TSK cross-references) embedded in
// the panel instead of a version's Bible text, in place of whatever
// translations are currently enabled there (see
// toggleStudyTool/renderPanelBody). Like HEB/GRK, they carry no manifest
// entry, so they're resolved here rather than through the manifest lookup.
const STUDY_TOOL_META = {
  STR: { id: "STR", label: "STR", name: "Strong's Concordance" },
  TSK: { id: "TSK", label: "TSK", name: "Treasury of Scripture Knowledge" },
};
const STUDY_TOOL_IDS = Object.keys(STUDY_TOOL_META);

// NOTE sits in the translation picker's own "Study" section alongside STR/
// TSK (see renderDialogTranslationPickerMenu), but unlike them it is NOT a
// study tool: it never replaces the panel's own translations (see
// STUDY_TAB_IDS below, kept deliberately separate from STUDY_TOOL_IDS so
// none of the exclusive-pane logic above ever picks it up), and it carries
// no Bible text of its own to search/copy/index (see isDialogTranslationId)
// -- see buildTranslationLinesInto's own NOTE branch for what it renders
// instead: one row per already-enabled real translation, showing that
// translation's own note for this verse in place of its Bible text.
// On screen it is "MEMO" / "Memo", as the feature is called everywhere else;
// the id stays NOTE, which saved panels go by.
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
// Dimmed chip text: paler than full strength but still legible on white.
const DIM_TRANSLATION_COLORS = blendTranslationColors(0.55);
// What each accent color paints as in the dark theme: itself where it already
// reads against the dark page, otherwise lifted in lightness only as far as
// it takes (see darkThemeTextColor) -- so a dark shade like KJV's keeps its hue
// instead of vanishing into the charcoal panel.
const TRANSLATION_COLORS_DARK = Object.fromEntries(
  Object.entries(TRANSLATION_COLORS).map(([id, hex]) => [id, darkThemeTextColor(hex)]),
);

// Gives an element a translation's accent color for the stylesheet to paint
// its name with (--translation-color, and --translation-color-dark under the
// dark theme -- see .translation-label and the other name rules in styles.css).
function setTranslationColor(element, id) {
  element.style.setProperty("--translation-color", TRANSLATION_COLORS[id]);
  element.style.setProperty("--translation-color-dark", TRANSLATION_COLORS_DARK[id]);
}
// Two versions: the app's own files change with every build, what is under
// data/ only now and then. Each data file is asked for at its own version, so
// a build that leaves the data alone leaves everything a reader has already
// downloaded of it good.
const ASSET_VERSION = document.querySelector('meta[name="asset-version"]').content;
const DATA_VERSION = document.querySelector('meta[name="data-version"]').content;
// ---- The app's own words, in English or Korean --------------------------------
// The ⋮ popup's Language row picks one of the two (state.language, see
// setLanguage) for the app's own words and the names of the books. What is the
// same in both: the Bible's text, the versions' names, the copied text (a book
// named in the version's own language, see buildCopyText), and everything of
// the STR views but the books' names and the total -- its fields and what
// stands in them are English -- as well as the titles of the STR and TSK
// windows.
//
// index.html and the code below say everything in English; what KOREAN_WORDS
// has for it takes its place. {} is where what the words are about goes: a
// passage, a version.
const KOREAN_WORDS = {
  // The header and its ⋮ popup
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
  // A panel and its settings popup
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
  // Books, chapters and verses to pick from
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
  // Versions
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
  // Verses selected, a word selected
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
  // The copy, highlight and memo windows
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
  // Search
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
  // Lists of verses: search results, STR, TSK, highlights, bookmarks, memos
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

// Words in the language picked. `about` is what goes in their {}: a version's
// name as it is, or [book], or [book, chapter, verse].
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

// Everything on screen that says something in the language picked, with the
// English it is made from: { place: [english, about] }, a place being "text" or
// an attribute's name. What a change of language is written anew from (see
// applyLanguage), whatever the element said last.
const saidIn = new WeakMap();

// Puts words (see uiWords) in an element, as its text or in an attribute, and
// remembers them.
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
  // The page is lang="en" as a whole: Korean words say what they are, for
  // their typeface and where their lines may break.
  if (inKorean() && said !== english) element.lang = "ko";
  else element.removeAttribute("lang");
}

// The words index.html itself has (the text of what is marked data-words, and
// every label, tooltip and placeholder KOREAN_WORDS knows) are remembered the
// first time they are to be Korean: until then the page is as it came. The STR
// views' number and transliteration boxes stay English, and the Information
// window has a text of its own for either language (see showInfoLanguage).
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

// Writes everything under root in the language picked.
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
// Bare touch-capability check, independent of width -- used to tell a
// genuine touch/mobile layout (where touchPanelCount's own 1-or-2 choice
// is a real, deliberate preference) apart from a plain mouse-driven
// desktop window that has simply narrowed past mobileLayout's own
// width-only breakpoint (where it isn't a preference at all, just this
// session's last-saved default -- see updatePanelCountControls).
const coarsePointer = window.matchMedia("(any-pointer: coarse)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
// Whether the last key pressed was Tab, the key that moves focus from control
// to control: a panel's text box shows its focus ring only when Tab brought
// focus there (see tab-focused in createPanelElement).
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
// The window's passage row -- book, then start chapter:verse - end
// chapter:verse (see createPassageRange) -- made once the manifest is in.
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
// The dialog's own color picker: the highlight palette (see
// HIGHLIGHT_PALETTE_COLORS) laid out right in the dialog -- its cells are built
// at startup (see highlightDialogColorCells).
const highlightColorGrid = document.querySelector("#highlight-color-grid");
const highlightManagePopup = document.querySelector("#highlight-manage-popup");
const highlightManageSwatch = document.querySelector("#highlight-manage-swatch");
const highlightManageRemoveButton = document.querySelector("#highlight-manage-remove");
// The same palette as a floating card under the manage popup, opened by its
// color circle -- the way .chip-mode-popup's text-color icon opens its own grid.
const highlightColorPopup = document.querySelector("#highlight-color-popup");
let highlightColor = DEFAULT_HIGHLIGHT_COLOR;
const highlightEndChapterInput = document.querySelector("#highlight-end-chapter-input");
// The window's passage row, like the copy window's (see createPassageRange).
let highlightRange = null;
let highlightPanelState = null;
let highlightTranslationOrder = [];
// Like copyTranslationStyle: the highlight dialog's chips can be dimmed, and a
// dimmed one stays in the row but isn't highlighted (see applyHighlight).
// Seeded from the panel's own hidden picks each time the dialog opens (see
// setHighlightTranslations); only dimmedTranslations is used.
// createDialogTranslationStyle is hoisted, so it can be called up here.
const highlightTranslationStyle = createDialogTranslationStyle();
let highlightTranslationControl = null;
// The verse+translation a still-open highlight-manage popup (see
// showHighlightManagePopup) is currently pointed at -- null whenever it's
// hidden, since there's nothing for its own remove button to act on then.
let highlightManageTarget = null;
// The last-character rect the popup was opened against, and the panel its
// own bounds get clamped to (see positionHighlightManagePopup) -- both
// null whenever the popup is hidden. Cached rather than re-read from the
// original .translation-text-highlight element each time, since that
// element gets replaced whenever a re-color triggers a re-render.
let highlightManageAnchorRect = null;
let highlightManagePanelEl = null;
const bookmarkManagePopup = document.querySelector("#bookmark-manage-popup");
const bookmarkManageRemoveButton = document.querySelector("#bookmark-manage-remove");
// The verse a still-open bookmark-manage popup (see showBookmarkManagePopup)
// is currently pointed at -- null whenever it's hidden.
let bookmarkManageTarget = null;
let bookmarkManageAnchorRect = null;
let bookmarkManagePanelEl = null;
// Small popup opened from a real translation or HEB/GRK chip's own "..."
// button (see showChipModePopup -- STR/TSK's own button is disabled
// outright, so this never opens for them) -- same floating-popup chrome as
// highlightManagePopup/bookmarkManagePopup above, just anchored below the
// chip instead, and offering bold/italic/underline toggles plus one text-color
// icon (an "A" over a bar painted in the translation's current text color)
// that opens the palette grid just below the popup. HEB/GRK/LXX also get
// chipModeParts' own two pronunciation/gloss show-hide labels (TRL, ENG) after
// the color icon.
const chipModePopup = document.querySelector("#chip-mode-popup");
// The palette grid (see TEXT_COLOR_PALETTE) -- a second floating card of the
// same chrome, shown right under the popup while the color icon is open.
// It follows the popup everywhere: into a modal dialog and back, and shut
// whenever the popup is.
const chipColorPopup = document.querySelector("#chip-color-popup");
// Where the popup lives for a panel's own chip; showChipModePopup moves it
// (and the grid with it) into a modal dialog for a chip there, and back here
// afterwards.
const chipModePopupHome = chipModePopup.parentElement;
// The B/I/U buttons -- each names its TEXT_STYLE_FIELDS key in data-style.
const chipModeStyleButtons = [...chipModePopup.querySelectorAll(".chip-mode-style")];
const chipModeColorButton = document.querySelector("#chip-mode-color");
const chipModeParts = document.querySelector("#chip-mode-parts");
// One button per TEXT_COLOR_PALETTE cell, in row-major order, each carrying
// its color in data-color (see the grid built next to the popup's own
// functions below).
const chipColorCells = [];
// The panel/id a still-open chip mode popup is currently pointed at -- null
// whenever it's hidden, since there's nothing for its own option buttons to
// act on then.
let chipModeTarget = null;
let chipModeAnchorRect = null;
let chipModePanelEl = null;
// Nonzero while the re-render of a pick made in the popup (a style, color or
// pronunciation/gloss pick -- see holdChipModeScrollClose) is still settling --
// the chip mode popup's scroll-close listener skips the scrolls that re-render
// makes, since the popup itself caused them.
let chipModeScrollCloseSuppressed = 0;
// ---- Note dialog -- same shape as the highlight dialog above (range
// row, version picker, showModal/populate/close), minus the color picker
// (see #note-dialog in index.html: a free-text textarea sits in that
// fieldset's spot instead) and with a note icon on its own confirm
// button instead. ----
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
// The window's passage row, like the copy window's (see createPassageRange).
let noteRange = null;
let notePanelState = null;
const noteViewPopup = document.querySelector("#note-view-popup");
const noteViewTitle = document.querySelector("#note-view-title");
const noteViewBody = document.querySelector("#note-view-body");
const noteViewRemoveButton = document.querySelector("#note-view-remove");
// The translation/book/chapter/verse a still-open note-view popup is
// currently showing -- null whenever hidden.
let noteViewTarget = null;
// The anchor rect (and panel bounds to clamp against) a still-open
// note-view popup is currently positioned from -- null whenever hidden.
let noteViewAnchorRect = null;
let noteViewPanelEl = null;
let pendingMoveReference = null;
const cancelLinkPickingButton = document.querySelector("#cancel-link-picking");
// Which panel is currently picking a link target (see enterLinkPicking) --
// null outside link-picking mode. Never persisted: unlike linkGroupId
// itself (below), which survives reload, mid-pick state has no picking UI
// left open to resume once the page reloads, so a stale source here would
// be meaningless to keep around, same as move-picking's own
// pendingMoveReference already is.
let pendingLinkSource = null;
// Which panel's own settings popup (see togglePanelMoreMenu) is currently
// open -- null otherwise. Same "never persisted, resets on reload" as
// pendingLinkSource above -- there's no popup left open to resume either.
let openPanelMoreMenuId = null;
// Panels that share a linkGroupId always show the same book/chapter/verse
// (see goToPassage's own fan-out), scroll together, and match verse-row
// heights (see equalizeGroupRowHeights). Each panel's own linkGroupId *is*
// persisted (see saveState/sanitizeState), so restored groups survive
// reload -- only this counter resets to 0 each session; init() catches it
// up to whatever ids come back from storage so a group created fresh this
// session can never collide with (and silently merge into) one just
// restored.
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
// STEPBible's interlinear tagging also uses its own "Extended Strong's"
// codes past the classical 1890 numbering -- chiefly H9030-H9039, a
// preposition carrying nothing but a pronoun suffix (בּוֹ "in it", לָהֶם "to
// them"), which Strong's never gave a number of its own. Bible Hub shows no
// Strong's number for such a word at all (just the word, its
// pronunciation, meaning and parsing -- no dictionary entry, no
// concordance), so neither does this app (see showNoStrongsNumberEntry).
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
// The copy dialog's chips can be dimmed like a panel's (see
// createDialogTranslationStyle), and a dimmed chip stays in the row but is
// left out of the copy itself (see copySelectedVerses). Only
// dimmedTranslations is used here -- the dialog has no bold/italic/underline/
// text-color picks.
// Always changes together with copyTranslationOrder; see setCopyTranslations.
const copyTranslationStyle = createDialogTranslationStyle();
let copyTranslationControl = null;
let searchTranslationOrder = [];
// Like copyTranslationStyle: the search dialog's chips can be dimmed, and a
// dimmed one stays in the row but isn't searched (see runSearch). Seeded from
// the active panel's own hidden picks each time the dialog opens (see
// openSearch); only dimmedTranslations is used.
const searchTranslationStyle = createDialogTranslationStyle();
let searchTranslationControl = null;
// The TSK dialog browses independently of any reading panel, like a small
// panel of its own -- book/chapter/verse combos, a translation picker, and
// the verse text (data), all scoped to whichever verse the link icon in
// copy-mode was last opened for.
const tskViewState = { book: 0, chapter: 1, verse: 1, data: null, anchors: [] };
let tskTranslationOrder = ["KJV"];
let tskTranslationControl = null;
// Seeded together with tskTranslationOrder (see openTskDialog/
// openTskFromResult); createDialogTranslationStyle is hoisted, so it can be
// called up here.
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

// The most panels the header's fit-count selector can split the screen into
// (see setDesktopPanelMode): 1 is the single-panel preset, 2..this the
// "fit N panels" one -- what panelFitCount holds and desktopPanelMode can be.
const MAX_PANEL_FIT_COUNT = 6;

function isPanelFitCount(value) {
  return Number.isInteger(value) && value >= 2 && value <= MAX_PANEL_FIT_COUNT;
}

function freshState() {
  return {
    theme: "light",
    // "en" or "ko": the language of the app's own words (see setLanguage).
    language: "en",
    touchPanelCount: null,
    desktopPanelMode: null,
    // How many panels' worth of width the "fit" preset (see
    // setDesktopPanelMode) divides the screen into -- shown and changed via
    // its own selector, independent of whether that preset is actually the
    // active desktopPanelMode right now.
    panelFitCount: 2,
    copySelectionMode: "range",
    // Verse-text highlights, global rather than per-panel -- keyed by
    // translation/book/chapter/verse (see highlightKey), independent of
    // which panel(s) happen to be showing that passage right now, so a
    // highlight made in one panel shows up in any other panel (or a fresh
    // one added later) displaying the same translation/verse.
    highlights: {},
    // Bookmarked verse numbers -- keyed by book/chapter/verse only (see
    // bookmarkKey), independent of translation and panel, same as
    // highlights above.
    bookmarks: {},
    // Per-verse notes -- keyed by book/chapter/verse only (see noteKey),
    // independent of translation and panel, same shape as bookmarks above.
    notes: {},
    // lastRead (where each book was last read) and fontSize (the ⋮ popup's
    // text size) are left out here on purpose: their absence is how
    // sanitizeState tells a save from before they existed.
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

  // Translations and verse layout used to be single global settings shared
  // by every panel; saves from before the per-panel switch carry them at
  // the top level here. Treat those as each panel's starting point, then
  // drop the globals so the per-panel fields are the only source of truth.
  let legacyEnabled = null;
  if (Array.isArray(state.enabledTranslations)) {
    legacyEnabled = state.enabledTranslations.filter((id) => validTranslations.has(id));
    if (Array.isArray(state.translationOrder)) {
      // Migrate saves from when a separate translationOrder drove the chip row.
      const position = new Map(state.translationOrder.map((id, index) => [id, index]));
      legacyEnabled.sort((a, b) => (position.get(a) ?? 0) - (position.get(b) ?? 0));
    }
    legacyEnabled = [...new Set(legacyEnabled)];
  }
  delete state.enabledTranslations;
  delete state.translationOrder;
  delete state.verseLayout;

  // The text's size was the page's alone until each panel got its own (see
  // changePanelFontSize): a save from before that gives each of its panels
  // the size it had.
  const legacyFontSize = clampFontSize(state.fontSize);
  state.theme = state.theme === "dark" ? "dark" : "light";
  state.language = state.language === "ko" ? "ko" : "en";
  state.copySelectionMode = state.copySelectionMode === "individual" ? "individual" : "range";
  {
    const rawHighlights = state.highlights && typeof state.highlights === "object" && !Array.isArray(state.highlights)
      ? state.highlights
      : {};
    // Each color is saved as the hex of its palette cell (see
    // normalizedHighlightColor, which also moves a save's old color names and
    // any off-palette hex onto a cell); one that is neither is dropped.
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
    // bookmarkKey is "book:chapter:verse" (3 numeric parts) -- a save from
    // this app's earlier, since-reverted per-translation bookmark dialog
    // used a 4-part "translation:book:chapter:verse" key instead, and any
    // left over from that phase would otherwise silently pass the
    // marked === true check below and crash the Bookmark list dialog later
    // (manifest.books[NaN] from parsing "translation" as the book number).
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
    // noteKey is "book:chapter:verse" (3 numeric parts) -- a save from this
    // app's earlier, since-reverted per-translation note design used a
    // 4-part "translation:book:chapter:verse" key instead, and any left
    // over from that phase would otherwise pass the text check below and
    // crash the same way a leftover 4-part bookmark key did (see above).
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
  // "many" (a since-removed persisted mode -- see setDesktopPanelMode's own
  // history) never left a value Number() resolves to 1 or panelFitCount's
  // own {2,3,4} range, so a leftover save from before that change just
  // falls through to the same default an invalid/missing one already would.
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
      // Verse division is on unless turned off -- or saved from reading mode,
      // what verse division off took the place of -- and always on while
      // linked (see flowModeEligible).
      const verseDivision = linkGroupId != null || (panel.verseDivision !== false && panel.readingMode !== true);
      // Off, the chip row holds the one version the prose shows, and the
      // divided view's own chips wait in dividedChips (see enterFlowChips). A
      // save from reading mode has the divided view's chips in the row itself.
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
      // Style picks are kept for the divided view's chips too, while they wait.
      const styledIds = new Set([...enabledTranslations, ...(dividedChips?.enabledTranslations ?? [])]);
      // Bold, italic, underline and text color are independent per-translation
      // style picks (see toggleTranslationTextStyle/setTranslationTextColor) --
      // unlike the old highlight/dim cycle they replaced, a translation can
      // freely be bold AND hidden at once, so none of them filters against
      // another here. A save from before italic/underline existed simply has
      // neither field, which reads as "none picked".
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
      // Dropped along with the HEB/GRK chip itself, same as the style picks
      // above are for whatever's no longer enabled (see applyTranslationOrder).
      const originalLanguageHiddenParts = activeOriginalLanguageId([...styledIds])
          && Array.isArray(panel.originalLanguageHiddenParts)
        ? ORIGINAL_LANGUAGE_PARTS.filter((part) => panel.originalLanguageHiddenParts.includes(part))
        : [];
      // Chapter and verse numbers are shown unless turned off (the numbers toggle).
      const verseNumbers = panel.verseNumbers !== false;
      // Page mode: 0 off, 1 or 2 columns (a save from before two columns
      // existed holds true for one). It and linking exclude each other the way
      // verse division off and linking do (see pageModeEligible): a linked save
      // keeps its link.
      const pageMode = linkGroupId != null || !panel.pageMode ? 0 : panel.pageMode === 2 ? 2 : 1;
      // Verses are selected by a press unless that was turned off (the
      // selection icon); a save from before the icon existed has it on.
      const verseSelection = panel.verseSelection !== false;
      // Defaults true (shown) for both a fresh panel and an older save from
      // before this toggle existed -- explicit false is the only way to
      // end up hidden, matching the toggle's own default-on state (see the
      // panel's settings popup).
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
  // The size the ⋮ popup's Font Size row stands at (see changePageFontSize):
  // a panel on its own has it at that panel's (see syncPageFontSize), and a
  // save from when only the panels had one starts it at the leftmost's.
  state.fontSize = state.panels.length === 1 || state.fontSize == null
    ? state.panels[0].fontSize
    : clampFontSize(state.fontSize);
  // Where each book was last read on this device, keyed by book index:
  // { chapter, verse } -- what a book picked from a panel's book selector opens
  // on (see lastReadPassage). Global rather than per-panel, like highlights,
  // bookmarks and notes.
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
    // A save from before books remembered where they were read starts them
    // off from the panels' histories: each book on the last place a panel went
    // to in it -- the panel's own passage last, the newest of them.
    if (!rawLastRead) {
      for (const panel of state.panels) {
        for (const entry of [...panel.history, panel]) {
          lastRead[entry.book] = { chapter: entry.chapter, verse: entry.verse };
        }
      }
    }
    state.lastRead = lastRead;
  }
  // A restored group of one (e.g. a hand-edited or truncated localStorage
  // entry) isn't a group at all -- same rule enforced live by unlinkPanel
  // and removePanel -- so any linkGroupId held by exactly one panel here
  // gets cleared back to null rather than leaving that panel stuck showing
  // a "linked" icon with no actual partner.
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
        // The divided view's chips waiting while verse division is off (see
        // enterFlowChips), less the runtime-only snapshot a study tool keeps.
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

// Phones in landscape and tablets use the exact desktop panel mechanism
// (pixel widths, free scrolling, the 1/2/fit presets); only phone portrait
// keeps the one-panel pager.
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

// Touch layouts running the two-panel desktop preset keep the long-press
// panel swap (the hover move buttons need a mouse).
function isTwoPanelTouchMode() {
  return Boolean(state && touchPanelToggleLayout.matches && state.desktopPanelMode === 2);
}

function enabledTranslationIds(panelState) {
  return panelState ? panelState.enabledTranslations : [];
}

// Every id the copy, highlight, TSK, search and bookmark windows can hold in
// their chip rows and show verse text for: a real translation, or HEB, GRK or
// LXX -- whose text there is just the original words of the verse, with no
// transliteration or English meaning under them (see getOriginalVerseTexts).
// STR, TSK and NOTE carry no text of their own to list, so none of those
// windows takes them. Shared by every "default this window's version list to
// whatever the source panel is showing" call site (openCopyDialog,
// openHighlightDialog, openTskFromResult, openTskDialog, openBookmarkListDialog,
// openSearch) and by the TSK pane inside a panel (embeddedDefaultTranslations).
function isDialogTranslationId(id) {
  return !STUDY_TOOL_IDS.includes(id) && id !== "NOTE";
}

// ---- Verse division (the settings popup's divided-page icon) ---------------
// On by default: every verse is a row of its own. Turned off, the panel shows
// one version as running prose instead -- the text reading mode used to show,
// with the panel's book/chapter/verse selectors, chip row and settings button
// left as they are. A chapter opens with its number in bold and each verse
// with a small raised number (both hidden with the numbers toggle off), and
// HEB/GRK runs on the same way as its word blocks -- the transliteration, the
// word and its meaning over one another -- each still a block to click for the
// dictionary. Verses are selected in the prose as they are in rows: a click on
// one (its number or its text) picks it, the selection tinted across its lines
// (see syncFlowSelection), with the same bar of actions. Its bookmark, note
// and highlight show as they do on a row, and open the same popups. It is
// one paragraph, a chapter's first verse running on from the chapter before.
// While scrolling, the panel shows its whole book, its selectors left on the
// passage they were set to (see renderFlowScroll); in page mode a page is
// filled down to its last line, the prose running on from one page to the next
// even in the middle of a verse (see renderFlowPage).

// Only excluded while linked: a linked group lines its panels' verse rows up
// (see equalizeGroupRowHeights), and prose has none -- so a panel with verse
// division off can't start linking or be picked to link with (see
// updateLinkModeControls and enterLinkPicking).
function flowModeEligible(panelState) {
  return panelState.linkGroupId == null;
}

function isFlowing(panelState) {
  return !panelState.verseDivision && flowModeEligible(panelState);
}

// What the prose can show: a version or an original language -- never STR, TSK
// or NOTE, which have no text of their own to run on.
function isFlowTranslationId(id) {
  return !STUDY_TOOL_IDS.includes(id) && id !== "NOTE";
}

// The one version the prose shows: while verse division is off the chip row
// holds just it (see enterFlowChips) -- or nothing, once its chip is removed.
function flowTranslationOf(panelState) {
  return panelState.enabledTranslations.find(isFlowTranslationId) ?? null;
}

// The version the prose starts out with as verse division goes off: the first
// one the panel was showing (a hidden chip's doesn't count), or else its first.
function defaultFlowTranslation(panelState) {
  const ids = panelState.enabledTranslations.filter(isFlowTranslationId);
  const hidden = panelHiddenTranslations(panelState);
  return ids.find((id) => !hidden.includes(id)) ?? ids[0] ?? null;
}

// Verse division going off sets the panel's chips aside (dividedChips) and
// leaves the row one chip, the version the prose shows -- the picker opens to
// choose it (see setVerseDivision) and takes one version at a time while the
// prose shows (see the singleSelect of setupDialogTranslationControl). The
// style picks of every chip set aside are kept meanwhile (see
// applyTranslationOrder), and going back on, the chips come back as they were.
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
  // A save from reading mode set nothing aside: the prose's chip stays.
  if (!saved) return;
  panelState.enabledTranslations = [...saved.enabledTranslations];
  panelState.dimmedTranslations = [...saved.dimmedTranslations];
  panelState.preStudyToolDimmed = saved.preStudyToolDimmed ? [...saved.preStudyToolDimmed] : null;
  panelState.activeStudyTool = saved.activeStudyTool;
  panelState.originalLanguageHidden = saved.originalLanguageHidden;
  // The style picks of a version only the prose had go with it.
  applyTranslationOrder(panelState, panelState.enabledTranslations);
}

// The verse-separation pair -- the verses separated or prose lit, as shown,
// both faded while the panel is linked -- and the numbers icon, and the
// settings popup's icons the prose has nothing for: no rows to lay side by
// side, no names over them.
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

// Verse division on or off. The verse the reader is at -- the one at the top of
// the scrolling text, or a page's first -- is at the top again after, the way
// reading mode's turning on and off kept the passage being read. Going off, the
// version picker opens on the chip row, to choose the one version the prose
// shows -- unless the panel had just the one to show.
async function setVerseDivision(panelState, on) {
  if (!flowModeEligible(panelState) || Boolean(panelState.verseDivision) === on) return;
  const elements = panelElements.get(panelState.id);
  if (!isPaging(panelState)) settleTopVerse(panelState);
  clearPanelSelection(panelState);
  clearWordLookup(panelState);
  if (chipModeTarget?.panelState === panelState) hideChipModePopup();
  // Going off with just one version to show -- the panel's only version chip,
  // or the only one not hidden -- the prose shows it at once, with no picker.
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

// The numbers icon: chapter and verse numbers shown or hidden -- in the prose, and
// in the divided view, whose text then starts further left, where the numbers
// stood (a page's chapter numbers, standing in for their first verses', going
// with them). A display preference applied on the spot, so the settings popup
// stays open.
function toggleVerseNumbers(panelState) {
  // The numbers go from the text on screen before it is built afresh.
  const putPlaceBack = keepReadingPlace(panelState);
  panelState.verseNumbers = !panelState.verseNumbers;
  saveState();
  updateVerseDivisionControls(panelState);
  // A page holds what fits, and the numbers took room.
  if (isPaging(panelState)) resetPageRun(panelState);
  renderPanelBody(panelState);
  putPlaceBack();
}

const NBSP = "\u00A0";

// The prose's wrapper, carrying its version's picks -- bold, italic,
// underline, text color, and for HEB/GRK its transliteration or meaning lines
// switched off -- the way buildTranslationLinesInto puts them on a verse's line.
function buildFlowContainer(panelState, translationId) {
  const flow = document.createElement("div");
  flow.className = "flow";
  // A click on a verse -- its number, its text, its chapter's number before
  // it -- selects it, as a click on a verse's row does (see buildVerseGroup),
  // and points the TSK views at it the same way. A bookmark's ribbon, a note's
  // icon, a highlight and HEB/GRK's words take their own clicks first. With
  // verse selection off (see toggleVerseSelection) it does nothing.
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

// A chapter's number, opening its first verse in the paragraph (see
// buildFlowChapter) -- just before the verse rather than in it, so that a
// selection of the verse leaves it out, taking it only when the selection runs
// on into the chapter from the one before (see syncFlowSelection). The
// no-break space after it glues it to the verse's number.
function buildFlowChapterHead(chapter) {
  const head = document.createElement("span");
  head.className = "flow-chapter-head";
  const number = document.createElement("span");
  number.className = "flow-chapter-number";
  number.textContent = `${chapter}${NBSP}`;
  head.append(number);
  return head;
}

// One verse of the prose, from `start` -- a character of a version's text, or
// a word of HEB/GRK's -- up to `end` (null: its end). Opening the verse, its
// number, right after it its note's icon, and a no-break space gluing them to
// the start of its text, so no line or page ever ends between them; a
// bookmarked verse's number wears the ribbon its row's does, and opens the
// same popup. Its text carries its highlight, which opens its popup as on a
// verse's line.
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
      // The no-break space is the number's own, hidden along with it.
      number.textContent = `${verse}${NBSP}`;
      element.append(number);
    } else {
      // The ribbon is around the digits alone, and the note's icon comes right
      // after them: the number, the icon and the no-break space after them
      // never part (see .flow-verse-lead), and the space goes when the numbers
      // are hidden, unless the icon stays to need it. (Only a verse with a mark
      // has this wrapper: a whole book of verses is laid out at a time.)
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
      // Cut inside a word -- a page ending where the browser hyphenated a word
      // across a line break -- the part kept ends with the hyphen it was drawn
      // with there: drawn past the text's end without taking any room (see
      // .flow-text--hyphen), so the line breaks just where it did, hyphen and
      // all -- a hyphen of its own would make it the hair wider that can push
      // the word onto a line of its own.
      span.classList.toggle("flow-text--hyphen", end != null
        && FLOW_LATIN_LETTER.test(full[end - 1] ?? "") && FLOW_LATIN_LETTER.test(full[end] ?? ""));
      element.append(span);
    }
  }
  return element;
}

const FLOW_LATIN_LETTER = /[A-Za-z\u00C0-\u024F]/;

// The space between two verses of the prose -- in a span of its own, which a
// selection tints when it takes the verses on both sides (see
// syncFlowSelection), so a run of selected verses reads as one.
function buildFlowGap() {
  const gap = document.createElement("span");
  gap.className = "flow-gap";
  gap.textContent = " ";
  return gap;
}

// A chapter put on the end of the prose's one paragraph, after a space -- its
// first verse running on from the last verse of the chapter before it, as one
// verse does from another.
function appendFlowChapter(flow, block) {
  if (flow.childNodes.length) flow.append(buildFlowGap());
  flow.append(block);
}

// The verses of one chapter from `from` up to `to` ({ verse, offset } each, `to`
// not included; null: the chapter's start, its end) -- or null when that leaves
// nothing. Not a paragraph of its own: the prose is one paragraph, a chapter
// running on from the one before it (see appendFlowChapter). `source` is the
// chapter with its HEB/GRK words (see pageChapterSource).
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

// Puts the prose in the panel's text box -- the whole book while scrolling, a
// page in page mode.
function renderFlow(panelState, elements) {
  const translationId = flowTranslationOf(panelState);
  if (isPaging(panelState)) renderFlowPage(panelState, elements, translationId);
  else renderFlowScroll(panelState, elements, translationId);
  syncFlowFill(elements.content.querySelector(".flow"));
}

// ---- The scrolling prose: the whole book ------------------------------------
// While scrolling, the prose is the panel's whole book, chapter after chapter in
// one paragraph, the way reading mode had it. The panel's own chapter shows at
// once; every chapter of the book is fetched along with it (and for HEB/GRK
// their words), and the whole book takes its place once all of it has come in.
// Scrolling through it leaves the panel's selectors on the passage they were
// set to; the chevrons go to the book before or after (see navigateBook), a
// chapter or verse picked in the book is just scrolled to, and the prose giving
// way to verse rows or a page puts the panel on the verse being read (see
// settleTopVerse).

// The book the scrolling prose shows, as fetched so far: each chapter's verses
// by chapter, each chapter's words by "id:chapter" -- one book per panel, let go
// of with verse division going back on or the panel moving to another book.
function flowBookOf(panelState) {
  const { book } = panelState;
  if (panelState.flowBook?.book !== book) {
    panelState.flowBook = { book, data: new Map(), words: new Map(), loading: new Set(), failed: new Set() };
  }
  return panelState.flowBook;
}

// One chapter of the book as the prose lays it out -- its verses, and for
// HEB/GRK its words -- or null while that's still on its way. The panel's own
// chapter may have them already, from the panel's own loading.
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

// Whether what a chapter needs couldn't be fetched -- the book is shown
// without that chapter until the panel moves again (see goToPassage).
function flowChapterFailed(store, translationId, chapter) {
  return store.failed.has(String(chapter)) || store.failed.has(`${translationId}:${chapter}`);
}

// Fetches what the book is still missing -- every chapter's verses, and for
// HEB/GRK every chapter's words -- and lays the book out again once all of it
// is in, if the panel is still showing that book as scrolling prose.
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

// Which book (and version) the prose on screen is -- and whether it's the
// whole book yet: one sent to a verse of the whole book it already shows only
// scrolls there (see renderFlowScroll and loadPanel).
function flowScrollKey(panelState, translationId, whole) {
  return `${panelState.book}:${translationId}:${whole ? "book" : panelState.chapter}`;
}

function flowShowsWholeBook(panelState, content) {
  const flow = content.querySelector(":scope > .flow");
  return Boolean(flow) && flow.dataset.key === flowScrollKey(panelState, flowTranslationOf(panelState), true);
}

// The panel's book as scrolling prose -- or its own chapter while the rest is
// still coming in; for HEB/GRK a stretch of it (see FLOW_WINDOW_WORDS) -- kept
// where the reader was across a re-render (a style pick, the numbers toggle),
// or with the verse it was just sent to at the top.
function renderFlowScroll(panelState, elements, translationId) {
  const { content } = elements;
  const target = panelState.scrollTargetVerse ?? null;
  // Where the reader is, to be kept through the redraw -- and, for HEB/GRK's
  // stretch of the book, the chapters on screen it is to be laid out around.
  const anchor = target == null ? captureFlowAnchor(content, panelState) : null;
  const inView = target == null && flowShowsWholeBook(panelState, content) ? flowChaptersInView(content) : null;
  let sources = [];
  let whole = false;
  let windowed = false;
  if (translationId) {
    const store = flowBookOf(panelState);
    // The panel's own chapter is in already.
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
  // Sent to another verse of the book on screen (a chapter or verse picked,
  // the chevrons, the history): only scrolled there.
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
    // Where the new text leaves the scroll is the panel's doing too, should
    // the verse not be there yet to scroll to.
    noteFlowPut(panelState, content, panelState.chapter, target);
    scrollFlowVerseToTop(panelState, panelState.chapter, target);
    // Kept while the rest of the book is still coming in, to be scrolled to
    // again in it -- unless the reader scrolls on meanwhile (see
    // scheduleFlowScrollCheck).
    if (whole || !translationId) panelState.scrollTargetVerse = null;
  } else {
    restoreFlowAnchor(content, anchor, panelState);
  }
}

// The room the text box's scrollbar takes on the right -- none where
// scrollbars lie over the text instead (phones, tablets) -- for the scrolling
// prose to take off its right margin (see .panel-content > .flow), so its text
// stands as far from the panel's right edge as from its left.
function syncFlowScrollbarRoom(content) {
  const room = `${Math.max(0, content.offsetWidth - content.clientWidth)}px`;
  if (content.style.getPropertyValue("--flow-scrollbar") !== room) content.style.setProperty("--flow-scrollbar", room);
}

// Every chapter of the book the prose can lay out now, in order, and whether
// that's all of them (a chapter that couldn't be fetched left out).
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

// HEB/GRK's word blocks are many times the boxes a version's text is -- a whole
// book of them, one paragraph, takes the better part of a second to lay out,
// and again for any pick or mark changed -- so their prose holds a stretch of
// the book around the chapters on screen, about this many words, laid out
// again around them as the reader nears either end of it (see
// keepFlowWindowAhead). A version's text holds the whole book.
const FLOW_WINDOW_WORDS = 2400;

function flowWindowed(translationId) {
  return ORIGINAL_LANGUAGE_IDS.includes(translationId);
}

function flowSourceWords(source, translationId) {
  let words = 0;
  for (const [verse] of source.data.v) words += source.tokensFor(translationId, Number(verse))?.length ?? 0;
  return words;
}

// The stretch of the book (of `sources`, in order) around the chapters on
// screen, `first` to `last`: two chapters on either side of them, then one more
// on each side in turn until about FLOW_WINDOW_WORDS words.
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

// The chapters on screen in the scrolling prose: the one being read at the top
// and the one reaching the bottom edge.
function flowChaptersInView(content) {
  const first = flowTopRef(content)?.chapter;
  if (first == null) return null;
  const bottom = flowFirstVerseBelow(content, content.getBoundingClientRect().bottom - 2 * FLOW_TOP_SLACK);
  const chapters = content.querySelectorAll(".flow-chapter");
  const last = bottom ? Number(bottom.dataset.chapter) : Number(chapters[chapters.length - 1]?.dataset.chapter ?? first);
  return { first, last: Math.max(first, last) };
}

// HEB/GRK's stretch of the book moved along as the reader nears either end of
// it (within a screen and a half): laid out again around the chapters on
// screen, the verse being read kept where it is -- when that would hold other
// chapters than it does, so it never lays the same stretch out twice.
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

// How much of a line must be below the top of the text box for it to count
// as showing there: more than the gap a verse sent to the top is left under it
// (see scrollFlowVerseToTop), which shows no more of the line above than the
// blank strip under its letters.
const FLOW_TOP_SLACK = 8;

// The first of the prose's verses (in order) still showing below `top`. They
// run down the text in order, so the ones above it are found by halving: over
// the chapters first (each one's box reaching down to its last line), then over
// the verses of the one found.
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
  // A chapter's box reaches a little past its last line's letters, so the
  // first verse below may be the next chapter's first.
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

// The verse after one in the prose -- the next chapter's first after a
// chapter's last (past the space between them, see buildFlowGap).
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

// The verse the reader is at in the scrolling prose, as { chapter, verse }: the
// first one with a line at the top of the text box -- or, when only its last
// line is still there, the next one, which starts on that line (or right below
// it).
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

// The scrolling prose's own captureVerseAnchor and restoreVerseAnchor: the same
// verse picked the same way (see pickHeldVerse) and held as long (see
// heldPlace), out of the verses with a line on screen -- where a verse stands
// being where its first line does.
function captureFlowAnchor(content, panelState) {
  const key = flowPlaceKey(panelState);
  // Its text gone, or its chapter not in yet (see restoreFlowAnchor).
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
  // The place held already -- or the verse the panel was sent to, still where
  // that put it, even on a line whole verses before it share.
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
    // The rest of the book still coming in, its chapter with it: put there
    // then, unless the reader scrolls on meanwhile (see
    // scheduleFlowScrollCheck).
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

// Where a verse of the prose stands, from its first line's top to its last
// one's foot, measured from `top`.
function flowVerseStand(element, top) {
  const rects = element.getClientRects();
  return rects.length ? { top: rects[0].top - top, bottom: rects[rects.length - 1].bottom - top } : null;
}

// Brings the line a verse starts on to the top of the scrolling prose -- all
// the way up for the text's very first verse. Where the panel put it is noted
// (see noteFlowPut): until the reader scrolls on, the panel's verse is that
// one, even where the book's end keeps it from reaching the top.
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
    // A chapter's first verse: the chapter's number before it, in bigger type
    // (see buildFlowChapterHead), comes into view whole as well.
    const head = element.previousElementSibling?.classList.contains("flow-chapter-head")
      ? element.previousElementSibling.querySelector(".flow-chapter-number")?.getBoundingClientRect()
      : null;
    const top = Math.min(rect.top, word?.top ?? rect.top, head?.height ? head.top : rect.top);
    content.scrollTop += top - content.getBoundingClientRect().top - 6;
  }
  noteFlowPut(panelState, content, chapter, verse);
}

// Notes where the panel has put the scrolling prose: the verse it was sent to,
// and how far below the top of the text box that verse's first line stands
// (or, the verse not there yet, the scroll position the text was left at).
function noteFlowPut(panelState, content, chapter, verse) {
  const rect = content.querySelector(`.flow-verse[data-chapter="${chapter}"][data-verse="${verse}"]`)?.getClientRects()[0];
  panelState.flowScrollPut = {
    chapter,
    verse,
    scrollTop: content.scrollTop,
    offset: rect ? rect.top - content.getBoundingClientRect().top : null,
  };
}

// Whether the scrolling prose is still where the panel put it, on the verse it
// was sent to: the panel's verse is that one then, even where the line it
// starts on is shared with whole verses before it, which a measure of the top
// would give instead. Told by the verse itself standing where it was put -- the
// browser keeping the text still as chapters above it are laid out moves the
// scroll position, not what's on screen.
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

// The scrolling prose scrolled, looked at on the next frame (once per frame
// however many scroll events come in): once the reader has scrolled on from
// where the panel put it, a verse or a place the panel was still to be put on as
// the rest of the book came in is let go of, and HEB/GRK's stretch of the book moves
// along (see keepFlowWindowAhead); the selectors stay as they were.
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

// Puts the panel on the verse at the top of the scrolling prose, as the prose
// gives way to verse rows or a page (see settleTopVerse): its chapter (with that
// chapter's verses) and verse, shown in its selectors, and the current entry of
// its history -- a run of reading is one entry (see syncPageHistory).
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

// HEB/GRK's words of the panel's chapter, from the book the prose has fetched
// (see flowBookOf), so moving through the book never fetches them again -- and
// never lays the whole book out once more when they come in (see
// ensureInterlinearData).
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

// ---- Pages of prose ---------------------------------------------------------
// In page mode the prose fills a page to its last line. The page's columns are
// CSS columns of a box as tall as the page's room, which the browser fills line
// by line -- a paragraph running on from one column into the next mid-verse --
// with whatever doesn't fit going on into further columns to the right, hidden:
// where the first of those starts is where the next page does. A page is held by
// where it starts -- the panel's verse, and how far into it (pageOffset) -- and,
// once it was turned to backwards, by where it ends too (pageEnd: the position
// right after it), so turning back and then forward shows the very same pages.
// The previous page is found by trying how far back it can start and still end
// right where this one starts (see findFlowPageTop). It runs on from chapter to
// chapter like a page of verse rows, never past the end of a book, so every
// book starts a page of its own. Pages of verse rows are held and turned the
// same way (see turnPage), by positions inside their verses too.

// A position in the text: a verse of a book, and how far into it -- in the
// prose, a character of a version's text, or a word of HEB/GRK's; on a page of
// verse rows, px down the verse's row from its top, with what the row was laid
// out as then (`basis`, see pageRowStart). A book's end stands after all of
// its chapters.
function flowPosition(book, chapter, verse, offset = 0) {
  return { book, chapter, verse, offset };
}

function flowBookEnd(book) {
  return flowPosition(book, Number.POSITIVE_INFINITY, 0, 0);
}

// Offsets under half a px apart are the same place (a row's are px, measured).
function compareFlowPositions(a, b) {
  if (a.chapter !== b.chapter) return a.chapter < b.chapter ? -1 : 1;
  const offset = a.offset - b.offset;
  return a.verse - b.verse || (Math.abs(offset) < 0.5 ? 0 : offset);
}

function sameFlowPosition(a, b) {
  return Boolean(a && b) && a.book === b.book && compareFlowPositions(a, b) === 0;
}

// Where the panel's page starts (see pageOffset).
function flowPageTop(panelState) {
  const top = flowPosition(panelState.book, panelState.chapter, panelState.verse, panelState.pageOffset || 0);
  if (top.offset && panelState.pageOffsetBasis) top.basis = panelState.pageOffsetBasis;
  return top;
}

// A page's box, put into the text box in place of whatever was there: as tall
// as the page's room, cut into one or two columns with a gutter between them,
// the prose's wrapper inside.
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
  // The gutter between columns (see .flow-page): twice the page's side margin.
  const gap = Number.parseFloat(getComputedStyle(page).columnGap) || 0;
  return { page, flow, columnCount, pitch: (page.clientWidth + gap) / columnCount };
}

// The left edge of a page's column `column` (0 the first), less a pixel's slack.
function flowColumnLeft(frame, column) {
  return frame.page.getBoundingClientRect().left + column * frame.pitch - 1;
}

// Whether the text built into a page's box runs on past its columns.
function flowRunsPast(frame) {
  const verses = frame.page.querySelectorAll(".flow-verse");
  const last = verses[verses.length - 1];
  if (!last) return false;
  const rects = last.getClientRects();
  const rect = rects[rects.length - 1];
  return Boolean(rect) && rect.left >= flowColumnLeft(frame, frame.columnCount);
}

// Where the text in a page's column `column` starts: the first verse reaching
// into it -- at its start, or, running on from the column before, at its first
// character (or HEB/GRK word) drawn in it. Null when nothing reaches it.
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

// How far into a verse running on from one column into the next the next one
// starts: at its first HEB/GRK word there, or at the first character of its text
// drawn there (spaces skipped, so a page starts at a word).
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
  // The first character drawn at or after `index`, and its left edge.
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

// The chapters a page shows some of (see panelShowsChapter).
function flowPageChapters(frame) {
  const left = flowColumnLeft(frame, frame.columnCount);
  const chapters = new Set();
  for (const element of frame.page.querySelectorAll(".flow-verse")) {
    const rect = element.getClientRects()[0];
    if (rect && rect.left < left) chapters.add(Number(element.dataset.chapter));
  }
  return [...chapters];
}

// Builds the prose from `from` up to `to` (a position not included; null: as
// far as it takes) into a page's box, chapter after chapter of the book: it
// stops once the text runs on past the page's columns, at `to`, at a chapter
// that couldn't be fetched, or at the book's end. Returns where the text built
// stops when it stops short of running past -- `to`, that chapter, the next
// book's start (null after Revelation) -- or { pending } while a chapter (or
// its HEB/GRK words) is still on its way.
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
      // Cut short where the page is set to end: its last line is a line of the
      // paragraph as it runs on, set full width like the others (see
      // .flow--cut).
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

// A page of prose from its first position, up to `cap` (where it is to end,
// when that is set): the text built into its box, and where the next page
// starts -- at the first column past the page's, or where the text stopped.
function buildFlowPage(panelState, content, metrics, columnCount, translationId, cap) {
  const frame = buildFlowPageFrame(panelState, content, metrics, columnCount, translationId);
  const run = layoutFlowRun(panelState, frame, translationId, flowPageTop(panelState), cap);
  if (run.pending) return { pending: true };
  const runsPast = flowRunsPast(frame);
  const next = runsPast ? flowPositionAtColumn(panelState, frame, columnCount) ?? run.stop ?? null : run.stop ?? null;
  return { next, runsPast, chapters: flowPageChapters(frame) };
}

// The offsets inside a verse a page may start at past the verse's own start,
// before `limit`: every HEB/GRK word, or each word of a version's text -- every
// character of one written without spaces.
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

// Where the page that ends right before `end` starts: as far back as it can and
// still hold everything up to `end` -- tried a verse at a time back from there
// (one, two, four... verses, then halving the gap), then a word at a time into
// the verse it can take only part of. Null while a chapter it needs is still on
// its way.
function findFlowPageTop(panelState, content, metrics, columnCount, translationId, end) {
  const { book } = panelState;
  const frame = buildFlowPageFrame(panelState, content, metrics, columnCount, translationId);
  // The verses before `end`, nearest first -- the one `end` is inside of, if it
  // is, then each one before -- chapter by chapter back to the book's start.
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
  // Whether a page starting at `position` holds everything up to `end` (null
  // while a chapter is on its way).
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
  // Everything back to the book's start fits.
  if (miss < 0) return startAt(fit);
  while (miss - fit > 1) {
    const middle = Math.floor((fit + miss) / 2);
    const result = fits(startAt(middle));
    if (result == null) return null;
    if (result) fit = middle;
    else miss = middle;
  }
  // The verse that doesn't fit whole: how far into it the page can start.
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
  // Not even the last word before `end` fits a page by itself: it takes one.
  return flowPosition(book, partial.chapter, partial.verse, offsets.at(-1) ?? 0);
}

// Builds a page of prose into the text box: from its first position -- or,
// right after turning back, from where the page ending at pageEnd starts. All
// of it is built and measured within the one task, and shown only whole, as
// renderPage does for verse rows: a page still missing a chapter puts back what
// was on screen.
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
    // A page turned back to from memory (see turnPage) has to hold all of
    // the text up to the page it was left for; if it no longer does (its
    // words' lines switched back on since, say), the page is found back from
    // there instead.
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
    // Where the page ends, as the trail of pages turned keeps it.
    end: result.next && result.next.book === panelState.book ? result.next : flowBookEnd(panelState.book),
  };
  panelState.pageRenderedSize = pageBoxSize(content);
  panelState.pageSourcesBefore = null;
  prefetchAroundPage(panelState);
}

// Shared by buildReadingStyleCopyText below (the copy dialog's reading-mode
// branch) -- flattens a range of {verse, text} entries into flowing prose, with
// or without inline verse numbers.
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
      // No chapter number here -- the reference line above already states
      // the chapter (or chapter range), per explicit request.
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
  // !desktop alone doesn't mean a genuinely touch/mobile layout -- a plain
  // mouse-driven desktop window narrower than mobileLayout's own
  // width-only breakpoint gets here too (see applyDesktopPanelWidths's own
  // comment), and for it touchPanelCount is never a real preference the
  // reader made, just whatever this session's own default/last-touch-value
  // happens to be -- showing either icon "selected" off the back of that
  // would be misleading. Only read it at all once a coarse (touch) pointer
  // confirms this really is that kind of layout.
  const touchLike = desktop ? false : coarsePointer.matches;
  // A panel full screen is one panel to the screen, whatever the row under it
  // is set to (see enterPanelFullscreen); either icon pressed puts it back
  // among the others first.
  const fullscreen = fullscreenPanelId != null;
  const oneSelected = fullscreen || (desktop ? state.desktopPanelMode === 1 : touchLike && state.touchPanelCount === 1);
  // "Two" now means "the fit-count preset is active," whatever its own
  // selector last chose (see panelFitCount) -- 2 up to MAX_PANEL_FIT_COUNT --
  // not literally just the number 2 anymore.
  const twoSelected = !fullscreen && (desktop ? isPanelFitCount(state.desktopPanelMode) : touchLike && state.touchPanelCount !== 1);
  panelCountOneButton.classList.toggle("selected", oneSelected);
  panelCountTwoButton.classList.toggle("selected", twoSelected);
  panelCountOneButton.setAttribute("aria-pressed", String(oneSelected));
  panelCountTwoButton.setAttribute("aria-pressed", String(twoSelected));
  // Both the verse-division and link-mode icons (see the settings popup)
  // always show now, but link mode still only ever makes sense once a
  // second panel exists to link with (see updateLinkModeControls) --
  // disabled otherwise. This is the one place every panel-count change
  // (add, remove, reset) already funnels through, so it's what keeps every
  // *existing* panel's own toggle in sync too, not just a freshly created
  // one.
  for (const panelState of state.panels) {
    updateVerseDivisionControls(panelState);
    updatePageModeControls(panelState);
    updateLinkModeControls(panelState);
  }
}

// Below this, the header's own history/selector/remove-button row (see
// .panel-selectors in styles.css) runs out of room and its later children
// spill past the panel's own right edge instead of shrinking to fit --
// verified empirically (a plain width sweep against the live header) as
// the narrowest width that still keeps every one of those children fully
// inside the panel. Manual drag-resize (see setupPanelResize) already
// floors at this same value; applyDesktopPanelWidths below enforces it for
// the N-panel presets too, since dividing the window width by a fixed
// count has no floor of its own otherwise.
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

// iPadOS Safari can leave a panel's translation-chip row sized as if its
// horizontal scrollbar were still there after a width change resolves the
// overflow that caused it -- the same class of stale-layout bug
// setDesktopPanelMode's own comment already works around for verse text
// (changing width via inline flex-basis/width alone doesn't always trigger
// a full relayout there). Toggling display forces WebKit to recompute
// whether the row still needs that scrollbar and, with it, the row's own
// height.
function refreshTranslationListOverflow(panel) {
  const list = panel.querySelector(".panel-translation-list");
  if (!list) return;
  // A row taken out of the layout has no scroll position any more, and it can
  // come back somewhere other than where the reader had scrolled it sideways
  // to reach STR or TSK. So what it was scrolled to is put back.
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

// mode itself *is* the panel count to fit -- 1 for the single-panel preset,
// or whichever of {2,3,4} the fit-count selector last chose (see
// panelFitCount) for the other. A plain, fixed divisor either way: it
// doesn't track how many panels actually happen to be open or visible, the
// same way the original 1/2-panel presets never did (see setDesktopPanelMode).
function applyDesktopPanelWidths() {
  if (!state?.desktopPanelMode) return;
  // A real touch tablet never actually leaves desktop-like layout this way
  // (see touchPanelToggleLayout's own any-pointer: coarse requirement,
  // which keeps desktopLikePanels() true for it across any width or
  // rotation change) -- this branch only ever fires for a plain desktop
  // mouse window narrowed past the mobile-layout breakpoint, where a
  // completely different, touch-oriented panel-count mechanism takes over
  // instead (see applyTouchPanelCount/fitVisiblePanels) and the N-panel-fit
  // preset this tracks has nothing left to mean. Cleared the same way
  // hitting MIN_PANEL_WIDTH below already is -- without this, the resize
  // handler that calls this function used to stop calling it at all the
  // moment desktopLikePanels() went false, leaving both the preset (and
  // its own header icon, styled green while "selected") and every panel's
  // own inline width frozen at whatever they were the instant that
  // happened, never actually reaching the floor below or the touch
  // layout's own width for however much further the window kept shrinking.
  if (!desktopLikePanels()) {
    state.desktopPanelMode = null;
    resetPanelWidths();
    updatePanelCountControls();
    return;
  }
  const width = exactPanelFitWidth(state.desktopPanelMode);
  // The window has shrunk too far for this preset's own fixed divisor to
  // keep every panel's header readable (see MIN_PANEL_WIDTH) -- rather than
  // let panels keep shrinking past that and spill their own header
  // controls past their right edge, drop the preset itself (same as a
  // manual drag-resize already does the instant it happens) and settle
  // every panel at the floor width instead, same as dragging one down to
  // that same floor would.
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
  // Changing width via inline flex-basis/width alone leaves each panel's
  // already-laid-out verse text stuck at however many lines it wrapped to
  // at the OLD width on some WebKit builds (notably iPadOS Safari) --
  // rather than reflowing to the new width, translation lines keep their
  // previous line count/positions and end up overlapping the row below
  // once the panel is narrower (or leaving a too-tall gap once it's
  // wider). Re-rendering every panel's body forces fresh text layout at
  // the new width, which sidesteps that stale-reflow bug entirely.
  refreshPanelBodies();
  updatePanelCountControls();
  saveState();
  alignPanelsAfterLayoutChange(panelIndexAtViewportStart());
}

// Manually resizing a panel breaks the uniform widths the desktop one/two
// panel presets promise, so the preset selection is dropped. Saving is left
// to the caller.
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

// Desktop fits the panels currently on screen; touch layouts fit every panel
// into the screen, no matter how many panels are open.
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

// Collapses back to just the leftmost panel, keeping its own passage/
// translations/study-tool exactly as they already were -- every *other*
// panel is discarded, and every study-tool lookup/history is cleared
// alongside them. Unlike an actual factory reset, this never touches
// localStorage wholesale (so the panel's own font size, which the ⋮ popup's
// then goes by, touch panel count, desktop panel mode, and copy selection mode
// all survive exactly as they were) and never clears the browser's own cache.
// Per explicit request: a quick way back to a single panel specifically, not a
// wipe of its own content or every preference along with it.
function resetSite() {
  exitPanelFullscreen();
  if (searchDialog.open) closeSearch();
  if (copyDialog.open) closeCopyDialog();
  if (strongsDialog.open) closeStrongsDialog();
  if (tskDialog.open) closeTskDialog();
  if (pendingMoveReference) exitMovePicking();
  if (pendingLinkSource) exitLinkPicking();
  if (openPanelMoreMenuId != null) closePanelMoreMenu();

  // Captured before the teardown loops below (which never touch
  // state.panels itself) so its own passage/translations/study-tool carry
  // over untouched into the rebuilt state.panels array further down.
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
  // A lone survivor's own link (if any) no longer means anything -- its
  // partner(s) are all gone (same rule as unlinkPanel's single-survivor
  // branch).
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
  // One panel left: the ⋮ popup's text size is its (see sanitizeState).
  applyPageFontSize();
  saveState();

  searchInput.value = "";
  searchMeta.textContent = "";
  searchBookList.replaceChildren();
  searchResults.replaceChildren();
  searchRequestId += 1;

  // The shared STR/TSK/SRCH lookup history (each spans both an embedded
  // pane and its own standalone dialog -- see recordStrongsHistory/
  // recordTskHistory/recordSearchHistory) lives outside state/localStorage
  // entirely, so the panel rebuild above never touches it on its own.
  strongsHistory = [];
  strongsHistoryIndex = -1;
  updateStrongsHistoryButtons();
  tskHistory = [];
  tskHistoryIndex = -1;
  updateTskHistoryButtons();
  searchHistory = [];
  searchHistoryIndex = -1;
  updateSearchHistoryButtons();

  // The standalone TSK dialog's own current passage -- same idea, lives
  // outside state and would otherwise still show whatever was last
  // looked up the next time it opens.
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

// The exclusive HEB/GRK pair's own current occupant -- never LXX, which
// isn't part of that one-at-a-time slot (see EXCLUSIVE_ORIGINAL_LANGUAGE_IDS).
function activeOriginalLanguageId(enabledTranslations) {
  return enabledTranslations.find((id) => EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id)) ?? null;
}

function canonicalTranslationRank(id) {
  const rank = TRANSLATION_CANONICAL_ORDER.indexOf(id);
  if (rank >= 0) return rank;
  // STR/TSK aren't in TRANSLATION_CANONICAL_ORDER at all (they're not real
  // translations), so without this they'd all tie at the same fallback
  // rank -- insertTranslationInOrder's own "insert before the first
  // strictly greater rank" search never finds one among ties, so a freshly
  // re-added one would always land at the very end instead of back in its
  // own STR -> TSK slot.
  // HEB/GRK/LXX sit in their own slot between the real translations and
  // STR/TSK, each at its own rank (ORIGINAL_LANGUAGE_IDS' own order) rather
  // than tied with each other -- tied ranks would make insertTranslationInOrder's
  // "insert before the first strictly greater rank" search skip right past
  // whichever of them was already present, always appending the newly added
  // one after it instead of in its own HEB/GRK/LXX-list position.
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

// The per-column state fields a STUDY_TOOL_IDS entry (or its activation)
// needs to update, bundled so left/right callers can pass their own field
// names once instead of repeating ternaries each. preToolDimmed holds a
// snapshot of dimmedTranslations (see its own comment on the panel state
// shape -- it doubles as "hidden" for a real translation now, not just
// STR/TSK's own auto-dim) from just before a study tool took over -- see
// toggleTranslationChip's own entering branch and restorePreStudyToolEmphasis
// below. Bold/italic/underline/text-color (see toggleTranslationTextStyle/
// setTranslationTextColor) are independent style picks a study tool coming
// or going never touches at all, so they carry no matching snapshot field
// here.
function studyToolFieldNames() {
  return { active: "activeStudyTool", enabled: "enabledTranslations",
      dimmed: "dimmedTranslations",
      hidden: "originalLanguageHidden",
      preToolDimmed: "preStudyToolDimmed" };
}

// Restores whatever hidden set the *other* chips had right before a study
// tool started dimming them all uniformly (see the snapshot taken in
// toggleTranslationChip's own STUDY_TOOL_IDS branch below), instead of
// leaving every chip shown once the tool goes away. Filtered against the
// current enabled list, since a chip could have been removed while the tool
// was showing; STUDY_TOOL_IDS themselves always end up dimmed regardless of
// what the snapshot says, matching every other exit-a-study-tool path's own
// convention.
function restorePreStudyToolEmphasis(panelState, fields) {
  const enabled = panelState[fields.enabled];
  const dimmed = (panelState[fields.preToolDimmed] ?? []).filter((id) => enabled.includes(id));
  panelState[fields.dimmed] = [...new Set([...dimmed, ...STUDY_TOOL_IDS])];
  panelState[fields.preToolDimmed] = null;
}

// STR/TSK (see STUDY_TOOL_META) are mutually exclusive with each other and
// with a real translation's own hidden/shown toggle: picking one shows that
// tool's own content in place of verse text for this column (see
// renderPanelBody) and dims every other id currently enabled there -- both
// real translations and any other study tool -- so its own chip is the only
// one left at normal strength. Picking a normal translation while a study
// tool is active doesn't toggle its hidden state; the click's only job then
// is "go back to normal verse text," which clears the study tool and
// returns every chip (not just the one clicked) to whatever it was showing
// before.
function toggleTranslationChip(panelState, id, { isNewlyAdded = false } = {}) {
  const fields = studyToolFieldNames();
  const activeStudyTool = panelState[fields.active];

  if (STUDY_TOOL_IDS.includes(id)) {
    // Already showing -- unlike a real translation's own hidden/shown
    // toggle, this one has no "click again to turn it off": the only way
    // off is picking a different chip (either branch below), which is what
    // actually decides what should show instead.
    if (activeStudyTool === id) return;
    // Snapshot only on the first hop into a tool, not a later STR<->TSK
    // switch -- otherwise switching again would snapshot the *dimmed-for-
    // a-tool* state instead of what was there before either tool showed up.
    if (!activeStudyTool) {
      panelState[fields.preToolDimmed] = panelState[fields.dimmed];
    }
    panelState[fields.active] = id;
    // Left shown rather than picking some other visual treatment:
    // everything *else* dims, so the active one reading as the lone
    // undimmed icon among faded siblings is itself what marks it as "this
    // is what's showing" -- no separate colored chip-active treatment
    // needed.
    panelState[fields.dimmed] = panelState[fields.enabled].filter((otherId) => otherId !== id);
    return;
  }

  // HEB/GRK's own chip body has no "selection mode" of its own -- the one
  // some earlier revisions of this gave the chip itself turned out to be
  // about individual .interlinear-word blocks in the rendered text instead,
  // not this chip (see .interlinear-word.selected/selectInterlinearWord);
  // its style/color/pronunciation/gloss picks all live behind its own "..."
  // button instead (see showChipModePopup), never this body click.
  // Clicking it still dims STR/TSK specifically (only those, not any other
  // real translation) and exits whichever study tool was active, every
  // time. It does have its own separate on/off toggle, though
  // (fields.hidden): on hides the original-language text entirely for this
  // panel/side (see buildTranslationLinesInto and getEmphasis's own OR with
  // it below), reading exactly as if the chip itself had been removed,
  // while the chip stays put so it can be clicked again to bring the text
  // back. That toggle only actually flips on a "plain" click, though -- one
  // that isn't also doing something else already: isNewlyAdded (passed
  // only from the picker's own "just added, activate it" call -- see
  // onToggle in setupDialogTranslationControl) or exiting a study tool
  // (wasShowingStudyTool) both force it back to shown instead, so neither
  // "just added" nor "clicked to get back to reading" is a coin flip on
  // whether the text that click was reaching for actually shows up.
  // EXCLUSIVE_ORIGINAL_LANGUAGE_IDS, not every original-language id: LXX
  // falls through to the plain real-translation branch at the bottom
  // instead, toggling panelState.dimmedTranslations like any other chip --
  // fields.hidden is a single shared boolean built for exactly one active
  // original language, which LXX alongside HEB would otherwise fight over.
  if (EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id)) {
    const wasShowingStudyTool = Boolean(activeStudyTool);
    panelState[fields.active] = null;
    if (wasShowingStudyTool) {
      restorePreStudyToolEmphasis(panelState, fields);
    } else {
      // Only STUDY_TOOL_IDS get dimmed here, added to whatever's already
      // dimmed -- not a wholesale reset that would wipe every *other*
      // chip's own independently-hidden state back to shown just because
      // this one's own toggle fired.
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

  // Plain click on a real translation chip: toggle it hidden/shown (see
  // buildTranslationLinesInto's own dimmedList filter and .chip-dimmed in
  // styles.css for the chip's own matching fade). Bold, italic, underline and
  // text color (see toggleTranslationTextStyle/setTranslationTextColor, driven
  // by the chip's own "..." popup instead) are independent style picks this
  // never touches.
  const dimmed = new Set(panelState[fields.dimmed]);
  if (dimmed.has(id)) dimmed.delete(id); else dimmed.add(id);
  // Whichever one just became "what's showing" still reads as such against
  // STR/TSK specifically, so those dim here too, same as an
  // original-language chip's click does.
  for (const toolId of STUDY_TOOL_IDS) dimmed.add(toolId);
  panelState[fields.dimmed] = [...dimmed];
}

// The chip mode popup's own B/I/U buttons (see showChipModePopup) -- plain
// independent toggles, never touched by a study tool coming or going and
// never tied to hidden/shown, so unlike the old highlight/dim cycle they
// replace, a translation can freely be bold and hidden at once -- or bold,
// italic and underlined all together. `style` is a TEXT_STYLE_FIELDS key.
function toggleTranslationTextStyle(panelState, id, style) {
  const field = TEXT_STYLE_FIELDS[style];
  const picked = new Set(panelState[field]);
  if (picked.has(id)) picked.delete(id); else picked.add(id);
  panelState[field] = [...picked];
}

// The chip mode popup's color grid pick (a hex color of TEXT_COLOR_PALETTE) --
// the cell that stands for "no pick" right now (see themeTextColor: black on
// the light theme, white on the dark one) is the baseline .translation-text
// color already (dark ink / near-white), so it's stored as the absence of an
// entry rather than an explicit value (see buildTranslationLinesInto/
// applyTextColorPick's own reads of this): the text then follows the theme on
// its own when it is switched, and a freshly added translation's saved state
// stays exactly as small as before. Any other cell -- the opposite end of the
// gray row included -- is stored as that literal color.
function setTranslationTextColor(panelState, id, color) {
  const colors = { ...panelState.translationTextColors };
  if (color === themeTextColor()) delete colors[id];
  else colors[id] = color;
  panelState.translationTextColors = colors;
}

// Puts a text-color pick on one rendered line (a panel's .translation-line or
// a dialog's .search-match-line) -- or on a line's name label, which gets only
// the picks chromaticTextColor lets through: `className` is the pick modifier
// styles.css reads --pick-color/--pick-color-dark under -- the pick as chosen
// for the light theme, and the lift of it the dark theme paints instead (see
// darkThemeTextColor). No pick (the page's own text color) clears all three,
// which matters for a line restyled in place (see
// restyleTranslationMatchLines).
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

// Which real translations a panel's reader has hidden with a chip click.
// While a study tool is showing, dimmedTranslations instead holds "every
// chip but the tool" (see toggleTranslationChip), so the reader's own
// picks are the snapshot taken just before it (preStudyToolDimmed) -- which
// a chip removed while the tool is showing stays in (applyTranslationOrder
// only filters it once the tool exits), hence the enabled filter.
function panelHiddenTranslations(panelState) {
  const hidden = panelState.activeStudyTool ? (panelState.preStudyToolDimmed ?? []) : panelState.dimmedTranslations;
  const enabled = panelState.enabledTranslations;
  // HEB/GRK is hidden by a flag of its own (see toggleTranslationChip), never by
  // sitting in the list -- a study tool dims it there along with every other
  // chip, which is not the reader's pick -- so only the flag counts for it.
  const picked = hidden.filter((id) => isDialogTranslationId(id)
    && !EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id) && enabled.includes(id));
  const exclusive = activeOriginalLanguageId(enabled);
  if (exclusive && panelState.originalLanguageHidden) picked.push(exclusive);
  return picked;
}

// The TSK and Bookmark list dialogs' own bold/italic/underline/text-color/
// hidden picks -- the same fields a panel keeps (so
// toggleTranslationTextStyle/setTranslationTextColor and the chip mode
// popup work on it unchanged), seeded from a panel whenever the dialog takes
// that panel's translation order (see seedDialogTranslationStyle), then
// changed from the dialog's own chips without touching the panel's.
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

// Same pruning applyTranslationOrder does for a panel: a translation
// removed from the dialog comes back plain if it's added again.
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

// One result row's per-translation lines (TSK cross references, bookmarks,
// the panel's own embedded TSK pane), with the same treatments a panel's
// verse lines get from its chips (see buildTranslationLinesInto): a hidden
// translation's line doesn't show, and bold/italic/underline/text color use
// the matching .search-match-line modifier classes. Every line is built and
// a hidden one just carries [hidden], so a chip click or a style pick can
// restyle the list in place (see restyleTranslationMatchLines) instead of
// re-fetching and redrawing it, which would also lose its scroll position.
function appendTranslationMatchLines(body, texts, order, style, { book } = {}) {
  if (!order.length) {
    const empty = document.createElement("p");
    empty.className = "empty-translation";
    say(empty, "text", "Select at least one translation.");
    body.append(empty);
    return;
  }
  for (const translation of order) {
    // `book` (the verse's book index) is passed by the lists that mix both
    // testaments (TSK, bookmarks): there HEB and LXX have nothing to say of a
    // New Testament verse and GRK nothing of an Old Testament one, so that
    // line is left out altogether instead of standing there as a bare label.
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
      // The original words alone, whichever of the panel's lines a HEB/GRK/LXX
      // chip shows there (see fillOriginalLanguageText).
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
  // The name label follows a colored pick too (see chromaticTextColor).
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

// Just the hide/show half of a panel's chip behavior (see
// createPanelElement), on the dialog's own style: a chip body click fades or
// unfades that translation. For the copy, highlight and search dialogs, where
// a faded chip means "left out of the copy / the highlight / the search" and
// there is no result line to restyle in place.
function dialogTranslationHideControls(style) {
  return {
    getEmphasis: (id) => (style.dimmedTranslations.includes(id) ? "dim" : "normal"),
    onToggleActive: (id) => toggleDialogTranslationHidden(style, id),
  };
}

// The TSK and Bookmark list dialogs' own chip behavior, matching a panel's
// (see createPanelElement): a chip body click hides/shows that translation,
// and the "..." button opens the same style/color popup -- both on the
// dialog's own style (see createDialogTranslationStyle), restyling the
// list already showing in `getContainer()` in place.
function dialogTranslationStyleControls(style, getContainer) {
  const restyle = () => restyleTranslationMatchLines(getContainer(), style);
  return {
    ...dialogTranslationHideControls(style),
    onEmphasisChange: restyle,
    onOpenModePopup: (id, chipEl) => showChipModePopup(chipEl, style, id, { onChange: restyle }),
  };
}

// HEB/GRK's own chip mode popup's two extra labels (see chipModeParts) -- each
// an independent show/hide toggle for one line of every interlinear word
// block (see ORIGINAL_LANGUAGE_PARTS and buildTranslationLinesInto's own
// translit-/gloss-hidden classes). Per panel rather than per id, same as
// originalLanguageHidden: only one of HEB/GRK is ever enabled at a time,
// and it swaps for the other as the panel crosses testaments (see
// syncOriginalLanguageForTestament) without this needing to follow it.
function toggleOriginalLanguagePart(panelState, part) {
  const hidden = new Set(panelState.originalLanguageHiddenParts ?? []);
  if (hidden.has(part)) hidden.delete(part); else hidden.add(part);
  panelState.originalLanguageHiddenParts = ORIGINAL_LANGUAGE_PARTS.filter((item) => hidden.has(item));
}

// Shared by both columns' setOrder (see createPanelElement): keeps the
// active-study-tool dimming in sync whenever the enabled set itself
// changes, not just on a chip click -- adding a new translation while a
// study tool is active dims it immediately instead of leaving it at normal
// strength until the next click, and removing the active study tool itself
// (via the picker or the chip's own remove button) drops every other chip
// back to normal instead of leaving them stuck dimmed with nothing active.
function applyTranslationOrder(panelState, order) {
  const fields = studyToolFieldNames();
  const previousOrder = panelState[fields.enabled];
  panelState[fields.enabled] = order;
  // Adding a plain translation (or HEB/GRK) while a study tool is showing
  // should switch to displaying it, the same as clicking the active tool's
  // own chip to exit -- otherwise the new chip just sits there dimmed next
  // to a tool pane that's still all that's visible.
  let handledStudyToolChange = false;
  if (panelState[fields.active] && order.some((id) => !previousOrder.includes(id) && !STUDY_TOOL_IDS.includes(id))) {
    panelState[fields.active] = null;
    restorePreStudyToolEmphasis(panelState, fields);
    handledStudyToolChange = true;
  }
  if (!handledStudyToolChange) {
    const studyToolRemoved = panelState[fields.active] && !order.includes(panelState[fields.active]);
    if (studyToolRemoved) panelState[fields.active] = null;
    // A study tool chip can end up enabled but not active -- dimmed
    // alongside a real translation that's the one actually showing, or left
    // that way once that translation is removed. If nothing else is left
    // to show at all (every remaining id is a study tool -- HEB/GRK still
    // count as something to show, so this only fires once even those are
    // gone too), the column would otherwise render as blank verse rows
    // with a chip sitting right there that could show something; activate
    // it instead.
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
  // Bold/italic/underline/text-color are independent style picks a study
  // tool never touches (see toggleTranslationTextStyle/
  // setTranslationTextColor above) -- only dropped here for whatever's no
  // longer enabled at all, the chips set aside while verse division is off
  // (see enterFlowChips) counting as enabled.
  const kept = new Set([...order, ...(panelState.dividedChips?.enabledTranslations ?? [])]);
  for (const field of Object.values(TEXT_STYLE_FIELDS)) {
    panelState[field] = panelState[field].filter((id) => kept.has(id));
  }
  panelState.translationTextColors = Object.fromEntries(
    Object.entries(panelState.translationTextColors).filter(([id]) => kept.has(id)),
  );
  // Same for HEB/GRK's own pronunciation/gloss picks (see
  // toggleOriginalLanguagePart) once neither is enabled anymore.
  if (!activeOriginalLanguageId([...kept])) panelState.originalLanguageHiddenParts = [];
}

// Whether a press that a chip's dots or x button reports as its target really
// began somewhere else on the chip. On a touch screen Chrome snaps a tap that
// lands within about 10px of a small button onto that button: both the press
// and the click that follows name the button as their target even with the
// finger on the chip's name, while the press's own coordinates stay the
// finger's. That is how the dots and the x kept taking taps meant to hide or
// show a version -- on a short name like NIV the two snaps left under 10px of
// the chip for it. So in a chip row on a phone held upright -- the panel's, or
// one of the dialogs' (search, copy, highlight, TSK, bookmark), all of which sit
// in a .translation-list-wrap -- where styles.css sets up the two buttons' boxes
// for this (the dots' reaches from the chip's left edge to just past the dots,
// the x's from just before the x to its right edge), a press only counts as a
// button's when it began inside that button's own box; any other press carries
// on as a press on the chip itself -- the touch drag that reorders it, and the
// click that hides or shows the version (see renderTranslationChipList for how
// the click is handed over) -- exactly as it would had the browser not snapped
// it.
function chipButtonPressIsStray(list, button, event) {
  if (!list.closest(".translation-list-wrap") || !phonePortraitLayout.matches) return false;
  const box = button.getBoundingClientRect();
  return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
}

// The ids the chip row shows for `order`: an id with no metadata gets no chip
// (see renderTranslationChipList).
function translationChipIds(order) {
  return order.filter((id) => translationMeta(id));
}

// Whether the row already holds exactly the chips `order` calls for, in that
// order -- all it can then be out of date on is how each one reads (see
// refreshTranslationChipEmphasis), which needs no chip to be replaced.
function translationChipRowMatches(list, order) {
  const ids = translationChipIds(order);
  const chips = list.children;
  return chips.length === ids.length && ids.every((id, index) => chips[index].dataset.translation === id);
}

// Brings each chip's faded look up to date with getEmphasis, in place: hiding or
// showing a version, or a study tool taking over, changes nothing else about a chip.
function refreshTranslationChipEmphasis(list, getEmphasis) {
  for (const chip of list.children) {
    chip.classList.toggle("chip-dimmed", (getEmphasis?.(chip.dataset.translation) ?? "normal") === "dim");
  }
}

// Deferred a frame so a dialog opening in this same tick (showModal right
// after render) has already become visible -- scrollWidth/clientWidth read
// 0/0 on a still-hidden <dialog>, which would misjudge overflow.
function scheduleChipRowOverflowSync(list) {
  requestAnimationFrame(() => {
    list.classList.toggle("translation-list--overflowing", list.scrollWidth > list.clientWidth + 1);
    horizontalScrollbarSyncs.get(list)?.();
  });
}

function renderTranslationChipList({ list, order, getEmphasis, onToggleActive, onOpenModePopup, onRemove, onMove }) {
  // The row scrolls sideways once its chips overflow, and every chip is replaced
  // below: what the reader had scrolled it to is put back afterwards, not left to
  // whatever the browser makes of a row of brand-new chips.
  const scrolledTo = list.scrollLeft;
  list.replaceChildren();

  // Everything else that
  // reuses this function (copy/search/TSK dialogs) has no counterpart list
  // and leaves this undefined, which keeps drops confined to this one list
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

    // The panel's own chip row (the only caller that passes this) drops the
    // old ⠿ drag-handle entirely: the chip's whole body is already the drag
    // surface (native HTML5 drag needs no dedicated handle at all, and
    // passing the chip itself as setupTouchReorder's own handle below gives
    // touch the same), so this corner instead becomes a "..." button that
    // opens the style/color popup (see showChipModePopup) for a real
    // translation or HEB/GRK (whose style/color apply to just the original-
    // language word of each interlinear block, plus its own pronunciation/
    // gloss show-hide dots -- see chipModeParts) or NOTE (the memo's text) --
    // STR/TSK carry no bold/color of their own, so theirs is disabled
    // outright, not just inert, matching the explicit
    // "make it truly unclickable" request this came from. The TSK and
    // Bookmark list dialogs pass it too, for their own copy of these picks
    // (see dialogTranslationStyleControls). Every other caller (copy/search/
    // highlight/note dialogs, which carry no mode-popup concept at all)
    // shows the exact same dots -- per explicit request, purely for visual
    // consistency with the panel's own chips -- but keeps the plain
    // decorative handle and its own handle-gated touch-drag underneath
    // them (on the phone-width layouts the whole chip drags instead -- see
    // bodyDrags at setupTouchReorder below): no click, no hover reaction,
    // nothing to disable because there was never anything to fire in the
    // first place.
    // U+2807 (BRAILLE PATTERN DOTS-123) is exactly the left column of the
    // old ⠿ (U+283F, dots 1-6) drag-handle glyph both branches used to draw
    // -- same font, same size, so it reads as "half of that handle," not a
    // new icon drawn from scratch. Wrapped in its own span (nudged right in
    // CSS) since the glyph's own advance width is a full two-column
    // braille cell -- centering that box centers the empty right column
    // along with the visible left one, leaving the actual ink looking
    // off-center within its own box otherwise.
    const glyph = document.createElement("span");
    glyph.setAttribute("aria-hidden", "true");
    glyph.textContent = "⠇";
    // Set by the pointerdown of the dots or the x when the browser only snapped
    // that press onto the button (see chipButtonPressIsStray), and read by the
    // click that follows it, which then is the chip's own: hiding or showing
    // the version, as a tap on the chip's body does. The click is the button's
    // to receive either way (the browser decides its target when the tap
    // ends), so the button hands it on rather than the chip catching it -- and
    // a keyboard click (detail 0) is never one of these.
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
      // Same opt-out-of-drag pointerdown as the remove button below -- this
      // button is a dedicated tap target for the popup, not part of the
      // drag surface, even though the chip body around it is (see handle:
      // chip in setupTouchReorder below). Except a press the browser only
      // snapped onto it, which is a press on the chip.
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
      // On the phone-width layouts every chip row's whole chip is the drag
      // surface, not just a row that has the "..." button: the chips are
      // touch-action: none there (see the media block by
      // .translation-list-scrollbar in styles.css) and the row scrolls by its
      // own drag bar instead, the way the panel's always has.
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

    // Every chip type has something to do on a plain body click: a real
    // translation toggles hidden/shown (or, while a study tool is showing,
    // exits it), STR/TSK switches this panel's own tool, and HEB/GRK shows/
    // hides itself -- see toggleTranslationChip for all three.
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

// Native HTML5 drag-and-drop (dragstart/dragover/drop) does not fire on touch
// input, so touch reordering is driven by Pointer Events instead: the dragged
// item is lifted with a transform, elementFromPoint finds the item underneath
// the finger, and the swap only happens once on release (mirroring the mouse
// drop handler above). Touch drags start only on the ⠿ handle so that a swipe
// on the item body stays a native scroll of the surrounding list -- unless
// bodyDrags() says the whole item drags (a chip row whose chips are
// touch-action: none, with a drag bar of its own to scroll by).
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
      // `dragging` latches true the moment the 6px move threshold is
      // crossed even once, and a real finger wobbles past that on what's
      // meant as a plain tap far more often than a mouse ever would --
      // especially on a chip whose own click still does something (STR/TSK,
      // HEB/GRK: see toggleTranslationChip) now that the whole body, not
      // just the old ⠿ handle, starts this tracking. Suppressing that tap's
      // own click just because it wobbled mid-gesture, even though the
      // finger is back where it started by release, broke exactly that
      // click. Falling back to the release-time displacement (or an actual
      // hoverTarget, meaning a reorder is genuinely about to happen) instead
      // reads a wobble-and-return as the tap it actually was.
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

// Registered by setupHorizontalDragScrollbar, keyed by the scrolling list
// itself -- renderTranslationChipList's own rAF callback looks a list up
// here and re-syncs it after every re-render, with no-op for any list that
// never had one set up (none of the chip rows today -- the panel's and the five
// dialogs' all have one -- but a row added without markup for it would not).
const horizontalScrollbarSyncs = new WeakMap();

// A substitute scroll affordance for a chip row -- .panel-translation-list, and
// (on phone-width layouts) the search, copy, highlight, TSK and bookmark
// dialogs' rows too, see setupDialogChipRowScrollbar below -- needed only
// because every one of its chips is touch-action: none (see
// setupTouchReorder above and that rule in styles.css) so that a touch-drag
// on a chip always reorders, never scrolls the row -- there's no direction
// split (like a plain vertical list reordering on a vertical drag while a
// horizontal swipe still pans) available here, since reordering a
// *horizontal* row of chips needs a horizontal drag too. `track` is the
// full-width drag surface (not just `thumb`): a whole track is a much
// easier target for a fingertip than a thumb that can narrow to a sliver
// once there are many chips. A press anywhere on it holds the bar right where
// it is -- nothing jumps to the finger -- and the thumb then travels exactly as
// far as the finger does from the spot it pressed (see startDrag below).
// `reach` is a second, invisible drag surface: a strip running on from the
// bar's bottom edge down into the verse text below it, over the same
// horizontal span (see .translation-list-scrollbar-reach in styles.css). The
// bar's own box can't grow downward -- the row it sits in clips everything
// past its bottom edge -- and a thumb pressing the thin bar lands low far more
// often than high.
function setupHorizontalDragScrollbar({ list, track, thumb, reach }) {
  if (!list || !track || !thumb) return;

  // The strip hangs right under the chip row (its static position, so it
  // follows the row up and down) and only its horizontal span needs measuring:
  // the bar's, relative to the header the strip is positioned in.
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
  // A dialog's chip row only has a size while its dialog is open -- shut, the row
  // reads 0 wide and a resize or a re-render in that time takes the bar away --
  // so the bar has to be laid out again whenever the row's own box changes, the
  // moment the dialog opens included. (A panel's row is always on screen; this
  // only ever repeats what its resize listener above already does.)
  if (typeof ResizeObserver === "function") new ResizeObserver(() => sync()).observe(list);

  const startDrag = (event) => {
    // Whichever of the two surfaces was pressed keeps the pointer for the drag.
    const surface = event.currentTarget;
    const pointerId = event.pointerId;
    surface.setPointerCapture(pointerId);
    // The press itself moves nothing -- wherever it lands on the bar (or the
    // strip under it) it only grabs the thumb where it is. The finger's spot and
    // the row's scroll position right now are the origin for every later move,
    // so the thumb ends up exactly as far from where it was as the finger is
    // from where it pressed. The row clamps scrollLeft at its two ends while
    // that distance keeps counting: a finger that runs on past an end has to
    // come back that far before the thumb follows it again, as a native
    // scrollbar's thumb does.
    const startX = event.clientX;
    const startScrollLeft = list.scrollLeft;
    const dragTo = (clientX) => {
      const maxScrollLeft = Math.max(0, list.scrollWidth - list.clientWidth);
      // The same two widths sync() above lays the thumb out with.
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
  // Chrome's touch adjustment hands a press that lands within about 10px of a
  // clickable thing (a chip, a button, a result row) to that thing -- the press
  // itself, not only the click after it -- unless what the press landed on is
  // clickable too. The bar answers only to pointerdown, which doesn't count, so
  // a press on its slack above the line, or on its lowest part next to a
  // control below, went to the chip or button beside it and never reached the
  // bar. A listener that does nothing makes the bar (and the strip) a tap
  // target of their own, so a press anywhere on them stays on them, however
  // close the neighbour. It does nothing: a plain tap on the bar still does
  // nothing.
  const tapTarget = () => {};
  track.addEventListener("click", tapTarget);
  reach?.addEventListener("click", tapTarget);

  horizontalScrollbarSyncs.set(list, sync);
  sync();
}

// Gives one of the dialogs' chip rows (search, copy, highlight, TSK, bookmark
// list) the drag bar a panel's row has, from the bar markup that sits beside
// the row in its .translation-list-wrap (see index.html). The bar only shows
// on the phone-width layouts (see the media block at .translation-list-
// scrollbar in styles.css); everywhere else the row keeps its native
// scrollbar and this stays hidden.
function setupDialogChipRowScrollbar(list) {
  const wrap = list.closest(".translation-list-wrap");
  setupHorizontalDragScrollbar({
    list,
    track: wrap?.querySelector(".translation-list-scrollbar"),
    thumb: wrap?.querySelector(".translation-list-scrollbar-thumb"),
  });
}

// Native-select feel for touch: a press that starts on `opener` opens the
// menu, sliding the finger highlights the option underneath (auto-scrolling
// near the menu's edges), and lifting on an option picks it. A drag that
// starts on the menu itself stays a normal scroll, and a plain tap falls
// through to the regular click handlers.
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

// originalLanguageTestament, when provided, adds a second menu column for the
// Hebrew/Greek interlinear "translations" — only the option matching the
// panel's current testament is clickable; the other is shown disabled.
// offerOriginalLanguages adds the same column for a window that is not a panel
// (copy, highlight, TSK, search, bookmarks): what it lists is not tied to one
// book, so HEB, GRK and LXX are all clickable there, whatever the testament.
function renderDialogTranslationPickerMenu({ menu, picker, getOrder, onToggle, originalLanguageTestament, offerOriginalLanguages, showStudyTools }) {
  // Rebuilding this menu (menu.replaceChildren just below) is the same
  // class of DOM churn as renderTranslationChipList's own -- it nudges the
  // shared outer panel-track's own horizontal scroll position as an
  // invisible side effect on some browsers/machines (see the matching
  // guard on translationControl's own render()). Guarded independently
  // here too since this menu can rebuild entirely on its own -- straight
  // from open(), or from picking an option inside it (rerender below) --
  // without translationControl's own render() ever running in between.
  // Put back after the rebuild (see holdPanelTrackScroll).
  const restoreScrollLeft = holdPanelTrackScroll();
  menu.replaceChildren();
  // A caller that offers no original languages never renders the second
  // "Original" column below -- the menu would otherwise sit at its fixed
  // two-column width with nothing but empty space where that column would
  // have been.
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

    // A second group stacked below Original within the same column (not a
    // separate side-by-side column) -- .translation-picker-group +
    // .translation-picker-group already draws exactly the divider line
    // this needs, the same one that separates English/Korean/Chinese in
    // the main column, so it collapses the same way on narrow widths too
    // (below Original/GRK, with that same divider, once the columns wrap).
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
  // A study tool's own embedded shell (see getStudyToolInstance) has a
  // fixed, JS-measured height with overflow: hidden, same as a dialog's
  // own fixed height -- without escaping to position: fixed the same way,
  // a picker menu taller than the room left in that shell gets clipped
  // instead of flipping above/shrinking to fit.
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
  // Shrinks to fit this picker's own panel first, before ever trying to
  // position it -- .translation-picker-columns already wraps its two
  // columns to a single stacked one once it doesn't have room for both
  // side by side (see that class's own comment), so narrowing the menu is
  // a graceful reflow, not a broken one. This is what actually fixes
  // "opens outside the panel" for a panel narrower than the menu's own
  // natural up-to-640px width: there's no longer a fight between "flush
  // with the panel" and "fits on screen" below, since the menu itself
  // essentially always fits the panel now (a genuinely too-narrow panel --
  // wouldn't happen with a real .bible-panel, floored well above this by
  // MIN_PANEL_WIDTH -- still falls back to the viewport-safe clamp).
  const panelBounds = picker.closest(".bible-panel")?.getBoundingClientRect();
  const naturalWidth = Math.min(640, window.innerWidth - 16);
  const fitWidth = panelBounds ? Math.max(316, Math.min(naturalWidth, panelBounds.width - 16)) : naturalWidth;
  menu.style.width = `${fitWidth}px`;
  // .translation-picker-column-languages carries a left gutter meant for
  // sitting *beside* the main column (see its own rule) -- once shrinking
  // the menu above makes .translation-picker-columns' own flex-wrap stack
  // it below instead (both columns are flex: 1 1 300px with a 10px gap, so
  // they need >= 610px of content room to stay side by side), that same
  // gutter reads as a stray indent on what's now a single stacked column.
  // The existing @media (max-width: 480px) rule already zeroes it, but
  // only for a narrow *viewport* -- this menu can just as easily end up
  // this narrow on a wide screen with several panels open, which that
  // media query never sees.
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
  // Called instead of onChange after a chip body click (onToggleActive),
  // when given -- the TSK/Bookmark dialogs only restyle their list for a
  // hide/show (see dialogTranslationStyleControls), not redraw it.
  onEmphasisChange,
  getOriginalLanguageTestament,
  // A window that is not a panel (copy, highlight, TSK, search, bookmarks)
  // lists the original languages in its picker too, with none of a panel's
  // rules about them: see renderDialogTranslationPickerMenu and onToggle.
  offerOriginalLanguages,
  showStudyTools,
  // When it says so (a panel showing prose -- see isFlowing), a pick takes the
  // place of the one version in the row, closes the menu, and STR/TSK aren't
  // offered: the prose shows one version, and has no pane for a study tool.
  // onSinglePick hears of every such pick.
  singleSelect,
  onSinglePick,
}) {
  let suppressClickUntil = 0;
  let openedByTouchPress = false;
  const controls = picker.closest(".translation-controls");
  // Only a panel's own picker (the one that knows the testament of its book)
  // keeps HEB and GRK to one at a time, each tied to its own testament -- see
  // EXCLUSIVE_ORIGINAL_LANGUAGE_IDS. Everywhere else the three are plain
  // chips: any of them can be added next to any other, and a chip click
  // fades or unfades them like every other version's.
  const exclusiveOriginals = Boolean(getOriginalLanguageTestament);

  // A chip removed with the keyboard (Enter on its x) makes no pointerdown
  // for the popup's outside-press closer to see, so a popup open on the chip
  // being removed would otherwise stay up, applying picks to a translation
  // that's gone.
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
    // The same chips in the same order -- what a chip press leaves, and what
    // every panel render asks for again (see syncOriginalLanguageForTestament)
    // -- keeps the row's elements as they are and only refreshes how each one
    // reads. Replacing a row of chips that had not changed made some browsers
    // choose its scroll position over again: a row scrolled sideways to reach STR
    // or TSK jumped away the moment that chip was pressed. Nothing about an
    // unchanged row needs a rebuild.
    if (translationChipRowMatches(list, order)) {
      refreshTranslationChipEmphasis(list, getEmphasis);
      if (!menu.hidden) renderMenu();
      scheduleChipRowOverflowSync(list);
      return;
    }
    // Rebuilding the chip row (list.replaceChildren, inside
    // renderTranslationChipList) destroys and recreates every chip element,
    // including whichever one was just clicked -- and some browsers nudge
    // the shared outer panel-track's own horizontal scroll position as a
    // side effect of that churn (the same class of "browser follows a
    // removed/replaced node" behavior movePanel already works around for
    // reordering), which read as the whole panel row bouncing toward an
    // earlier panel and back whenever this fired from the last panel's own
    // chip. Saving/restoring here (see holdPanelTrackScroll) is a harmless
    // no-op for every dialog context (TSK/copy/search), which has no bearing
    // on panelTrack at all.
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

  // HEB/GRK/LXX occupy a single shared "original language" slot: picking
  // one always replaces whichever other one was showing rather than
  // allowing more than one at once (HEB and LXX are both options for the
  // OT -- see ORIGINAL_LANGUAGE_META -- so this can't just hard-code one
  // "other" id the way a plain HEB/GRK pair could). Once added, though,
  // it's a full peer of any other translation -- reorderable, participates
  // in stacked/columns layout the same way.
  const onToggle = (id) => {
    if (singleSelect?.()) {
      const current = getOrder();
      if (current.length !== 1 || current[0] !== id) {
        for (const other of current) closeChipModePopupFor(other);
        setOrder([id]);
        // HEB/GRK picked shows at once, as when it's added (see below).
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
      // Only HEB/GRK's exclusive pair evicts "the other" -- adding LXX
      // removes nothing (it's a full peer, see ORIGINAL_LANGUAGE_META), and
      // adding HEB/GRK doesn't remove LXX either.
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
        // STR/TSK have no per-verse text of their own to show in the
        // meantime -- there's no useful "added but still inactive" state
        // for one of these the way there is for a normal translation, so
        // picking one activates it immediately, exactly as if its own chip
        // had just been clicked. HEB/GRK could just sit there added but
        // not yet "clicked," same as any other translation, but its own
        // green active state (see the EXCLUSIVE_ORIGINAL_LANGUAGE_IDS branch
        // in toggleTranslationChip) reading as "not yet showing" the instant
        // it's added would be a confusing first impression, so it gets the
        // same immediate activation. isNewlyAdded tells that branch this
        // is that first activation, not a re-click -- otherwise its own
        // show/hide toggle would have a coin flip's chance of hiding the
        // text again the instant it appears. LXX needs none of this: a
        // freshly added chip already starts outside dimmedTranslations (so
        // it reads as shown from the moment it's inserted above), and
        // calling this would instead immediately toggle it hidden.
        // (Only a panel's own picker: in the other windows a freshly added
        // HEB/GRK is an ordinary chip, shown from the moment it is inserted.)
        if (STUDY_TOOL_IDS.includes(id) || (exclusiveOriginals && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id))) onToggleActive?.(id, { isNewlyAdded: true });
      }
    }
    render();
    // The chip list scrolls horizontally once it overflows its own width
    // (see .translation-list) -- a newly added chip can land off-screen
    // past whatever's currently scrolled into view, so bring it in.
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

  // Callers wired to a panel (which can be destroyed mid-session, unlike the
  // two dialogs this was originally built for) must be able to drop these
  // document-level listeners so a removed panel's picker/menu aren't kept
  // alive forever by them.
  const destroy = () => {
    controls?.classList.remove("translation-picker-open");
    document.removeEventListener("pointerdown", onOutsidePointerDown, true);
    document.removeEventListener("keydown", onKeydown);
  };

  // Scrolls an already-enabled chip into view within this list's own
  // horizontal scroller, without touching the page's own scroll position --
  // used when something other than a direct chip click activates one (see
  // the word-click/verse-click auto-show in buildTranslationLinesInto/
  // renderPanelBody), so a chip pushed off-screen by a long chip list still
  // gets shown once it's the one now active. A no-op if it's already in
  // view. Computes this list's own scrollLeft directly rather than calling
  // the chip's scrollIntoView -- that would also walk up to the panel-track
  // (every panel's own shared outer horizontal scroller) if this panel
  // itself happens to be scrolled/paged out of view, which is exactly the
  // case a *linked* panel's cross-panel activation (see linkGroupPartners)
  // hits constantly -- e.g. clicking a word in one linked panel opening STR
  // in another, off-screen one. That must only ever reveal the chip within
  // this one list; it must never yank an off-screen linked panel into view
  // on its own, only an explicit move by the reader should do that.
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

// A press outside an open popup or dropdown closes it (each one has its own
// listener for that), and what the press does besides depends on where it
// landed:
//  - on a panel's Bible text (anything inside .panel-content), on a dialog's
//    backdrop, or on the control that opened the popup: nothing. The press is
//    swallowed so it cannot reach -- and act on -- whatever sits underneath
//    (a verse tap starting copy mode, a backdrop press closing the dialog the
//    popup sits in, the opener opening again what the press just closed).
//  - anywhere else -- a version chip and the buttons in it, a panel's "..."
//    button, the book/chapter/verse boxes, another panel's buttons, the
//    buttons outside the panels, a dialog's own controls: the press goes on
//    to that control, which does what it does.
// Only a swallowed press's own click is swallowed with it: a new press or a
// short timeout disarms the guard.
function pressOnlyDismisses(target) {
  if (!(target instanceof Element)) return true;
  return target.matches("dialog") || Boolean(target.closest(".panel-content"));
}

// When a press was last swallowed that way: a finger's swipe across a lone
// panel's text that began with it turns no page or chapter (see
// setupPanelSwipe). Its touch events come separately from the pointer event
// swallowed here, and not always after it.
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

// A press outside an open book/chapter dropdown closes it; the input's text
// snaps back to the current selection (the combo listens for combo-restore).
// Like every popup, the press only dismisses the menu where it landed on a
// panel's Bible text (see shieldOutsidePress); a control gets it too.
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
        // Blur closes the menu, restores the label, and puts the on-screen
        // keyboard away. Not left to the focus shift of the press itself: a
        // press that is swallowed moves no focus.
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

// The header keeps the "United Bibles" label only while it fits. The
// compact toolbar's own grid columns are a mix of "auto" (content-sized)
// tracks around one flexible spacer, so once the spacer has nowhere left
// to shrink, further overflow doesn't crowd adjacent items into each other
// (which an edge-adjacency check could catch) -- it just makes the grid
// wider than its own box, silently pushing the trailing icon(s) out past
// the row's (and the screen's) own right edge. Comparing the toolbar's
// scrollWidth to its clientWidth catches that directly, regardless of
// which columns happen to be in play at a given breakpoint.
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

// On desktop, wheel scrolling anywhere outside the reading surface — the app
// header bar, each panel's header bar, and the empty strips around the panels
// — pans the panel track. Wheel ticks arrive in coarse jumps, so instead of
// stepping instantly the deltas accumulate into a target the track glides
// toward each frame.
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
  // An open combo dropdown scrolls its own option list.
  if (target.closest(".combo-menu")) return false;
  // An open translation picker dropdown scrolls its own option list too.
  if (target.closest(".translation-picker-menu")) return false;
  // And the settings popup its rows, too many for a short window (see
  // fitPanelMoreMenu).
  if (target.closest(".panel-more-menu")) return false;
  if (target.closest(".app-header") || target.closest(".panel-header")) return true;
  // The track and workspace are only hit directly in the gaps around panels.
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

// The search dialog's book list and the TSK/Englishman's Concordance word
// lists collapse into a single horizontally-scrolling row once the dialog
// narrows past its own book-list breakpoint (see the (max-width: 820px)/
// (max-width: 760px) rules in styles.css for each) -- which a plain desktop
// window can hit just by narrowing, with a mouse and no touchscreen. Checked
// ahead of the mobileLayout bail-out below (unlike handleTranslationListWheel
// above) since that's exactly the width range this is meant to cover;
// scrollWidth only exceeds clientWidth once the row has actually collapsed
// into that strip, so it's a no-op the rest of the time.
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

// A selected desktop preset means "full screen" or "half screen", so the
// widths follow the window when it is resized -- deliberately NOT gated on
// desktopLikePanels() here (only on a preset actually being active): once
// the window narrows enough to leave desktop-like layout entirely,
// applyDesktopPanelWidths's own desktopLikePanels() check is what clears
// the stale preset instead, and it needs this handler to still call it to
// do that (see its own comment for why gating it out here again would
// bring back the exact bug this exists to fix).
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

// The two-panel-mode button's disabled state (see updatePanelCountControls)
// depends on the viewport's current width even when no desktop preset is
// active -- e.g. a half-split panel that was manually resized wide enough
// to split in place, with desktopPanelMode still null -- so it needs its
// own resize listener rather than piggybacking on the one above.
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

// A linked group hiding its own partners (see applyLinkedPartnersVisibility)
// leaves them sitting in state.panels with a `hidden` DOM element -- one
// with no box at all, so its own offsetLeft collapses to 0 regardless of
// where it would have sat. Left uncounted here, a hidden partner ties
// against (or even wins over) whichever panel is actually first on screen
// the moment the real scroll position is also near 0, silently reporting
// the wrong index to every caller (swipe gestures, alignment, the
// add-panel reveal) below.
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

// isDisabled(item) marks options that are shown but can't be picked (faded, not
// clickable, skipped by the arrow keys) -- re-asked every time the list is
// rendered, so it can depend on the window's size at the moment it opens.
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

  // Only a book combo has this overlay (see index.html); a chapter or verse
  // combo's querySelector comes back null, so updateBookDisplay below is a
  // harmless no-op there.
  const bookDisplay = input.closest(".book-combo")?.querySelector(".book-input-display") ?? null;

  // A book shows under both its names, the one in the language picked (see
  // setLanguage) first and large, the other small after it -- in the box and
  // in its list alike. Asked for every time, so the items themselves need no
  // change when the language does.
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
    // For the stylesheet to fit a long Korean name into a phone's narrow box.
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

  // A combo's menu can be taller/wider than a short host dialog (e.g. the
  // copy dialogs' range rows), which clips it against that dialog's own
  // edge under the default absolute-inside-.combo positioning. Anchoring
  // it with position: fixed instead escapes that ancestor entirely
  // (dialogs don't establish a fixed-position containing block here) and
  // lets it flip above the input -- and shrink to whatever room is
  // actually available -- when there isn't enough space below, mirroring
  // positionTranslationPickerMenuFor's own dialog-aware logic.
  function positionMenuWithinDialog() {
    const combo = input.closest(".combo");
    if (!combo) return false;
    const comboRect = combo.getBoundingClientRect();
    const bookKind = comboKind === "book";
    const naturalWidth = Math.min(bookKind ? 520 : 270, window.innerWidth - 24);
    // A combo living directly in a panel's own header (as opposed to a
    // real <dialog> or an embedded study-tool shell, neither of which sit
    // inside a .bible-panel at all) shrinks to fit that panel first, the
    // same reasoning as positionTranslationPickerMenuFor's own -- the
    // book list's grid (.book-combo .combo-menu, styles.css) auto-fits
    // however many minmax(150px,1fr) columns actually fit a narrower
    // width instead of needing a fixed column count, so this is a graceful
    // reflow (taller, not clipped or squeezed) rather than a broken one.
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

    // On mobile the book combo itself is much narrower than the full
    // selector row (book/chapter/verse share that row with the history
    // arrows), so its dropdown -- which needs real width for the
    // two-column book list -- is widened and re-anchored to that whole
    // row's bounds instead of the narrow input's own, or it overflows
    // past whichever edge of the screen is closer to the input. Both the
    // main panel (.panel-selectors) and the TSK dialog (.tsk-selectors)
    // reuse this same combobox, so either can be the row boundary.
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

    // Everything else -- inside a <dialog>, a study tool's own embedded
    // shell (same fixed-height, overflow: hidden shape a dialog has), or
    // the main panel's own header combos -- gets the fixed-position
    // fallback above. Used unconditionally rather than only inside a
    // dialog/study-tool-pane: iOS Safari occasionally composites the
    // panel's own scrolling verse text above a plain absolute-inside-
    // .combo menu instead of below it (a compositing-layer quirk, not a
    // real z-index conflict -- nothing here actually outranks the menu's
    // own stacking order), and escaping to the viewport's own layer via
    // position: fixed sidesteps that regardless of cause.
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
    // With no query, start the list from the current selection instead of
    // the top; while typing, keep the first match highlighted.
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
        // aria-disabled rather than the disabled attribute: a press on a
        // disabled button is swallowed by the browser (and moves the focus
        // off the input, after which Escape no longer reaches it), whereas
        // this one is handled here -- choose() ignores it, and keeping the
        // mousedown from taking the focus leaves the menu exactly as it was.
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

  // Opening fresh shows the full list scrolled so the current selection
  // sits centered; the selection itself is kept and snaps back if the menu
  // is left without choosing. clearText blanks the input outright (used by
  // the touch tap-to-open path below, which blurs again immediately so the
  // field is never left sitting empty); everywhere else opening instead
  // selects the existing text (see the focus listener), so an incidental
  // click landing anywhere in the input's box -- not just on its visible
  // text -- highlights the current value ready to be typed over instead of
  // blanking it and leaving a caret blinking in what looks like empty space.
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

  // closeOnRepress (a list picked from only, never typed in -- the panel
  // count's): the box pressed again with its list open closes the list.
  // Whether the list was open is taken as the press starts, before the
  // focus that the press brings opens it.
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
    // Only worth select-all-on-focus where retyping over the current value
    // is a real path (book/chapter/verse); the panel-fit-count combobox
    // (see its own setupCombobox call) is picked from its dropdown only,
    // so a visible text selection there would just be a drag-highlight
    // with no keyboard-input behavior behind it.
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
  // The outside-press closer (see the document pointerdown listener) asks
  // the combo to put the selected label back after it hides the menu.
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
      // Re-asserting the value already selected (a panel re-rendering as its
      // chapter or interlinear data finishes loading, say) must not dismiss
      // a menu the reader has open -- or wipe a filter they've typed into it:
      // only an actual change of selection has anything to close it for.
      if (value === selected && !menu.hidden) return;
      selected = value;
      choose(selectedItem(), false);
    },
  };
}

// Momentum for continuous touch panning: the track keeps gliding with the
// finger's release velocity (px per ms) and decays.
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
    // Plain baseIndex + direction can land squarely on a hidden linked
    // partner's own index -- one that reserves no actual space on screen
    // (see visiblePanelIndices) -- silently snapping the flick back to
    // scrollLeft 0 instead of on to the next panel a reader can see.
    // Stepping within the visible list instead always lands on real,
    // on-screen content.
    const visible = visiblePanelIndices();
    const basePosition = visible.indexOf(baseIndex);
    targetIndex = basePosition === -1
      ? Math.max(0, Math.min(baseIndex + direction, state.panels.length - 1))
      : visible[Math.max(0, Math.min(basePosition + direction, visible.length - 1))];
  }
  animateTrackScroll(panelScrollLeft(targetIndex), 220);
  return true;
}


// How far a finger has to go sideways across a page for it to turn -- or, if it
// is flicked (px per ms), how far at least.
const PAGE_SWIPE_DISTANCE = 40;
const PAGE_SWIPE_FLICK_VELOCITY = 0.3;
const PAGE_SWIPE_FLICK_DISTANCE = 20;

// How fast, and which way, a finger was going sideways as it let go (px per
// ms): over its last moves only, those in the last moment before its last one
// (or just the one before that, if none is that recent), and not at all if it
// was held still a moment before letting go -- a flick, not a drag that
// happened to be quick somewhere along the way.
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

// Which way a sideways swipe across a lone panel's text, let go of, turns it:
// 1 to the next page or chapter (swiped to the left), -1 to the one before (to
// the right), 0 not at all -- it turns if it went far enough or was flicked
// that way, more sideways than up or down, without being taken well back from
// the furthest it went.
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

// Whether a swipe across the panel's text turns it as its chevrons do (see
// stepPanel) -- the page in page mode, the chapter while scrolling (the
// scrolling prose: the book) -- rather than moving the panel row: only with
// the one panel, or the one full screen (see enterPanelFullscreen), and not
// while a study tool's pane stands in for its text.
function swipeTurnsPanel(panelState) {
  return (state.panels.length === 1 || isPanelFullscreen(panelState)) && !panelState.activeStudyTool;
}

// Whether the panel can be turned that way right now, as its chevron would:
// there is a page (a chapter, a book) there, and no page turn is still under
// way.
function canTurnPanel(panelState, direction) {
  const elements = panelElements.get(panelState.id);
  if (!elements || !swipeTurnsPanel(panelState)) return false;
  if (isPaging(panelState) && (panelState.pageTurning || panelState.pagePending)) return false;
  return !(direction > 0 ? elements.next : elements.previous).disabled;
}

// What a swipe across the lone panel is about to turn it to while scrolling
// (see stepPanel), fetched as soon as the swipe heads that way, so that it is
// in, as a rule, by the time the finger lets go and comes in right behind the
// text leaving. Pages fetch ahead of themselves already (see
// prefetchAroundPage).
function prefetchPanelTurn(panelState, direction) {
  if (isPaging(panelState) || !canTurnPanel(panelState, direction)) return;
  const target = isFlowing(panelState)
    ? { book: panelState.book + direction, chapter: 1 }
    : adjacentChapter(panelState, direction);
  if (target && target.book >= 0 && target.book < manifest.books.length) {
    preparePageData(panelState, target.book, target.chapter, direction, 1);
  }
}

// Full screen (see enterPanelFullscreen) with verse selection off -- as full
// screen starts -- a press on the text itself steps the panel, as an e-reader
// turns its pages: on the panel's left third back, on its right third on --
// whatever the chevrons step (see stepPanel): a page in page mode, a chapter in
// the scrolling rows, a book in the scrolling prose -- and on its middle third
// brings the page's header, the panel's selectors and chips and its chevrons
// in, or sends them away. (The chevrons sit outside the text box, so a press on
// one steps once.) Whatever takes a press of its own -- a bookmark's ribbon, a
// note's icon, a highlight, a HEB/GRK word -- keeps it (each stops its click
// going on to the text box); so does a control, and a mouse drag that selected
// some text, or a press on the text box's scrollbar, steps nothing. A study
// tool's pane, or a panel with no text showing (see panelShowsVerseText), has
// its middle third bring them in too, though its sides step nothing. With
// verse selection turned back on there, a press selects, as anywhere, and the
// selection brings them (see showFullscreenChromeFor). Outside full screen --
// per explicit request -- verse selection turned off in a panel's settings
// makes a press on its text do nothing at all, its sides included: its
// chevrons, the arrow keys and a lone panel's swipe (see setupPanelSwipe) step
// it, as they do with verse selection on.
function pressTurnsPanel(panelState, event) {
  if (!isPanelFullscreen(panelState) || verseSelectionOn(panelState)) return;
  // A click the keyboard or a script made is no press on the text.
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

// The left and right arrow keys press the active panel's chevrons -- the panel
// last pressed or focused, its border lit (see setActivePanel): back and on, a
// page, a chapter or a book (see stepPanel), as long as the chevron is there
// (a study tool's pane has none) and not disabled. Not while something is
// being typed (a field's own arrows, a book or chapter box's list), nor with a
// modifier held (Alt+Left is the browser's back, Shift+arrow grows a text
// selection), nor while a dialog or the panel options menu is open or a panel
// is being picked to move or link to. A popup pointing at a verse goes, as a
// press on the chevron would close it.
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

// Full screen: the settings popup's last icon, four corners of a square. The
// panel fills the window but for the margins the row of panels keeps there,
// showing nothing but its text -- as its settings have it (page mode, verse
// division, numbers, names, the version columns' names row over it too). The
// page's header, the panel's selectors and chips and its chevrons go; verse
// selection goes off as it starts (the panel keeps its own setting for after,
// see verseSelectionOn), so a press on the text's left or right third steps the
// panel, and one on its middle third brings the header and the panel's top edge
// down from the top, the selectors and chips down into the panel and the
// chevrons up into it -- the screen then as one panel to the screen has it --
// or, they being there, sends them away again (see pressTurnsPanel and
// moveFullscreenChrome), as a few seconds with nothing done also do (see
// restartFullscreenIdle). The settings popup's selection icon turns verse
// selection back on there, for as long as full screen lasts: a verse pressed is
// then selected, and brings all of that in as the middle third does, the
// selection's bar of actions coming up from the panel's foot with the
// chevrons; the selection let go of sends it all away again (see
// showFullscreenChromeFor). On a phone a swipe turns it, as a lone panel's does
// (see swipeTurnsPanel); the arrow keys press its chevrons. The other panels
// stay as they are under it, hidden. The icon pressed again (the selectors
// brought down) puts the panel back in its place among them; so does Escape on
// a computer (once it has closed a list, the settings popup or a dialog, if one
// was open; the chrome first coming back if away, see leavePanelFullscreen),
// and so does what needs the other panels: the ⋮ menu's panel-count icons,
// adding, removing or resetting panels. Never saved: a reload comes back to the
// panels.
let fullscreenPanelId = null;
// Verse selection while full screen: off as it starts, on once the settings
// popup's icon turns it on (see toggleVerseSelection). Never saved.
let fullscreenVerseSelection = false;
// Where the panel row was scrolled to, for the way back.
let fullscreenTrackScrollLeft = 0;
const appHeader = document.querySelector(".app-header");
const workspaceEl = document.querySelector(".workspace");
// How long the chrome takes to come or go: --fs-move-duration in styles.css.
const FULLSCREEN_MOVE_MS = 300;
// While it moves, the text box changes size at every step: a page waits till
// the end to be laid out again (see the page ResizeObserver in
// createPanelElement).
let fullscreenMoving = false;
let fullscreenMoveTimer = 0;
let fullscreenMoveFrame = 0;
// Escape bringing the chrome back on its way out (see leavePanelFullscreen).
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
  // Verse selection goes off, and with it what was selected.
  fullscreenVerseSelection = false;
  clearPanelSelection(panelState);
  // First as one panel to the screen stands, the chrome all in its place --
  // from there it moves away.
  elements.panel.classList.add("panel-fullscreen");
  document.body.classList.add("panel-fullscreen-active", "panel-fullscreen-chrome");
  syncFullscreenHeader();
  fullscreenHeaderObserver.observe(elements.header);
  // Its styles taken as they stand now, so the move has a place to start from.
  void getComputedStyle(elements.panel).top;
  setActivePanel(panelState.id);
  updateFullscreenControls(panelState);
  moveFullscreenChrome(false);
  // The keys that scroll the text scroll it.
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
    // Nor does the text box's focus ring come along out of full screen.
    elements.content.classList.remove("tab-focused");
    // A page laid out for room the panel no longer has -- the chrome's move cut
    // short, or one panel to the screen standing just where the chrome brought
    // it -- is laid out again for where it stands now.
    if (isPaging(panelState) && panelState.pageRenderedSize !== pageBoxSize(elements.content)) {
      resetPageRun(panelState);
      schedulePageRender(panelState);
    }
  }
  // Verses selected full screen stay selected where the panel's own setting
  // has verse selection on, their bar back in its place; otherwise they go.
  if (panelState) {
    if (verseSelectionOn(panelState)) updatePanelSelection(panelState);
    else clearPanelSelection(panelState);
  }
  panelTrack.scrollLeft = fullscreenTrackScrollLeft;
  if (panelState) updateFullscreenControls(panelState);
  else updatePanelCountControls();
}

// Escape's way out: the chrome, if away, comes back first, and the panel goes
// back among the others once it is in -- one panel to the screen then changing
// nothing more. Without motion, or the chrome already in, straight out.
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

// Popups pointing at a verse or a chip, which would be left pointing at
// nothing as the panel goes full screen or back.
function closePopupsLeftBehind() {
  if (!highlightManagePopup.hidden) hideHighlightManagePopup();
  if (!bookmarkManagePopup.hidden) hideBookmarkManagePopup();
  if (!noteViewPopup.hidden) hideNoteViewPopup();
  if (!chipModePopup.hidden) hideChipModePopup();
}

// The page's header, the panel's selectors and chips and its chevrons, in or
// away (a press on the text's middle third).
function toggleFullscreenChrome() {
  if (fullscreenPanelId == null || fullscreenLeaveTimer) return;
  moveFullscreenChrome(!document.body.classList.contains("panel-fullscreen-chrome"));
}

// With verse selection turned on full screen (see toggleVerseSelection), a
// verse selected brings the chrome in, as a press on the middle third does with
// it off, the selection's bar of actions coming up from the panel's foot with
// the chevrons (see .panel-fullscreen .verse-actions in styles.css) -- from
// updatePanelSelection, whatever selected it. The selection let go of sends the
// chrome away again, the text alone on the screen as before: its verses
// pressed again, the bar's X, or what it was made for done -- a copy, a
// highlight, a note, a bookmark (see letGoOfSelection). A page or chapter
// turned takes the selection along but leaves the chrome where it is: its
// chevrons may be what turned it; only the bar goes back down, the chrome
// going too after a few seconds with nothing done (see restartFullscreenIdle).
// While a selection lasts, the chrome stays in, however long nothing is done.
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

// Moves them (see the panel-fullscreen-chrome rules in styles.css): every part
// together, the text box growing or shrinking at its top and foot as they go.
// A page is laid out again for its new room when they have arrived -- once,
// not at every step on the way (see settleFullscreenMove).
function moveFullscreenChrome(shown) {
  const panelState = state.panels.find((panel) => panel.id === fullscreenPanelId);
  const elements = panelState && panelElements.get(panelState.id);
  if (!elements) return;
  document.body.classList.toggle("panel-fullscreen-chrome", shown);
  // What held the keyboard's focus and goes out of sight hands it to the text.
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
  // In with nothing selected, they go away again by themselves (see
  // restartFullscreenIdle).
  restartFullscreenIdle();
}

// The move over -- its last step drawn, which can come a frame after the
// timer: whatever moves the text box's edges, the panel's top, the selectors'
// row and the text box's foot, done moving -- a page is laid out once for its
// new room, from where it starts. A page a verse selected brought the chrome in
// over would hold less at its foot that way, and a selected verse there could go
// on to the next page, out of sight, which a page turned would then let go of:
// if it loses any of the last selected verse it showed, the page ends where it
// ended before instead, as one turned back to does (see findPageTopBackward,
// findFlowPageTop), starting further on.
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

// Whether the page, laid out again for less room, shows less of its last
// selected verse than the page before it did, which ended at `end` -- its
// start, and so the first selected verse, being where they were.
function pageLostSelection(panelState, end) {
  const last = selectedVerseRefs(panelState).at(-1);
  const now = panelState.pageInfo?.end;
  if (!last || !now) return false;
  // Right after the verse: the next one's start.
  const after = flowPosition(panelState.book, last.chapter, last.verse + 1);
  const shownUntil = (pageEnd) => (compareFlowPositions(pageEnd, after) < 0 ? pageEnd : after);
  return compareFlowPositions(shownUntil(now), shownUntil(end)) < 0;
}

// The chrome in with nothing selected -- brought by a press on the middle
// third, or left in by a page turned that took a selection along -- goes away
// by itself after FULLSCREEN_CHROME_IDLE_MS with nothing done: no press, no
// finger moved on the screen, no wheel turned, no key pressed (see
// noteFullscreenActivity) -- the mouse moved, and nothing more, counts for
// nothing -- the text alone on the screen again as the middle third pressed
// would leave it. A selection keeps it in for as long as it lasts (see
// showFullscreenChromeFor); so, for the while, does something still being done
// with it -- a popup, a list or a dialog open, a press held down, a control the
// keyboard's Tab has brought focus to -- the count starting again from there.
const FULLSCREEN_CHROME_IDLE_MS = 3000;
let fullscreenIdleTimer = 0;
// The presses held down, a pointer's id each.
const pointersDown = new Set();

function fullscreenChromeIdles() {
  const panelState = state.panels.find((panel) => panel.id === fullscreenPanelId);
  return Boolean(panelState) && !fullscreenLeaveTimer
    && document.body.classList.contains("panel-fullscreen-chrome") && !hasVerseSelection(panelState);
}

// The count from its start -- or, `fresh` false (from updatePanelSelection, a
// page laid out again doing nothing new), only started if not counting yet.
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
// A finger moved on the screen -- scrolling the text, say, after its press.
// A mouse moved isn't heard: on its own it does nothing, and a press held down
// to drag with it keeps the chrome in anyway.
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

// How tall the page's header is: the panel comes down right under it.
function syncAppHeaderHeight() {
  document.documentElement.style.setProperty("--app-header-height", `${appHeader.offsetHeight}px`);
}
new ResizeObserver(syncAppHeaderHeight).observe(appHeader);

// The margins the row of panels keeps from the window's edges -- the page's
// header's foot standing for the top edge -- which a panel full screen keeps
// from them too (--fs-top/-right/-bottom/-left, see .panel-fullscreen).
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

// How far the selectors and chips go up out of the panel: their whole height
// (--fs-header-height), less the versions' names row at their foot, which stays
// over the text (--fs-names-height: from under its own top line to the
// header's foot; nothing without the columns layout).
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

// Escape leaves full screen -- unless it has something else to close or let
// go of first, as it does outside full screen: a dialog, a list open under a
// selector or chip, the settings popup, a panel being picked. A popup with no
// Escape of its own (a highlight's, a bookmark's, a note's, a chip's) closes
// with full screen, and a field being typed in keeps nothing from leaving.
// Judged before any of those has heard it (window, capturing), acted on after
// all of them (window, bubbling).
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
  // The lists Escape closes say so on their openers (a book/chapter/verse
  // box, a chip row's "+", the Strong's language picker) or are up under a
  // Strong's field; an opener whose popup has no Escape (a colour swatch) and
  // a disclosure (the STR/TSK fold bar, a trash's confirm) do not count.
  if (document.querySelector(
    "dialog[open], [aria-haspopup='listbox'][aria-expanded='true'], [role='combobox'][aria-expanded='true'], .strongs-nav-suggestions:not([hidden])",
  )) return true;
  return openPanelMoreMenuId != null || Boolean(pendingMoveReference) || Boolean(pendingLinkSource);
}

// A page swiped follows the finger (see setupPanelSwipe), and so does a lone
// panel's scrolling text. Let go of, it slides on out the way it went, the
// page (the chapter) turned to coming in right behind it, or back to its
// place.
const PAGE_SLIDE_DURATION = 240;
const PAGE_SLIDE_BACK_DURATION = 200;
const PAGE_SLIDE_EASING = "cubic-bezier(.2,.75,.25,1)";

// Moves the page with the finger, the panel clipping it at its edges (see
// .page-sliding in styles.css).
function dragPage(panelState, offset) {
  const elements = panelElements.get(panelState.id);
  if (!elements) return;
  elements.panel.classList.add("page-sliding");
  elements.content.style.transform = `translateX(${offset}px)`;
}

// Whatever is still sliding comes to rest at once: the page in its place, the
// one that was leaving gone. Before a new swipe starts, and as a slide ends.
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

// The slide under way, kept so the next swipe can settle it at once.
function beginPageSlide(panelState, ghost, animations) {
  const slide = { ghost, animations };
  panelState.pageSlide = slide;
  return slide;
}

// The slide comes to rest as its last move ends -- unless something has settled
// it, or started another one, by then.
function endPageSlideAfter(panelState, slide, animation) {
  animation.finished.then(() => {
    if (panelState.pageSlide === slide) settlePageSlide(panelState);
  }, () => {});
}

// A page let go of short of turning (or with no page that way) slides back.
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

// Where the page is, to tell whether turning it got anywhere.
function pagePositionKey(panelState) {
  return `${panelState.book}:${panelState.chapter}:${panelState.verse}:${panelState.pageOffset ?? 0}`;
}

// A copy of the text box as it is, laid over it, for a swipe to slide out (see
// slidePageTurn). A page is copied whole. Scrolling text -- a long chapter's
// rows, the prose's whole book -- is copied only as far as it is on screen
// (see scrollingSlideGhost): laid out again whole, it held a phone up for a
// tenth of a second as the finger let go.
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

// Where a box of `element` (its `index`th) is in `box`, the text box or its
// copy -- the text box may still be off to one side, where the finger left it.
function slideGhostPlace(element, index, box) {
  const rect = element?.getClientRects()[index];
  if (!rect) return null;
  const outer = box.getBoundingClientRect();
  return { top: rect.top - outer.top, left: rect.left - outer.left };
}

// The scrolling text box's copy (see placeSlideGhost), made of what is on
// screen, its lines laid exactly over the text box's -- checked by one box
// found in both, `probe` -- or null where it would not be: then the text box
// is copied whole after all.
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

// Verse rows: the rows on screen copied, every other row standing in as an
// empty box of its own size (the same element emptied, so every rule that
// counts rows still matches the same ones), and the copy scrolled as the text
// box is.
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

// The scrolling prose: the verses from the last one to start a third of a
// screen above the screen to the first one to start a third of a screen below
// it, in copies of their chapters -- the prose being one paragraph, the copy's
// first line indented as far as that first verse started into its line, so
// that every line after it breaks where the prose's own does -- and the copy
// moved to lay its lines over the prose's. Null with no verse to go by.
function proseSlideGhost(content, flow, prepare) {
  const verses = flow.querySelectorAll(".flow-verse");
  if (!verses.length) return null;
  const view = content.getBoundingClientRect();
  const style = getComputedStyle(flow);
  // Lines to spare either side (HEB/GRK's word blocks make their lines far
  // taller than the paragraph's own line height says).
  const margin = view.height / 3;
  // Where a verse starts: its first line's box (a verse with no box of its own
  // taken as starting where the one before it does).
  const startOf = (index) => {
    for (let at = index; at >= 0; at -= 1) {
      const rect = verses[at].getClientRects()[0];
      if (rect) return rect;
    }
    return null;
  };
  // The verse found by halving: the last one that `before` holds for (-1:
  // none), the verses starting further down the paragraph in turn.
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
  // The last verse to start that far above the screen (-1: none, the prose
  // starting about there), and the first to start that far below it
  // (verses.length: none).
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
    // Within one chapter: the copy keeps its chapter around it.
    const chapter = common.cloneNode(false);
    chapter.append(slice);
    ghostFlow.append(chapter);
  }
  const ghost = content.cloneNode(false);
  ghost.append(ghostFlow);
  // From the prose's own start, the copy is the prose so far, lined up by its
  // first verse. Otherwise its first line starts where that first verse did on
  // its line (the word blocks of HEB/GRK not taking the indent, see
  // .page-slide-ghost in styles.css), and it is lined up by a line after that
  // one -- every line from there on is the prose's own -- by the first box of
  // a verse found on it.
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
  // Moved by a margin, not scrolled: a scroll goes by whole device pixels, and
  // lines 26.6px apart (the prose's at the default size) would land on them a
  // part of a pixel off, every other line drawn a pixel higher or lower.
  ghostFlow.style.marginTop = `${at.top - now.top}px`;
  return { ghost, probe };
}

// A page let go of turning: the text box turns the page (see turnPage) while a
// copy of the page leaving, laid over it, slides on out the way it was going --
// and the page turned to comes in right behind it, the two moving as one strip.
// The text box is laid out unmoved and unseen meanwhile: a page is measured in
// place. A lone panel's scrolling text turns its chapter (its book, the
// prose's) the same way, as its chevrons would (see stepPanel).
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
  // Scrolling text whose chapter is still on its way as the copy goes shows
  // its "Loading…" (see loadPanel) in its place meanwhile, and the chapter
  // there as it comes in.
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
    // A page still waiting for a chapter shows the one it left meanwhile (see
    // renderPage): it comes in once it is whole -- or as it is, after a while.
    const waitUntil = performance.now() + 3000;
    while (panelState.pagePending && panelState.pageSlide === slide && performance.now() < waitUntil) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  } catch {
    // Left as it is: the page comes back below.
  }
  turnDone = true;
  // A new swipe, or anything else that settled the slide, has put the page in
  // its place already.
  if (panelState.pageSlide !== slide) return;
  if (shownWaiting) {
    settlePageSlide(panelState);
    return;
  }
  content.style.removeProperty("opacity");
  const turned = pagePositionKey(panelState) !== before;
  if (!turned) {
    // Nothing to turn to after all: the page left comes back.
    out.cancel();
    ghost.remove();
    slide.ghost = null;
  }
  // In step with the copy leaving, the two as one strip -- or, the page having
  // been long in coming (a chapter still on its way) and the copy gone already,
  // in from the edge on its own. (Both only about to start, they start together.)
  const inStep = turned && out.playState !== "finished";
  const from = !turned ? offset : inStep ? offset + direction * width : direction * width;
  const incoming = content.animate([{ transform: `translateX(${from}px)` }, { transform: "translateX(0)" }], timing);
  if (inStep && out.startTime != null) incoming.startTime = out.startTime;
  slide.animations.push(incoming);
  endPageSlideAfter(panelState, slide, incoming);
}

// Horizontal touch drags on a panel pan the track by hand, following the
// finger position directly with momentum on release. With the one panel only,
// they move its text instead, turning it as they let go as its chevrons would
// -- the page in page mode, the chapter while scrolling (see slidePageTurn).
function setupPanelSwipe(panel, panelState, content) {
  let gesture = null;
  let suppressClick = false;
  const findTouch = (touches, id) => {
    for (let index = 0; index < touches.length; index += 1) {
      if (touches[index].identifier === id) return touches[index];
    }
    return null;
  };
  // .panel-move-overlay is deliberately left out: while picking a move
  // target on mobile, a horizontal drag across it needs to browse between
  // panels exactly like a plain content touch would, while a short tap
  // still reaches its own click handler below (the same drag-vs-tap
  // disambiguation already used for verse taps, via suppressClick).
  // .translation-list is excluded too -- with several versions enabled its
  // own chip row overflows and needs the same horizontal drag to scroll
  // (or, starting on a chip's .drag-handle, to reorder it) instead of that
  // touch being stolen for a panel swipe before either can ever see it.
  // The drag scrollbar that stands in for that row's own scrolling on a phone
  // (.translation-list-scrollbar) and the invisible strip under it that drags
  // the same bar (.translation-list-scrollbar-reach, see
  // setupHorizontalDragScrollbar) are left out for the same reason: neither is
  // inside .translation-list, and a horizontal drag on them moves that row's
  // chips only, never the panel track.
  const shouldIgnoreSwipeStart = (target) => (
    target.closest("button:not(.panel-move-overlay), input, textarea, select, .combo-menu, .panel-resize-handle, .translation-list, .translation-list-scrollbar, .translation-list-scrollbar-reach")
  );

  panel.addEventListener("click", (event) => {
    if (suppressClick) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  // A gesture given up on halfway (a second finger, a chip reorder taking
  // over): a page (the text) it was moving goes back to its place.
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
    // With no other panel to swipe to, a swipe across the text itself moves
    // it, and turns it (see swipeTurnsPanel) -- unless the press only closes a
    // popup over the text (see shieldOutsidePress), whose pointer event
    // usually comes first.
    const turnsPanel = swipeTurnsPanel(panelState) && content.contains(event.target)
      && lastShieldedPressAt < now - 100;
    // A page still sliding from the swipe before comes to rest first.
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
      // Where the page has been moved to, and the furthest the finger went
      // either way.
      offset: 0,
      leftmostX: 0,
      rightmostX: 0,
      // The ways the swipe has headed so far: what lies that way is fetched
      // the first time it does (see prefetchPanelTurn).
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

    // A real swipe clears this within its first couple of samples; a
    // stationary press never does (ordinary finger tremor while held down
    // is only a couple of px) -- too low a threshold here used to latch
    // "horizontal" off plain tremor and then track every later wobble
    // 1:1 into scrollLeft for as long as the finger stayed down, which
    // read as the panel row continuously bouncing left-right on any press
    // (only visible once there's scroll slack to move within, e.g. 3
    // panels open under the 2-panel-wide preset).
    if (!gesture.axis && Math.max(distanceX, distanceY) >= 8) {
      gesture.axis = distanceX > distanceY ? "horizontal" : "vertical";
    }
    if (gesture.axis !== "horizontal") return;
    // A panel full screen covers the row: a swipe that doesn't turn it moves
    // nothing.
    if (!gesture.turnsPanel && (state.panels.length < 2 || fullscreenPanelId != null)) return;

    event.preventDefault();
    document.body.classList.add("swiping-panels");
    // The page (the text) follows the finger -- reluctantly where there is
    // nothing to turn to that way -- and turns, or not, as the finger lets go
    // (see finish), by how far it went either way.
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
        // Never a swipe that began by closing a popup over the text, should
        // that press's pointer event have come only after its touch did.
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
        // The row under a full-screen panel stays where it is.
      } else if (snapTouchPanelsAfterSwipe({
        velocityX: cancelled ? 0 : velocityX,
        startIndex: gesture.startIndex,
        totalDeltaX: touch.clientX - gesture.startX,
      })) {
        // The one/two-panel touch presets always land on a panel edge.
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

// What every book combo lists: the books under both their names, whichever
// language the versions on screen are in (setupCombobox says which comes first).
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
  // Before the chapter data for this panel has loaded, fall back to a
  // single-item list holding the panel's own verse instead of a hardcoded
  // 1 — otherwise the pre-fetch updatePanelControls call below would clamp
  // (and persist) an in-progress or restored verse down to 1.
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

// `force` puts the passage in even when the current entry already holds it --
// for a page turned, which is a step of its own wherever it starts (see
// goToPassage).
function recordPanelHistory(panelState, passage = currentPassage(panelState), { force = false } = {}) {
  ensurePanelHistory(panelState);
  if (!force && samePassage(panelState.history[panelState.historyIndex], passage)) return;
  // The passage a fresh/reset panel starts on isn't a real visited stop —
  // replace it in place instead of recording a back-target for it, but only
  // for this first navigation; after that history behaves normally.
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

// Where a book was last read on this device (state.lastRead, see
// sanitizeState), which a book picked from a panel's book selector opens on:
// the place a panel was last put in it (see goToPassage and syncPageHistory)
// or the verse a reader last scrolled to in it (see scheduleReadingNote),
// whichever came last -- in any panel. A book never read here opens at its
// start.
function lastReadPassage(book) {
  const saved = state.lastRead?.[book];
  return normalizePassage(book, saved?.chapter ?? 1, saved?.verse ?? 1);
}

// Notes the passage as where its book was last read; whether that changed
// anything (to be saved).
function noteLastRead(passage) {
  if (!passage || !state.lastRead) return false;
  const saved = state.lastRead[passage.book];
  if (saved && saved.chapter === passage.chapter && saved.verse === passage.verse) return false;
  state.lastRead[passage.book] = { chapter: passage.chapter, verse: passage.verse };
  return true;
}

// The verse the reader has scrolled to in the panel's text, as a passage --
// or null while the text is still where the panel put it, which the move that
// put it there noted already (see goToPassage). A panel only just shown,
// opened again or added as a copy of another one is there too: none of those
// is a place anyone read. Null too for a page (a page turned is a move of its
// own), a study tool's pane, a panel hidden away, or text still coming in.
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
  // Once scrolled away from it, a row the panel was put on doesn't count as
  // put any more, even scrolled back to just where it was.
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

// How long the text has to be still after scrolling before the verse the
// reader is at is noted as where its book was last read.
const READING_NOTE_DELAY = 400;

function scheduleReadingNote(panelState) {
  clearTimeout(panelState.readingNoteTimer);
  panelState.readingNoteTimer = setTimeout(() => takeReadingNote(panelState), READING_NOTE_DELAY);
}

// Takes a note still waiting (see scheduleReadingNote) at once -- as the panel
// is about to be moved off the place it was scrolled to.
function takeReadingNote(panelState) {
  if (!panelState.readingNoteTimer) return;
  clearTimeout(panelState.readingNoteTimer);
  panelState.readingNoteTimer = 0;
  // A panel closed (or the site reset) since.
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
  // The text box's focus ring is for the Tab key's way in: not for a press or
  // the app putting focus there and a key pressed after, as :focus-visible
  // would have it -- Escape leaving full screen, an arrow key pressing the
  // chevrons.
  content.addEventListener("focus", () => content.classList.toggle("tab-focused", lastKeyWasTab));
  content.addEventListener("blur", () => content.classList.remove("tab-focused"));
  content.addEventListener("pointerdown", () => content.classList.remove("tab-focused"));

  const bookCombo = setupCombobox({
    input: bookInput,
    menu: fragment.querySelector(".book-combo .combo-menu"),
    items: bookItems(),
    selectedValue: panelState.book,
    matches: matchesBook,
    // A book picked opens on the chapter and verse it was last read at on this
    // device (see lastReadPassage) -- the book the panel is on included, the
    // place just scrolled to in it noted first.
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
    // The prose shows one version (see enterFlowChips): its picker takes one at
    // a time then, in place of the one shown, and offers no STR/TSK -- and the
    // settings popup, left open as verse division went off, closes with the
    // pick.
    singleSelect: () => isFlowing(panelState),
    onSinglePick: () => {
      if (openPanelMoreMenuId === panelState.id) closePanelMoreMenu();
    },
    // HEB/GRK's own show/hide toggle (see toggleTranslationChip) reads as
    // "dim" here too, same chip-dimmed fade already shown while a study
    // tool is active alongside it (dimmedTranslations) -- two independent
    // reasons for the same "this chip's content isn't showing" look, so
    // either one alone is enough to trigger it.
    getEmphasis: (id) => (
      panelState.dimmedTranslations.includes(id) || (EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id) && panelState.originalLanguageHidden)
        ? "dim"
        : "normal"
    ),
    // Every chip's own body click still does exactly what it always did --
    // STR/TSK switches this panel into (or out of) that tool's own embedded
    // content, HEB/GRK shows/hides itself, and a real translation toggles
    // hidden/shown -- see toggleTranslationChip. Bold/italic/underline/text
    // color for a real translation instead go through the "..." button's own
    // popup below (see onOpenModePopup), independent of any of that.
    // The prose's one chip has nothing to hide or show beside it: its click
    // opens the picker, to choose another version instead.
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
      // renderPanelBody guards panelTrack's own scroll position itself now
      // (every caller needs it, not just this one).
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
  // The link icon closes the popup first, same as the app-level "..." menu's
  // own items already do (see panelOptionsHighlightButton and its siblings) --
  // a mode-entering click (link-picking) leaving a stray popup sitting open
  // over the changed screen would read as broken. The page option, the verse
  // view and verse separation picks, and the verse selection, numbers and
  // names icons are the other kind: each only sets a display preference of
  // this panel, applied on the spot, so they leave the popup open (showing
  // its new state in it) -- trying the other layout, or hiding and showing the
  // names again, doesn't mean reopening the popup each time, the same way the
  // version chips' own style popup stays open through its picks. An outside
  // press or Escape closes it then (see the pointerdown/keydown handlers
  // below).
  pageModeScrollEl.addEventListener("click", () => pickPageMode(panelState, 0));
  pageModeBookEl.addEventListener("click", () => pickPageMode(panelState, 1));
  pageModeOneEl.addEventListener("click", () => pickPageMode(panelState, 1));
  pageModeTwoEl.addEventListener("click", () => pickPageMode(panelState, 2));
  verseLayoutStackedEl.addEventListener("click", () => setPanelVerseLayout(panelState, "stacked"));
  verseLayoutColumnsEl.addEventListener("click", () => setPanelVerseLayout(panelState, "columns"));
  verseSelectionToggleEl.addEventListener("click", () => toggleVerseSelection(panelState));
  // Verse separation leaves the popup open both ways. Picking prose, the
  // version picker may open on the chip row to choose the prose's version:
  // picking one there closes the popup too (see onSinglePick); with the
  // panel's one version shown at once, the popup stays until a press
  // elsewhere. The pick already shown changes nothing (see setVerseDivision).
  verseDivisionOnEl.addEventListener("click", () => setVerseDivision(panelState, true));
  verseDivisionOffEl.addEventListener("click", () => setVerseDivision(panelState, false));
  numberingToggle.addEventListener("click", () => toggleVerseNumbers(panelState));
  linkModeToggleEl.addEventListener("click", () => {
    closePanelMoreMenu();
    toggleLinkMode(panelState);
  });
  // Full screen changes the whole screen, as the link icon's picking does: the
  // popup closes either way (see togglePanelFullscreen).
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
  // A wheel, scroll key, finger or scrollbar drag on a linked panel moves its
  // whole group in the same frame (see the comment above linkedGlides).
  content.addEventListener("wheel", (event) => handleLinkedPanelWheel(panelState, content, event), { passive: false });
  content.addEventListener("keydown", (event) => handleLinkedPanelKey(panelState, content, event));
  setupLinkedTouchScroll(panelState, content);
  // The stand-in scrollbar (see mirrorScrollProxy), in .panel-content's own
  // grid cell, laid over its scrollbar; shown only while the panel is linked.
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
    // Its own copy of the panel's position (mirrorScrollProxy) coming back.
    if (Math.abs(top - (elements.scrollProxyTop ?? 0)) < 0.5) return;
    elements.scrollProxyTop = top;
    scrollLinkedGroupFromProxy(panelState, top);
  });
  scrollProxy.addEventListener("wheel", (event) => handleLinkedPanelWheel(panelState, content, event, true), { passive: false });
  scrollProxy.addEventListener("pointerdown", (event) => {
    const elements = panelElements.get(id);
    if (!elements) return;
    // The thumb the reader grabs is the panel's own size and place.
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
    // Where the reader comes to rest is where the book was last read.
    scheduleReadingNote(panelState);
    letPlaceScroll(panelState, content);
    // Every member of a group being moved is put on the same position in the
    // same frame; none of their scroll events is a reader's own to pass on.
    if (isLinkedGlideActive(panelState)) {
      groupScrollSyncTarget.delete(id);
      return;
    }
    // Any other scroll of the panel -- a partner's passed on, a navigation, a
    // render keeping its verse in place -- is copied onto its stand-in
    // scrollbar.
    mirrorScrollProxy(panelState);
    // The scrolling prose's chevrons follow the chapter being read (see
    // scheduleFlowScrollCheck).
    if (isFlowing(panelState) && !isPaging(panelState)) scheduleFlowScrollCheck(panelState);
    const expected = groupScrollSyncTarget.get(id);
    if (expected != null && Math.abs(content.scrollTop - expected) < 1) {
      groupScrollSyncTarget.delete(id);
      return;
    }
    // A study tool's own pane fills .panel-content exactly (see
    // renderPanelBody's own paneHeight calc), leaving nothing to actually
    // scroll -- .panel-content's scrollTop gets clamped to 0 the instant
    // this panel switches to one, a structural side effect of the content
    // swap, not a real scroll gesture. Broadcasting that 0 to the rest of
    // the group would yank every *other* linked panel's own plain-text
    // reading position back to the top of its chapter for no reason a
    // reader asked for. So for a panel showing no text at all, emptied (see
    // renderBlankPanel). Same for a panel the group's hide-linked-panels
    // toggle is hiding or bringing back (see isLinkedPanelLeftOut): its text
    // reflows as its width shrinks or grows, and the scrolling that causes
    // isn't the reader's either -- passed on, it dragged every other panel
    // several verses away from where they were being read.
    if (
      panelState.linkGroupId != null
      && panelShowsVerseText(panelState)
      && !isSuppressingGroupScrollSync(id)
      && !isLinkedPanelLeftOut(panelState)
    ) {
      syncGroupScroll(panelState, content.scrollTop);
    }
  });
  // The chevrons step chapters -- books in the scrolling prose -- or, in page
  // mode, turn pages (see stepPanel).
  previous.addEventListener("click", () => stepPanel(panelState, -1));
  next.addEventListener("click", () => stepPanel(panelState, 1));
  // ...and so, full screen with verse selection off, does a press on the
  // text's left or right third (see pressTurnsPanel); the arrow keys press
  // them for the active panel (see the keydown listener after it).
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
  // The text at the panel's own size before anything is laid out by it.
  applyPanelFontSize(panelState);
  // Keeps updateActionBarScoping's column-width math correct through any
  // resize the panel's own box goes through -- window resize, the drag
  // handle, desktop preset width snapping, orientation change -- without
  // having to hook each of those triggers individually. Horizontal
  // position only ever needs recomputing on an actual size change, not on
  // .panel-content's own vertical scroll (that never moves the column
  // sideways), so this alone is enough.
  const actionBarResizeObserver = new ResizeObserver(() => {
    updateActionBarScoping(panelState);
    // A resize (drag handle, window resize, one/two/many-panel mode) can
    // change how each verse's own text wraps -- and so its natural row
    // height -- same as a font-size change already does above.
    if (panelState.linkGroupId != null) scheduleGroupRowHeightSync(panelState.linkGroupId);
    // ...and its scrollbar's size and gutter, which the stand-in follows.
    scheduleLinkedScrollRefresh();
    // ...and whether it is wide enough for two page columns (see twoPageColumnsFit).
    updatePageModeControls(panelState);
  });
  actionBarResizeObserver.observe(panel);
  panelElements.get(id).actionBarResizeObserver = actionBarResizeObserver;
  // A page holds what fits the text box (see renderPage), so a box that comes
  // out another size -- a window resize, the drag handle, the header gaining
  // or losing a row of chips -- lays the page out again from its first verse.
  // Scrolling text is scrolled to keep its place instead.
  let laidOutWidth = 0;
  const pageResizeObserver = new ResizeObserver(() => {
    if (!isPaging(panelState)) {
      const reflowed = content.clientWidth !== laidOutWidth;
      laidOutWidth = content.clientWidth;
      holdPlaceThroughResize(panelState, reflowed);
      return;
    }
    // Full screen's chrome on the move: laid out once it has arrived (see
    // moveFullscreenChrome).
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

// Clicking any panel in a link group highlights the whole group's own
// border together, not just the one clicked -- and, since only one
// group's (or one lone panel's) border is ever highlighted at a time,
// picking a different group clears whichever one was highlighted before,
// same as picking a different lone panel already did.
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

// Shared fallback for anything not tied to one specific panel (a
// page-header dialog, the shared STR history's own prev/next) that still
// needs *some* panel to act on -- whichever one is currently active, or
// just the first if nothing is.
function activeOrFirstPanel() {
  return state.panels.find((panel) => panel.id === activePanelId) ?? state.panels[0];
}

// The translation-related fields a freshly added panel starts with: a copy of
// `source`'s own, so a reader laying the same set of versions out across
// several panels doesn't have to rebuild it by hand in every new one. That
// covers everything the chip row shows or styles -- which versions are
// enabled and in what order, each one's bold/italic/underline/text color/
// hidden picks, and HEB/GRK's own hidden-parts picks. Arrays and objects are
// copied rather than shared, since each panel reassigns its own (see
// toggleTranslationTextStyle, setTranslationTextColor).
//
// An active study tool (STR/TSK) is the one thing deliberately left behind --
// its chip carries over, but the new panel opens on verse text rather than a
// second copy of that tool's pane. While one is showing in `source`,
// dimmedTranslations holds "every chip but the tool" instead of the reader's
// own hidden picks (see toggleTranslationChip) -- those live in
// preStudyToolDimmed until the tool exits, so that's what gets copied, with
// the study chips dimmed the way restorePreStudyToolEmphasis leaves them.
function inheritedTranslationSettings(source) {
  // A panel showing prose has its own chips set aside (see enterFlowChips):
  // those are what a new panel, which starts with verse division on, takes.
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
  // Always the rightmost panel specifically (not whichever happens to be
  // active) -- per explicit request, a freshly added panel always starts
  // from the same book/chapter/verse as whatever was already at the far
  // right, and (see inheritedTranslationSettings) with the same versions
  // and styling too. "Rightmost" means rightmost *visible* one, though: a
  // linked group collapsed down to a single visible member via its own
  // hide/show toggle (see applyLinkedPartnersVisibility) still keeps its
  // other members sitting in this same array, just not on screen -- plain
  // array order alone could land on one of those hidden panels instead of
  // whatever the reader can actually see.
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
    // Starts with every verse a row of its own, on the scrolling chapter --
    // with the chapter and verse numbers shown or not as the panel it copies.
    verseDivision: true,
    verseNumbers: source?.verseNumbers ?? true,
    dividedChips: null,
    pageMode: 0,
    // Verses selected by a press, as every panel starts out (the selection
    // icon), whatever the panel it copies has.
    verseSelection: true,
    translationNamesShown: source?.translationNamesShown ?? true,
    verseLayout: source?.verseLayout === "columns" ? "columns" : "stacked",
    // The text the size of the panel it copies -- the one it is added to the
    // right of (see changePanelFontSize).
    fontSize: clampFontSize(source?.fontSize),
  };
  // Run through the same clean-up a chip edit gets, so the copy obeys the
  // invariants a hand-built chip row does too -- dropping style picks for
  // anything not actually enabled, and activating a study tool when it's
  // the only thing left to show (see applyTranslationOrder).
  applyTranslationOrder(panelState, panelState.enabledTranslations);
  state.panels.push(panelState);
  saveState();
  const twoPanelTouchMode = isTwoPanelTouchMode();
  const panel = createPanelElement(panelState);
  // The new panel already has the source's versions, so the one thing left
  // for the reader to choose is which book to read in it -- open that
  // picker once the new panel is actually done scrolling into place.
  // moveToNewPanel/linkToNewPanel, which both create their new panel
  // through here too, pass openBookPicker: false instead (the passage
  // they're about to show in it is already decided), and moveToNewPanel
  // also suppresses this function's own reveal-scroll to run its own, via
  // suppressScroll below. Opening the picker any earlier positions it
  // against wherever the panel happened to be sitting mid-scroll (or before
  // that scroll even starts), not its final spot -- reading as the picker
  // opening detached from the panel it belongs to instead of inside it.
  const openPicker = () => {
    if (!openBookPicker) return;
    const elements = panelElements.get(panelState.id);
    // STR swaps this selector row out for its own nav (see renderPanelBody's
    // str-nav-active toggle), leaving no book combo on screen to open --
    // only reachable here when the copied chips leave STR as the sole thing
    // to show (see applyTranslationOrder above).
    if (!elements || panelState.activeStudyTool === "STR") return;
    // Same two ways a real press opens it (see setupCombobox's own
    // pointerdown/focus handlers): touch layouts open the menu without
    // focusing the input, so no on-screen keyboard rises over it; anything
    // else focuses the input too, so typing filters the list right away.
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
  // A caller that scrolls to the new panel itself (see moveToNewPanel) has
  // this function's own scroll suppressed: two glides at once would fight
  // over the row.
  if (suppressScroll) {
    openPicker();
    return panelState;
  }
  // A panel added is always brought into sight, per explicit request: the
  // row glides until the new panel -- always the rightmost -- stands whole on
  // the screen, its right edge flush with the row's right end and as much of
  // the panels before it showing as still fits. So on a computer, a phone
  // held upright or sideways and a tablet alike, from wherever along the row
  // the reader was: a touch screen showing two panels at a time used to slide
  // the row on by one panel only, which reached the new panel only from the
  // row's right end. Measured from the panel's own box, not the row's scroll
  // width, which the slide-in above still widens; driven by hand so
  // openPicker only ever fires once the scroll has actually finished (see the
  // comment on openPicker above).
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
  // Any panel removed from the row: the row comes back into sight first.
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
  // Same reasoning as clearLinkedPartnersHiding -- a removed panel's own
  // "I'm hiding my partners" flag must not linger as a phantom entry no
  // toggle will ever clear again.
  hidingLinkedPartners.delete(id);
  // A group of one left behind by the removal isn't a group anymore (same
  // rule as unlinkPanel) -- otherwise its sole survivor would sit there
  // still showing a linked, pale-green icon with no partner left to sync
  // with at all.
  if (removedPanelState.linkGroupId != null) {
    const remaining = state.panels.filter((panel) => panel.linkGroupId === removedPanelState.linkGroupId);
    if (remaining.length === 1) {
      remaining[0].linkGroupId = null;
      updateLinkModeControls(remaining[0]);
      // The lone survivor's own min-heights were last sized to match the
      // just-removed panel -- with the group gone, nothing will ever
      // recompute (or clear) them for it again (see unlinkPanel's own
      // identical branch).
      clearPanelRowHeightOverrides(remaining[0]);
    } else if (remaining.length >= 2) {
      scheduleGroupRowHeightSync(removedPanelState.linkGroupId);
      // Mirrors unlinkPanel's own equivalent call -- if the removed panel
      // was the one hiding the rest of the group, the survivors are still
      // sitting there hidden with nothing left to reveal them otherwise.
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
      // The rightmost panel fills the phone screen, so collapsing it in
      // place would swap the view with no motion at all: glide to the
      // neighbor first, then collapse the leaving panel off-screen.
      // Mandatory snap would fight the glide, so disable it for the
      // duration (collapsePanel's finish restores it).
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

// How many times animateTrackScroll has sent the row of panels somewhere, and
// how many of those glides are still under way (see holdPanelTrackScroll).
let panelTrackMoves = 0;
let panelTrackGlides = 0;

// Rebuilding part of a panel -- its text, its chip row, a version picker's
// menu -- nudges the row of panels sideways on some browsers and machines, so
// where the row stands is taken before the rebuild and put back after it with
// what this returns: at once and on each of the next two frames, as a single
// put-back isn't enough on every machine (the same double-frame follow-up as
// alignPanelsAfterLayoutChange's). Never over a move of the row's own (see
// animateTrackScroll), though: one started since, or one already gliding when
// the place was taken, sets the row where it belongs every frame until it
// lands, and a put-back would pull it back to where it stood -- as it did to
// the row sliding to a panel just added to show a passage (see moveToPanel)
// when that panel's text came in.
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

// Native scrollTo({behavior: "smooth"}) is unreliable mid-removal — snap
// containers can cut it short and some browsers finish it instantly — so
// the glide is driven by hand, which also lets the collapse chain exactly
// when the scroll lands.
function animateTrackScroll(targetLeft, duration, done) {
  panelTrackMoves += 1;
  const startLeft = panelTrack.scrollLeft;
  const distance = targetLeft - startLeft;
  if (!distance || reducedMotion.matches) {
    panelTrack.scrollLeft = targetLeft;
    done?.();
    return;
  }
  // .panel-track's own CSS sets scroll-behavior: smooth (for a plain wheel/
  // trackpad scroll to glide) -- but on WebKit that applies to *any*
  // scrollLeft change, direct property assignment included, not just the
  // scrollTo()/scrollBy() calls it's meant for. Left in place, every frame
  // below re-triggers WebKit's own native smooth-scroll on top of this
  // already-eased one, so the actually-rendered position (and anything
  // that reads it, like getBoundingClientRect on a descendant) lags well
  // behind scrollLeft's own value for several frames after this finishes
  // -- exactly what let a picker menu opened right after a reveal-scroll
  // measure its panel's still-mid-glide position on Safari specifically.
  // Forced to instant for the duration of this hand-rolled animation, then
  // released back to the CSS default once it's done.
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
  // Inline styles with the "important" priority beat the mobile stylesheet's
  // !important flex-basis, and pinning the start size in px keeps the
  // shrink-to-zero transition animatable.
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

// Moves the panels state.panels holds from start to end, in their order, to
// stand from index to on (counted once they are taken out).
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
  // Reordering must swap panels in place: browsers otherwise scroll to follow
  // the moved node (scroll anchoring / snap), dragging the whole view along.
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

// A panel's move arrows (PC) swap it with the panel on screen beside it
// that way: a linked partner its group's toggle hides (see
// applyLinkedPartnersVisibility) isn't on screen to swap with -- the arrows
// pass over it, and a panel left alone on the screen that way has no arrow
// that way at all (see updatePanelMoveButtons). Its own hidden partners right
// beside it go where it goes, and so do the other panel's, so a group stays
// together for when they are shown again.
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

// Whether a panel is off the screen for now: hidden by its link group's
// toggle -- already, or on its way there (see linkVisibilityTargetHidden).
function panelHeldHidden(panelState) {
  if (linkVisibilityTargetHidden.has(panelState.id)) return linkVisibilityTargetHidden.get(panelState.id);
  return Boolean(panelElements.get(panelState.id)?.panel.hidden);
}

// The panel at index with the partners its link group's toggle hides right
// beside it, [first, last] in state.panels, kept between low and high.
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

// A move arrow is there only with a panel on screen that way to swap with
// (see movePanelBy): none on the first panel's left or the last one's right
// -- and none at all on a panel left alone on the screen, its linked partners
// hidden by its group's toggle (disabled, the arrows aren't shown at all --
// see .panel-move:disabled).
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

// Every data file below is requested at a URL that carries the data version
// (?v=), so the browser's own HTTP cache, and sw.js's, are safe to use for
// them: a file that changes ships with a new version and so a new URL.

// The files the page's first panels need are asked for by index.html itself
// (see its earlyFetches), while this script is still on its way: whoever wants
// one of them here first takes that answer over. One that failed is asked for
// again.
function fetchData(url) {
  const early = window.earlyFetches?.get(url);
  if (!early) return fetch(url);
  window.earlyFetches.delete(url);
  return early.catch(() => fetch(url));
}

// Which files those are, for the next visit: what the panels show now, noted
// as index.html asks for them (under data/, without ".json" and the version).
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

// A chapter asked for again while it is still on its way -- one a swipe
// fetched ahead (see prefetchPanelTurn) and then turned to, most often -- waits
// for the same fetch.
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

// langId picks which interlinear dataset a book/chapter is read from -- HEB
// and GRK each still own data/interlinear (one never overlaps the other's
// book range, so there was never a reason to fold the id into that path).
// LXX is a second, independent OT dataset (see scripts/build_interlinear_lxx.py)
// that has to live under its own path instead, since an OT book/chapter now
// has two different interlinears to choose between, not one.
function interlinearPath(bookIndex, chapter, langId) {
  const dir = langId === "LXX" ? "interlinear-lxx" : "interlinear";
  return `./data/${dir}/${manifest.books[bookIndex].slug}/${chapter}.json?v=${DATA_VERSION}`;
}

// Not every chapter has interlinear tokens exported yet, so a 404 is treated
// as "no tokens for this chapter" rather than an error (see scripts/export_interlinear.py
// for HEB/GRK, build_interlinear_lxx.py for LXX -- the latter also leaves a
// chapter unexported wherever the Septuagint's own verse division doesn't
// match this app's chapter/verse grid for it; see that script's own report).
// langId defaults to this book's own canonical original language (HEB for
// the OT, GRK for the NT) -- every caller that isn't reading a panel's own
// current pick (e.g. the Englishman's Concordance, which always means the
// canonical text a Strong's number belongs to, never whatever alternate a
// reader happens to have chosen) relies on that default rather than passing
// one explicitly.
async function getInterlinearChapter(bookIndex, chapter, langId = originalLanguageForTestament(testamentForBook(bookIndex))) {
  const key = `${langId}:${bookIndex}:${chapter}`;
  if (interlinearCache.has(key)) return interlinearCache.get(key);
  const response = await fetchData(interlinearPath(bookIndex, chapter, langId));
  const data = response.ok ? await response.json() : { v: [] };
  interlinearCache.set(key, data);
  if (interlinearCache.size > 40) interlinearCache.delete(interlinearCache.keys().next().value);
  return data;
}

// Lazily fetches this panel's interlinear chapter data when Hebrew/Greek is
// active, keyed to the panel's current book/chapter so a navigation or
// language swap triggers a fresh fetch. Re-renders the panel once loaded.
// Keyed by id, not a single slot: HEB/GRK still only ever have one of the
// two enabled (see EXCLUSIVE_ORIGINAL_LANGUAGE_IDS), but LXX is independent
// of that pair (see ORIGINAL_LANGUAGE_META's own comment) and can be
// enabled alongside HEB, so each one enabled needs its own fetch/cache
// entry rather than the panel sharing a single "the active original
// language" slot the way it did before LXX could coexist with HEB.
function ensureInterlinearData(panelState) {
  const activeIds = panelState.enabledTranslations.filter((id) => ORIGINAL_LANGUAGE_IDS.includes(id));
  if (!activeIds.length) {
    panelState.interlinearVerses = null;
    return;
  }
  const cache = panelState.interlinearVerses ?? {};
  panelState.interlinearVerses = cache;
  // Drop whatever's no longer enabled -- harmless to leave (a stale entry
  // is simply never read again), but keeps this from growing across a long
  // session of adding/removing original-language chips.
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

// Strong's dictionary is small enough to load as one file (see
// scripts/export_strongs.py), keyed by code (e.g. "H7225"). A failed fetch
// clears the memo (and rejects) instead of quietly caching {} forever --
// this used to swallow a transient network blip into a permanently-empty
// dictionary for the rest of the session (every lookup silently landing on
// the "no entry" fallback), recoverable only by reloading the page. Callers
// decide their own per-call fallback on rejection (see e.g. renderStrongsDialog).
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

// The Strong's dictionary is 3 MB (about 0.9 MB on the wire) and every lookup
// needs it, so it is also kept in Cache Storage under the current data
// version: a later visit reads it from disk instead of downloading it again,
// and a new data version starts a fresh cache and drops the old ones. Where
// Cache Storage isn't available (or fails) this is a plain fetch.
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
      // An unreadable entry just means going to the network below.
    }
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url} (${response.status})`);
  if (cache) cache.put(url, response.clone()).catch(() => {});
  return response.json();
}

// The Englishman's Concordance is exported one file per Strong's code (see
// scripts/export_englishmans.py), fetched lazily on first lookup.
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

// Not every chapter has TSK entries, so a 404 is treated as "no entries"
// rather than an error (see scripts/export_tsk.py).
async function getTskChapter(bookIndex, chapter) {
  const key = `${bookIndex}:${chapter}`;
  if (tskCache.has(key)) return tskCache.get(key);
  const response = await fetch(tskPath(bookIndex, chapter));
  const data = response.ok ? await response.json() : { v: [] };
  tskCache.set(key, data);
  if (tskCache.size > 40) tskCache.delete(tskCache.keys().next().value);
  return data;
}

// Bible Hub's variant and compound marks inside a Greek word (⧼ ⧽ 〈 〉 ‹ › « »
// ⇔ ‿ ¦ { } ( ) [ ] *) are often drawn from a fallback font whose line
// metrics are taller than the Greek text's own -- ⧼⧽ from the bundled Noto
// Sans Math subset, 〈〉/⇔ from whatever CJK or symbol font a phone has --
// which made the original-word line taller and pushed the English gloss
// below it down. Each run of them gets its own .interlinear-mark span
// (line-height: 0 in styles.css), so it can't grow that line.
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

// Each token is a [original, transliteration, gloss, strongs, morphology]
// tuple (see scripts/export_interlinear.py for HEB/GRK, build_interlinear_lxx.py
// for LXX). Rendered as a row of word blocks, right-to-left for Hebrew so
// words read in their natural order. Clicking a word stops the click from
// also reaching the verse-group (which would otherwise start a verse-copy
// selection instead) and reports the word back via onWordClick so the
// caller can enter word-lookup mode for it. translationId (which original-
// language id these tokens came from) rides along on that reported word
// only so wordMorphologyDisplay can tell LXX's own already-English
// morphology field apart from HEB/GRK's compact codes -- see its comment.
// `highlight` ({ fill, pick }) is the verse's highlight in this language (the
// highlight dialog offers HEB, GRK and LXX like any version): each word's
// original-language text is painted with it, the same inline mark a plain
// translation's verse gets, while the transliteration and meaning lines under
// and over it stay as they are.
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

// A selection is made of verses as { chapter, verse } (see verseRefKey): on a
// page that runs on from one chapter into the next (see renderPage), it can
// run on with it. selectionAnchor/selectionEnd are the range's two ends;
// selectedVerses holds the picks of individual mode as "chapter:verse" keys
// (kept in step with the range in range mode, so switching modes keeps it).
function selectionBounds(panelState) {
  const { selectionAnchor: anchor, selectionEnd: end } = panelState;
  if (!anchor || !end) return null;
  return compareVerseRefs(anchor, end) <= 0 ? [anchor, end] : [end, anchor];
}

// A chapter's verses as the panel has them: its own chapter's, one more a page
// has shown along with it (see renderPage), or any chapter of the book the
// scrolling prose shows (see flowBookOf), where a selection can be made.
function panelChapterData(panelState, chapter) {
  if (chapter === panelState.chapter) return panelState.data;
  const key = `${panelState.book}:${chapter}`;
  const flowBook = panelState.flowBook?.book === panelState.book ? panelState.flowBook : null;
  return panelState.pageSources?.get(key)?.data ?? flowBook?.data.get(chapter) ?? chapterCache.get(key) ?? null;
}

// Every verse from `from` to `to` (in order) of the panel's book, chapter by
// chapter as the panel has them.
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

// The selected verses in order -- what copy, highlight, note, bookmark and the
// selected rows' tint all take.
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
  // A panel showing no text has nothing to select, nor a bar of actions for a
  // verse selected from elsewhere (see copyConcordanceResult).
  const hasSelection = selected.size > 0 && !panelShowsNoText(panelState);
  elements.content.querySelectorAll(".verse-group").forEach((group) => {
    const verse = Number(group.dataset.verse);
    // A page's rows carry their chapter (see buildVerseGroup): verse 3 of the
    // next chapter is not verse 3 of this one.
    const chapter = group.dataset.chapter ? Number(group.dataset.chapter) : panelState.chapter;
    group.classList.toggle("selected", selected.has(verseRefKey({ chapter, verse })));
  });
  const flow = elements.content.querySelector(".flow");
  if (flow) syncFlowSelection(flow, selected);
  elements.panel.classList.toggle("selection-active", hasSelection);
  // Full screen the bar is never hidden: it waits under the panel's foot, out
  // of sight, to come up with the chevrons (see .panel-fullscreen .verse-actions
  // in styles.css) -- which a selection brings (see showFullscreenChromeFor).
  elements.verseActions.hidden = !hasSelection && !isPanelFullscreen(panelState);
  if (hasSelection) showFullscreenChromeFor(panelState);
  // Full screen, a selection keeps the chrome in; with none, it counts down to
  // going away (see restartFullscreenIdle).
  if (isPanelFullscreen(panelState)) restartFullscreenIdle(false);
  // Any selection change (a different verse, a cleared selection) closes a
  // still-open options popup rather than leaving it floating over whatever
  // verse-actions bar shows up next -- reopening it is one click away.
  elements.verseActionsPopup.hidden = true;
  elements.verseActionsOptions.setAttribute("aria-expanded", "false");
  selectionModeButtonState(elements, panelState.selectionMode);
  updateActionBarScoping(panelState);
  // A verse selected is the one to hold, in every panel of a linked group.
  for (const panel of [panelState, ...linkGroupPartners(panelState)]) schedulePlaceNote(panel);
}

// The prose's share of updatePanelSelection: each selected verse tinted (its
// number and text, see .flow-verse.selected in styles.css), the space between
// two selected verses with them, and a chapter's number when the verses on
// both sides of it are -- a selection running on from one chapter into the
// next takes the number between them along (one opening the text, with
// nothing selected before it, is left out).
// `selected` holds the selected verses' "chapter:verse" keys.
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

// How far a tint on the prose's text reaches past its letters, above and below
// (see .flow-verse.selected in styles.css): half the room a line leaves over
// its letters' own height, so a tinted line reaches the next one's tint and a
// run of tinted lines reads as one block, as selected rows do. Measured on a
// verse's own box (its letters' height, see .flow-verse), in em, so it holds at
// any text size -- the prose isn't laid out again for a size change. HEB/GRK's
// word blocks are tinted each (they make their lines' height), so they need
// none.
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

// The options icon (see .verse-actions-options in index.html -- it sits
// where .tsk-selection used to, now repurposed to reveal it plus three
// placeholder icons above the bar instead of jumping straight to TSK).
function toggleVerseActionsPopup(panelState) {
  const elements = panelElements.get(panelState.id);
  if (!elements) return;
  const opening = elements.verseActionsPopup.hidden;
  elements.verseActionsPopup.hidden = !opening;
  elements.verseActionsOptions.setAttribute("aria-expanded", String(opening));
}

// Clicking an interlinear word enters a separate "word lookup" mode
// (dictionary/index/copy/cancel), mutually exclusive with verse-copy mode
// above -- entering one clears the other (see selectVerse and
// selectInterlinearWord).
function updateWordLookup(panelState) {
  const elements = panelElements.get(panelState.id);
  if (!elements) return;
  const active = Boolean(panelState.selectedWord);
  elements.panel.classList.toggle("word-lookup-active", active);
  elements.wordActions.hidden = !active;
  updateActionBarScoping(panelState);
}

// A study tool fills the whole panel, leaving no plain-text column at all --
// chapter-jump, verse-actions, and word-actions all have nothing left to
// scope themselves to in that state (see the matching CSS), and
// .panel-content's own padding-bottom -- reserved so those same floating
// bars clear the last line of text -- has nothing left to reserve room for
// either, so the pane reaches the panel's true bottom edge.
function hasNoPlainTextColumn(panelState) {
  return Boolean(panelState.activeStudyTool);
}

// Nothing would actually render as verse text -- either no chip of any kind
// is enabled, or every enabled one is a study tool (which renders via its
// own pane, never a per-verse row), a dimmed/hidden real translation, or a
// hidden original-language row (see buildTranslationLinesInto's own
// matching filter) -- so there's no per-verse content left to carry a verse
// number or row separator either. Easy to reach now that a plain chip
// click (see toggleTranslationChip) is a direct hidden/shown toggle for
// every translation, not just one step in the old normal -> highlight ->
// dim cycle.
function panelHasNoTranslations(panelState) {
  return !panelState.enabledTranslations.some((id) => (
    !STUDY_TOOL_IDS.includes(id)
    && !(panelState.originalLanguageHidden && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id))
    && !panelState.dimmedTranslations.includes(id)
  ));
}

// A panel with no version left showing -- every chip hidden, or none at all
// (the prose: no chip, see flowTranslationOf) -- and no study tool's pane in
// its place shows nothing whatever (see renderBlankPanel): no verse rows, thin
// and empty, to divide or select, no numbers, no page; just its chevrons,
// stepping its chapters (the scrolling prose's, its books), since without text
// there are no pages to turn (see isPaging).
function panelShowsNoText(panelState) {
  if (panelState.activeStudyTool) return false;
  return isFlowing(panelState) ? !flowTranslationOf(panelState) : panelHasNoTranslations(panelState);
}

// Whether the panel's text box holds verse text: not a study tool's pane, nor
// nothing at all (see panelShowsNoText). Only such a panel scrolls along with
// its linked group, its scrollTop saying where in the chapter it is.
function panelShowsVerseText(panelState) {
  return !panelState.activeStudyTool && !panelShowsNoText(panelState);
}

// What a panel showing no text (see panelShowsNoText) has in place of it:
// nothing, and nothing selected -- so no bar of actions either. The verse the
// reader was at in the scrolling chapter is what the panel stays on (a page's
// first verse already is), and the place its text was at is kept, the prose's
// too, to come back to once a version shows (see showsBlank in
// renderPanelBody); a page then starts afresh from it. A linked panel keeps the
// passage its group shows, and comes back where the group is.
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
  // The chapter too: a page can show the same verse number of two chapters.
  panelState.selectedWord = { verse: verseNumber, chapter, ...word };
  updateWordLookup(panelState);
}

// The floating copy/cancel buttons overlap the bottom edge of the reading
// area, so a verse tapped near the bottom is nudged up just far enough to
// clear them (.verse-group's scroll-margin-bottom sets the clearance) -- a
// row, or in the scrolling prose the verse itself, down to its last line
// (.flow-verse's own scroll-margin-bottom), `chapter` telling which, since
// the prose shows the panel's whole book.
function revealVerseAboveActions(panelState, verse, chapter = panelState.chapter) {
  // A page doesn't scroll, and already ends above the bars (see renderPage).
  if (isPaging(panelState)) return;
  const elements = panelElements.get(panelState.id);
  const group = isFlowing(panelState)
    ? elements?.content.querySelector(`.flow-verse[data-chapter="${chapter}"][data-verse="${verse}"]`)
    : elements?.content.querySelector(`.verse-group[data-verse="${verse}"]`);
  if (!group) return;
  // Full screen, the selection bringing the chrome in: the text box shrinks at
  // its top as the selectors come down, the text going down with it, and the
  // bar rises at its foot -- the verse is kept clear of it all the way.
  if (fullscreenMoving && isPanelFullscreen(panelState)) {
    holdVerseAboveActions(panelState, group);
    return;
  }
  const contentRect = elements.content.getBoundingClientRect();
  const groupRect = group.getBoundingClientRect();
  const clearance = Number.parseFloat(getComputedStyle(group).scrollMarginBottom) || 0;
  const overlap = groupRect.bottom - (contentRect.bottom - clearance);
  if (overlap <= 0) return;
  // A verse taller than the panel keeps its start in view instead.
  const maxUpward = Math.max(0, groupRect.top - contentRect.top - 8);
  const content = elements.content;
  // This nudge is about keeping *this* panel's own just-selected verse
  // clear of *its own* floating toolbar -- a linked partner has no
  // floating toolbar of its own to clear (it may not even share this
  // selection at all), so its own scroll has no reason to follow this one
  // the way a genuine reader-driven scroll should (see the "scroll"
  // listener above). Suppressed for the whole nudge, not just its final
  // position, since a smooth scroll fires many intermediate "scroll"
  // events on its way there, each of which the listener would otherwise
  // broadcast in real time.
  beginSuppressingGroupScrollSync(panelState.id);
  const stopSuppressing = () => {
    content.removeEventListener("scrollend", stopSuppressing);
    endSuppressingGroupScrollSync(panelState.id);
  };
  content.addEventListener("scrollend", stopSuppressing, { once: true });
  // Backstop for browsers with no "scrollend" support -- comfortably
  // longer than this scroll's own transition duration (see the shared
  // --transition-ish timings elsewhere in styles.css) so it only ever
  // matters as a fallback, never as the actual trigger.
  setTimeout(stopSuppressing, 500);
  content.scrollBy({
    top: Math.min(overlap, maxUpward),
    behavior: reducedMotion.matches ? "auto" : "smooth",
  });
}

// revealVerseAboveActions's nudge for while full screen's chrome comes in: the
// text scrolled, before each frame is drawn, just far enough to keep `target`
// above the bar -- above the line it keeps clear of, rising with the bar as
// that comes up from the panel's foot -- or its start in view if it is taller
// than the box, until the move is over.
function holdVerseAboveActions(panelState, target) {
  const elements = panelElements.get(panelState.id);
  const { content, verseActions } = elements;
  beginSuppressingGroupScrollSync(panelState.id);
  const step = () => {
    if (target.isConnected) {
      const contentRect = content.getBoundingClientRect();
      const rect = target.getBoundingClientRect();
      const clearance = Number.parseFloat(getComputedStyle(target).scrollMarginBottom) || 0;
      // How far the bar still is below where it comes to rest.
      const below = new DOMMatrixReadOnly(getComputedStyle(verseActions).transform).m42;
      const overlap = rect.bottom - (contentRect.bottom - clearance + below);
      const maxUpward = Math.max(0, rect.top - contentRect.top - 8);
      if (overlap > 0.5 && maxUpward > 0) {
        // Not to be put back as the box shrinks (see holdPlaceThroughResize).
        panelState.heldPlace = null;
        content.scrollTop += Math.min(overlap, maxUpward);
      }
    }
    if (fullscreenMoving && isPanelFullscreen(panelState) && target.isConnected) {
      requestAnimationFrame(step);
      return;
    }
    // The last scroll's own event comes a frame later.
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

// The settings popup's selection icon: a press on a verse selects it -- in
// rows, on pages and in the prose -- or, turned off, does nothing at all (see
// the clicks in buildVerseGroup and buildFlowContainer): no selection, no bar
// of actions, the TSK views left on what they show -- and, full screen only, a
// press on the text's left or right third steps the panel instead, as its
// chevrons do (see pressTurnsPanel). A bookmark's ribbon, a note's icon, a
// highlight and HEB/GRK's words keep their own clicks. Kept per panel, on
// unless turned off.
// Full screen has a setting of its own instead, whatever the panel keeps: off
// as it starts (see enterPanelFullscreen), the icon turning it on and off there
// as anywhere, for as long as full screen lasts (see fullscreenVerseSelection).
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

// Applied on the spot, so the settings popup stays open. Turned off, the
// verses the panel has selected are let go. Full screen, only full screen's
// own setting changes, never saved; the panel's is what it comes back to.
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

// A click on a verse of `chapter` (the panel's own, unless a page shows it
// along with the next one, or it is in another chapter of the book the
// scrolling prose shows). The selection takes it wherever it is: a range
// picked from one chapter's verse to the next chapter's runs over both.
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
    // The last verse pressed again, nothing is left selected: full screen,
    // the chrome the selection brought goes (see showFullscreenChromeFor).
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
  // The panel is sent somewhere: the place held until now is let go of.
  panelState.heldPlace = null;
  if (isFlowing(panelState)) {
    scrollFlowVerseToTop(panelState, panelState.chapter, verse);
    return;
  }
  const elements = panelElements.get(panelState.id);
  const group = elements?.content.querySelector(`.verse-group[data-verse="${verse}"]`);
  if (!group) return;
  const content = elements.content;
  // A linked partner gets its own correct scrollVerseToTop call for this
  // same verse already (see goToPassage's fan-out), tailored to its own row
  // heights -- the "scroll" listener's own raw-scrollTop-copy broadcast
  // (see syncGroupScroll) is meant for a genuine reader-driven scroll on
  // *this* panel following through to partners, not this one. Left
  // unsuppressed, it copies this panel's own scrollTop verbatim onto every
  // partner, which is simply wrong the instant row heights differ up to
  // this verse (an original-language partner's own taller rows, most
  // commonly) -- exactly the scenario equalizeGroupRowHeights's own row-
  // height sync (deferred to the next frame, after this) exists to
  // reconcile instead. Same suppression pattern as revealVerseAboveActions.
  beginSuppressingGroupScrollSync(panelState.id);
  const stopSuppressing = () => {
    content.removeEventListener("scrollend", stopSuppressing);
    endSuppressingGroupScrollSync(panelState.id);
  };
  content.addEventListener("scrollend", stopSuppressing, { once: true });
  setTimeout(stopSuppressing, 500);
  group.scrollIntoView({ behavior: "auto", block: "start" });
  // Remembered so a later captureVerseAnchor call (see its own comment) can
  // re-pin on this exact verse, wherever it could be scrolled to, instead of
  // picking one itself -- most load-bearing for a linked group's own row-height sync
  // (see scheduleGroupRowHeightSync), which can run *after* this scroll and
  // grow rows enough to otherwise read as visual drift. The offset is
  // recorded rather than assumed to be 0 -- .verse-group's own
  // scroll-margin-top (see styles.css) means "scrolled to top" settles a
  // few px below the content box's own top edge, not flush against it.
  const contentRect = content.getBoundingClientRect();
  panelState.lastTopAnchor = { verse, offset: group.getBoundingClientRect().top - contentRect.top };
  // Where the panel put its text, until the reader scrolls on from there (see
  // scrolledReadingPassage).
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
  // A page on screen stays there until the next one is ready to take its
  // place whole (see renderPage) -- turning a page never flashes "Loading…".
  const paging = isPaging(panelState);
  // Nor does a move to another chapter of the book the scrolling prose shows
  // whole: it's only scrolled to (see renderFlowScroll).
  const flowBook = !paging && isFlowing(panelState) && flowShowsWholeBook(panelState, elements.content)
    ? panelState.flowBook
    : null;
  // A panel showing no text (see panelShowsNoText) stays blank meanwhile.
  if (!flowBook && !panelShowsNoText(panelState) && (!paging || !elements.content.querySelector(".verse-group, .flow-verse"))) {
    elements.content.innerHTML = `<div class="panel-message">${uiWords("Loading…")}</div>`;
  }
  updatePanelControls(panelState);

  try {
    const data = flowBook?.data.get(panelState.chapter) ?? await getChapter(panelState.book, panelState.chapter);
    if (elements.panel.dataset.requestKey !== requestKey) return false;
    // ...and with every chapter it is likely to run into fetched before it is
    // laid out, so a page reaching into the next chapter shows both at once.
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

// Set while a group navigation's own fan-out (below) is already moving
// every member -- without this, each of those recursive goToPassage calls
// would try to fan out to the *same* group all over again.
let syncingGroupNavigation = false;

async function goToPassage(panelState, passage, { record = true, page = null } = {}) {
  const target = normalizePassage(passage.book, passage.chapter, passage.verse);
  // The verse the reader scrolled to is where its book was last read, before
  // the panel moves off it -- the scroll it came by may not have settled yet
  // (see scheduleReadingNote).
  takeReadingNote(panelState);
  const chapterChanged = panelState.book !== target.book || panelState.chapter !== target.chapter || !panelState.data;
  panelState.book = target.book;
  panelState.chapter = target.chapter;
  panelState.verse = target.verse;
  // Moving the panel itself is what hands its TSK view back to the passage the
  // panel is on: whatever a cross-reference link or a verse click had pointed TSK
  // at instead (see tskPassageOf) is let go of.
  panelState.tskPassage = null;
  // In page mode the page starts at the passage. Only a page turn (see
  // turnPage) passes `page`: where the page ends, if it is to end somewhere
  // set, and how to find its start then; every other move starts a fresh run
  // of pages, letting go of the old page's end and the pages turned so far.
  // Any move lets go of the fetches a page gave up on (see requestPageData).
  panelState.pageEnd = page?.end ?? null;
  panelState.pageBackward = Boolean(page?.end && page.backward);
  panelState.pageMustReach = Boolean(page?.end && page.mustReach);
  // How far into its first verse the page starts (see flowPageTop) -- on verse
  // rows, with what the row was laid out as then (see pageRowStart).
  panelState.pageOffset = page?.offset ?? 0;
  panelState.pageOffsetBasis = page?.basis ?? null;
  if (!page) panelState.pageTrail = null;
  panelState.pageFetchFailed = null;
  panelState.flowBook?.failed.clear();
  saveState();
  // A page turned is a stop of its own in the history, so back and forward
  // step through the pages turned (see turnPage). It goes in before the page is
  // laid out: a page found backwards only then settles where it starts, and
  // puts its start in that same entry (see settlePageTop). It goes in even
  // when it names the verse the current entry does -- a page of prose turned
  // back to is found from where the page left starts, in that page's first
  // verse, and a long verse can start two pages -- so that entry stays the
  // page's that was left.
  if (record && page) recordPanelHistory(panelState, target, { force: true });
  let loaded = true;
  if (chapterChanged) {
    loaded = await loadPanel(panelState, target.verse);
  } else if (isPaging(panelState)) {
    // A page isn't scrolled to its passage: it's laid out from it afresh (with
    // the chapters it runs into fetched first, see loadPanel), and a selection
    // on the old page goes with it.
    clearPanelSelection(panelState);
    clearWordLookup(panelState);
    await preparePageData(panelState, panelState.book, panelState.chapter, panelState.pageBackward ? -1 : 1);
    renderPanelBody(panelState);
  } else {
    updatePanelControls(panelState);
    scrollVerseToTop(panelState, target.verse);
    // Same-chapter navigation deliberately skips renderPanelBody (a plain
    // verse-list panel just scrolls, its rows unchanged) -- but a TSK view on
    // screen follows the passage its panel is on (see renderPanelBody), so it
    // still needs telling explicitly here, the one path that otherwise wouldn't.
    syncTskPane(panelState);
  }
  if (!loaded) return false;
  if (record && !page) recordPanelHistory(panelState, target);
  updatePanelControls(panelState);
  // Where the panel now is is where its book was last read -- a page found
  // backwards puts its own start in once it has settled (see syncPageHistory).
  noteLastRead(currentPassage(panelState));
  saveState();
  // Linked panels always show the same passage (see linkGroupPartners) --
  // every navigation, however it got here (verse combo, chapter jump,
  // history, a move), fans out to the rest of this panel's own group the same
  // way. Guarded so the fanned-out calls below don't each try to fan out all
  // over again.
  if (!syncingGroupNavigation) {
    // A partner already sitting on this exact passage (most commonly, the
    // panel just linked *to* -- see linkToPanel, whose target's own current
    // passage becomes this navigation's target) has nothing to actually
    // navigate to; fanning out to it anyway would still run the same-
    // chapter branch's scrollVerseToTop below, nudging its scroll to this
    // verse's top even though it was already showing it, however it had
    // scrolled there.
    const members = linkGroupPartners(panelState);
    const partners = members.filter(
      (partner) => partner.book !== target.book || partner.chapter !== target.chapter || partner.verse !== target.verse,
    );
    // The partners left out of that don't move, but their TSK view may be
    // pointing somewhere else (a cross reference followed in it, a verse clicked
    // in the group): the group is back on its passage, so TSK goes with it.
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

// ---- The verse held in place ----------------------------------------------
// The scrolling text getting longer or shorter -- a version added or taken
// off, the text's size changed, the versions laid side by side, its box made
// wider or narrower -- moves all of it, the scroll position staying put, and
// the reader loses their place. Where
// they are reading there is no telling, so per explicit request one verse is
// held where it stands on screen, picked for being easy to go by:
//  - a selected verse, the one way a reader says which it is -- on a linked
//    panel, one selected in any panel of its group;
//  - otherwise the first verse whose first line shows: longer text then runs
//    off the foot of the panel only, so whatever was being read is there or
//    further down. A verse cut off at the top is passed over, unless it is so
//    long that the next one only starts in the panel's lower half: then it is
//    held itself, by the share of it that is past the top.
// Once picked, the verse stays the one held, at the place it was picked at,
// until the reader scrolls or the panel is moved, or a verse is selected: a
// version added and taken off again, or the size taken up and back down, ends
// just where it began, even where the text in between couldn't be scrolled far
// enough to hold it (a chapter's end). Told by the verse standing where it was
// last left (see stillHeld) -- anything else having moved it, a new one is
// picked.
//
// What the app changes itself takes the place just before (captureVerseAnchor,
// captureFlowAnchor) and puts it back right after. A box coming out another
// size -- the panel dragged wider, the window resized, a phone turned, full
// screen -- is only heard of once the text has been laid out anew, so the place
// is noted ahead, whenever the text has come to rest (see schedulePlaceNote),
// and put back from that, before the frame is drawn (see
// holdPlaceThroughResize).
//
// panelState.heldPlace (runtime only) is that place: { key, chapter, verse,
// offset, depth, selection, landed, scrollTop, width, height, moved }. key is
// the text it is a place in -- a chapter's verse rows, or a book of prose;
// offset, how far below the top of the text box the verse is held; depth, for
// one cut off at the top, the share of it above that instead; selection, the
// verses selected when it was picked; landed, where it was really left
// standing, or null with the text gone for now, no version showing (see
// renderBlankPanel); scrollTop, width and height, the text box as it was then;
// moved, that the text has been scrolled since.

// The room over a verse's first line (--verse-room-top in styles.css): cut off
// by no more than that, the line still shows whole.
const PLACE_EDGE = 4;

// How long the text has to be still before the place it holds is noted.
const PLACE_NOTE_DELAY = 100;

// The verse to hold out of the ones on screen, in order: { chapter, verse,
// top, bottom, selected }, measured from the top of a text box `height` tall.
// `held` is the place held already, if it still is (see stillHeld): it stays
// the one, unless a verse on screen has been selected since. `selection` names
// the verses selected now.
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

// Where a held verse belongs, now that it reaches from stand.top to
// stand.bottom.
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

// Whether the text has been scrolled since the place was noted -- not by the
// browser, as the box came out another size: one wider or narrower has it lay
// the text out anew and move it as it sees fit, and one with more room under
// the text's end than there was scrolls it back down to that.
function scrolledFromPlace(place, content) {
  const { scrollTop } = content;
  if (place.moved) return true;
  if (Math.abs(scrollTop - place.scrollTop) <= 1 || content.clientWidth !== place.width) return false;
  return scrollTop > place.scrollTop || scrollTop < content.scrollHeight - content.clientHeight - 1;
}

// Whether the text box has come out another size since the place was noted,
// the place not put back yet: wherever its verse stands now, it is still the
// one to hold.
function placeAwaitsBox(place, key, content) {
  return place?.key === key && place.landed != null
    && (content.clientWidth !== place.width || content.clientHeight !== place.height)
    && !scrolledFromPlace(place, content);
}

// The text scrolled, by the reader or for them: the place noted is let go of,
// and the one it comes to rest at noted in turn. Not for a scroll event only
// telling of the place being put back.
function letPlaceScroll(panelState, content) {
  if (!panelShowsVerseText(panelState)) return;
  const place = panelState.heldPlace;
  if (place?.landed != null) {
    if (!scrolledFromPlace(place, content)) return;
    place.moved = true;
  }
  schedulePlaceNote(panelState);
}

// Notes the place the text holds once it has been still for a moment: after
// scrolling, and after a render or a verse selected (see updatePanelSelection).
function schedulePlaceNote(panelState) {
  window.clearTimeout(panelState.placeNoteTimer);
  panelState.placeNoteTimer = window.setTimeout(() => {
    // Full screen's chrome still on the move, the text may be with it (see
    // holdVerseAboveActions).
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
  // One with its text gone waits as it is.
  if (place && place.landed != null) holdPlace(panelState, place, place.landed);
}

// Safari takes a verse's row to a panel's new width but keeps it as tall as its
// text was at the old one (see setDesktopPanelMode, which builds the rows
// afresh for it), so the text runs over the next verse or leaves a gap, until
// something has the text itself laid out again. The width of a tab, of which it
// has none, changed by next to nothing does, for all of it at once.
function layTextOutAfresh(content) {
  if (navigator.vendor !== "Apple Computer, Inc.") return;
  content.style.tabSize = content.style.tabSize ? "" : "7.99";
}

// The text box has come out another size (see the ResizeObserver on it in
// createPanelElement) -- `reflowed`, wider or narrower than it was, its text
// laid out anew: the verse held is put back where it stood, before the frame is
// drawn, and a linked group's rows are evened out again and lined up with this
// panel's. Not while something else is moving the text, nor on a page, which is
// laid out from its first verse, nor for a panel its group's toggle is squeezing
// away or bringing back, which is lined up with the others once it is in (see
// alignGroupScroll).
function holdPlaceThroughResize(panelState, reflowed) {
  const content = panelElements.get(panelState.id)?.content;
  if (!content || content.offsetParent === null || !panelShowsVerseText(panelState)) return;
  const place = panelState.heldPlace;
  const flowing = isFlowing(panelState);
  // Told before Safari's rows are laid out again, which has it scroll them.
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

// The place a panel showing no version is to come back to, its text still the
// one `key` names.
function placeWithTextGone(panelState, key) {
  const place = panelState.heldPlace;
  return place?.key === key && place.landed == null ? place : null;
}

function rowPlaceKey(panelState) {
  return `rows:${panelState.book}:${panelState.chapter}`;
}

// The place to hold in the scrolling chapter's verse rows, taken before they
// change, for restoreVerseAnchor to put back after.
function captureVerseAnchor(content, panelState) {
  const contentRect = content.getBoundingClientRect();
  if (!contentRect.height) return null;
  const key = rowPlaceKey(panelState);
  const groups = content.querySelectorAll(".verse-group");
  if (!groups.length) return placeWithTextGone(panelState, key);
  if (placeAwaitsBox(panelState.heldPlace, key, content)) return panelState.heldPlace;
  // The scrolling chapter's rows are its own chapter's verses.
  const { chapter } = panelState;
  const selected = new Set([panelState, ...linkGroupPartners(panelState)]
    .filter((panel) => panel.book === panelState.book && !isLinkedPanelLeftOut(panel))
    .flatMap(selectedVerseRefs)
    .filter((ref) => ref.chapter === chapter)
    .map((ref) => ref.verse));
  // A verse this panel was just explicitly scrolled to the top for (see
  // scrollVerseToTop) and that still stands where that left it is the one to
  // hold, wherever that is -- a chapter's last verses can't reach the top --
  // even if a later same-tick pass (most notably scheduleGroupRowHeightSync,
  // triggered by a linked partner's own taller rows -- e.g. an
  // original-language panel's interlinear tokens) grows rows above or at it.
  // Still only a fallback below "selected" -- an explicitly selected verse in
  // view is a stronger signal still.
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

// Puts an anchor's verse back where it stood -- and, given the panel, notes it
// as the place it holds (see heldPlace).
function restoreVerseAnchor(content, anchor, panelState = null) {
  if (!anchor) return;
  // A panel hidden in the meantime (see applyLinkedPartnersVisibility) has
  // no layout box at all -- every rect below would come back zeroed,
  // turning "drift" into a bogus, unrelated number that would still get
  // written to this panel's own real scrollTop, silently corrupting it for
  // whenever it's revealed again. This can genuinely happen: an anchor is
  // captured while still visible (see scheduleGroupRowHeightSync), but the
  // matching restore is deferred to a later animation frame, and a hide
  // click can land in that exact window.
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

// The place a panel's scrolling text holds, taken now -- before something about
// to change how tall the text is without laying it out afresh -- as a function
// that puts it back. A page has none: it is laid out from its first verse.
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

// A linked panel whose own text has just grown or shrunk is the one its group
// goes by: the rows are evened out on the next frame (see
// scheduleGroupRowHeightSync), and only then does the same scroll position
// mean the same verse in every one of them, so until that has passed the
// panel's scrolling isn't passed on, and it then puts the others where it is
// (see alignGroupScroll). Not while the group is being scrolled: it goes where
// that takes it.
function leadGroupPlace(panelState) {
  const { linkGroupId, id } = panelState;
  if (linkGroupId == null || isLinkedGlideActive(panelState)) return;
  if (!pendingGroupScrollAlignment.has(linkGroupId)) pendingGroupScrollAlignment.set(linkGroupId, id);
  beginSuppressingGroupScrollSync(id);
  // The pass's own scroll events come a frame after it.
  requestAnimationFrame(() => requestAnimationFrame(() => endSuppressingGroupScrollSync(id)));
}

// Whether `panel` has any verse of book/chapter on screen -- the test for
// which panels to re-render after a highlight, bookmark or note of that
// chapter changes. A page can run on into the next chapter (see renderPage).
function panelShowsChapter(panel, book, chapter) {
  if (panel.book !== book) return false;
  if (panel.chapter === chapter) return true;
  // The scrolling prose shows its whole book (see renderFlowScroll).
  if (isFlowing(panel) && !isPaging(panel)) return true;
  return isPaging(panel) && Boolean(panel.pageInfo?.chapters.includes(chapter));
}

// Re-renders every panel currently showing book/chapter (a linked partner
// included), keeping verseNumber pinned in place through both the
// immediate re-render and any rAF-deferred row-height equalization a
// linked panel's own render can schedule (see scheduleGroupRowHeightSync)
// -- that equalization pass runs *after* this function returns and can
// itself change row heights enough to undo a single restoreVerseAnchor
// call, most visibly when one panel in the group is showing the original
// language (its own row heights don't move in lockstep with a modern-
// language partner's). Anchoring explicitly on verseNumber rather than
// relying on renderPanelBody's own generic scroll anchor (the first verse
// starting on screen, see pickHeldVerse) matters here too: a highlight
// or bookmark being added/removed/recolored changes that exact verse's
// own row height, not necessarily the one the generic heuristic would
// have picked, so the edited verse itself could still drift otherwise.
function rerenderPanelsPreservingVerseAnchor(book, chapter, verseNumber) {
  const restores = [];
  for (const panel of state.panels) {
    if (!panelShowsChapter(panel, book, chapter)) continue;
    const elements = panelElements.get(panel.id);
    if (!elements) continue;
    // A page doesn't scroll -- it's laid out again from its first verse.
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

// Keeps one column's original-language slot in sync with the panel's
// current book: if the panel navigates from OT to NT (or back) while
// Hebrew/Greek is active, swap it for the other rather than leaving a
// mismatched language enabled. Shared by both columns (see
// syncOriginalLanguageForTestament below). The bold/italic/underline lists
// (styleKeys) and translationTextColors are remapped along with it, so a
// style or color picked from HEB/GRK's own mode popup (see
// showChipModePopup) carries straight over to the other language rather than
// silently resetting. originalLanguageHiddenParts needs no remap at all --
// it's per panel, not per id (see toggleOriginalLanguagePart).
function syncOriginalLanguageForTestamentSide(panelState, enabledKey, styleKeys, dimmedKey) {
  const enabled = panelState[enabledKey];
  const bookTestament = testamentForBook(panelState.book);
  const active = activeOriginalLanguageId(enabled);
  if (active) {
    // Only a genuine testament crossing (the active id's own testament no
    // longer matches the book's) forces a swap -- staying within one
    // testament leaves whatever the reader picked there alone, so choosing
    // LXX for the OT survives navigating to another OT book instead of
    // snapping back to HEB on every render (this runs on every one, via
    // renderPanelBody). Only crossing into/out of the OT still auto-picks
    // that testament's own default (HEB for the OT, GRK for the NT -- see
    // originalLanguageForTestament), same as before LXX existed.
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
      // A chip mode popup still open on the id just swapped out (e.g. opened
      // while the next chapter was still loading, so no scroll ever closed
      // it) would otherwise keep writing its style/color picks to that stale id.
      if (chipModeTarget?.panelState === panelState && chipModeTarget.id === active) hideChipModePopup();
    }
  }
  // LXX is a full peer, not part of the exclusive HEB/GRK slot above (see
  // ORIGINAL_LANGUAGE_META), so crossing testaments doesn't swap it to
  // anything -- it only ever has OT data, so it's removed outright once the
  // book's own testament is no longer "old", the same way any other
  // OT-only translation reaching an NT book would need to be, rather than
  // left enabled and silently showing nothing.
  if (bookTestament !== "old" && enabled.includes("LXX")) {
    // LXX alone (no HEB) never went through the swap above, so nothing's
    // added GRK yet -- do that here instead, so crossing testaments with
    // *either* OT original-language option showing always lands on GRK
    // alone, never on nothing at all.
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

// Some Korean translations store a literal "(없음)" placeholder for verses
// they omit entirely (e.g. Romans 16:24, a textual-variant omission that
// several English translations drop from their data altogether instead) --
// treated the same as genuinely missing text, not real content to show.
function hasVerseText(text) {
  return Boolean(text) && text.trim() !== "(없음)";
}

// Shared key format for state.bookmarks (see freshState) -- one entry per
// book+chapter+verse, no translation (a bookmark marks the verse itself,
// shown via its verse-number badge, not any one translation's text).
function bookmarkKey(book, chapter, verse) {
  return `${book}:${chapter}:${verse}`;
}

// The bookmark action's own click handler (see .verse-actions-bookmark):
// toggles every selected verse together -- if any of them isn't bookmarked
// yet, bookmark all of them; if they're already all bookmarked, remove the
// bookmark from all of them instead, so pressing it again on the same
// selection undoes it.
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

// Shared key format for state.highlights (see freshState) -- one entry
// per translation+book+chapter+verse, independent of which panel(s)
// currently happen to display it.
function highlightKey(translation, book, chapter, verse) {
  return `${translation}:${book}:${chapter}:${verse}`;
}

// Shared key format for state.notes (see freshState) -- one entry per
// book+chapter+verse, independent of translation and panel, same shape as
// bookmarkKey above (a note is attached to the verse as a whole, not any
// one translation's own rendering of it).
function noteKey(book, chapter, verse) {
  return `${book}:${chapter}:${verse}`;
}

// The picks of a chip's "..." popup (bold, italic, underline, text color), put
// on one line of a verse and its name label -- a version's or the memo's.
function applyTranslationPicks(line, label, panelState, translation) {
  const color = panelState.translationTextColors[translation];
  for (const [style, field] of Object.entries(TEXT_STYLE_FIELDS)) {
    line.classList.toggle(`translation-line--${style}`, panelState[field].includes(translation));
  }
  // No pick (black or white -- see setTranslationTextColor) takes no class:
  // .translation-text's own base color already follows the theme.
  applyTextColorPick(line, "translation-line--color-pick", color);
  // A text color picked from a colored cell repaints the name label too (see
  // chromaticTextColor); the default and the grays leave it in the
  // translation's own accent color.
  applyTextColorPick(label, "translation-label--pick", chromaticTextColor(color));
}

// Builds one verse's translation-line rows into `pane`, using the panel's
// own enabled/dimmed lists, text-style (bold/italic/underline) lists and
// text-color picks (see applyTranslationPicks). Hebrew/Greek is a full peer of any other translation
// here: it takes whatever slot it holds in `list` and renders a row of
// interlinear word blocks instead of plain text, but is otherwise laid out
// identically -- unless the original-language toggle (see
// toggleTranslationChip) is switched off, in which case its row is skipped
// entirely, same as STR/TSK below: the toggle's whole point is reading as
// if the chip weren't there, not just fading its text like a real
// translation's own dim state does. Bold/italic/underline/
// color (see toggleTranslationTextStyle/setTranslationTextColor) use the
// exact same line classes on HEB/GRK's own interlinear row, but style only
// each word block's .interlinear-original there (see styles.css), never its
// pronunciation/gloss lines -- those two can each be hidden outright
// instead (see toggleOriginalLanguagePart).
// `source` is the chapter the verse comes from, with its original-language
// words (see pageChapterSource): left out, the panel's own chapter.
function buildTranslationLinesInto(pane, panelState, verseNumber, texts, list, dimmedList, originalLanguageHidden, textColors, source = null) {
  const chapter = source?.chapter ?? panelState.chapter;
  const tokensFor = source?.tokensFor ?? ((id, verse) => interlinearTokensForVerse(panelState, verse, id));
  // STR/TSK chips never carry per-verse text of their own -- they only
  // ever render via getStudyToolInstance (see renderPanelBody), so they're
  // excluded here even when enabled but not the active study tool. A
  // dimmed translation drops out the same way a hidden original-language
  // one already does -- its own line (label included) simply isn't built
  // at all, rather than rendering pale gray text as before.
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
    // Driven purely by this panel's own translation-name toggle (see the
    // settings popup) -- no longer tied to how many translations are
    // actually enabled, so the label stays visible even with just one
    // translation showing unless the reader explicitly turned it off.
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
        // An inline span around just the text, not a background on
        // .translation-text itself -- that would color the whole block's
        // width (blank space past a short last line included) rather than
        // hugging the actual glyphs the way a real highlighter would.
        const mark = document.createElement("span");
        mark.className = "translation-text-highlight";
        styleHighlightMark(mark, highlightFill, textColors[translation]);
        mark.textContent = translationText;
        // Own click, not the verse-group's -- opens the manage popup
        // instead of also toggling this verse into/out of copy-selection
        // (see selectInterlinearWord's own stopPropagation for the same
        // reasoning on interlinear words).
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

// What a click on one of a verse's interlinear words does (see
// buildInterlinearWordRow) -- in its row, or in the prose (see buildFlowVerse):
// the word is selected, which brings up the bar with the dictionary, copy and
// cancel buttons (see selectInterlinearWord). Live, STR -- here or in any linked
// panel that has it enabled (see linkGroupPartners -- they're always on this
// same verse too, see goToPassage's own group fan-out) -- takes the word as the
// one it shows, without waiting for the word-actions bar's own dictionary
// button. Clicking a word doesn't switch a panel over to STR, though -- only its
// chip does that. A panel already showing STR follows at once; one that isn't
// holds the word for its chip's next click (see pendingStrWord in
// renderPanelBody), since an STR pane that isn't on screen can't render an
// entry -- a panel showing prose too, whose STR chip waits set aside (see
// enterFlowChips). That holds for every panel, whatever chips it has and
// whether or not it is linked to the one clicked.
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

// Whether a word of a verse is the one selected (see selectInterlinearWord) --
// the chapter too, since a page can show the same verse number of two.
function interlinearWordSelectedTest(panelState, verseNumber, chapter) {
  return ([original, , , strongs]) => (
    panelState.selectedWord?.verse === verseNumber
    && (panelState.selectedWord?.chapter ?? panelState.chapter) === chapter
    && panelState.selectedWord?.original === original
    && panelState.selectedWord?.strongs === strongs
  );
}

// NOTE has no Bible text of its own -- a note is attached to the verse as a
// whole (see noteKey), not any one translation's rendering of it, so this
// is always exactly one row, labeled "MEMO" itself rather than a real
// translation's name, showing that verse's one note in place of Bible text
// (blank, not skipped, when there isn't one yet -- see buildEditableNoteField).
// The text is set as the Bible text of its own language is (see noteLanguage),
// also while it is being typed, and takes the chip's own picks like a version.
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
  // Re-rendering rebuilds every verse-group from scratch, and this row's
  // own height almost always changes once real text replaces the empty
  // field -- rerenderPanelsPreservingVerseAnchor keeps the edited verse
  // itself pinned in place (rather than renderPanelBody's own generic
  // scroll anchor, which just picks whichever verse is closest to the
  // viewport's middle) across every panel actually showing this book/
  // chapter, a linked partner included.
  const onSaved = () => rerenderPanelsPreservingVerseAnchor(panelState.book, chapter, verseNumber);
  line.append(buildEditableNoteField(key, state.notes[key], onSaved, { onText }));
  pane.append(line);
}

// The language a memo is written in, by its letters: Korean as soon as there is
// any Hangul in it, otherwise Chinese with any Han character, otherwise as
// English. It decides the typeface, the width of the spaces and where lines
// may break, all of which differ from one version's text to another's.
function noteLanguage(text) {
  if (/\p{Script=Hangul}/u.test(text)) return "ko";
  return /\p{Script=Han}/u.test(text) ? "zh" : "en";
}

// Click-to-edit: a plain-looking .translation-text (blank when there's no
// note yet) that swaps itself for a borderless, auto-growing textarea on
// click -- pre-filled, focused, and with the caret already at the end --
// and swaps back on blur, saving (or, if left empty, deleting) noteKeyString
// as that verse's note. onSaved re-renders whatever's showing it (the panel
// itself here; the Note list dialog's own row elsewhere).
// Widest single line's own rendered width (not the wrapped box's) -- a
// <textarea> reports scrollWidth as just its own set width, so measuring
// the natural, unwrapped width of what's actually typed needs a hidden
// mirror element instead. Splits on "\n" (a note-view-popup's own real line
// breaks force separate lines the same way in the real field) rather than
// measuring the whole value as one run, so one long line among several
// short ones doesn't get averaged away.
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

// autoWidth is only meaningful for note-view-popup's own shrink-to-fit box
// (see showNoteViewPopup) -- the panel's own NOTE row and the note-list
// dialog already sit in a definite-width column, where the plain
// width: 100% below already tracks that correctly with no help needed.
// onText hears the text as it stands with every keystroke, before the editor is
// sized to it.
function buildEditableNoteField(noteKeyString, noteText, onSaved, { autoWidth = false, maxWidth, onText } = {}) {
  const field = document.createElement("p");
  field.className = "translation-text translation-note-field";
  field.textContent = noteText ?? "";
  field.addEventListener("click", (event) => {
    event.stopPropagation();
    const textarea = document.createElement("textarea");
    textarea.className = "translation-text translation-note-editor";
    textarea.rows = 1;
    // A bare <textarea> falls back to a UA-default preferred width (as if
    // cols="20") whenever its own ancestor chain can't resolve its
    // width: 100% against a definite size -- exactly the note-view-popup's
    // own case, a shrink-to-fit position: fixed box with no explicit width
    // of its own. That default preferred width was winning out over the
    // field's actual (often much narrower) text, popping the popup wider
    // the instant editing started even though nothing about the note's
    // length had changed yet. cols="1" drops that fallback contribution to
    // near nothing, leaving width: 100% to size purely off the real
    // content in every context this field is used in (this popup, the
    // panel's own already fixed-width NOTE row, and the note-list dialog).
    textarea.cols = 1;
    textarea.value = noteText ?? "";
    const resize = () => {
      onText?.(textarea.value);
      // Width first, then height: scrollHeight reflects how the *current*
      // width wraps the text, so measuring height against a not-yet-updated
      // (narrower) width could see extra text wrap into a line it wouldn't
      // actually need once the width below catches up -- a false height
      // jump on top of the real one, one keystroke behind.
      if (autoWidth) {
        // Explicit px width overrides the class's own width: 100% -- sized
        // to the actual longest line, growing as longer lines are typed and
        // shrinking back down as they're deleted, up to the popup's own
        // max-width (matching what the plain field's shrink-to-fit box
        // already did before editing started). A function, not a plain
        // number: note-view-popup's own max-width is itself set dynamically
        // per anchor panel (see positionNoteViewPopup), not the fixed 280px
        // its CSS rule suggests, so the ceiling here has to be read fresh
        // each resize rather than captured once when this field was first
        // built.
        const natural = measureNaturalTextWidth(textarea.value, textarea);
        const limit = typeof maxWidth === "function" ? maxWidth() : maxWidth;
        textarea.style.width = `${Math.min(natural, limit)}px`;
      }
      textarea.style.height = "auto";
      // Snapped to a whole multiple of one line's own height rather than
      // scrollHeight's raw (sub-pixel-sensitive) value directly: at the
      // measured-width boundary that autoWidth sizes to, a single extra
      // character's worth of natural-width measurement can round the
      // rendered width a fraction of a pixel narrower or wider than the
      // line actually needs, nudging scrollHeight by a stray pixel or two
      // with no real added line -- exactly the "grows a bit while typing,
      // shrinks a bit while deleting" wobble this is meant to stop. Only a
      // genuinely full extra (wrapped or explicit "\n") line should ever
      // change this popup's height.
      // Rounds to the nearest line count rather than ceiling it: the
      // browser always reports scrollHeight as a whole number of CSS
      // pixels, but line-height itself (19.5px here) usually isn't one, so
      // even a single genuine line's scrollHeight lands a little above or
      // below 1 * lineHeight -- ceil would round that natural rounding
      // error UP into "2 lines" every time.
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

// ---- Embedded study-tool instances (STR/TSK -- see STUDY_TOOL_META) ----
// Each nests the *exact* shell markup/classes its equivalent modal dialog
// uses (.lookup-shell plus .word-dictionary-shell/.tsk-dialog-shell -- see
// index.html), so every rule that already styles the modal's fields/
// concordance/results applies unchanged; only the CSS that sizes/scrolls
// that shell to a floating dialog is overridden (see .study-tool-pane in
// styles.css) to size/scroll it to this panel instead. Each panel's
// instance is genuinely independent -- its own current word/passage, its
// own scroll position -- unlike the modal dialogs (one shared instance for
// the whole app). Kept alive across re-renders (see getStudyToolInstance)
// rather than rebuilt from scratch each time, so scroll position survives
// an unrelated re-render elsewhere in the panel.
function studyToolPaneBaseClass(toolId) {
  return `study-tool-pane study-tool-${toolId.toLowerCase()}`;
}

// TSK's cross-reference list mirrors whatever versions this same panel is
// currently showing (an original language among them, as just its words -- see
// isDialogTranslationId) -- it has no picker of its own (see
// createEmbeddedTskTool), so callers re-read this on every render rather
// than snapshotting it once.
function embeddedDefaultTranslations(panelState) {
  return panelState.enabledTranslations.filter(isDialogTranslationId);
}

// renderPanelBody reuses the cached study-tool instance as-is (see
// getStudyToolInstance) rather than re-rendering its content on every pass,
// so a TSK pane mirroring this panel's own translations (see
// embeddedDefaultTranslations) has no other way to notice that list just
// changed -- this is called wherever it does (the picker, or a chip
// removed) so its cross-reference list re-reads embeddedDefaultTranslations
// and catches up immediately instead of drifting stale until something
// else happens to touch that TSK pane directly.
function refreshTskCrossColumnTranslations(panelState) {
  if (panelState.activeStudyTool !== "TSK") return;
  panelState.studyToolInstances?.TSK?.refreshTranslations();
}

// Cached per side, keyed by tool id, rather than one slot that gets torn
// down the moment that side deactivates -- switching away from STR (a
// normal chip clicked, or TSK picked instead) leaves STR's own instance
// alive but unmounted, so its current word/scroll position are still there
// exactly as left, the moment it's reactivated. Only
// pruneStudyToolInstances (below) actually destroys one, and only once its
// own chip is no longer enabled at all -- there's nothing meaningful left
// to resume at that point.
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

// A browser drops the scroll offset of everything inside an element the moment
// it leaves the document, and a panel's content is replaced whole on every
// render (see renderPanelBody, and loadPanel's "Loading..." while a chapter
// loads). The pane outlives those -- it is kept alive above -- but its lists
// came back scrolled to the top, so a linked panel moving to another chapter
// threw the Englishman's list away from the row being read. The pane remembers
// what was scrolled as it happens (scroll events don't bubble, hence the
// capturing listener) and renderPanelBody puts it back through restoreScroll
// once the pane is mounted again.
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

// Called on every render (see renderPanelBody) so a study tool chip that's
// been removed entirely (its own remove button, or the picker) drops its
// cached instance along with it, instead of leaking a live one forever
// with nothing left that could ever reactivate it.
function pruneStudyToolInstances(panelState) {
  // A word held for the STR chip's next click (see pendingStrWord) goes with
  // the chip: nothing is left to hand it to.
  if (!panelState.enabledTranslations.includes("STR")) panelState.pendingStrWord = null;
  // Likewise a passage TSK was pointed at (see tskPassageOf): with the chip gone
  // there is no TSK view left to show it, and a chip added later starts on the
  // panel's own passage.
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

// What the "cross references" link icon on a panel STR pane's Englishman's
// Concordance row does (see buildConcordanceResultRow): a linked panel that is
// showing its TSK view right now shows that reference there (brought into sight
// if it sits off screen) -- its TSK view alone moves to it, while every panel,
// this one and the linked ones, stays on the passage it is on; when no linked
// panel is on TSK, the TSK popup opens on the reference instead. A click never
// turns STR or TSK on in a panel -- no view is switched over and no chip is
// added, so TSK only ever shows where it was already showing. (The icon sits in
// this panel's own STR pane, so this panel itself is never the one on TSK.)
async function openCrossReferencesFromPanel(panelState, book, chapter, verse) {
  const partner = linkedPanelShowingTsk(panelState);
  if (!partner) return openTskFromResult(book, chapter, verse, panelState);
  await pointTskAt(partner, { book, chapter, verse });
  scrollPanelIntoViewIfOffScreen(partner);
}

// The linked panel a cross reference from panelState's STR pane shows in: one
// of the group's other panels that is on its TSK view at the moment, preferring
// one already in sight so nothing has to slide. A partner the group's
// hide-linked-panels toggle has put out of the picture isn't showing anything to
// anybody, so it is skipped -- as is a panel with the TSK chip that is showing
// something else, and any panel that isn't linked.
function linkedPanelShowingTsk(panelState) {
  const showing = linkGroupPartners(panelState).filter(
    (partner) => partner.activeStudyTool === "TSK" && !isLinkedPanelLeftOut(partner),
  );
  return showing.find(isPanelInSight) ?? showing[0] ?? null;
}

// Whether all of the panel sits inside the stretch of the track that is on
// screen (a hidden panel, or one with no element yet, doesn't).
function isPanelInSight(panelState) {
  const panel = panelElements.get(panelState.id)?.panel;
  if (!panel || panel.hidden) return false;
  const track = panelTrack.getBoundingClientRect();
  const rect = panel.getBoundingClientRect();
  return rect.left >= track.left - 2 && rect.right <= track.right + 2;
}

// A phone in portrait shows one panel at a time, and a long row of panels runs
// past the screen anywhere else, so a panel with something new in it can sit
// out of sight -- a linked panel showing TSK for another one's cross reference,
// a panel just added to show a passage moved from a list (see moveToPanel):
// slide the track to show it whole instead of leaving the result waiting off to
// the side -- onto the panel's start on a phone, like a swipe does, else just
// far enough from whichever side it sticks out. Glides by hand
// (animateTrackScroll): every render puts the track's scroll position back over
// the next two frames (see holdPanelTrackScroll) -- one just done, or one
// landing on the way, the panel's text or its interlinear words arriving --
// which cuts a native smooth scroll short but stands aside for a glide.
function scrollPanelIntoViewIfOffScreen(panelState) {
  const panel = panelElements.get(panelState.id)?.panel;
  if (!panel || panel.hidden || isPanelInSight(panelState)) return;
  const alignStart = phonePortraitLayout.matches || panel.getBoundingClientRect().left < panelTrack.getBoundingClientRect().left;
  const target = alignStart
    ? panelScrollLeft(state.panels.indexOf(panelState))
    : panel.offsetLeft + panel.offsetWidth + (Number.parseFloat(getComputedStyle(panelTrack).paddingRight) || 0) - panelTrack.clientWidth;
  animateTrackScroll(Math.max(0, Math.min(target, panelTrack.scrollWidth - panelTrack.clientWidth)), 280);
}

// The passage a panel's TSK view shows: the one the panel itself is on, unless a
// cross-reference link or a click on a verse of plain text has pointed TSK at
// another (see pointTskAt) -- TSK then shows that one while the panel keeps its
// own book/chapter/verse, selectors and scroll included. Held on the panel, not
// in its TSK pane: a pane that isn't on screen can't be told anything, and one
// that was never opened doesn't exist yet. Not saved with the panel -- like a
// list's scroll it is how the reader got around, so a reload starts TSK on the
// panel's own passage again. Let go of when the panel itself moves (see
// goToPassage), which hands TSK back to the passage it moved to, and when the
// TSK chip goes (see pruneStudyToolInstances).
function tskPassageOf(panelState) {
  return panelState.tskPassage ?? currentPassage(panelState);
}

// Points the TSK views of panelState's link group at a passage -- what following
// a cross reference does (from a TSK pane's own list, or from a linked STR pane's
// Englishman's row, see openCrossReferencesFromPanel) and what a click on a verse
// of plain text does. Only TSK moves: no panel changes the passage it is on, so
// the selectors, history and scroll of this panel and of every linked one stay as
// they were. Every panel of the group with the TSK chip takes it, on TSK right now
// or not -- a panel on plain text or STR shows it from the moment its chip is
// pressed -- and a pane that is on screen redraws for it.
function pointTskAt(panelState, passage) {
  const picked = normalizePassage(passage.book, passage.chapter, passage.verse);
  const group = [panelState, ...linkGroupPartners(panelState)].filter((member) => member.enabledTranslations.includes("TSK"));
  for (const member of group) member.tskPassage = picked;
  return Promise.all(group.map((member) => syncTskPane(member)));
}

// Brings a TSK pane that is on screen to the passage its panel points it at (see
// tskPassageOf). A pane that is not (the panel shows something else, or is still
// loading a chapter) is left alone: renderPanelBody does it the moment the pane is
// mounted.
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

// ---- TSK (mirrors #tsk-dialog exactly) ----
function createEmbeddedTskTool(panelState) {
  const element = document.createElement("div");
  element.className = studyToolPaneBaseClass("TSK");

  const shell = document.createElement("div");
  shell.className = "lookup-shell tsk-dialog-shell";
  element.append(shell);

  // Embedded, this pane has no history or book/chapter/verse navigation of
  // its own -- it shows whatever passage its panel points it at (see
  // tskPassageOf and goToVerse's call site in renderPanelBody): the one the
  // panel's own selector sits on, until a cross-reference link or a verse
  // click points it at another without moving the panel (see pointTskAt).
  // The KJV and 개역개정 text above
  // the results starts the pane, right under the panel's own top bar; below
  // it sits the fold bar that hides it (see appendTskVerseFoldBar), whose
  // choice is held here -- this pane's own, like the STR pane's -- so a
  // verse change, which redraws the text, leaves it as it was.
  const verseSection = document.createElement("div");
  verseSection.className = "tsk-verse-section";
  const verseText = document.createElement("div");
  verseText.className = "tsk-verse-text";
  verseSection.append(verseText);
  appendTskVerseFoldBar(verseSection, { collapsed: false });
  const body = document.createElement("div");
  body.className = "lookup-body";

  shell.append(verseSection, body);

  // No picker of its own (see embeddedDefaultTranslations) -- the cross-
  // reference list's own versions always mirror whatever plain-language
  // translations this same panel currently has enabled, read fresh on
  // every render rather than a value this pane could set itself.
  const currentTranslationOrder = () => embeddedDefaultTranslations(panelState);
  const start = tskPassageOf(panelState);
  const viewState = { book: start.book, chapter: start.chapter, verse: start.verse, data: null, anchors: [] };
  // Whatever passage this panel already happened to be on when TSK first
  // turned on for it (its own starting viewState above) is a silent
  // default, same idea as the STR pane's own H0001 fallback -- it's not a
  // real lookup, so the first goToVerse call below (which is really just
  // syncing to that same starting passage) doesn't join the shared
  // tskHistory. Set true right after that starting load, before any real
  // navigation could reach goToVerse.
  let hasNavigated = false;

  const renderVerseText = () => {
    verseText.replaceChildren();
    const verseEntry = viewState.data?.v.find(([v]) => v === viewState.verse);
    appendTskVerseLines(verseText, verseEntry ? verseEntry[1] : {}, viewState.anchors);
  };

  // Returns { item, fill }, like buildTskResultRow: the row is built bare and
  // fill(chapterData) draws its verse text once the chapter has loaded.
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
      // This panel's own bold/italic/underline/text-color/hidden picks, read
      // live -- the "..." popup's picks already refresh this pane (see
      // applyChipModeChange's refreshTskCrossColumnTranslations call).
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
    // Matches the standalone TSK/concordance dialogs' own move icon exactly
    // (see openTskResult/openConcordanceResult) -- this used to jump this
    // panel (and, if linked, every partner sharing its verse) straight to
    // the reference instead, with no chance to send it somewhere else.
    // There's no dialog of this tool's own to close first: it's embedded
    // directly in the panel, which stays exactly as it is underneath the
    // move-picking overlay every panel already gets.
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
      // Read live, like the lines above: this pane's versions are the
      // panel's own, so whatever the panel has hidden opens faded there too.
      await openCopyDialogForVerse(bookId, chapter, verse, translationOrder, panelHiddenTranslations(panelState));
    });
    const linkButton = document.createElement("button");
    linkButton.type = "button";
    linkButton.className = "button button-secondary icon-only-button search-result-action";
    say(linkButton, "aria-label", "Cross references for {}", [bookId, chapter, verse]);
    setRowIconButtonContent(linkButton, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>`);
    linkButton.addEventListener("click", async (event) => {
      event.stopPropagation();
      // Drilling into a different reference's own cross references changes
      // only what this pane shows (see pointTskAt): the panel keeps the
      // book/chapter/verse its selectors say, and so do the panels linked
      // to it -- the TSK views of the group, this one included, are what
      // go to the reference.
      await pointTskAt(panelState, { book: bookId, chapter, verse });
    });
    actions.append(viewButton, copyButton, linkButton);
    reference.append(actions);

    item.append(content);
    return { item, fill };
  }

  // The list currently in this pane, if any: its hydrator is stopped when the
  // list is rebuilt (another verse, a different set of versions).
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
    // Read once per render pass so every row this pass shows the same
    // version set, rather than re-reading (and risking a mid-render
    // change) once per row.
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
    // The rows are built bare and each fills in as it nears the screen (see
    // createLazyRowHydrator and renderTskReferenceList).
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

  // Bumped by every load, so one that finds a newer load started while it waited
  // for its chapter gives up there instead of drawing over it -- a reference
  // followed right after another one, with the earlier one's chapter arriving last.
  let loadSerial = 0;
  // The passage last asked for (see goToVerse). viewState.verse can differ from
  // it: a verse number past the chapter's last is held to that last verse once the
  // chapter has been read. Reset when a draw is given up because the pane is not
  // on screen, so the call that follows draws it.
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

  // Called every render (see renderPanelBody) with the passage this panel
  // points TSK at (see tskPassageOf), and whenever a cross-reference link or a
  // verse click points it somewhere else (see pointTskAt) -- a no-op once
  // already showing it, so the common case (nothing navigated, just some
  // unrelated re-render) never re-fetches or re-records. Compared against the
  // passage asked for, not viewState: a reference past the end of its chapter
  // would otherwise be redrawn by every render. Every *genuine* move (see
  // hasNavigated above) joins the shared tskHistory the standalone popup's own
  // history arrows page through too, whichever panel or the popup itself it
  // happened in.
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
    // Called whenever this panel's own enabled translations change (see
    // refreshTskCrossColumnTranslations) -- this pane's cross-reference
    // list has no other way to notice, since it isn't the one whose picker
    // just changed.
    refreshTranslations: () => renderReferenceList(),
  };
}

// Gives each panel's own STR nav row (see .panel-strongs-selectors in
// index.html, and its call site in createPanelElement) the same lang-
// picker/number-field/transliteration-search behavior as the standalone
// #strongs-dialog's own nav below -- but entirely independent of it (its
// own lang selection, its own typed-but-not-yet-searched field state),
// since more than one panel can show STR at once. History, though, is
// NOT independent: back/forward here page through the exact same shared
// strongsHistory the standalone dialog's own arrows do (see
// registerStrongsHistoryButtons), so a lookup in one shows up in every
// other panel's and the dialog's own history alike. The embedded STR pane
// itself (see createEmbeddedStrongsTool's showEntry) calls notifyWordShown
// on every word it renders, however it got there (a search here, this
// nav's own history buttons, or a Strong's-linked field inside the pane),
// which is what keeps these fields in sync with it and (unless silent)
// records it into that shared history.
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

  // Always the dialog's own shorter mobile-width text (see
  // .panel-strongs-selectors .strongs-nav-number-wrap in styles.css) --
  // a panel can be much narrower than a full dialog even on desktop, so
  // this never checks mobileLayout the way the dialog's own placeholder
  // does.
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

  // Keeps all three nav fields in lockstep with whatever word is now shown
  // (a search, a history step, or a click on an interlinear word block) --
  // previously left the transliteration field showing the *previous*
  // word's spelling, since only the number field was ever touched here.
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

  // Same idea as the standalone dialog's own positionStrongsSuggestions:
  // on mobile, widen the dropdown out to the whole nav row's own bounds
  // instead of the (much narrower) transliteration field alone. On
  // desktop, there's no reason the dropdown's own left edge has to line
  // up with the field's -- each row needs real room for a Strong's code,
  // the original word, AND a transliteration together, so this uses the
  // full width available inside THIS panel (from its own left edge to
  // its own right edge, margin aside), shifting the dropdown's left edge
  // out past the field's own if that's what it takes, rather than only
  // ever growing rightward from the field. min-width is overridden
  // inline so the CSS floor (see .panel-strongs-nav-suggestions) can't
  // win back out over this clamp.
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
  // Same reasoning as the suggestion options' own mousedown guard below --
  // without it, the mousedown's default focus-shift blurs the input first,
  // which can restore englishCommitted out from under this click before it
  // ever runs.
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

  // Either field alone is enough to search: the code field wins if it's
  // filled in, otherwise an exact transliteration match (in the currently
  // selected language) is looked up.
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

  // Pages through the shared strongsHistory -- see registerStrongsHistoryButtons
  // -- and always renders the result into *this* panel's own STR pane,
  // whichever panel or dialog a given entry was originally looked up in.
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
    // silent: true for a pane's own initial "nothing clicked yet" default
    // (see createEmbeddedStrongsTool) -- the fields still sync to it, but
    // it's not a real lookup, so it doesn't join the shared history.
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

// ---- Strong's (mirrors #strongs-dialog exactly) ----
function createEmbeddedStrongsTool(panelState) {
  const element = document.createElement("div");
  element.className = studyToolPaneBaseClass("STR");

  const shell = document.createElement("div");
  shell.className = "lookup-shell word-dictionary-shell";
  element.append(shell);

  // Embedded, this pane has no title of its own -- the panel's own top bar
  // (see .panel-strongs-selectors, wired up by createPanelStrongsNav in
  // createPanelElement) takes over that job while this is active, so
  // Bible Hub is the first thing in the shell, sitting in the Original
  // Word field's own row (see appendOriginalWordField, in showEntry below)
  // rather than beside a title that doesn't exist here.
  const biblehubLink = document.createElement("a");
  biblehubLink.className = "biblehub-link";
  biblehubLink.target = "_blank";
  biblehubLink.rel = "noopener noreferrer";
  biblehubLink.setAttribute("aria-label", "View on Bible Hub");
  biblehubLink.hidden = true;
  biblehubLink.innerHTML = `<span class="biblehub-link-label">Bible Hub</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><path d="M15 3h6v6"></path><path d="M10 14 21 3"></path></svg>`;

  // Split from the modal's own single scrolling .lookup-body (fields and
  // concordance together, see #strongs-dialog-body) into its own fixed row
  // plus a lookup-body that holds (and scrolls) only the concordance below
  // it -- embedded, the dictionary fields staying in place while only the
  // (often much longer) Englishman's Concordance list scrolls reads better
  // in a narrow column than the whole thing scrolling as one unit.
  const fieldsSlot = document.createElement("div");
  fieldsSlot.className = "word-dictionary-slot";
  const body = document.createElement("div");
  body.className = "lookup-body";

  shell.append(fieldsSlot, body);

  let currentWord = null;
  // Whether this pane's Strong's fields are folded away (see
  // buildStrongsSection) -- held here, outside the fields every lookup
  // rebuilds, so it carries over to the next word looked up in this pane.
  const details = { collapsed: false };

  const goToCode = (code) => {
    showEntry({ strongs: code, original: code, lang: code.startsWith("H") ? "he" : "grc" });
  };

  async function showEntry(word, { silent = false } = {}) {
    currentWord = word;
    // Keeps the panel's own nav row (lang picker, number/transliteration
    // fields) in sync with whatever word just rendered, however it got
    // here -- a nav search, its own history buttons, a word clicked in
    // this panel's own text, or one of the Strong's-linked fields below
    // (goToCode) -- and (unless silent) records it into the shared
    // strongsHistory those history buttons page through.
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
    // Only an entry (or the fallback built from the interlinear's own tagging)
    // has anything worth folding; "No dictionary entry found." doesn't.
    fieldsSlot.replaceChildren(buildStrongsSection(fields, entry || word.gloss || word.transliteration ? details : null));
    await renderConcordanceSection(panelState, word, concordance, body, () => element.isConnected && currentWord === word, true);
  }

  // No word clicked yet defaults to Strong's Hebrew #1 rather than an empty
  // prompt, since this pane shows itself the instant STR is picked (see
  // setupDialogTranslationControl's own onToggle), before there's
  // necessarily been any click to show yet -- that fallback default is
  // silent (not a real lookup), but a word already selected before STR
  // was ever turned on is a real one, same as any later click.
  showEntry(panelState.selectedWord ?? { strongs: "H0001", original: "H0001", lang: "he" }, {
    silent: !panelState.selectedWord,
  });

  return {
    element,
    destroy: () => {},
    showWord: (word) => showEntry(word),
    // Lets a freshly added panel that inherits an already-active STR from
    // the source panel (see addPanel) pick up wherever that one currently
    // is, instead of always restarting cold at the H0001 fallback above.
    getWord: () => currentWord,
  };
}

// One verse's row: its number (a bookmark ribbon when bookmarked, which then
// opens the bookmark popup instead), its note icon, and a line per version
// shown; a click on the row selects the verse (see selectVerse). `source` is
// the chapter the verse belongs to -- the panel's own, or one a page runs on
// into (see pageChapterSource) -- and a page's row says which (data-chapter),
// since two chapters' verse 3 can then share the panel.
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
  // On a page, a chapter's first verse shows the chapter's number in place of
  // its own, in the prose's chapter-number type, sized to keep clear of the
  // version names (see .verse-number--chapter) -- the page has no row of its
  // own for it. (The scrolling rows are one chapter each, its number in the
  // selectors.)
  if (source.paged && Number(source.data.v[0]?.[0]) === Number(verseNumber)) {
    number.classList.add("verse-number--chapter");
    number.style.setProperty("--chapter-digits", String(String(chapter).length));
    // The digits in a span of their own: the cell keeps the text's size and
    // line, so the digits can be set in the middle of that line exactly.
    const digits = document.createElement("span");
    digits.className = "verse-number-chapter-digits";
    digits.textContent = String(chapter);
    number.append(digits);
  } else {
    number.textContent = String(verseNumber);
  }
  // Own click, not the verse-group's -- opens the remove popup instead
  // of also toggling this verse into/out of copy-selection (see
  // mark.addEventListener in buildTranslationLinesInto for the same reasoning
  // on highlighted text). Checked at click time (not capped to whichever
  // verses were bookmarked when this listener was attached) since the class
  // is set fresh on every render, including the one right after a toggle --
  // and a plain, unbookmarked number falls through to the group's own click
  // as normal.
  number.addEventListener("click", (event) => {
    if (!number.classList.contains("verse-number--bookmarked")) return;
    event.stopPropagation();
    showBookmarkManagePopup(number, book, chapter, verseNumber);
  });
  group.append(number);

  // Placed here only as a pending candidate -- .verse-note-icon--below
  // vs .verse-note-icon--inline (see finalizeVerseNoteIconPlacement)
  // depends on this verse's own rendered height, which isn't known
  // until the row is actually in the document.
  const noteText = state.notes[noteKey(book, chapter, verseNumber)];
  if (noteText) {
    const noteIcon = buildVerseNoteIcon(book, chapter, verseNumber, noteText);
    noteIcon.classList.add("verse-note-icon--pending");
    group.append(noteIcon);
  }

  group.addEventListener("click", () => {
    // With verse selection off (see toggleVerseSelection) a press on the row
    // does nothing -- no selection, and TSK left on what it shows.
    if (!verseSelectionOn(panelState)) return;
    selectVerse(panelState, verseNumber, chapter);
    // Live: if TSK is enabled here (even dimmed, showing plain text
    // instead) or in a linked panel (see linkGroupPartners), it takes
    // this verse as the one whose cross references it shows, without
    // waiting for the verse-actions bar's own cross-references button.
    // Only what TSK shows changes (see pointTskAt): no panel moves, so
    // this one keeps the book/chapter/verse its selectors say, and so does
    // every linked partner -- a clicked verse is not a navigation. Nor does
    // the click switch a panel over to TSK -- only its chip does that, and
    // shows this verse then. That holds for every panel, whatever chips it
    // has and whether or not it is linked to the one clicked.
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

// ---- Page mode (the settings popup's open-book icon) ------------------------
// The panel shows one page at a time instead of a scrolling chapter: its text
// down to the last line that fits its height at the current font size,
// starting from the verse its selectors are on -- the panel never scrolls. A
// verse that runs past a column's foot is cut there between two of its lines
// (see verseRowCuts), and the rest of it goes on at the top of the next
// column, or of the next page, without its number again.
// The chevrons that step chapters (.chapter-jump) turn the page instead -- and,
// full screen with verse selection off, so does a press on the page's left or
// right third (see pressTurnsPanel); so do the arrow keys. A page is one
// column, or two side by side (pageMode 1 or 2) -- the right one going on from
// where the left one ends. A page runs on from one chapter into the next; a
// chapter's first verse shows the chapter's number in place of its own, in the
// prose's chapter-number type (see buildVerseGroup) -- gone with the verse
// numbers while the numbers icon has them hidden. A page never runs past the
// end of a book, so every book starts a page of its own at 1:1. A page is held
// by where it starts -- panelState.chapter/verse, which the selectors show, and
// how far down that verse's row (pageOffset, see flowPageTop) -- and, once it
// was turned to backwards, by where it ends too (pageEnd: the position right
// after it), so turning back and then forward lands on the very same page. A
// page is only ever shown whole: one still missing a chapter it reaches into
// (or that chapter's original-language words) leaves the page before it on
// screen until everything has come in (see renderPage), and the chapters a
// page is likely to need are fetched before it is laid out (see
// preparePageData).
// Turning a page is a move of the panel like any other: the selectors show the
// new page's first verse, the TSK view's own passage is let go of, and the page
// goes into the history as a stop of its own, so back and forward step through
// the pages turned (see goToPassage).

// Verses built and measured at a time: a page stops building once it is full,
// rather than building a whole long chapter for the few verses that fit.
const PAGE_BUILD_BATCH = 8;

// Two page columns need at least this much room each, plus the gutter between
// them (the column gap of .page-spread--two in styles.css) -- a narrower panel
// has its two-column icon disabled, and one set to two columns shows one until
// it is widened again. A phone in portrait never offers two.
const PAGE_COLUMN_MIN_WIDTH = 300;
const PAGE_COLUMN_GAP = 25;

// Only excluded while linked, as verse division off is (see flowModeEligible):
// a linked group scrolls as one, its rows evened out across its panels, which a
// page laid out for one panel's height has no way to follow.
function pageModeEligible(panelState) {
  return panelState.linkGroupId == null;
}

// Whether the panel is showing pages right now: page mode on, and text to show
// (a study tool's pane replaces it, and a panel with no version showing has
// none, see panelShowsNoText) -- verse rows, or prose with verse division off
// (see renderFlowPage).
function isPaging(panelState) {
  return Boolean(panelState.pageMode) && pageModeEligible(panelState) && !panelState.activeStudyTool
    && !panelShowsNoText(panelState);
}

function twoPageColumnsFit(panelState) {
  if (phonePortraitLayout.matches) return false;
  const elements = panelElements.get(panelState.id);
  return Boolean(elements) && elements.panel.clientWidth >= PAGE_COLUMN_MIN_WIDTH * 2 + PAGE_COLUMN_GAP;
}

// How many columns a page has right now: two when the panel is set to two and
// has the room, one otherwise.
function pageColumnsOf(panelState) {
  return panelState.pageMode === 2 && twoPageColumnsFit(panelState) ? 2 : 1;
}

// The page option: the text scrolling, or pages, the one shown lit -- scrolling
// while page mode is off, and while the panel is linked, both faded then. Per
// explicit request pages are one book: blank while the text scrolls, the one of
// the page's columns while there are pages. Pressed, it gives way to the books
// of one column and of two to pick from (choosingPageColumns, see pickPageMode),
// and the one picked is left alone again. A panel too narrow for two columns
// has two faded there, and shows the book of one column though set to two; a
// phone held upright only ever has one, and nothing to pick.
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
  // A book standing alone opens the pick between the two.
  for (const button of [elements.pageModeBook, elements.pageModeOne, elements.pageModeTwo]) {
    if (canChoose && !choosing) button.setAttribute("aria-expanded", "false");
    else button.removeAttribute("aria-expanded");
  }
}

// The page option pressed: page mode off (0), or a book. One standing alone
// opens the pick between one column and two (see updatePageModeControls) and
// changes nothing yet -- but on a phone held upright, where it is one column
// right away. One of the two picked turns page mode on with that many columns
// (see setPageMode). The pick already lit changes nothing but that -- the page
// laid out afresh from its first verse might not be the page shown.
function pickPageMode(panelState, mode) {
  if (!pageModeEligible(panelState)) return;
  const elements = panelElements.get(panelState.id);
  const focused = document.activeElement;
  const shown = panelState.pageMode ? pageColumnsOf(panelState) : 0;
  elements.choosingPageColumns = mode > 0 && !elements.choosingPageColumns && !phonePortraitLayout.matches;
  if (elements.choosingPageColumns || shown === mode) updatePageModeControls(panelState);
  else setPageMode(panelState, mode);
  // The keyboard's place moves on from a book that has given way to others.
  if (focused?.hidden && elements.moreMenu.contains(focused)) {
    const { pageModeOne, pageModeTwo } = elements;
    (pageModeTwo.classList.contains("selected") ? pageModeTwo : pageModeOne).focus({ preventScroll: true });
  }
}

// Puts the panel on the verse the reader is at in the scrolling text, as the
// text gives way to another view of it (verse division on or off, page mode
// on): the verse whose row is at the top -- in the prose, which shows the
// whole book, the first verse starting on its top line, in whichever chapter
// (see adoptFlowTop), unless the prose is still on the verse the panel was
// sent to.
function settleTopVerse(panelState) {
  if (isFlowing(panelState)) {
    if (!flowStillWherePut(panelState)) adoptFlowTop(panelState);
    return;
  }
  const top = topVisibleVerse(panelState);
  if (top != null) panelState.verse = top;
}

// The first verse whose row shows more than a sliver at the top of the
// scrolling chapter -- where the reader is. In prose, the first verse with a
// line there.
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

// Page mode off (0), or on with one or two columns. Turned on, the first page
// opens on the verse the reader had scrolled to, which the selectors then show
// (one just picked from them is that verse already); turned off, the page's
// first verse goes to the top of the scrolling chapter. Switching between one
// and two columns keeps the page's first verse.
async function setPageMode(panelState, mode) {
  if (!pageModeEligible(panelState)) return;
  const wasOn = Boolean(panelState.pageMode);
  const turningOn = !wasOn && mode > 0;
  const turningOff = wasOn && mode === 0;
  if (turningOn && !panelState.activeStudyTool) settleTopVerse(panelState);
  // A page can start inside a verse (see flowPageTop); one opened here starts
  // at the verse's start.
  if (turningOn) panelState.pageOffset = 0;
  panelState.pageMode = mode;
  resetPageRun(panelState);
  // A selection or a picked word belongs to rows about to be built afresh --
  // on a page, maybe from another chapter too (see selectedVerseRefs).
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
    // Another press came in while that was being fetched: it renders.
    if (panelState.pageMode !== mode) return;
  }
  renderPanelBody(panelState);
  if (turningOn) syncPageHistory(panelState);
}

// Lets go of what holds the current page beyond its first verse -- its set
// last verse, and the trail of pages turned (see turnPage) -- so the page is
// laid out afresh from that verse: for page mode's turning on, off or to
// another number of columns, and for a new text size or panel size, which
// every page so far was laid out for.
function resetPageRun(panelState) {
  panelState.pageEnd = null;
  panelState.pageBackward = false;
  panelState.pageMustReach = false;
  panelState.pageTrail = null;
}

// Changes when the text box's size does; a page laid out at another size is
// laid out again (see the page ResizeObserver in createPanelElement).
function pageBoxSize(content) {
  return `${content.clientWidth}x${content.clientHeight}`;
}

// Lays the page out again on the next frame -- once, however many causes ask.
function schedulePageRender(panelState) {
  if (panelState.pageRenderScheduled) return;
  panelState.pageRenderScheduled = true;
  requestAnimationFrame(() => {
    panelState.pageRenderScheduled = false;
    if (isPaging(panelState) && panelElements.has(panelState.id)) renderPanelBody(panelState);
  });
}

// The HEB/GRK/LXX chips whose words a page shows (a hidden or faded one shows
// none, see buildTranslationLinesInto).
function pageOriginalLanguageIds(panelState) {
  return panelState.enabledTranslations.filter((id) => (
    ORIGINAL_LANGUAGE_IDS.includes(id)
    && !(panelState.originalLanguageHidden && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(id))
    && !panelState.dimmedTranslations.includes(id)
  ));
}

// Fetches what a page starting (direction 1) or ending (direction -1) in
// `chapter` of `book` will most likely need -- that chapter and the two after
// it (or before it) in the book, with the words of every original-language
// chip the page shows (HEB or GRK as that book's testament has it, see
// syncOriginalLanguageForTestament) -- so the page lays out at once, all its
// chapters together. Never rejects: whatever didn't come in is fetched again
// when the page asks for it (see pageChapterSource). With a `count` of 1, just
// that chapter: what a swipe while scrolling is about to turn to (see
// prefetchPanelTurn).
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

// Fetches what a page is missing (once per key at a time) and lays the page
// out again when it is in -- if the panel is still paging the same book. A
// fetch that fails is not retried by the page itself: the page just ends where
// that chapter would have begun, until the panel moves (see goToPassage).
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

// What a page needs from one chapter of the panel's book: its verses, and the
// words of every original-language chip it shows -- or null while any of that
// is still on its way (a chapter's verses only ever being laid out whole: the
// words arriving later would make its rows taller, and the page too long), or
// { unavailable } for a chapter that couldn't be fetched (the page ends there).
function pageChapterSource(panelState, chapter) {
  const { book } = panelState;
  const key = `${book}:${chapter}`;
  const own = chapter === panelState.chapter;
  // What the page showed of this chapter last time, should the shared caches
  // have let it go since (they keep only the last 40 chapters fetched, and a
  // list window can fetch many) -- so laying the same page out again never
  // has to wait for a fetch.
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
    // The panel's own chapter is already on its way (see ensureInterlinearData,
    // which renders the panel again when it is in).
    if (!entry?.loading) requestPageData(panelState, `${id}:${key}`, () => getInterlinearChapter(book, chapter, id));
    return null;
  }
  return { chapter, data, maps, paged: true, tokensFor: (id, verse) => maps[id]?.get(verse) ?? null };
}

// Notes what a page laid out from one chapter (see pageChapterSource's `kept`,
// and panelChapterData, which the copy, highlight and note windows read).
function keepPageSource(panelState, source) {
  panelState.pageSources.set(`${panelState.book}:${source.chapter}`, { data: source.data, maps: source.maps });
}

// Where a page's text is measured from and down to: the top of the text box,
// and its bottom less its bottom padding -- the strip the floating chevrons and
// the verse-actions bar sit in, so a page never ends under them.
function pageMetrics(content) {
  const style = getComputedStyle(content);
  return {
    top: content.getBoundingClientRect().top + content.clientTop,
    limit: content.clientHeight - (Number.parseFloat(style.paddingBottom) || 0),
  };
}

// A page's frame, put into the text box in place of whatever was there: one
// column, or two with a gutter between them, as tall as the page's room.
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

// The passage right after the last verse of `chapter` -- the next chapter's
// first verse, or the next book's 1:1 at a book's end (null after Revelation).
function passageAfterChapter(book, chapter) {
  if (chapter < manifest.books[book].chapters) return { book, chapter: chapter + 1, verse: 1 };
  if (book < manifest.books.length - 1) return { book: book + 1, chapter: 1, verse: 1 };
  return null;
}

// Where a verse row may be cut at a column's foot, the rest of it going on at
// the top of the next column or page: between two of its lines -- of a
// version's text, or of HEB/GRK's word blocks -- and never through one, nor
// through a version's name or the note icon under the number. The number
// stands on the first line, and a bookmark's ribbon is cut with the row; a
// note icon the cut comes above goes on with the rest of the verse, beside
// its first lines there. Each cut is two offsets from the row's top: `at`,
// where the rest goes on -- the top of a line (never of its first: nothing of
// the row would be left over it), the row's own top or its foot -- and `end`,
// where the column ending there stops showing the row: the foot of the line
// before. That is `at` itself where the lines touch; between two versions, or
// at the row's foot, it is the foot of the last line over the room there (see
// .translation-line + .translation-line and .verse-group's padding), which
// is shown neither at the column's foot nor at the next one's top. At the row's
// top, `end` is 0: what is over it is the row before's. In order, the row's
// top and foot included. A version's lines are as tall as its line-height
// each (see .translation-text), so they are found from it rather than from
// the glyphs.
function verseRowCuts(row) {
  const box = row.getBoundingClientRect();
  // What a cut never goes through, and where the lines start.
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
  // A row of word blocks wraps as a flex row does: each of its lines is the
  // blocks sharing a top.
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

// Where a column ending at the place `at` down a verse row (see verseRowCuts)
// stops showing it: the foot of its line before.
function rowCutEnd(row, at) {
  return verseRowCuts(row).find((cut) => Math.abs(cut.at - at) < 0.5)?.end ?? at;
}

// What a verse row was laid out as when a place inside it was taken (see
// pageRowStart): its width and height, which a new text size, another column
// width or a version shown or hidden since all change.
function verseRowBasis(row) {
  const rect = row.getBoundingClientRect();
  return `${Math.round(rect.width * 64)}x${Math.round(rect.height * 64)}`;
}

// The place in a verse row nearest `offset` px down it that a page can start
// or end at (see verseRowCuts): the start of the line found there.
function snapRowOffset(row, offset) {
  if (!(offset > 0)) return 0;
  const height = row.getBoundingClientRect().height;
  return verseRowCuts(row).filter((cut) => cut.at <= offset + 0.5 && cut.at < height - 0.5).at(-1)?.at ?? 0;
}

// How far into its first verse a page starts, once that verse's row is laid
// out: as far as the panel's page was set to start (pageOffset), if the row is
// still as it was when that was taken (pageOffsetBasis) -- otherwise, its
// lines having moved, at the verse's start, so nothing of it goes unseen.
function pageRowStart(row, offset, basis) {
  if (!(offset > 0) || verseRowBasis(row) !== basis) return 0;
  return snapRowOffset(row, offset);
}

// A verse row going on from the column or page before shows from `from` px
// down: its lines above that are pulled up out of sight past the column's top
// (see .page-column), and its number and ribbon, shown with its first line,
// aren't shown again (see .verse-group--continued).
function showPageRowFrom(piece) {
  piece.el.classList.toggle("verse-group--continued", piece.from > 0);
  piece.el.style.marginTop = piece.from > 0 ? `${-piece.from}px` : "";
}

// Where a piece of a page starts, as a position (see flowPosition) -- inside
// its verse, with what its row was laid out as then (see verseRowBasis).
function pagePiecePosition(layout, piece) {
  const position = flowPosition(layout.book, piece.chapter, piece.verse, piece.from);
  if (piece.from > 0) position.basis = piece.basis;
  return position;
}

// Puts a batch of pieces (verse rows, in reading order) at the end of the page:
// into the column being filled, and on into the next column once it is full --
// the row reaching past its foot cut after its last line that fits (see
// verseRowCuts), the column ending there, and the rest of the row going on at
// the top of the next column, or of the next page. A row whose lines all fit,
// only the room under them running past the foot, ends the column. Returns
// where the next page starts once this one has no room left, or null while
// there's room. A piece may end before its row does (`to`), the page set to
// end there (see pageEnd). A line taller than the whole page still starts it,
// the page then scrolling (see .page-overflowing).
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
      // The page's first verse: from where the page was set to start in it.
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
      // Everything fit -- a page set to end inside its last verse ends there.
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
    // All of it the page has room for, but for the room under its last line.
    const whole = cuts.find((item) => Math.abs(item.at - end) < 0.5) ?? { at: end, end };
    const inside = cuts.filter((item) => item.at > piece.from + 0.5 && item.at < end - 0.5);
    let cut = rect.top + whole.end <= foot + 0.5 ? whole : inside.filter((item) => rect.top + item.end <= foot + 0.5).at(-1);
    if (cut == null && at === 0 && layout.index === 0) {
      cut = inside[0] ?? whole;
      layout.overflowing = true;
    }
    let left;
    if (cut == null) {
      // Not one more line of it fits: the row goes on whole.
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
    // The column is full; what's left goes on at the top of the next one.
    layout.index += 1;
    if (!left.length) return null;
    moving = left;
  }
}

// A page from where it starts down: chapter after chapter of the book, a few
// verses at a time, column after column, until it is full, it reaches where it
// was set to end (pageEnd), or the book ends. Returns the pieces placed, where
// the next page starts, and how far into its first verse this one really
// starts (see pageRowStart).
function buildPageForward(panelState, content, enabled, metrics, columnCount) {
  const { book } = panelState;
  const lastChapter = manifest.books[book].chapters;
  const top = flowPageTop(panelState);
  let chapter = top.chapter;
  let fromVerse = top.verse;
  // An end at or before the start can't be meant (nothing sets one, but a
  // page with nothing on it would have nowhere to turn to).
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
        // The page is full: the next one starts with this verse.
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
        // The page is set to end inside this verse.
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
    // The whole rest of the chapter fit: the page ends with the book, with the
    // chapter if that is where it was set to end or it is full, and runs on
    // into the next chapter otherwise.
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

// Where the page that ends at pageEnd (set by turning back -- see turnPage)
// starts, holding as much before it as fits: the verses back from there,
// chapter by chapter toward the book's start, are laid out a few at a time in
// one column of the page's width until there's more than the page holds; then
// the columns are filled from the last one back to the first, each starting
// as high up as it can and still end where the one after it starts -- at a
// verse's start or between two of its lines (see verseRowCuts) -- and the
// first column's start is where the page starts. The page itself is then laid
// out forward from there (see renderPage), which fits all of it -- filling
// columns forward takes in at least as much. Returns { pending } while a
// chapter it needs is still on its way.
function findPageTopBackward(panelState, content, enabled, metrics, columnCount) {
  const { book } = panelState;
  const end = panelState.pageEnd;
  // Measured in the first column of a frame like the page's own, so a verse
  // wraps there exactly as it will on the page.
  const [column] = buildPageSpread(content, columnCount, metrics);
  const capacity = metrics.limit * columnCount;
  let pieces = [];
  let chapter = Number.isFinite(end.chapter) ? end.chapter : manifest.books[book].chapters;
  let full = false;
  // How far into the last verse measured the page ends, when it ends inside it,
  // and how far down it its text then ends: the foot of the last line the page
  // shows of it (see verseRowCuts).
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
  // The places a column can start at in a row (see verseRowCuts), from the
  // column's top, each with where the column before it then stops showing the
  // text: the foot of the line before -- at the row's top, of the row before's
  // last line.
  const cutsOf = (index) => {
    const row = rows[index];
    row.cuts ??= verseRowCuts(row.piece.el).map((cut) => ({
      at: row.top + cut.at,
      end: cut.at > 0.5 || index === 0 ? row.top + cut.end : cutsOf(index - 1).at(-1).end,
    }));
    return row.cuts;
  };
  const first = rows[0].top;
  // Where the column being filled stops -- the next one, or the page after,
  // going on from there -- and where its text ends, over that.
  let stop = endOffset != null ? rows.at(-1).top + endOffset : rows.at(-1).bottom;
  let columnFoot = foot() - columnTop;
  let top = first;
  for (let filled = 0; filled < columnCount; filled += 1) {
    const want = columnFoot - metrics.limit;
    // All that's left fits this column.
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
    // Not one line fits a column here: the line right before where the column
    // stops takes a column by itself (the page then scrolls, see placePageBatch).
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
  // The verse the page starts in, and how far into it.
  const row = rows.find((item) => top < item.bottom - 0.5) ?? rows.at(-1);
  const position = flowPosition(book, row.piece.chapter, row.piece.verse);
  if (top - row.top >= 0.5) {
    position.offset = top - row.top;
    position.basis = verseRowBasis(row.piece.el);
  }
  return { top: position };
}

// Makes `top` the page's start -- the panel's passage, which the selectors (and
// the history entry, see syncPageHistory) show, and how far into that verse
// the page starts (see flowPageTop) -- once a page found backwards has settled
// where it starts; it is held by both ends now (see turnPage).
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

// Whether a page laid out forward reached where it was set to end: `next`, the
// next page's start, is that end -- or, for a page set to end with its book,
// in the next book or nowhere.
function pageReaches(panelState, next, end) {
  if (!Number.isFinite(end.chapter)) return !next || next.book !== panelState.book;
  return sameFlowPosition(next, end);
}

// Builds the page into the panel's text box (see the page-mode comment above):
// forward from its first verse -- or, right after turning back, from where the
// page ending at pageEnd starts (see findPageTopBackward). All of it is built
// and measured in place within the one task, so nothing half-done is ever
// painted: a page still missing a chapter puts back what was on screen, and is
// shown whole once the rest has arrived (requestPageData renders it again).
function renderPage(panelState, elements, enabled) {
  const { content } = elements;
  const shown = [...content.childNodes];
  const shownSources = panelState.pageSources;
  // The last render's chapters stay at hand for this one (see
  // pageChapterSource); only the ones this page uses are kept after it.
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
    // A page turned back to from memory (see turnPage) has to run all the way
    // to where the page left starts -- if the text has grown taller since it
    // was last shown, it no longer does, and the page is found backwards from
    // there instead, so nothing between the two pages goes unseen.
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
  // Where the page really starts in its first verse -- there, or at the
  // verse's start if its row is no longer as it was (see pageRowStart).
  panelState.pageOffset = result.top.offset;
  panelState.pageOffsetBasis = result.top.basis;
  panelState.pageInfo = {
    chapters: [...new Set(result.pieces.map((piece) => piece.chapter))],
    next: result.next,
    // Where the page ends, as the trail of pages turned keeps it (see turnPage).
    end: result.next && result.next.book === panelState.book ? result.next : flowBookEnd(panelState.book),
  };
  panelState.pageRenderedSize = pageBoxSize(content);
  panelState.pageSourcesBefore = null;
  prefetchAroundPage(panelState);
}

// Keeps the current history entry on the page's first verse. Every page turned
// is an entry of its own (see goToPassage), put in as the page is turned to --
// a page found backwards settles where it starts only as it is laid out, and
// this puts that start in its entry; run too as page mode turns on, the page
// then opening on the verse the reader had scrolled to. Never inside a
// navigation that records its own entry before that entry is in, which would
// then find itself already recorded.
function syncPageHistory(panelState) {
  ensurePanelHistory(panelState);
  const passage = currentPassage(panelState);
  // The page's start is where its book was last read, too (see lastReadPassage).
  const noted = noteLastRead(passage);
  if (samePassage(panelState.history[panelState.historyIndex], passage)) {
    if (noted) saveState();
    return;
  }
  panelState.history[panelState.historyIndex] = passage;
  saveState();
}

// Fetches the chapters a page turn in either direction is likely to need (see
// preparePageData) -- the next page's chapter and the two after it, and the
// three before this page (the previous book's last ones at a book's start) --
// so the next or previous page lays out at once.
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

// The chevrons in page mode, on verse rows and prose alike. Forward, the next
// page starts where this one's text stopped -- a verse cut at its foot going
// on at its top. Back, the previous page ends right where this one starts: the
// very page shown there before, if this run of pages came through it (see
// pageTrail), and otherwise as much as fits back from there (see
// findPageTopBackward, findFlowPageTop) -- held by that end either way, so
// turning forward again returns here. The trail is two stacks of the pages
// left behind, each kept as where it starts and ends: `back` the ones turned
// forward from, `forward` the ones turned back from, so turning back and forth
// over pages already seen shows them again exactly as they were. Any other
// move of the panel, a new text size or panel size, or page mode's turning on
// or off, starts a fresh trail.
function pageTrailOf(panelState) {
  panelState.pageTrail ??= { back: [], forward: [] };
  return panelState.pageTrail;
}

async function turnPage(panelState, direction) {
  // A page still waiting for a chapter (see renderPage) has no end or next
  // page of its own yet to turn from.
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
    // A page turned back from before comes back as it was, its end and all.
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
  // Found back from `end` once the chapter it ends in is in (see renderPage,
  // renderFlowPage).
  const chapter = Number.isFinite(end.chapter) ? end.chapter : manifest.books[end.book].chapters;
  const verse = Number.isFinite(end.chapter) ? end.verse : 1;
  await goToPassage(panelState, { book: end.book, chapter, verse }, { record: true, page: { end, backward: true } });
}

function renderPanelBody(panelState) {
  const elements = panelElements.get(panelState.id);
  if (!elements || !panelState.data) return;
  // Rebuilding this panel's own content below (elements.content.innerHTML
  // = "" / .replaceChildren(fragment) further down) is the same class of
  // DOM churn as renderTranslationChipList's own -- some browsers/machines
  // nudge the shared outer panel-track's own horizontal scroll position as
  // an invisible side effect of it. This is the one place that actually
  // reaches every caller (a direct chip click already has its own guard
  // one level up, but a cross-reference link, a linked partner's own TSK
  // activation, or an interlinear word click all call this directly
  // without going through that guard at all) -- guarding here once covers
  // all of them instead of needing the same guard repeated at each call
  // site (see holdPanelTrackScroll).
  const restoreScrollLeft = holdPanelTrackScroll();
  // A study tool's own cached instance (see getStudyToolInstance) outlives
  // deactivation so its history/typed input/current word are all still
  // there if it's reactivated later -- pruneStudyToolInstances only drops
  // one once its own chip isn't even enabled anymore.
  // Verse division only ever needs forcing back on here for the linked case --
  // flowModeEligible's only gate -- with the divided view's chips back too.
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

  // Linking ends page mode the same way (see pageModeEligible).
  if (panelState.pageMode && !pageModeEligible(panelState)) panelState.pageMode = 0;
  updateVerseDivisionControls(panelState);
  updatePageModeControls(panelState);
  // The link-mode toggle's own disabled state also depends on verse division
  // and page mode (see updateLinkModeControls) -- re-synced here alongside
  // their own icons so every render (not just the handful of call sites that
  // switch them directly) keeps it current.
  updateLinkModeControls(panelState);
  updateTranslationNameToggleControls(panelState);
  updatePanelVerseLayoutControls(panelState);
  // Set before anything is built: it takes the scrollbar away (see
  // .page-mode-active in styles.css), and the page is measured at the width
  // the text really gets.
  const paging = isPaging(panelState);
  elements.panel.classList.toggle("page-mode-active", paging);
  elements.panel.classList.toggle("page-columns-two", paging && pageColumnsOf(panelState) === 2);
  if (!paging) elements.panel.classList.remove("page-overflowing");
  // No version showing: nothing at all, but the chevrons (see panelShowsNoText).
  if (panelShowsNoText(panelState)) {
    renderBlankPanel(panelState, elements);
    restoreScrollLeft();
    return;
  }
  // Back from showing nothing: the place its text was at -- or, the panel
  // moved within the chapter or its text now another view of it, the verse it
  // is on at the top; a linked panel, wherever its group has been scrolled to
  // meanwhile (see alignGroupScroll), once its rows are evened out with the
  // group's.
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
  // Verse division off: the one version as prose (see renderFlow), scrolling
  // or in pages -- no verse rows and no study tool's pane, its verses selected
  // as rows are (see syncFlowSelection).
  if (isFlowing(panelState)) {
    elements.panel.classList.remove("str-nav-active", "no-plain-text-column", "study-tool-active");
    elements.panel.classList.toggle("panel-no-translations", !flowTranslationOf(panelState));
    renderFlow(panelState, elements);
    updatePanelSelection(panelState);
    updatePanelControls(panelState);
    restoreScrollLeft();
    return;
  }

  // STR replaces the panel's own history/book/chapter/verse selector row
  // with its own dialog-style nav (see .panel-strongs-selectors); TSK keeps
  // that row as-is and simply follows wherever it navigates to instead
  // (see the activeStudyTool === "TSK" branch below).
  elements.panel.classList.toggle("str-nav-active", panelState.activeStudyTool === "STR");

  const fragment = document.createDocumentFragment();

  // A study tool (STR/TSK) replaces this panel's own translation text
  // entirely with one embedded pane -- not a per-verse row, since neither
  // corresponds to individual verses the way translation text does.
  if (panelState.activeStudyTool) {
    const instance = getStudyToolInstance(panelState, panelState.activeStudyTool);
    instance.element.className = studyToolPaneBaseClass(panelState.activeStudyTool);
    // TSK has no nav of its own (see createEmbeddedTskTool) -- it shows cross
    // references for whatever passage this panel points it at (see
    // tskPassageOf): the book/chapter/verse its own selector sits on, unless a
    // cross-reference link or a verse click has pointed it somewhere else.
    if (panelState.activeStudyTool === "TSK") {
      const { book, chapter, verse } = tskPassageOf(panelState);
      instance.goToVerse(book, chapter, verse);
    } else if (panelState.activeStudyTool === "STR" && panelState.pendingStrWord) {
      // The word last clicked in this panel's (or a linked panel's) text
      // while STR wasn't on screen -- an STR pane that isn't mounted can't
      // render an entry, so it was held (see the interlinear word click in
      // buildTranslationLinesInto) for this, the first moment STR shows
      // again (cleared right after). Also catches an instance that doesn't
      // exist yet up on the word, instead of its H0001 fallback.
      instance.showWord(panelState.pendingStrWord);
      panelState.pendingStrWord = null;
    }
    fragment.append(instance.element);
  } else {
    // Side-by-side layout only (see setPanelVerseLayout/styles.css's own
    // .bible-panel[data-verse-layout="columns"] rules) -- stacked mode never
    // reads --translation-count or .panel-column-header at all, but this is
    // cheap enough to just always keep current rather than only doing it
    // when already in columns mode, so switching into columns mode never
    // shows a stale header from whenever it was last built.
    // Same filter as buildTranslationLinesInto's own opening one (STUDY_TOOL_IDS/
    // hidden-original-language/dimmed all drop out) -- this needs it once
    // up front rather than per verse, since it drives a single shared grid
    // template (--translation-count, set on the panel itself so both
    // .panel-column-header and every .verse-group below inherit the same
    // value) instead of each verse recomputing its own column count.
    const visibleTranslations = enabled.filter((translation) => (
      !STUDY_TOOL_IDS.includes(translation)
      && !(panelState.originalLanguageHidden && EXCLUSIVE_ORIGINAL_LANGUAGE_IDS.includes(translation))
      && !panelState.dimmedTranslations.includes(translation)
    ));
    elements.panel.style.setProperty("--translation-count", String(Math.max(visibleTranslations.length, 1)));
    // Same settings popup toggle that hides each verse's own inline label in
    // stacked mode (see translation-line--name-hidden) hides this whole
    // row in columns mode instead -- it exists purely to carry those same
    // names, so there's nothing left to leave behind once they're off.
    elements.columnHeader.classList.toggle("panel-column-header--names-hidden", !panelState.translationNamesShown);
    const buildHeadings = () => visibleTranslations.map((translation) => {
      const heading = document.createElement("span");
      // Reuses .translation-label verbatim (color/font-size/weight/
      // letter-spacing, including its own dark-theme brightness rule) --
      // per explicit request this must read identically to the inline
      // label it replaces, not a separate lookalike style declared here.
      // .panel-column-heading (styles.css) only adds this context's own
      // layout (centered within its grid cell instead of inline-flex).
      heading.className = "translation-label panel-column-heading";
      heading.lang = translationLanguage(translation);
      heading.textContent = translationMeta(translation).label;
      setTranslationColor(heading, translation);
      // Follows the translation's text color pick exactly as the inline
      // label it stands in for does (see buildTranslationLinesInto).
      applyTextColorPick(
        heading,
        "translation-label--pick",
        chromaticTextColor(panelState.translationTextColors[translation]),
      );
      return heading;
    });
    // A two-column page has the verses' version columns once in each page
    // column, so the names row repeats over each, at its place.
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
    // In page mode the rows are built, measured and kept or dropped in place
    // (see renderPage below); otherwise every verse of the chapter is a row.
    if (!paging) {
      const ownSource = { chapter: panelState.chapter };
      for (const [verseNumber, texts] of panelState.data.v) {
        fragment.append(buildVerseGroup(panelState, ownSource, verseNumber, texts, enabled));
      }
    }
  }

  if (paging) {
    // These three change how tall a row is, so they go on before the page is
    // measured (a study tool's two can't apply while paging, see isPaging).
    elements.panel.classList.toggle("no-plain-text-column", hasNoPlainTextColumn(panelState));
    elements.panel.classList.toggle("study-tool-active", false);
    elements.panel.classList.toggle("panel-no-translations", panelHasNoTranslations(panelState));
    // A page always starts at its first verse; nothing is left to scroll to.
    panelState.scrollTargetVerse = null;
    renderPage(panelState, elements, enabled);
    updatePanelSelection(panelState);
    updatePanelControls(panelState);
    restoreScrollLeft();
    return;
  }

  // A navigation to a specific verse can still have its Hebrew/Greek
  // interlinear data loading, which re-renders again once it arrives (see
  // ensureInterlinearData above). That second render must keep scrolling to
  // the same target verse rather than anchor-preserving -- otherwise the
  // interlinear row's height change (e.g. verse 1 growing once its Hebrew/
  // Greek tokens arrive) shifts whichever verse the anchor logic picked,
  // occasionally leaving some other verse at the top instead of verse 1.
  const pendingScrollVerse = panelState.scrollTargetVerse ?? null;
  const interlinearLoadPending = Object.values(panelState.interlinearVerses ?? {}).some((entry) => entry.loading);
  const anchor = pendingScrollVerse == null ? captureVerseAnchor(elements.content, panelState) : null;
  elements.content.replaceChildren(fragment);
  for (const icon of elements.content.querySelectorAll(".verse-note-icon--pending")) {
    finalizeVerseNoteIconPlacement(icon);
  }
  // A study tool's pane fills .panel-content exactly, and that is CSS's job
  // (see .panel-content:has(> .study-tool-pane) in styles.css): the pane is the
  // one grid item of a one-row grid, so it is as tall as the box is at every
  // moment. This used to measure the box here, once, and write the pane a px
  // height. Any layout change after the render -- a window resize, a zoom, a
  // phone's address bar showing or hiding, the header growing a row as its
  // chips wrap -- left that number stale, and a pane taller than its box was
  // clipped at the bottom and slid up under the header the moment anything
  // scrolled the box (a linked panel's scroll copied onto it, keyboard focus, a
  // selection drag), cutting off its first rows.
  elements.panel.classList.toggle("no-plain-text-column", hasNoPlainTextColumn(panelState));
  elements.panel.classList.toggle("study-tool-active", Boolean(panelState.activeStudyTool));
  elements.panel.classList.toggle("panel-no-translations", panelHasNoTranslations(panelState));
  // Its linked group is read on without it: no place of its own to come back to.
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
  // A plain-text render's rows are freshly created elements with no
  // inline min-height of their own yet (see equalizeGroupRowHeights, which
  // only ever sets that on rows it can see), so their heights here are
  // this panel's own natural, unequalized heights. Snapshotting them on
  // every plain-text render is what lets equalizeGroupRowHeights keep
  // contributing this panel's own row heights to a linked group's max even
  // after this panel switches away to STR/TSK and stops rendering any rows
  // of its own -- otherwise the other linked panels' rows would shrink
  // (and visibly rescroll) the moment this one stopped contributing.
  if (!panelState.activeStudyTool) {
    const heights = {};
    for (const row of elements.content.querySelectorAll(".verse-group[data-verse]")) {
      heights[row.dataset.verse] = row.getBoundingClientRect().height;
    }
    panelState.frozenRowHeights = { book: panelState.book, chapter: panelState.chapter, heights };
  }
  // The pane was just (re)mounted, which cost every list in it its scroll
  // offset -- put back (see rememberStudyToolScroll), now that the classes
  // above have settled the pane's size.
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
  // In page mode the chevrons turn pages (see turnPage): back stops at a page
  // opening on Genesis 1:1, forward at the page holding Revelation's last verse.
  const paging = isPaging(panelState);
  if (paging) {
    say(elements.previous, "aria-label", "Previous page");
    say(elements.next, "aria-label", "Next page");
    // Both wait while the page is still waiting for a chapter (see renderPage).
    const opens = Number(panelState.data?.v?.[0]?.[0] ?? 1);
    elements.previous.disabled = Boolean(panelState.pagePending)
      || (panelState.book === 0 && panelState.chapter === 1 && panelState.verse <= opens && !panelState.pageOffset);
    elements.next.disabled = Boolean(panelState.pagePending) || !panelState.pageInfo?.next;
    return;
  }
  updateChapterChevrons(panelState, elements);
}

// The chevrons while scrolling: verse rows step chapters, back stopping at
// Genesis 1 and forward at Revelation's last chapter; the prose, a whole book,
// steps books (see navigateBook), from Genesis to Revelation.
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

// What the chevrons do, and a swipe across a lone panel's text (see
// slidePageTurn): turn the page in page mode (see turnPage), step books in the
// scrolling prose, which shows a whole book (see navigateBook), and chapters
// otherwise. Done once the panel has got there.
function stepPanel(panelState, direction) {
  if (isPaging(panelState)) return turnPage(panelState, direction);
  if (isFlowing(panelState)) return navigateBook(panelState, direction);
  return navigateChapter(panelState, direction);
}

// The chapter before or after the panel's, in the book before or after past
// either end of its own -- null past either end of the Bible.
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

// The scrolling prose's chevrons: the book before or after, from its start.
async function navigateBook(panelState, direction) {
  const book = panelState.book + direction;
  if (book < 0 || book >= manifest.books.length) return false;
  return goToPassage(panelState, { book, chapter: 1, verse: 1 }, { record: true });
}

// A panel's text size (panelState.fontSize, see changePanelFontSize) is the
// actual CSS pixel size, 14 the page's own (--page-font-size in styles.css);
// the number shown between the - and + is offset down by this much, so the
// page's own size reads as 11.
const FONT_SIZE_DISPLAY_OFFSET = 3;
const DEFAULT_FONT_SIZE = 14;
const MIN_FONT_SIZE = 10;
const MAX_FONT_SIZE = 23;

function clampFontSize(size) {
  return Math.max(MIN_FONT_SIZE, Math.min(Math.round(Number(size)) || DEFAULT_FONT_SIZE, MAX_FONT_SIZE));
}

// The panel's text at its size: --verse-font-size on the panel, which its
// verse numbers, its versions' names and its verses go by -- in rows, on
// pages and in the prose -- its STR and TSK panes keeping the page's own
// (see .study-tool-pane in styles.css), as every window does. And its
// settings popup's Font Size row showing it.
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
  // The ⋮ popup's Light / Dark pick: the sun or the moon filled in.
  themeLightButton.classList.toggle("selected", !isDark);
  themeDarkButton.classList.toggle("selected", isDark);
  themeLightButton.setAttribute("aria-pressed", String(!isDark));
  themeDarkButton.setAttribute("aria-pressed", String(isDark));
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) themeColorMeta.content = THEME_COLOR_BY_THEME[state.theme];
  // An open chip popup's grid checks the end of its gray row that matches the
  // theme (see themeTextColor), which has just changed.
  if (chipModeTarget) syncChipModeColorSelection(chipModeTarget.panelState, chipModeTarget.id);
}

// The pick made again changes nothing.
function setTheme(theme) {
  if (state.theme === theme) return;
  state.theme = theme;
  applyTheme();
  saveState();
}

// Everything on the page in the language picked (see KOREAN_WORDS): written
// anew where it stands, so nothing is drawn again and no list loses its place.
function applyLanguage() {
  languageEnglishButton.classList.toggle("selected", !inKorean());
  languageKoreanButton.classList.toggle("selected", inKorean());
  languageEnglishButton.setAttribute("aria-pressed", String(!inKorean()));
  languageKoreanButton.setAttribute("aria-pressed", String(inKorean()));
  translateUnder(document);
  // STR and TSK panes a panel keeps while showing something else (see
  // getStudyToolInstance) are out of the page.
  for (const panelState of state.panels) {
    for (const { element } of Object.values(panelState.studyToolInstances ?? {})) {
      if (!element.isConnected) translateUnder(element);
    }
  }
  // The book boxes put their two names the other way round.
  for (const combo of document.querySelectorAll(".book-combo")) combo.dispatchEvent(new CustomEvent("combo-restore"));
  if (panelOptionsDialog.open) positionPanelOptionsDialog();
}

// The ⋮ popup's Language row. The pick made again changes nothing.
function setLanguage(language) {
  if (state.language === language) return;
  state.language = language;
  applyLanguage();
  showInfoLanguage();
  saveState();
}

// The ⋮ popup's Font Size row, showing the size every panel was last set to
// from it (state.fontSize).
function applyPageFontSize() {
  pageFontSizeValue.value = String(state.fontSize - FONT_SIZE_DISPLAY_OFFSET);
  pageFontSizeDownButton.disabled = state.fontSize <= MIN_FONT_SIZE;
  pageFontSizeUpButton.disabled = state.fontSize >= MAX_FONT_SIZE;
}

// The ⋮ popup's Font Size row: every panel's text at once, a size smaller or
// larger than the row's own number and all of them the same, whatever size each
// had -- the linked partners a group's toggle hides among them. The popup stays
// open, as for every display setting.
function changePageFontSize(delta) {
  const size = clampFontSize(state.fontSize + delta);
  if (size === state.fontSize) return;
  state.fontSize = size;
  applyPageFontSize();
  for (const panelState of state.panels) setPanelFontSize(panelState, size);
  saveState();
}

// A panel sized by itself leaves the ⋮ popup's number as it is -- unless it is
// the only panel there is to see, the others closed or, linked with it, hidden
// by its group's toggle: per explicit request the two numbers are then one, so
// the ⋮ popup's goes by the panel's -- as it is sized, and from the moment it
// is left alone.
function syncPageFontSize() {
  const shown = state.panels.filter((panelState) => !panelHeldHidden(panelState));
  if (shown.length !== 1 || shown[0].fontSize === state.fontSize) return;
  state.fontSize = shown[0].fontSize;
  applyPageFontSize();
  saveState();
}

// The settings popup's Font Size row: the panel's text a size smaller or
// larger -- this panel's alone, per explicit request (every panel's at once is
// the ⋮ popup's, see changePageFontSize); a new panel starts with its left
// neighbour's (see addPanel). The popup stays open, as for every display
// setting.
function changePanelFontSize(panelState, delta) {
  setPanelFontSize(panelState, clampFontSize(panelState.fontSize + delta));
  syncPageFontSize();
  saveState();
}

// One panel's text at a size of its own, from either row. Saving is left to the
// caller.
function setPanelFontSize(panelState, size) {
  if (size === panelState.fontSize) return;
  const putPlaceBack = keepReadingPlace(panelState);
  panelState.fontSize = size;
  applyPanelFontSize(panelState);
  // The size is a bare CSS variable, not a re-render -- the verse text
  // reflows on its own with no renderPanelBody call to piggyback the usual
  // row-height-sync hook on, so a linked group needs telling explicitly: its
  // rows are evened out again, this panel's taller or shorter now.
  if (panelState.linkGroupId != null) scheduleGroupRowHeightSync(panelState.linkGroupId);
  // A page holds what fits at the old size (see renderPage): larger text
  // fits fewer verses, smaller text more, so the page is laid out again from
  // its first verse.
  if (isPaging(panelState)) {
    resetPageRun(panelState);
    renderPanelBody(panelState);
    return;
  }
  // A verse row's number grows and shrinks with the text (see
  // --verse-number-size in styles.css), and a note icon under it was placed by
  // the number's measured box: each is placed again -- under the number as it
  // is now, or at the start of the text, the verse taking more lines or fewer.
  // (A linked group's are, after its rows are evened out.)
  if (!isFlowing(panelState) && panelState.linkGroupId == null) {
    const content = panelElements.get(panelState.id)?.content;
    for (const icon of content?.querySelectorAll(".verse-note-icon") ?? []) finalizeVerseNoteIconPlacement(icon);
  }
  putPlaceBack();
}

// ---- Verses as chapter:verse, and the windows' passage row -----------------
// A selection and the copy, highlight and note windows' passage rows can run
// from one chapter into the next, so a verse is kept as { chapter, verse }.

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

// Verses in order as a reference: a run of verses back to back is one span --
// "1:3-5", or "1:28-2:3" running on into the next chapter -- and a further run
// in the same chapter repeats only its verses ("1:3-5, 7"), one in another
// chapter its chapter too ("1:3-5; 2:1"). `lastVerseOf(chapter)` tells when a
// chapter's last verse runs straight on into the next chapter's first.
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

// One window's passage row (the copy, highlight and note windows each have
// one): its book, then where the passage starts and where it ends, each as
// chapter : verse, so a passage can run on over several chapters. Picking a
// book takes its first chapter whole; a start chapter starts the passage there
// (taking that chapter whole if the end came before it), an end chapter ends it
// with that chapter's last verse (starting it at that chapter's first if the
// start came after it); a verse moves its own end, pulling the other one along
// should it pass it. A single verse shows its end boxes empty rather than the
// same chapter and verse again. The window opens on what was selected (see
// open), including picks with gaps between them, which the row can't show:
// they are what the window acts on (see refs) for as long as the row still
// shows their span, and the row's whole span once it is changed.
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
  // With the end boxes empty (a single verse), a verse picked for the end is
  // one of the start's chapter.
  const endVerseCombo = numberCombo(endVerseInput, (verse) => {
    end = { chapter: sameVerseRef(start, end) ? start.chapter : end.chapter, verse };
    if (compareVerseRefs(start, end) > 0) start = { ...end };
    sync();
  });
  // setValue(null) matches no item, so a combo reads as nothing chosen; its own
  // choose() guard never clears the text shown, so that is done here too.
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
    // Opens the row on these verses (in any order) of a book.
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
    // The verses the window acts on, in order (their chapters fetched, for
    // lastVerseOf): the ones it was opened on while the row still shows them,
    // otherwise every verse of the row's span.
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

// Re-renders every panel showing any of these chapters of a book -- after a
// highlight, bookmark or note on their verses changes.
function renderPanelsShowing(book, chapters) {
  const list = [...new Set(chapters)];
  for (const panel of state.panels) {
    if (list.some((chapter) => panelShowsChapter(panel, book, chapter))) renderPanelBody(panel);
  }
}

// Replaces the versions the copy dialog offers. `dimmed` is which of them
// start out faded (and so uncopied), and defaults to none: every opening
// has to say, or the last opening's dimming would carry into the next one.
function setCopyTranslations(order, dimmed = []) {
  copyTranslationOrder = order;
  copyTranslationStyle.dimmedTranslations = dimmed.filter((id) => order.includes(id));
}

// Shows the copy window once its passage row and versions are set (see
// openCopyDialog/openCopyDialogForVerse).
function showCopyDialog() {
  copyTranslationControl?.render();
  copyDialog.showModal();
  // See the matching comment in openStrongsDialog -- same default-focus
  // fix, so the close button doesn't end up wearing an unearned focus ring.
  copyDialog.focus();
}

async function openCopyDialog(panelState) {
  const refs = selectedVerseRefs(panelState);
  if (!refs.length) return;
  copyPanelState = panelState;
  copyStatus.textContent = "";
  // Verses picked in the prose (verse division off) are copied as prose to
  // begin with: the window's verse separation pick starts on prose there, and
  // on verses separated for verses picked in rows.
  setCopyReadingModeOn(isFlowing(panelState));
  // Offer the translations currently shown in this panel, in their reading
  // order -- HEB, GRK and LXX among them, copied as just the verse's original
  // words (see buildCopyText). Whatever the panel has hidden (chip faded)
  // starts out faded here too, and so isn't copied unless its chip is clicked
  // back on.
  const enabled = enabledTranslationIds(panelState);
  const offered = enabled.filter(isDialogTranslationId);
  setCopyTranslations(offered.length ? offered : enabled, panelHiddenTranslations(panelState));
  // The passage row opens on the verses selected in the panel -- across
  // chapters too, and with any gaps between them kept (see createPassageRange).
  await copyRange.open(panelState.book, refs);
  showCopyDialog();
}

// Used by copyTskResult/copySearchResult: copying a cross-reference or
// search-result verse must not disturb any panel's own displayed passage
// or selection, so unlike openCopyDialog above this opens on the reference
// itself instead of a panel's selection, and never touches any panel's
// selectedVerses. copyPanelState still points at the active panel
// (copySelectedVerses' own guard requires a truthy value, and clearing a
// panel with nothing selected is a no-op) but that panel's book/chapter/
// selection are left exactly as they were. `dimmed` is whichever of
// `translations` the window it was opened from has hidden (the TSK, search
// and bookmark dialogs' dimmed chips, a panel's hidden picks for its embedded
// TSK pane) -- they open faded here too and aren't copied unless clicked back
// on. Callers whose window has no chip row to hide from (the highlight list)
// leave it off.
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

// ---- Highlight dialog -- same shape as the copy dialog above (range row,
// version picker, showModal/populate/close), minus reading mode (a
// highlight has no "reading style" to render) and with the copy dialog's
// own Order fieldset swapped for the highlight palette (see
// setHighlightColor and #highlight-color-grid in index.html: the text-color
// palette's 8 rows x 10 columns of circular cells) instead of verse/version
// ordering, which has nothing to mean for a highlight. ----
// Replaces the versions the highlight dialog offers, like setCopyTranslations:
// `dimmed` is which of them start out faded (and so unhighlighted), and every
// opening has to say, or the last opening's dimming would carry into the next.
function setHighlightTranslations(order, dimmed = []) {
  highlightTranslationOrder = order;
  highlightTranslationStyle.dimmedTranslations = dimmed.filter((id) => order.includes(id));
}

async function openHighlightDialog(panelState) {
  const refs = selectedVerseRefs(panelState);
  if (!refs.length) return;
  highlightPanelState = panelState;
  highlightStatus.textContent = "";
  // The panel's versions in its reading order, as the copy dialog takes them
  // (see openCopyDialog): whatever the panel has hidden (chip faded) starts out
  // faded here too, and so isn't highlighted unless its chip is clicked back on.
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

// The dialog's palette cells, one per HIGHLIGHT_PALETTE_COLORS color in the
// same row-by-row order as the palette itself, built once at startup; the
// default color starts out checked.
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

// The confirm button's own action: marks every verse of the passage (see
// createPassageRange's refs), for every selected version, with the current
// color (a palette cell's hex) and re-renders any panel currently showing one
// of its chapters so the result is visible immediately -- not just
// highlightPanelState's own panel, since a linked partner (or any other panel
// a reader has open on the same passage) should show the same highlight too.
async function applyHighlight() {
  if (!highlightPanelState) return;
  const book = highlightRange.book;
  // A faded chip stays in the row but is left out, as in the copy dialog (see
  // copySelectedVerses). An original language only has text, and so only
  // something to paint, in its own testament (HEB and LXX the Old, GRK the
  // New): for a passage of the other one it is left out, rather than saving
  // highlights nothing can show.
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

// ---- Note dialog -- same shape as the highlight dialog above, minus the
// color picker (see #note-dialog in index.html: a free-text textarea
// sits in that fieldset's spot instead). ----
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

// The confirm button's own action: attaches the typed note text to every
// verse of the passage as a whole (overwriting whatever note was already
// there -- there's no separate "edit" flow here, just re-open and retype; the
// panel's own inline note field is the quick way to edit one verse's note in
// place), and re-renders any panel currently showing one of its chapters so
// the note icon appears immediately, same as applyHighlight.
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

// Positions a Range over just the last character of textEl's own text node
// (there's always exactly one -- see buildTranslationLinesInto) so the
// manage popup below can be placed immediately after it, rather than at
// the whole paragraph's own (possibly much wider, wrapped-to-many-lines)
// bounding box.
function lastHighlightCharacterRect(textEl) {
  const textNode = [...textEl.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
  if (!textNode || !textNode.textContent.length) return textEl.getBoundingClientRect();
  const length = textNode.textContent.length;
  const range = document.createRange();
  range.setStart(textNode, Math.max(0, length - 1));
  range.setEnd(textNode, length);
  return range.getBoundingClientRect();
}

// Keeps the popup inside whatever panel it was opened from -- its own
// anchor point (highlightManageAnchorRect, just past the highlighted
// text's last character) can sit close enough to that panel's own right/
// bottom edge that the popup's natural position would spill into the
// next panel, or past the window entirely. Re-run (not just called once
// from showHighlightManagePopup) whenever the popup's own size could have
// changed, since that can turn an already-fine position into an
// overflowing one.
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

// The manage popup's palette cells -- the same 80 as the dialog's, in a
// floating card (#highlight-color-popup) that its color circle opens right
// under the popup; built once at startup.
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

// Where the highlight's current color shows in the manage popup: its color
// circle, and the palette's check mark on the cell holding that color.
function syncHighlightManageColor(color) {
  highlightManageSwatch.style.background = color;
  syncColorGridSelection(highlightPopupColorCells, color);
}

function showHighlightManagePopup(textEl, translation, book, chapter, verse, color) {
  // A popup opened afresh starts with just its trash, not still asking about
  // whatever it was showing before.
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

// A cell picked in the manage popup's palette (opened by its color circle)
// re-colors the highlight in place. The popup and the grid both stay open --
// same as the text-color palette -- so trying a color, or several in a row,
// doesn't mean reopening anything each time, and the trash button is still
// one click away; only an outside press (or scroll, or the circle itself)
// closes them.
function setHighlightManageColor(color) {
  if (!highlightManageTarget) return;
  const { translation, book, chapter, verse } = highlightManageTarget;
  state.highlights[highlightKey(translation, book, chapter, verse)] = color;
  saveState();
  syncHighlightManageColor(color);
  rerenderPanelsPreservingVerseAnchor(book, chapter, verse);
}

// Same clamped-to-panel-bounds positioning as positionHighlightManagePopup,
// just anchored beside the bookmarked .verse-number badge itself (vertically
// centered on it) rather than past a highlighted run's last character.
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

// Clicking a bookmarked verse-number badge (see renderPanelBody) opens
// this instead of toggling verse selection -- a single trash icon, no
// color picker, since a bookmark has nothing to recolor.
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

// Same clamped-to-panel-bounds positioning as positionHighlightManagePopup,
// just anchored below the chip (left edge, just past its bottom) instead of
// past a highlighted run's last character.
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

// The palette grid sits right under the popup, left edges aligned, on the
// same clamp-to-the-panel's-width rule as the popup itself. It only moves up
// (above the popup) when it wouldn't fit on screen below it, and as a last
// resort is pinned to the screen's bottom edge.
function positionChipColorPopup() {
  positionColorGrid(chipModePopup, chipColorPopup, chipModePanelEl);
}

// Places a palette card (a .chip-color-popup -- the text-color grid under the
// chip popup, the highlight-color grid under the highlight manage popup) right
// under the popup that opened it, left edges aligned, on the same
// clamp-to-the-panel's-width rule as the popup itself (panelEl, or the whole
// window when there is none). It only moves up (above the popup) when it
// wouldn't fit on screen below it, and as a last resort is pinned to the
// screen's bottom edge.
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

// One circular palette cell (see .chip-color-cell in styles.css), shared by
// the chip popup's text-color grid and the two highlight-color grids. A cell
// is a circle painted in its own color; the check mark on the applied one
// (and, in the text grid, the ring on the one that is the translation's own
// accent color) is drawn in whichever of white or dark ink reads better on
// that color (data-check). `role` is its ARIA role: a menu item in the text
// popup's menu, a radio in a highlight grid's radiogroup.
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

// Checks the one cell of `cells` holding `color` (none when no cell does) and
// unchecks the rest -- the selected look is the check mark alone (.selected).
function syncColorGridSelection(cells, color) {
  for (const cell of cells) {
    const selected = cell.dataset.color === color;
    cell.classList.toggle("selected", selected);
    cell.setAttribute("aria-checked", String(selected));
  }
}

// One button per text-color palette cell, built once (the grid is a shared
// singleton like the popup).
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

// The B/I/U buttons' own selected look (soft accent fill, see
// .chip-mode-style.selected in styles.css) for whichever of the three this
// translation currently has on -- they're independent toggles, so any mix
// can be lit at once.
function syncChipModeStyleSelection(panelState, id) {
  for (const button of chipModeStyleButtons) {
    const on = panelState[TEXT_STYLE_FIELDS[button.dataset.style]].includes(id);
    button.classList.toggle("selected", on);
    button.setAttribute("aria-pressed", String(on));
  }
}

// Where the current text color shows: the color icon's bar (painted in the
// translation's pick -- lifted for the dark theme the same way its text is --
// or left to the theme's own ink while none is picked) and the palette's
// check mark on the cell holding that color. While there is no pick that is
// the end of the gray ramp matching the theme's own text -- black on the light
// theme, white on the dark one (see themeTextColor) -- so the check follows
// the theme when it is switched (applyTheme re-runs this for an open popup);
// a saved pick, the opposite end of that row included, is checked as it is.
// Separately from the pick, the cell that is the translation's own accent
// color always carries a ring (.theme), whether or not it is the one applied.
// Kept right even while the grid is shut, since the bar is always showing.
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

// HEB/GRK/LXX's own two extra labels, TRL and ENG (see chipModeParts): at full
// strength while that line is showing, faded once it's hidden -- see
// .chip-mode-part.selected in styles.css.
function syncChipModePartSelection(panelState) {
  const hiddenParts = panelState.originalLanguageHiddenParts ?? [];
  for (const button of chipModeParts.querySelectorAll(".chip-mode-part")) {
    const shown = !hiddenParts.includes(button.dataset.part);
    button.classList.toggle("selected", shown);
    button.setAttribute("aria-pressed", String(shown));
  }
}

// Opened by a real translation, HEB/GRK or NOTE chip's own "..." button (see
// renderTranslationChipList -- STR/TSK's own button is disabled outright, so
// this is never reached for them). Syncs the B/I/U buttons' own
// selected look and the color icon's bar/palette check mark to whichever of
// those this translation already has on, since the popup is a shared
// singleton reused across every chip. The palette grid always starts shut.
// chipModeParts is shown only for HEB/GRK -- set before positioning below,
// since it changes how wide the popup is.
//
// panelState is whatever owns the picks -- a panel, or a TSK/Bookmark list
// dialog's own style (see dialogTranslationStyleControls), which passes
// onChange to restyle its own list instead of the panel re-render below.
// A modal dialog makes everything outside it inert and paints above it, so
// for a chip inside one the popup (and the palette grid) moves into that
// dialog while it's open (and closes with it), then back to its own place for
// a panel chip.
function showChipModePopup(chipEl, panelState, id, { onChange } = {}) {
  chipModeTarget = { panelState, id, onChange, chipEl };
  syncChipModeStyleSelection(panelState, id);
  syncChipModeColorSelection(panelState, id);
  const dialog = chipEl.closest("dialog");
  // TRL and ENG switch off lines of a panel's interlinear word blocks. A
  // window's line for HEB/GRK/LXX is the verse's original words alone (see
  // appendTranslationMatchLines), so in a window there is nothing for them to
  // switch: only the style and color picks apply to it.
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

// Whether `target` is in the "..." button of the very chip the popup is open
// for -- the control that opened it. Found by what the popup was opened for (the
// chip's version and the panel or dialog it sits in), not by the chip element,
// which a re-render of the row may have replaced since.
function isChipModeOpener(target) {
  if (!chipModeTarget || !(target instanceof Element)) return false;
  const dots = target.closest(".chip-mode-toggle");
  const chipEl = dots?.closest(".translation-chip");
  if (!chipEl || chipEl.dataset.translation !== chipModeTarget.id) return false;
  return (dots.closest(".bible-panel") ?? dots.closest("dialog")) === chipModePanelEl;
}

// How long a pick's own re-render keeps the popup's scroll-close off (see
// holdChipModeScrollClose): until this many animation frames in a row have
// gone by with nothing scrolling, but never for more frames than the second.
const CHIP_MODE_SETTLE_QUIET_FRAMES = 3;
const CHIP_MODE_SETTLE_MAX_FRAMES = 30;

// A pick in the popup re-renders its panel (renderPanelBody), and in a linked
// group that sets off more than the panel itself: scheduleGroupRowHeightSync
// clears and re-applies every member's row min-heights one frame later (a
// panel scrolled near the end of its text is clamped to a shorter scrollTop
// and put back) and restores each member's verse anchor -- real scroll events
// on both panels' .panel-content over the next couple of frames, none of them
// a reader's own. The popup's document-wide scroll-close listener can't tell
// them apart, so it used to shut the popup the moment anything was picked in a
// linked group. This keeps that listener off until the re-render has stopped
// moving things: a few frames in a row without any scroll event (counting all
// of them, since one panel's scroll syncing the other's can run on for more
// frames than any fixed number would cover), with an upper bound so a reader
// who really does scroll right after a pick still closes it.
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

// A B/I/U button's own click (see toggleTranslationTextStyle) -- an
// independent toggle, not a mutually-exclusive pick like the palette's
// cells, so this re-renders in place and leaves the popup open rather than
// closing it, the same way the highlight-manage popup's own swatch stays
// open after a re-color.
function toggleChipModeStyle(style) {
  if (!chipModeTarget) return;
  const { panelState, id } = chipModeTarget;
  toggleTranslationTextStyle(panelState, id, style);
  syncChipModeStyleSelection(panelState, id);
  applyChipModeChange();
}

// After a pick: a dialog's own style just restyles that dialog's list (see
// showChipModePopup's onChange); a panel's is saved and re-rendered, along
// with its embedded TSK pane, which shows the same picks. The popup stays open
// through that re-render, including the scrolls a linked group makes while it
// settles (see holdChipModeScrollClose).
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

// A picked palette cell's own action: sets the target chip directly to that
// text color (see setTranslationTextColor -- an explicit set, never a toggle/
// cycle). Leaves the popup and the grid open, same as the B button above --
// per explicit request, only the outside-pointerdown handler further down
// closes them now, not a pick itself, so trying a color (or several in a
// row) doesn't need reopening anything each time.
function applyChipModeColor(color) {
  if (!chipModeTarget) return;
  const { panelState, id } = chipModeTarget;
  setTranslationTextColor(panelState, id, color);
  syncChipModeColorSelection(panelState, id);
  applyChipModeChange();
}

// One of HEB/GRK's own pronunciation/gloss labels (see
// toggleOriginalLanguagePart) -- leaves the popup open, same as the B
// button and swatches above. No TSK refresh needed: its cross-reference
// list shows HEB/GRK/LXX as the verse's original words alone (see
// embeddedDefaultTranslations), which these two labels do not touch.
// Unlike the style/color picks, this actually changes every verse's own
// height, so renderPanelBody's anchor restore (and a linked group's
// row-height sync one frame later -- see scheduleGroupRowHeightSync) scrolls
// .panel-content whenever it isn't already at the very top; left alone, that scroll
// would reach the popup's own scroll-close listener and shut it right
// after the click. Held off until it has settled, the same as for the
// style/color picks (see holdChipModeScrollClose, which counts rather than
// flags, so a quick second click can't have the first one's release end its
// own window early).
function toggleChipModePart(part) {
  if (!chipModeTarget) return;
  const { panelState } = chipModeTarget;
  toggleOriginalLanguagePart(panelState, part);
  syncChipModePartSelection(panelState);
  saveState();
  holdChipModeScrollClose();
  renderPanelBody(panelState);
}

// One per noted verse (not per translation -- see noteKey), sized to match
// body text exactly (see .translation-note-marker, reused as-is) and
// initially just a "pending" candidate: finalizeVerseNoteIconPlacement
// (called once the whole panel is actually in the document and this
// verse's real rendered height is known) decides where it actually lands.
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

// Below the verse number, or inline at the number's own text-start position
// -- exactly one of the two. With 2+ translations shown, always below: with
// that many rows, "beside the number" has no consistent line to land on.
// Shown means the rows this verse really has (NOTE's counts as one): a
// version whose chip is faded (hidden), HEB/GRK switched off, or a STR/TSK
// chip adds no row, so several chips with only one version showing count as
// one. Solo, it goes beside the number instead, but only when this verse's
// own divider (the boundary before the next verse) sits right at the
// number's own bottom already -- the foot of the line its digits stand on, a
// bookmark's ribbon reaching on under them or not -- if there's a real gap
// there (the text wrapped to two-plus lines, or a linked partner's own
// row-height equalization padded this row taller than its own single line
// needs -- see equalizeGroupRowHeights), it goes below instead, same as the
// 2+ translation case. Versions side by side go as a solo one does: their
// first lines are all the number's line. Below, it never runs past the
// verse's foot over the next verse's divider; a row too short for it takes it
// inline.
function finalizeVerseNoteIconPlacement(icon) {
  // Re-run (see refinalizeGroupNoteIcons) on an icon already placed by an
  // earlier pass -- strip whatever that pass decided so only this pass's
  // own choice of class/inline-style survives.
  // An icon an earlier pass put inline brought a space along after it (see
  // the prepend below); it goes with the icon, so passes don't pile them up.
  const spacer = icon.classList.contains("verse-note-icon--inline") ? icon.nextSibling : null;
  if (spacer?.nodeType === Node.TEXT_NODE && spacer.textContent === " ") spacer.remove();
  icon.classList.remove("verse-note-icon--pending", "verse-note-icon--inline", "verse-note-icon--below");
  icon.style.left = "";
  icon.style.width = "";
  icon.style.top = "";
  const group = icon.closest(".verse-group");
  const number = group?.querySelector(".verse-number");
  if (!group || !number) return;
  // With the numbers icon off there's no number to go under (see
  // toggleVerseNumbers): the icon starts the verse's first line, of text or of
  // HEB/GRK words, however many versions show.
  if (group.closest(".verse-numbers-hidden")) {
    const start = group.querySelector(".translation-text, .translation-note-field, .interlinear-word-row");
    if (start) {
      icon.remove();
      icon.classList.add("verse-note-icon--inline");
      start.prepend(icon, " ");
      return;
    }
  }
  // Still sitting in the group's own normal flow at this point (appended as
  // a placeholder during the render loop, and .translation-note-marker's
  // base style has no positioning of its own) -- measuring the group's real
  // height with it still there would count its own box height against
  // itself before its placement is even decided, so it comes back out until
  // then; either branch below puts it back (in the text, or in the group).
  icon.remove();

  // Measured to the fraction of a pixel, from the row's top (it has no border:
  // its divider is a shadow): the icon goes as close under the number as the
  // row leaves room for (see .verse-number--bookmarked's max-height), where a
  // pixel rounded up would take it over the next verse's divider.
  const groupBox = group.getBoundingClientRect();
  const groupTop = groupBox.top;
  const groupHeight = groupBox.height;
  const numberBox = number.getBoundingClientRect();
  const numberStyle = getComputedStyle(number);
  // A bookmark's ribbon is its box, notch and all (see
  // .verse-number--bookmarked's clip-path in styles.css) -- the icon goes
  // under that -- and the number's own line ends a ribbon's padding down from
  // its top, where its digits stand.
  const numberBottom = numberBox.bottom - groupTop;
  const digitsBottom = numberBox.top - groupTop + (Number.parseFloat(numberStyle.paddingTop) || 0)
    + (Number.parseFloat(numberStyle.lineHeight) || numberBox.height);

  const field = group.querySelector(".translation-text, .translation-note-field");
  const shownCount = group.querySelectorAll(":scope > .translation-line").length;
  // Side by side, every version's first line is the number's own line, as a
  // lone version's is, so the icon goes there on the same terms: a verse of one
  // line has no room under the number for it.
  const sideBySide = group.closest(".bible-panel")?.dataset.verseLayout === "columns";
  let placeInline = false;
  if ((shownCount === 1 || sideBySide) && field) {
    const lineHeight = Number.parseFloat(getComputedStyle(field).lineHeight) || 20;
    const gapBelowNumber = groupHeight - digitsBottom;
    placeInline = gapBelowNumber < lineHeight * 0.9;
  }

  // 4px under the number, 2px under a bookmark's ribbon, which reaches further
  // down (see .verse-number--bookmarked's max-height): on a verse of two lines
  // the icon still ends over the next verse's divider.
  const gap = number.classList.contains("verse-number--bookmarked") ? 2 : 4;
  if (!placeInline) {
    icon.classList.add("verse-note-icon--below");
    group.append(icon);
    // Never past the verse's foot, over the next one's divider: a row too short
    // for it there (a version's line shorter than a line of text -- HEB/GRK with
    // no words for the verse) takes it at the start of the text instead.
    if (field && numberBottom + gap + icon.getBoundingClientRect().height > groupHeight + 0.05) {
      icon.remove();
      icon.classList.remove("verse-note-icon--below");
      placeInline = true;
    }
  }

  if (placeInline) {
    icon.classList.add("verse-note-icon--inline");
    // The 2nd argument here is a non-breaking space, not a plain one -- same
    // reasoning as the (now-removed) per-line note marker this replaces: a
    // plain space is itself a valid line-break point, which would leave the
    // icon free to wrap onto a line of its own the instant the text happened
    // to fill the line exactly.
    field.prepend(icon, " ");
    return;
  }

  icon.style.left = `${number.offsetLeft}px`;
  icon.style.width = `${number.offsetWidth}px`;
  icon.style.top = `${numberBottom + gap}px`;
}

// Clicking a verse's own note icon (see buildVerseNoteIcon) opens this,
// titled with the verse's name -- the same click-to-edit field
// buildEditableNoteField already gives the panel's own inline NOTE row and
// the note-list dialog, so editing here saves and reflects back into both
// of those immediately too.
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
      // The popup's own inline max-width (set by positionNoteViewPopup, off
      // the anchor panel's width, not the fixed 280px its CSS rule
      // suggests) minus its 12px/side padding -- read fresh each resize
      // rather than the popup's own current rendered width, which shrinks
      // right along with a short note and would otherwise become a
      // shrinking ceiling instead of a stable one.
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

// Clamps both the popup's position AND its own max-width/the body's own
// max-height to the anchor panel's own box -- unlike the manage popups
// above (fixed chrome, just repositioned), a note can be one line or
// several paragraphs, so the size ceiling itself has to shrink to
// whatever room this specific panel actually has, not just this popup's
// own CSS default (see its own comment in styles.css).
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

// Replaces the old modal move-dialog: a result-list navigate icon (TSK,
// word search, Englishman's concordance) closes its own dialog immediately
// and drops the whole page into "pick a panel" mode -- every visible
// panel's content row gets a blurred overlay (see .panel-move-overlay) with
// a big arrow, the global header collapses to just add-panel, and clicking
// any panel (or add-panel) moves the passage there and exits the mode.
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

// Shows the passage being moved in the panel picked for it. A panel added for
// it (see moveToNewPanel) stands at the far end of the row, out of sight when
// the row runs past the screen: the row slides to show it whole, on a phone and
// a computer alike (see scrollPanelIntoViewIfOffScreen), the panel's text
// coming in on the way not holding it back (see holdPanelTrackScroll).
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

// Panels sharing a linkGroupId always show the same book/chapter/verse
// (see goToPassage's own fan-out), scroll together (see the .panel-content
// scroll listener in createPanelElement), and match verse-row heights
// across their own separate scrolling columns (see
// equalizeGroupRowHeights) -- but each keeps its own independent
// translation chips; linking never touches enabledTranslations.
function linkGroupPartners(panelState) {
  if (panelState.linkGroupId == null) return [];
  return state.panels.filter((other) => other !== panelState && other.linkGroupId === panelState.linkGroupId);
}

// Arrow directions for .panel-link-visibility-toggle's own two arrows
// (shaft + arrowhead, not bare chevrons) -- pointing in (toward the center
// square) while every linked panel is showing, pointing out (away from it)
// while this panel's own toggle is the one currently hiding the rest of
// its group. Swapped by setting the path data directly (see
// applyLinkedPartnersVisibility) rather than keeping two separate pairs of
// <path> elements around, since exactly one pair is ever shown at a time
// anyway.
const LINK_VISIBILITY_ARROWS = {
  shown: { left: "M1 12 L7 12 M3 8.5 L7 12 L3 15.5", right: "M23 12 L17 12 M21 8.5 L17 12 L21 15.5" },
  hidden: { left: "M7 12 L1 12 M5 8.5 L1 12 L5 15.5", right: "M17 12 L23 12 M19 8.5 L23 12 L19 15.5" },
};

// Panel IDs whose own .panel-link-visibility-toggle is currently the one
// suppressing the rest of its link group from view. Deliberately not part
// of panelState (see freshState/saveState) -- this is a transient reading
// convenience, not a document change, so it resets on reload the same way
// scroll position does rather than getting persisted.
const hidingLinkedPartners = new Set();

// How far a linked partner slides toward (while hiding) or away from
// (while showing) whichever panel's own toggle triggered this -- same
// rough scale as this codebase's other short slides (the 24px panel
// entrance, the reorder FLIP's own translateX), just a little larger
// since this one also has to read clearly alongside a width collapse
// happening at the same time.
const LINK_VISIBILITY_SLIDE_OFFSET = 36;

// One counter per panel id, bumped every time a new hide/show animation
// starts on it -- lets a still-pending transitionend/timeout from an
// *earlier* call (a reader toggling hide/show again before the first
// animation finished) recognize it's stale and bail instead of forcing
// panel.hidden to the wrong value out from under whichever animation
// actually started most recently.
const linkVisibilityAnimationTokens = new Map();

// The hidden state each panel's own hide/show animation is currently
// driving toward (or, once settled, actually sitting at) -- read instead
// of the native panel.hidden property when deciding whether a panel's
// state actually needs to change (see applyLinkedPartnersVisibility).
// panel.hidden itself only flips at the very *end* of a hide animation
// (see animateLinkedPanelHide's own finish), so mid-transition it still
// reads false even though this panel is unmistakably on its way to
// hidden -- a reader toggling hide then show again before that first
// animation finishes would otherwise read "still not hidden, nothing to
// do" and let the stale hide animation run to completion right out from
// under the show they just asked for.
const linkVisibilityTargetHidden = new Map();

// Whether panelState is out of its link group's picture for now: hidden by
// the group's hide-linked-panels toggle -- already, or on its way there (its
// collapse animation still running, see animateLinkedPanelHide) -- or being
// brought back and still growing out of nothing (see animateLinkedPanelShow),
// its text squeezed into a sliver. Read from the same target state as above
// rather than panel.hidden, which only flips once a collapse ends, and from
// the transition class for the growing one, so the group treats the panel as
// gone from the moment the toggle is pressed until it is whole again. What the
// group measures leaves such a panel out (see equalizeGroupRowHeights), and
// its scrolling -- reflow of that squeezed text, not a reader -- doesn't scroll
// the others (see the .panel-content scroll listener in createPanelElement).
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

// Reinstates panelState's own persisted width (desktop preset/manual
// resize) exactly the way createPanelElement applies it on first render --
// a no-op when this panel has no persisted width of its own (pure
// CSS-driven sizing, left alone). Shared by animateLinkedPanelShow's own
// finish and clearLinkedPartnersHiding, both of which can leave a panel
// with no inline width override at all (plain CSS clamp()) unless this
// runs to put a persisted one back.
function reapplyPersistedPanelWidth(panel, panelState) {
  if (!panelState.width) return;
  const renderedWidth = desktopLikePanels()
    ? Math.min(panelState.width, maximumPanelWidth())
    : panelState.width;
  applyPanelWidth(panel, renderedWidth, mobileLayout.matches && !desktopLikePanels());
}

// The width-keeping half of what every render of an unlinked panel used to get
// from clearLinkedPartnersHiding: the width a panel renders at follows the window
// (see maximumPanelWidth), so after a resize or a rotation the next render put it
// right. Kept, but only when the panel is actually off its width -- applying it
// again unchanged takes the chip row out of the layout and back (see
// refreshTranslationListOverflow) for nothing.
function syncPersistedPanelWidth(panel, panelState) {
  if (!panelState.width) return;
  const renderedWidth = desktopLikePanels()
    ? Math.min(panelState.width, maximumPanelWidth())
    : panelState.width;
  if (Math.abs(Number.parseFloat(panel.style.flexBasis) - renderedWidth) < 0.5) return;
  reapplyPersistedPanelWidth(panel, panelState);
}

// Shared cleanup for both animateLinkedPanelHide/Show below: drops the
// transition class and every inline style it drove, and -- once no other
// panel in this same track is still mid-transition -- lets the track's
// own scroll-snap/scroll-behavior resume (mirrors collapsePanel's own
// identical "am I the last one" check for .removing-panel).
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
  // A partner hidden or brought back changes which panels have one to keep in
  // step with (see linkedScrollTakeover).
  scheduleLinkedScrollRefresh();
}

// Collapses panelState's own panel to zero width while sliding it
// offsetPx toward whichever panel's toggle triggered this and fading it
// out, then actually hides it (see .panel-link-visibility-transition in
// styles.css for the shared before/after property list, and
// collapsePanel's own near-identical shrink-to-zero technique this
// mirrors). Every neighbor sharing this same flex row reflows into the
// gap for free, continuously, as the width transition runs -- no separate
// FLIP pass needed for them.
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
    // scheduleGroupRowHeightSync already ran once, synchronously, back
    // when this whole toggle started (see applyLinkedPartnersVisibility)
    // -- its own rAF fires long before this 300ms+ collapse actually
    // finishes, so it measured this panel's own verse rows mid-shrink.
    // That's harmless for a panel on its way to fully hidden (nothing
    // downstream cares what its rows measured at partway through), but
    // running it again now, against the settled post-hide layout, keeps
    // the group's own row heights (and every member's scroll position --
    // see restoreVerseAnchor) correct rather than left keyed off a
    // transient in-between measurement.
    scheduleGroupRowHeightSync(panelState.linkGroupId);
  };
  // Explicitly removed once finish() actually runs (rather than relying on
  // { once: true }) -- opacity's own shorter 240ms duration would otherwise
  // fire transitionend first and consume a { once: true } listener before
  // flex-basis's own (300ms, the property finish() actually keys off) ever
  // gets a turn, on a panel a reader can hide/show many times over a
  // session rather than once like a removed panel's own identical listener
  // (see collapsePanel) never has to worry about.
  panel.addEventListener("transitionend", onTransitionEnd);
  window.setTimeout(finish, 460);
  return true;
}

// Reverse of animateLinkedPanelHide: reveals panelState's own panel already
// pinned at zero width/opacity, offset offsetPx toward the panel whose
// toggle triggered this (so it visually grows back out from that
// direction), then grows it to its own real width while fading and
// sliding back to rest. The target width comes from this panel's own
// persisted width (desktop preset/manual resize) when it has one, or
// (when it doesn't -- pure CSS-driven sizing) from its own computed
// flex-basis, which -- because .bible-panel is flex-shrink: 0 -- already
// equals its true rendered width and, unlike getBoundingClientRect,
// resolves correctly even while still display: none (see this function's
// own first steps below). alignToPanelId (the panel whose toggle brought this
// one back) is who the group is put on the scroll position of once the panel
// is whole again -- see pendingGroupScrollAlignment.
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
    // The transition above always pins flex-basis/width with !important
    // (needed to keep the 0 -> target animation itself animatable), which
    // would otherwise permanently shadow this panel's own real sizing rule
    // once settled -- reapplies it exactly the way createPanelElement and
    // every desktop-width-changing path already do, or (a panel with no
    // persisted width of its own) drops back to plain CSS-driven sizing.
    reapplyPersistedPanelWidth(panel, panelState);
    // Same reasoning as animateLinkedPanelHide's own identical call --
    // the sync scheduled back when this toggle started measured this
    // panel's verse rows while it was still mid-grow (nowhere near its
    // real width yet); re-running it now against the fully-revealed
    // panel keeps the group's row heights and scroll anchors correct.
    if (alignToPanelId != null) pendingGroupScrollAlignment.set(panelState.linkGroupId, alignToPanelId);
    scheduleGroupRowHeightSync(panelState.linkGroupId);
  };
  panel.addEventListener("transitionend", onTransitionEnd);
  window.setTimeout(finish, 460);
  return true;
}

// The single source of truth for every panel's own on-screen visibility
// and toggle glyph within a link group -- re-run after *any* membership
// change (a new panel joining via linkToPanel, one leaving via unlinkPanel
// or removePanel) as well as every actual click, so a group that gains or
// loses a member while one of its toggles is active stays consistent
// instead of leaving a stray panel permanently shown or hidden.
// centerPanelId (only ever passed by toggleLinkedPartnersVisibility, the
// actual click) is whichever panel's own toggle triggered this -- every
// other member's slide-toward/away-from direction (see
// animateLinkedPanelHide/Show above) is which side of it they sit on.
// Left null for every other call site (linkToPanel/unlinkPanel/
// removePanel folding a membership change into an already-hiding or
// now-revealed group) -- those are incidental consequences of a different
// action, not a reader's own hide/show click, so they still apply
// instantly, same as before this animation existed at all.
function applyLinkedPartnersVisibility(groupId, { centerPanelId = null } = {}) {
  if (groupId == null) return;
  // Captures every member's own verse anchor against the layout as it is
  // right now, before any panel.hidden flips below -- removePanel's own
  // group-shrinks-but-survives branch already does exactly this ahead of
  // its own call here, but a plain hide/show click went straight to
  // toggling hidden with no anchor of its own, leaning entirely on
  // whichever panel's own actionBarResizeObserver happens to fire in
  // response (a member with a study tool active, whose real height goes
  // to and from 0 the instant it's hidden/shown, always does) to notice
  // the layout changed at all and schedule this itself -- by the time
  // that fires, the "before" moment this needs to anchor against is
  // already gone, and every scroll position downstream of it is racing
  // against whatever it captures instead. Same effect, just guaranteed
  // regardless of whether anything else happens to trigger it.
  scheduleGroupRowHeightSync(groupId);
  const members = state.panels.filter((panel) => panel.linkGroupId === groupId);
  const hiding = members.some((panel) => hidingLinkedPartners.has(panel.id));
  const centerIndex = centerPanelId == null ? -1 : state.panels.findIndex((panel) => panel.id === centerPanelId);
  let activeInitiator = null;
  // A panel brought back on the spot (no animation to wait for), when the
  // reader's own click did it: the group gets put on that panel's scroll
  // position once the pass scheduled above has settled (see
  // pendingGroupScrollAlignment). An animated one asks for the same itself when
  // it ends (see animateLinkedPanelShow).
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
  // The reader's own "active" panel (see setActivePanel) can end up one of
  // the ones just hidden -- global keyboard shortcuts and the like still
  // route through activePanelId regardless, so it's moved to whichever
  // panel is actually still visible instead of silently pointing at
  // nothing on screen.
  if (hiding && activeInitiator) {
    const activeMember = members.find((panel) => panel.id === activePanelId);
    if (activeMember && !hidingLinkedPartners.has(activeMember.id)) setActivePanel(activeInitiator.id);
  }
  // Who is on screen to swap places with has changed, and with one panel left
  // there the ⋮ popup's text size is its.
  updatePanelMoveButtons();
  syncPageFontSize();
}

function toggleLinkedPartnersVisibility(panelState) {
  if (panelState.linkGroupId == null) return;
  if (hidingLinkedPartners.has(panelState.id)) hidingLinkedPartners.delete(panelState.id);
  else hidingLinkedPartners.add(panelState.id);
  applyLinkedPartnersVisibility(panelState.linkGroupId, { centerPanelId: panelState.id });
}

// Whether clearLinkedPartnersHiding (below) has anything to undo for panelState:
// it is hiding its partners, or is itself hidden, on its way to being hidden, or
// still growing back (see isLinkedPanelLeftOut). A panel that was never in a
// group, or is whole again, has none of that.
function linkedHidingNeedsClearing(panelState) {
  const elements = panelElements.get(panelState.id);
  if (!elements) return false;
  return hidingLinkedPartners.has(panelState.id)
    || linkVisibilityTargetHidden.get(panelState.id) === true
    || elements.panel.hidden
    || elements.panel.classList.contains("panel-link-visibility-transition");
}

// Guarantees panelState itself is never left behind mid-hidden and never
// keeps a stale "I'm hiding my partners" flag once it's no longer part of
// a group at all (see updateLinkModeControls, unlinkPanel, removePanel) --
// without this, leaving a group while its own toggle was active would
// strand every partner hidden with no toggle left anywhere to reveal them.
function clearLinkedPartnersHiding(panelState) {
  const elements = panelElements.get(panelState.id);
  if (elements) {
    // Invalidates any hide/show animation still in flight on this exact
    // panel (see animateLinkedPanelHide/Show's own token check) -- without
    // this, that animation's own deferred finish() could still land after
    // the synchronous reset below and silently re-hide (or leave
    // mid-transition inline styles on) a panel this call means to show
    // plainly and immediately.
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

// Scroll events fire asynchronously (not within the same call stack as
// the scrollTop assignment below), so a simple before/after flag can't
// tell a partner's own *echo* of this sync apart from a genuine scroll a
// reader just made on that panel -- comparing against the exact value we
// last set it to (within rounding) can, regardless of when the event
// actually lands.
const groupScrollSyncTarget = new Map();

function syncGroupScroll(sourcePanelState, scrollTop) {
  for (const partner of linkGroupPartners(sourcePanelState)) {
    const elements = panelElements.get(partner.id);
    if (!elements) continue;
    // A partner showing STR/TSK has no verse text to scroll along with this
    // one: its pane fills .panel-content and scrolls inside itself. Writing
    // the scroll position onto .panel-content anyway slid the pane up under
    // the header whenever the pane happened to overrun its box, and, with
    // nothing left to scroll, never produced the scroll event that clears the
    // echo target set just below. Nor has a partner showing no text at all.
    if (!panelShowsVerseText(partner)) continue;
    groupScrollSyncTarget.set(partner.id, scrollTop);
    elements.content.scrollTop = scrollTop;
  }
}

// A panel's own local UI nudges (see revealVerseAboveActions) fire real
// "scroll" events on .panel-content exactly like a reader's own scroll
// gesture would, and groupScrollSyncTarget above only ever catches a
// sync's own single, exact final value -- not a whole smooth-scroll
// animation's worth of intermediate positions along the way. A count
// (not a plain flag) so two overlapping nudges on the same panel -- a
// second verse tapped before the first one's own smooth scroll has
// settled -- don't let the first one's cleanup re-enable syncing while
// the second is still mid-flight.
const suppressedGroupScrollSyncCounts = new Map();

function isSuppressingGroupScrollSync(id) {
  return (suppressedGroupScrollSyncCounts.get(id) ?? 0) > 0;
}

function beginSuppressingGroupScrollSync(id) {
  suppressedGroupScrollSyncCounts.set(id, (suppressedGroupScrollSyncCounts.get(id) ?? 0) + 1);
  // The panel is about to scroll itself (to a verse it navigated to, or clear
  // of its action bar); a wheel glide still moving its group would write over
  // that on the next frame.
  const groupId = state.panels.find((panel) => panel.id === id)?.linkGroupId;
  if (groupId != null) stopLinkedGlide(groupId);
}

function endSuppressingGroupScrollSync(id) {
  const count = suppressedGroupScrollSyncCounts.get(id) ?? 0;
  if (count <= 1) suppressedGroupScrollSyncCounts.delete(id);
  else suppressedGroupScrollSyncCounts.set(id, count - 1);
}

// Linked panels scroll as one. Passing a scroll on from the panel's own
// "scroll" event (syncGroupScroll above) can only ever trail it: the browser
// scrolls the panel under the input on its compositor thread and puts that on
// screen at once, while the scroll event that tells the page comes a frame
// later, so every partner was drawn a frame behind -- dragged along instead of
// moving with it. So on a linked panel showing its verse text the page scrolls
// the group itself, for every input it can take over, and writes the same
// position into every showing member in the same frame, so they are all drawn
// together:
//  - the mouse wheel or touchpad, and the scroll keys on a focused panel: a
//    glide with the browser's own wheel animation (Chromium's
//    cc/animation/scroll_offset_animation_curve.cc: an ease-in-out
//    cubic-bezier(0.42, 0, 0.58, 1) lasting 200ms for a step of up to 120px,
//    shortening to 100ms from 480px on, 150ms for a key; a step that lands
//    mid-glide starts the new curve at the current speed). A touchpad's
//    fine-grained deltas are applied as they come, unanimated, as the browser
//    applies them;
//  - a finger or pen: the group follows it and, let go, flings on as the
//    browser's own fling would (see setupLinkedTouchScroll);
//  - the scrollbar: the one on screen is a stand-in that only mirrors the
//    panel's scroll range, and dragging it scrolls the whole group, the panel
//    under it included (see refreshLinkedScrollTakeover).
// Each of these is a motion of the group -- one per group at a time, sampled
// once a frame (stepLinkedGlide).
const LINKED_GLIDE_X1 = 0.42;
const LINKED_GLIDE_X2 = 0.58;
const LINKED_GLIDE_KEY_MS = 150;
const LINKED_GLIDE_LINE_STEP = 40;
const LINKED_GLIDE_PAGE_FRACTION = 0.875;
// Link group id -> the motion moving it: { kind, groupId, reference, frame,
// finished, lastTop, velocity, sample(now), shift(delta) }. kind is "glide"
// (wheel, keys), "follow" (a finger on a panel), "fling" (that finger let go)
// or "hold" (the stand-in scrollbar has just moved the group itself, see
// scrollLinkedGroupFromProxy). reference is the panel's .panel-content the
// motion is measured against. A motion stays one frame past its last write
// (finished), so the scroll events that write sets off -- dispatched ahead of
// the next frame's callbacks -- are still recognized as the group's own (see
// the .panel-content scroll listener).
const linkedGlides = new Map();

function bezierPoint(s, p1, p2) {
  const u = 1 - s;
  return 3 * u * u * s * p1 + 3 * u * s * s * p2 + s * s * s;
}

function bezierSlope(s, p1, p2) {
  const u = 1 - s;
  return 3 * u * u * p1 + 6 * u * s * (p2 - p1) + 3 * s * s * (1 - p2);
}

// The curve parameter at which a cubic bezier's time axis (control points x1
// and x2 in [0, 1], so it never turns back) reaches progress (0-1): Newton's
// method, which settles in a few steps wherever the axis is steep enough (the
// wheel glide's slope never drops under 0.8), with bisection to fall back on.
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

// Where a glide is at `now`, and how fast it is moving there (px per ms).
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

// A wheel step's duration: 12 frames at 60Hz up to 120px, one frame less per
// further 60px, never under 6 (Chromium's kInverseDelta).
function wheelGlideDuration(distance) {
  return (Math.min(12, Math.max(6, 14 - Math.abs(distance) / 60)) * 1000) / 60;
}

// The panels of panelState's group a motion moves, panelState included: the
// ones showing their verse text. A member on STR/TSK, or showing no text at
// all, has no verse text to scroll (see syncGroupScroll, panelShowsVerseText),
// and one the hide-linked-panels toggle has hidden, or is still bringing back,
// has no place to keep (see isLinkedPanelLeftOut).
function linkedGlideMembers(groupId) {
  return state.panels.filter((panel) => (
    panel.linkGroupId === groupId
    && panelShowsVerseText(panel)
    && !isLinkedPanelLeftOut(panel)
    && panelElements.has(panel.id)
  ));
}

// Whether panelState's scrolling is its group's to drive (see above):
// panelState is linked, showing its verse text, and has a partner showing
// alongside it to keep in step. What has to be in place before an input even
// starts follows this -- the stand-in scrollbar, and the touch-action that
// hands a finger's drag to the page (see refreshLinkedScrollTakeover).
function linkedScrollTakeover(panelState) {
  if (panelState.linkGroupId == null || !panelShowsVerseText(panelState)) return false;
  if (isLinkedPanelLeftOut(panelState)) return false;
  return linkedGlideMembers(panelState.linkGroupId).length > 1;
}

// Whether a wheel, key, finger or scrollbar drag on panelState moves its group
// right now: as above, and the panel isn't in the middle of a nudge of its own
// (see revealVerseAboveActions). Otherwise the panel just scrolls by itself,
// as an unlinked one does, and passes that on (syncGroupScroll).
function linkedGlideApplies(panelState) {
  return linkedScrollTakeover(panelState) && !isSuppressingGroupScrollSync(panelState.id);
}

function isLinkedGlideActive(panelState) {
  return panelState.linkGroupId != null && linkedGlides.has(panelState.linkGroupId);
}

// Puts every showing member of the group on position, and its stand-in
// scrollbar with it -- every one but sourcePanelId's, when it is that panel's
// stand-in being dragged that the position comes from.
function putLinkedGroupAt(groupId, position, sourcePanelId = null) {
  for (const panel of linkedGlideMembers(groupId)) {
    panelElements.get(panel.id).content.scrollTo({ top: position, behavior: "instant" });
    if (panel.id !== sourcePanelId) mirrorScrollProxy(panel);
  }
}

// Makes motion the group's, in place of whatever was moving it.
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
  // The panel it is measured against is gone, hidden, or no longer one of the
  // panels moving (it switched to STR/TSK, say) -- its scroll range would
  // pull the whole group to the top: the motion just ends.
  const members = linkedGlideMembers(motion.groupId);
  if (
    !reference.isConnected
    || reference.offsetParent === null
    || !members.some((panel) => panelElements.get(panel.id).content === reference)
  ) {
    linkedGlides.delete(motion.groupId);
    return;
  }
  // Something else moved the panel since the last frame -- a render keeping its
  // verse in place as rows above it changed height, say: the motion goes on
  // from there rather than pulling the panel back.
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
  // A fling stops at the top or bottom, as the browser's own does there.
  if (done || (motion.kind === "fling" && clamped !== position)) motion.finished = true;
  motion.frame = requestAnimationFrame(() => stepLinkedGlide(motion));
}

// Sends panelState's group gliding to target (clamped to what content can
// scroll), from wherever it is right now; durationFor(distance) gives the
// step's length in ms, 0 to land on the next frame.
function glideLinkedGroup(panelState, content, target, durationFor) {
  const groupId = panelState.linkGroupId;
  const max = Math.max(0, content.scrollHeight - content.clientHeight);
  const to = Math.min(max, Math.max(0, target));
  const now = performance.now();
  // Mid-glide, the new step starts where the glide is and at its speed; a
  // finger's fling (another input altogether) is just taken over from where it
  // has got to, as the browser cancels it for the wheel.
  const current = linkedGlides.get(groupId);
  let glide = current?.kind === "glide" ? current : null;
  const { position, velocity } = glide
    ? sampleLinkedGlide(glide, now)
    : { position: content.scrollTop, velocity: 0 };
  const distance = to - position;
  let duration = Math.abs(distance) < 0.5 || reducedMotion.matches ? 0 : durationFor(distance);
  // A step that lands mid-glide: no longer than 2.5 times what the distance
  // would take at the current speed, and starting at that speed.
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
  // A wheel or a key is another device: a flick after it starts afresh.
  resetTouchFlingBoost();
}

// Where a glide still on its way is headed, so a further step adds to it
// rather than to the position it has reached so far.
function linkedGlideBase(panelState, content) {
  const motion = linkedGlides.get(panelState.linkGroupId);
  return motion?.kind === "glide" ? motion.to : content.scrollTop;
}

// Whether a scrollable element between the wheel's target and the panel's
// .panel-content can still move that way -- it scrolls first, natively.
function wheelScrollsInnerElement(target, content, deltaY) {
  for (let el = target instanceof Element ? target : null; el && el !== content; el = el.parentElement) {
    if (el.scrollHeight <= el.clientHeight + 1) continue;
    const overflowY = getComputedStyle(el).overflowY;
    if (overflowY !== "auto" && overflowY !== "scroll") continue;
    if (deltaY > 0 ? el.scrollTop < el.scrollHeight - el.clientHeight - 1 : el.scrollTop > 0) return true;
  }
  return false;
}

// overScrollbar: the wheel is over the panel's stand-in scrollbar, which sits
// outside .panel-content (nothing inside the panel to scroll first).
function handleLinkedPanelWheel(panelState, content, event, overScrollbar = false) {
  // Ctrl+wheel (and a touchpad pinch) zooms. A wheel the browser has already
  // started scrolling with can't be taken over (its later events aren't
  // cancelable), so it goes on natively, passed on as before.
  if (event.ctrlKey || !event.cancelable || !linkedGlideApplies(panelState)) return;
  // deltaMode is read first: Firefox only reports a mouse wheel's own line
  // steps when it is.
  const mode = event.deltaMode;
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  if (!overScrollbar && wheelScrollsInnerElement(event.target, content, event.deltaY)) return;
  const unit = mode === 1
    ? LINKED_GLIDE_LINE_STEP
    : mode === 2
    ? content.clientHeight * LINKED_GLIDE_PAGE_FRACTION
    : 1;
  // A mouse wheel's clicks (120 per click in wheelDeltaY) glide, as the
  // browser glides them; a touchpad's pixel-precise deltas don't.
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

// The scroll keys on a focused .panel-content (it is focusable for keyboard
// scrolling), with the browser's own steps: 40px for an arrow, seven eighths
// of the panel for Page Up/Down and Space.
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

// Ends a group's motion on the spot, with no further write, so whatever moves
// its panels next is left alone: a press, a navigation's own scroll to its
// verse (see beginSuppressingGroupScrollSync). The scroll events of its last
// write are then passed on as usual, which changes nothing: it put every
// member on the same position.
function stopLinkedGlide(groupId) {
  const glide = linkedGlides.get(groupId);
  if (!glide) return;
  cancelAnimationFrame(glide.frame);
  linkedGlides.delete(groupId);
}

// Any press stops every glide and fling where it is: grabbing a scrollbar,
// picking a verse, the next-chapter button -- none of it should have the
// panels pulled on by a motion still on its way. (A finger already dragging a
// group keeps it: a second finger is the drag's own business, see
// setupLinkedTouchScroll.) What it stopped is noted for that finger's own
// handler: a tap that stops a fling only stops it, and a quick second flick
// in the same direction is boosted by the first (see touchFlingBoost).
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

// The stand-in scrollbar. A scrollbar drag can't be taken over: the browser
// moves the panel the moment the thumb moves, and every partner would trail it
// by a frame. So a linked panel's own scrollbar stays where it is -- its
// gutter keeps the text exactly as wide as before -- but is painted
// transparent (.panel-content.scrollbar-proxied), and the scrollbar on screen
// is a stand-in laid over it: a narrow scroller (.panel-scroll-proxy) exactly
// as wide as that gutter and as tall as the panel, around a spacer as tall as
// the panel's text, so its thumb has the same size and place, drawn by the
// browser with the same scrollbar-width and scrollbar-color -- hover, press,
// arrows and track clicks all its own. Moving it moves only the stand-in; its
// scroll event then puts every showing member of the group, the panel under it
// included, on that position at once (scrollLinkedGroupFromProxy), so all of
// their text moves in the same frame -- a frame behind the thumb under the
// pointer, rather than one panel behind another. Every other scroll of the
// panel is copied back onto the stand-in (mirrorScrollProxy), and where
// scrollbars overlay the text instead of taking room of their own (phones,
// tablets) there is no gutter, so no stand-in.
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
  // Never pulled out from under the pointer holding it.
  if (elements.scrollProxyPressed) return;
  const top = content.scrollTop;
  if (Math.abs(proxy.scrollTop - top) >= 0.5) proxy.scrollTop = top;
  elements.scrollProxyTop = proxy.scrollTop;
}

// Puts the stand-in scrollbar, and the touch-action a finger needs (see
// setupLinkedTouchScroll), on panelState's panel or takes them off, by
// whether its scrolling is its group's to drive (linkedScrollTakeover).
function refreshLinkedScrollTakeover(panelState) {
  const elements = panelElements.get(panelState.id);
  if (!elements?.scrollProxy) return;
  const { content, scrollProxy } = elements;
  const takeover = linkedScrollTakeover(panelState);
  content.classList.toggle("linked-touch-scroll", takeover);
  const gutter = takeover && content.offsetParent !== null ? content.offsetWidth - content.clientWidth : 0;
  // Runs after every render: only what actually changes is written.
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

// Batches refreshLinkedScrollTakeover for every panel into the next frame:
// called wherever a panel's linking, what it shows, or its size may have
// changed (a render, a row-height pass, a resize, a link or unlink, a partner
// hidden or brought back).
let linkedScrollRefreshFrame = 0;
function scheduleLinkedScrollRefresh() {
  if (linkedScrollRefreshFrame) return;
  linkedScrollRefreshFrame = requestAnimationFrame(() => {
    linkedScrollRefreshFrame = 0;
    for (const panel of state.panels) refreshLinkedScrollTakeover(panel);
  });
}

// The reader moved the stand-in scrollbar to top: the group goes there, every
// member at once.
function scrollLinkedGroupFromProxy(panelState, top) {
  const elements = panelElements.get(panelState.id);
  if (!elements) return;
  if (!linkedGlideApplies(panelState)) {
    // Mid-nudge (see revealVerseAboveActions): the panel goes there by itself
    // and passes it on, as before.
    elements.content.scrollTop = top;
    return;
  }
  const groupId = panelState.linkGroupId;
  resetTouchFlingBoost();
  // Writes nothing itself; it only keeps the scroll events of the write below
  // from being taken for a reader's own (see linkedGlides).
  startLinkedMotion(groupId, { kind: "hold", reference: elements.content, sample: null, shift() {} });
  putLinkedGroupAt(groupId, top, panelState.id);
}

// A finger (or pen) on a linked panel. A touch drag is the browser's to scroll
// natively unless the page has said otherwise before the touch begins: on a
// linked panel showing its verse text, .panel-content.linked-touch-scroll (see
// refreshLinkedScrollTakeover) leaves vertical panning out of its
// touch-action, so a vertical drag comes to the page instead, which moves the
// whole group with the finger (a "follow" motion) and, let go, flings it on
// the way the browser itself would have: Chromium's fling on Android
// (ui/events/mobile_scroller.cc, Android's own OverScroller spline), on
// Windows and Linux (ui/events/gestures/physics_based_fling_curve.cc) and on
// ChromeOS (ui/events/gestures/fling_curve.cc), and UIScrollView's
// deceleration on an iPhone or iPad. The release velocity is Chromium's too (a
// least-squares fit over the last 100ms, ui/events/velocity_tracker), as are
// the boost a quick second flick in the same direction gets
// (ui/events/blink/fling_booster.cc), the touch slop the finger crosses before
// anything moves -- taken off the first move so the text doesn't jump
// (ui/events/gesture_detection/gesture_provider.cc) -- and a tap that stops a
// fling only stopping it.
const TOUCH_SCROLL_PLATFORM = (() => {
  const agent = navigator.userAgent;
  if (/Android/i.test(agent)) return "android";
  if (/iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) return "ios";
  if (/CrOS/.test(agent)) return "chromeos";
  return "desktop";
})();
// slop: px the finger moves before a drag starts; minFling / maxFling: release
// speeds (px per s) under which nothing flings and over which it is capped;
// restricted: Aura's velocity tracker ignores a fit pointing against the way
// the finger went (LSQ2_RESTRICTED).
const TOUCH_SCROLL_CONFIG = {
  android: { slop: 8, minFling: 50, maxFling: 8000, restricted: false },
  ios: { slop: 10, minFling: 30, maxFling: 17000, restricted: false },
  chromeos: { slop: 6, minFling: 30, maxFling: 17000, restricted: true },
  desktop: { slop: 15, minFling: 30, maxFling: 17000, restricted: true },
}[TOUCH_SCROLL_PLATFORM];
// Under the touch layout the panel row's own swipe (setupPanelSwipe) decides
// sideways-or-not at 8px; the vertical drag decides at the same moment, by the
// same measure, so exactly one of the two ever takes a drag.
const TOUCH_LAYOUT_SLOP = 8;
// Held this long without crossing the slop, a press is a long press (text
// selection, the context menu), not the start of a drag.
const TOUCH_LONG_PRESS_MS = 500;

// Chromium's least-squares velocity (ui/events/velocity_tracker): a
// second-degree fit over the samples of the last 100ms (at most 20), its slope
// at the newest one, in px per s. Restricted, a fit pointing against the way
// the finger went over those samples counts as none.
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

// The first-order coefficient of the least-squares polynomial (degree 1 or 2)
// through points {t, y}: the normal equations, by Gaussian elimination.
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

// Chromium's fling booster: a flick that starts within 50ms of stopping a
// fling still going at 350px/s or more, keeps moving the same way at 150px/s
// or more, and is let go at 350px/s or more the same way, flings with the
// first fling's starting velocity added on. start/current: the last fling's
// starting and present velocity (px per s, scroll direction); cutoff: when
// the chance to boost it runs out; lastScroll: the drag's previous move.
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

// A fling's course: velocity (px per s, scroll direction) -> a function of the
// ms since release giving { offset, velocity (px per ms), done }.
function createTouchFlingCurve(velocity, boostMultiplier) {
  if (TOUCH_SCROLL_PLATFORM === "android") return mobileFlingCurve(velocity);
  if (TOUCH_SCROLL_PLATFORM === "ios") return decelerationFlingCurve(velocity);
  if (TOUCH_SCROLL_PLATFORM === "chromeos") return legacyFlingCurve(velocity);
  return physicsFlingCurve(velocity, boostMultiplier);
}

// Chromium's MobileScroller (Android's OverScroller spline): the fling's
// length and duration grow with the release speed, and it eases along a fixed
// spline sampled at 100 points.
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

// UIScrollView's normal deceleration: the speed keeps 0.998 of itself every ms.
const IOS_DECELERATION_RATE = 0.998;

function decelerationFlingCurve(velocity) {
  const initial = velocity / 1000;
  const k = Math.log(IOS_DECELERATION_RATE);
  return (elapsed) => {
    const factor = IOS_DECELERATION_RATE ** elapsed;
    const speed = initial * factor;
    // Done once less than half a pixel is left to go.
    return { offset: (initial * (factor - 1)) / k, velocity: speed, done: Math.abs(speed / k) < 0.5 };
  };
}

// Chromium's FlingCurve (ChromeOS): one fixed curve of offset over time; a
// fling enters it where its speed matches the release speed.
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

// Chromium's PhysicsBasedFlingCurve (Windows, Linux): the distance a constant
// deceleration of 2.7559e-5 inch/ms² would cover, capped at three viewport
// heights (more when boosted), covered along a cubic-bezier whose start
// matches the release speed, over speed / 2300 seconds, at most 2. Chromium
// takes the inch from the touch screen's own size, which a page can't read; a
// laptop or tablet touch screen at its default scaling has about 105-135
// pixels per inch per unit of that scaling, so 120 per device pixel.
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

// Whether a touch at target begins inside something within the panel that
// has a scroll of its own, or takes text input: those keep the browser's own
// handling.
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
  // A press that turned out a drag, or a tap that stopped a fling, mustn't go
  // on to pick a verse: the click it may still produce is swallowed.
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
      // Chromium's tracker forgets a finger that sat still for 40ms.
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
    // Later moves of this finger come here even off the panel, and its
    // release can't land on a verse as a click.
    try {
      content.setPointerCapture(gesture.pointerId);
    } catch {
      // The pointer is already gone.
    }
    gesture.lastY = event.clientY;
    noteBoostScrollBegin(event.timeStamp);
    // The slop is taken off the first move: the text starts from where it is.
    follow(-dy * (Math.max(0, distance - gesture.slop) / distance), event.timeStamp);
  };

  const release = (ended, event) => {
    const { motion, samples } = ended;
    if (linkedGlides.get(panelState.linkGroupId) !== motion) return;
    // The release's own position isn't part of the fit, and a finger held
    // still for 80ms before lifting flings nothing.
    const last = samples[samples.length - 1];
    let fingerVelocity = last && event.timeStamp - last.time < 80
      ? estimateTouchVelocity(samples, TOUCH_SCROLL_CONFIG.restricted)
      : 0;
    fingerVelocity = Math.max(-TOUCH_SCROLL_CONFIG.maxFling, Math.min(TOUCH_SCROLL_CONFIG.maxFling, fingerVelocity));
    if (Math.abs(fingerVelocity) <= TOUCH_SCROLL_CONFIG.minFling) {
      motion.released = true;
      return;
    }
    // A finger moving up scrolls the text down.
    const raw = -fingerVelocity;
    const velocity = boostTouchFlingVelocity(raw, event.timeStamp);
    const curve = createTouchFlingCurve(velocity, Math.abs(velocity / raw));
    // The fling runs from the release, as the browser's does -- but from no
    // further back than about a frame, whatever clock the event was stamped
    // by (one stamped late in the past would start it with a jump).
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

  // The finger let go, was taken by the browser, or lost: the group stays
  // where it left it.
  const drop = () => {
    if (gesture?.motion && linkedGlides.get(panelState.linkGroupId) === gesture.motion) {
      gesture.motion.released = true;
    }
    gesture = null;
  };

  content.addEventListener("pointerdown", (event) => {
    swallowClickBefore = 0;
    if (event.pointerType === "mouse") return;
    // A second finger: a pinch, not this drag.
    if (!event.isPrimary) {
      drop();
      return;
    }
    gesture = null;
    // Not linkedGlideApplies: once the touch-action is on, the browser won't
    // pan this panel even mid-nudge, so the drag is the page's to move.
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
      // Sideways is the panel row's swipe, or the browser's own pan; a press
      // held this long is a long press; and a panel no longer linked by now
      // is left be.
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
    // Something else has taken the group over (a navigation, say): this
    // finger no longer moves it.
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

  // The browser took the touch (a pinch, a sideways pan), or the capture went
  // astray: no pointerup is coming for this finger.
  for (const type of ["pointercancel", "lostpointercapture"]) {
    content.addEventListener(type, (event) => {
      if (!gesture || event.pointerId !== gesture.pointerId) return;
      // Handing the capture from the verse touched to the panel (startDrag)
      // has the verse report losing it.
      if (type === "lostpointercapture" && event.target !== content) return;
      drop();
    });
  }
}

// Linked panels can each show a different set of translations (see
// linkToPanel's own comment), so the *same* verse can naturally need a
// different amount of vertical space in each one -- left alone, that
// would leave the same verse sitting on a different line in each panel's
// own independent scroll, breaking both the "same row" guarantee and the
// scroll sync above (which is just "copy scrollTop," and only lines up
// this way if every row up to that point took up the exact same height in
// both). Pins every linked panel's own row for a given verse to whichever
// one of them actually needs the most room for it, so cumulative height
// up to any verse -- and so scroll position -- stays identical across the
// whole group.
//
// Only the members showing take part. One that a partner's hide-linked-panels
// toggle has hidden (see isLinkedPanelLeftOut) isn't on screen to line up with,
// and its frozenRowHeights below -- the one thing a hidden member can still
// add, since its own rows measure 0 -- would keep stretching the rows of the
// panel left showing to heights only that hidden partner ever needed: blank
// lines under every verse. One still growing back has its text squeezed into
// a sliver, so its rows measure absurdly tall for the length of the animation;
// it joins once it is whole (the pass animateLinkedPanelShow schedules when it
// ends). The panels showing are matched among themselves, and a lone one left
// over has nothing to match, so its rows just go back to their own natural
// height.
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
  // Cleared before any height is read back -- otherwise a stale min-height
  // from a previous pass (now too tall or too short for the current
  // translations/font size) would get baked into this pass's own "natural"
  // measurement instead of a fresh one.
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
  // A member currently showing STR/TSK has no rows of its own to measure
  // above (a study tool replaces its whole panel -- see renderPanelBody) --
  // its own frozenRowHeights snapshot, captured there the instant it
  // switched away from plain text, still counts toward each verse's max
  // here instead. Without this, the other linked panels' own rows would
  // shrink (and visibly jump/rescroll) the moment this one stopped
  // contributing, even though nothing about their own content changed.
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

// A linked group's own translation-chip row (.panel-translation-controls,
// holding the "+" picker and .panel-translation-list) can end up taller in
// one panel than another -- most commonly, one panel's chips overflow into
// a horizontal scrollbar the others don't need yet. Since .panel-header
// sits above .panel-content in each panel's own grid (see .bible-panel's
// grid-template-rows: auto 1fr auto), a taller header pushes that one
// panel's .panel-content down on screen relative to its siblings, even
// though scrollTop and each verse row's own height (see
// equalizeGroupRowHeights) both stay perfectly in sync -- the same verse
// ends up visibly offset between panels by exactly that difference. Same
// membership rule as equalizeGroupRowHeights: only the panels showing.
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
  // Cleared before any height is read back -- same reasoning as
  // equalizeGroupRowHeights's own clear-before-measure pass.
  for (const row of rows) row.style.removeProperty("min-height");
  if (showing.length < 2) return;
  let max = 0;
  for (const row of rows) {
    const height = row.getBoundingClientRect().height;
    if (height > max) max = height;
  }
  for (const row of rows) row.style.minHeight = `${max}px`;
}

// A panel that just left a link group (or whose group just dissolved down
// to a single leftover panel -- see the remaining.length === 1 branches in
// removePanel/unlinkPanel) needs its own last-applied row/header min-
// heights wiped: those were sized to match a partner that's no longer
// there to keep measuring against, and unlike a still-≥2-member group,
// nothing will ever call equalizeGroupRowHeights for it again to clear or
// replace them itself.
function clearPanelRowHeightOverrides(panelState) {
  const elements = panelElements.get(panelState.id);
  if (!elements) return;
  for (const row of elements.content.querySelectorAll(".verse-group[data-verse]")) {
    row.style.removeProperty("min-height");
  }
  elements.panel.querySelector(".panel-translation-controls")?.style.removeProperty("min-height");
}

// equalizeGroupRowHeights above can just have changed a solo-translation
// row's own height to match a taller partner (say, a verse that wraps to
// two lines in a linked plain-text panel, stretching this one's own NOTE-
// only row to match) -- finalizeVerseNoteIconPlacement's inline-vs-below
// choice for that row was already made against its own *un*-stretched
// height at render time, so it needs re-deciding now that the row's real,
// final height has actually landed.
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

// Coalesces however many times a group's rows change in one tick (each
// linked panel's own render calls this once) into a single measure-and-
// apply pass, run once the browser has actually laid out this tick's
// changes rather than mid-way through them.
//
// equalizeGroupRowHeights's own min-height pass can shift *every* member's
// scroll position, not just whichever panel actually triggered it (see its
// own comment) -- including members that never re-rendered at all (their
// rows are the same elements, just given a new min-height). A plain re-
// render's own anchor restore (see captureVerseAnchor/restoreVerseAnchor in
// renderPanelBody) only ever covers the panel that actually re-rendered,
// and even then only up to the point *this* deferred pass runs, so both
// the panel that changed (e.g. gained or lost a translation) and every
// panel just along for the ride need their own on-screen position
// snapshotted now, before the min-heights below ever move anything, and
// restored once they've settled.
//
// That snapshot is taken here, inside the rAF callback -- not eagerly at
// the first scheduling call -- deliberately: a chapter change fans out to
// every linked partner (see goToPassage), each navigating (and re-
// rendering, and scrolling itself to its own target verse) independently
// across an await boundary. The very first of those renders is what
// reaches this function and schedules the rAF in the first place, at
// which point a partner still mid-navigation hasn't re-rendered yet --
// snapshotting it right then would freeze in its stale, pre-navigation
// layout instead of the fresh one this same navigation is about to give
// it. Every one of those cascaded renders finishes (this is still all
// plain async/await, no rAF involved) well before the browser's next
// paint, so waiting until here to snapshot sees each member's own
// final, settled state for this navigation.
//
// A member that is left out for now (see isLinkedPanelLeftOut) gets no anchor:
// where it is scrolled means nothing while it is hidden or squeezed to a
// sliver, and putting it back is what alignGroupScroll is for.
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
    // The rows' new heights change how tall the text is, which the stand-in
    // scrollbars' thumbs follow.
    for (const panel of state.panels) {
      if (panel.linkGroupId === groupId) refreshLinkedScrollTakeover(panel);
    }
  });
}

// Link group id -> id of the panel whose scroll position the rest of the group
// is to be put on once the next pass of scheduleGroupRowHeightSync has settled.
// Set when a member's own text has grown or shrunk (see leadGroupPlace), and
// when hidden members are brought back (see applyLinkedPartnersVisibility
// and animateLinkedPanelShow): a panel that was hidden kept the scrollTop it
// had, while the group moved on without it (setting a hidden panel's scrollTop
// does nothing), and nothing else lines it up with the panel the reader is on
// -- it only ever seemed to, through the scrolling its own reflow caused, which
// is no longer passed on to the others.
const pendingGroupScrollAlignment = new Map();

// Puts every showing member of the group on the scroll position of the
// preferred panel (the one whose toggle was pressed), or of the first showing
// plain-text member when that one can't be the reference -- a panel showing
// STR/TSK has nothing to scroll, its scrollTop says nothing about a verse (see
// the .panel-content scroll listener). Only meaningful once the rows have been
// matched up (equalizeGroupRowHeights), when the same scrollTop is the same
// verse in every member.
function alignGroupScroll(groupId, preferredPanelId) {
  const candidates = state.panels.filter((panel) => (
    panel.linkGroupId === groupId && panelShowsVerseText(panel) && !isLinkedPanelLeftOut(panel)
  ));
  const source = candidates.find((panel) => panel.id === preferredPanelId) ?? candidates[0];
  const content = source ? panelElements.get(source.id)?.content : null;
  if (!content || content.offsetParent === null) return;
  syncGroupScroll(source, content.scrollTop);
  // They all hold the one place from here on (see heldPlace).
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
  // Phone portrait only ever shows one panel at a time (see
  // forcePhonePortraitOnePanel) -- linking two side-by-side panels means
  // nothing there even with several open in state, so the settings popup
  // doesn't show the icon there at all (see the phone-portrait media query in
  // styles.css); it's disabled there as well.
  // Otherwise: already linked always stays clickable (that's how unlinking
  // happens -- see toggleLinkMode); not yet linked just can't be showing
  // prose (verse division off) or pages at the same time (see
  // flowModeEligible and pageModeEligible for the reverse direction, and
  // enterLinkPicking's own exclusion for why such a panel can't be picked as
  // a target either). A second
  // panel to actually link with doesn't need to exist yet -- entering
  // link-picking with only one panel open still works, since the add-panel
  // button itself becomes "add a new panel and link with it" the moment
  // picking starts (see linkToNewPanel).
  // Full screen, there is no other panel in sight to pick (see
  // enterPanelFullscreen).
  elements.linkModeToggle.disabled = phonePortraitLayout.matches
    || (!active && (isFlowing(panelState) || panelState.pageMode || isPanelFullscreen(panelState)));
  elements.linkVisibilityControl.hidden = !active;
  // No longer linked -- there's no group left for this panel's own toggle
  // to be hiding, and if it still had that flag set (or partners still
  // hidden from an earlier click), both need clearing so nothing is left
  // permanently hidden with no toggle left to reveal it. Only when there is
  // something to clear, though: this runs on every render of every panel that
  // isn't linked, and clearing puts the panel's width back (see
  // reapplyPersistedPanelWidth), which takes its chip row out of the layout and
  // back -- the row scrolled sideways to reach STR or TSK lost its place each
  // time a chip was pressed.
  if (!active) {
    if (linkedHidingNeedsClearing(panelState)) clearLinkedPartnersHiding(panelState);
    else syncPersistedPanelWidth(elements.panel, panelState);
  }
  // Linked or not, and showing text or a study tool, decides whether its
  // scrolling is the group's to drive (see refreshLinkedScrollTakeover). Runs
  // on every render, as well as on a link or unlink.
  scheduleLinkedScrollRefresh();
}

// The link icon's own click is an on/off toggle like the verse-division
// icon's (see setVerseDivision), just with a different meaning for "on":
// already linked, a click unlinks outright (nothing
// left to choose); not yet linked, a click starts picking mode instead
// (see enterLinkPicking) rather than turning "on" by itself, since a link
// always needs a second panel to name.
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

// Purely a per-panel display preference -- toggling it never touches
// enabledTranslations or anything a linked partner shares (see
// linkGroupPartners), just this one panel's own translation-line labels
// (see buildTranslationLinesInto).
function toggleTranslationNamesShown(panelState) {
  panelState.translationNamesShown = !panelState.translationNamesShown;
  updateTranslationNameToggleControls(panelState);
  saveState();
  renderPanelBody(panelState);
}

// elements.panel's own [data-verse-layout] attribute (see styles.css --
// .bible-panel[data-verse-layout="columns"] is what actually switches
// .verse-group/.translation-line/.translation-label and reveals
// .panel-column-header) is the single source the CSS keys off; this just
// keeps that and the pill's own .selected/aria-pressed pair in sync with
// panelState.verseLayout, the same way every other settings popup item's own
// update* function does.
// Columns needs real horizontal room per translation that phone portrait
// never has (see the matching CSS, which hides .panel-verse-layout-control
// there entirely) -- so the attribute driving the actual render is forced
// stacked there regardless of the stored preference below, kept as-is for
// when the reader rotates or switches to a wider device. The pill's own
// .selected state still reflects that stored preference, not this forced
// override, so it reads correctly the moment the control (and columns
// rendering) becomes available again instead of flashing the wrong one.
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

// Purely a per-panel display preference, same as toggleTranslationNamesShown
// above -- an explicit set (there's no third state to cycle through) rather
// than a toggle, matching the pill's own two-button "pick one" shape.
function setPanelVerseLayout(panelState, layout) {
  if (layout !== "stacked" && layout !== "columns") return;
  // The rows on screen take the new layout before they are built afresh.
  const putPlaceBack = keepReadingPlace(panelState);
  panelState.verseLayout = layout;
  updatePanelVerseLayoutControls(panelState);
  saveState();
  renderPanelBody(panelState);
  putPlaceBack();
}

// The settings popup (the gear at the panel's top right) replacing the
// reading-mode/link-mode icons' old dedicated, count-gated header slots (see
// the panel template) -- one small menu holding, a row each, top to bottom
// with what each sets written beside it: the page option, the verse view
// pair, the verse separation pair, the verse selection icon, the numbers and
// translation-name icons, the link icon and full screen. Mirrors the
// translation-picker menu's own open/close mechanics (outside-pointerdown/
// Escape-closes, temporarily lifting .panel-translation-controls' own
// overflow: hidden -- see .panel-more-menu-open in styles.css and
// setupDialogTranslationControl's own "open"/"close" for the pattern this
// follows) -- just scoped to one open panel at a time, the same way
// move/link-picking are scoped to one pending target (see
// openPanelMoreMenuId's own declaration up top).
function closePanelMoreMenu() {
  if (openPanelMoreMenuId == null) return;
  const closedId = openPanelMoreMenuId;
  const elements = panelElements.get(closedId);
  openPanelMoreMenuId = null;
  if (!elements) return;
  elements.moreMenu.hidden = true;
  elements.moreToggle.setAttribute("aria-expanded", "false");
  elements.moreToggle.closest(".panel-translation-controls")?.classList.remove("panel-more-menu-open");
  // Page columns left to be picked: the next opening starts with the one book.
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

// The popup reaches down from under the gear as far as its rows go -- unless
// the screen ends first, or the row of panels, which cuts off what reaches
// past its foot (a phone held sideways, say): then it stops 8px short of
// that, and its rows scroll.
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

// A window resized, or a phone turned, with the popup open: fitted again.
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

// Mirrors enterMovePicking exactly (blurred overlay on every visible
// panel, global header collapsed to just add-panel + cancel) -- the one
// difference (see the loop below) is that the panel which started picking
// is excluded from the overlay: it isn't a valid target for itself.
function enterLinkPicking(sourcePanelState) {
  pendingLinkSource = sourcePanelState;
  document.documentElement.classList.add("link-picking-active");
  cancelLinkPickingButton.hidden = false;
  for (const panel of state.panels) {
    const elements = panelElements.get(panel.id);
    if (!elements) continue;
    elements.linkOverlay.hidden = panel.id === sourcePanelState.id;
    // A panel showing prose (verse division off) isn't a valid link target
    // (see flowModeEligible for why linking and prose exclude each other) --
    // still shown blurred like every other non-source panel, but with no
    // arrow icon and no click reaction, rather than looking identically
    // pickable and only failing silently inside linkToPanel once tapped.
    // A panel in page mode isn't one either (see pageModeEligible).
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

// Links pendingLinkSource with targetPanelState: joins the target's own
// group if it already has one (extending it -- this is how a group grows
// past two panels, see linkGroupPartners), or starts a brand new one
// otherwise. The target's own current passage wins for the whole
// resulting group -- linking is "go follow that panel (and whatever
// group it's already part of)," not the other way around.
function linkToPanel(targetPanelState) {
  if (!pendingLinkSource || !targetPanelState || targetPanelState === pendingLinkSource) return;
  const sourcePanelState = pendingLinkSource;
  exitLinkPicking();
  const groupId = targetPanelState.linkGroupId ?? ++linkGroupIdCounter;
  sourcePanelState.linkGroupId = groupId;
  targetPanelState.linkGroupId = groupId;
  updateLinkModeControls(sourcePanelState);
  updateLinkModeControls(targetPanelState);
  // The verse-separation pair's own eligibility also depends on linkGroupId
  // (see flowModeEligible), as the page option's does (see pageModeEligible)
  // -- renderPanelBody would re-sync these on its own eventually, but only
  // for whichever of these two panels (if either) goToPassage below actually
  // navigates; a target already sitting on the source's passage never
  // re-renders at all, leaving its picks stuck showing enabled a moment after
  // they stopped being clickable.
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
  // Extending an existing group whose toggle is already hiding everyone
  // but its own initiator (see toggleLinkedPartnersVisibility) should hide
  // this newly joined panel too, rather than leaving it as the one visible
  // exception to a rule the rest of the group is already following.
  applyLinkedPartnersVisibility(groupId);
}

function linkToNewPanel() {
  if (!pendingLinkSource) return;
  linkToPanel(addPanel({ openBookPicker: false }));
}

// Leaves panelState's own group -- if that drops the group to a single
// remaining panel, that panel's own link stops meaning anything too (a
// "group" of one is just an unlinked panel), so it's cleared alongside.
function unlinkPanel(panelState) {
  const groupId = panelState.linkGroupId;
  if (groupId == null) return;
  panelState.linkGroupId = null;
  updateLinkModeControls(panelState);
  // Mirrors linkToPanel's own pair of calls -- this panel's verse division
  // may now be switched off again (see flowModeEligible), and nothing else
  // here is guaranteed to trigger a re-render that would otherwise notice.
  updateVerseDivisionControls(panelState);
  updatePageModeControls(panelState);
  clearPanelRowHeightOverrides(panelState);
  const remaining = state.panels.filter((other) => other.linkGroupId === groupId);
  if (remaining.length === 1) {
    remaining[0].linkGroupId = null;
    updateLinkModeControls(remaining[0]);
    updateVerseDivisionControls(remaining[0]);
    updatePageModeControls(remaining[0]);
    // The lone survivor's own min-heights were last sized to match
    // whichever partner(s) it was just linked with -- with the group gone,
    // nothing will ever recompute (or clear) them for it again.
    clearPanelRowHeightOverrides(remaining[0]);
  } else if (remaining.length >= 2) {
    // Mirrors removePanel's own equivalent branch: the survivors' spacing
    // was last computed including this panel's rows, so it needs to shrink
    // back down to fit only the group members actually left behind.
    scheduleGroupRowHeightSync(groupId);
    // If the panel that just left was the one hiding the rest of the group
    // (see toggleLinkedPartnersVisibility), its own flag is already gone
    // (updateLinkModeControls above cleared it) but the survivors are still
    // sitting there hidden -- this is what actually reveals them again.
    applyLinkedPartnersVisibility(groupId);
  }
  setActivePanel(activePanelId);
  saveState();
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && pendingLinkSource) exitLinkPicking();
});

// Hebrew/Greek have no per-verse "text" field like the modern translations
// (see getChapter) -- this reconstructs an equivalent plain string per verse
// from the interlinear tokens (just the original-language word forms, space
// joined) so the copy builders below can treat it exactly like any other
// translation. Only called when the copy dialog's version list actually
// includes an original-language id.
async function getInterlinearVerseTextMap(bookIndex, chapter, langId) {
  const data = await getInterlinearChapter(bookIndex, chapter, langId);
  return new Map(data.v.map(([verse, tokens]) => [verse, joinInterlinearWords(tokens.map((token) => token[0]))]));
}

// Space-joined, except right after a maqaf (־): a maqaf-bound Hebrew pair
// is one written unit ("אֶת־הָא֖וֹר"), exactly as Bible Hub's own Hebrew
// text reads it -- only the interlinear's word blocks split it in two.
function joinInterlinearWords(words) {
  return words.reduce((text, word, index) => (
    index === 0 ? word : `${text}${text.endsWith("\u05BE") ? "" : " "}${word}`
  ), "");
}

// ---- HEB, GRK and LXX in the windows with a chip row (copy, highlight, TSK,
// search, bookmarks) ----------------------------------------------------------
// What those windows show of an original language is the verse's original
// words and nothing else -- no transliteration, no English meaning, the way a
// panel's HEB/GRK/LXX row reads once its TRL and ENG lines are switched off.
// It is the very string the copy dialog uses (see getInterlinearVerseTextMap)
// and the search indexes hold (scripts/export_original_search.py).

const originalVerseTextCache = new Map();

// Whether the original language `id` has any text for a book: HEB and LXX only
// for the Old Testament, GRK only for the New. False for any other id.
function originalLanguageCovers(id, bookIndex) {
  const meta = ORIGINAL_LANGUAGE_META[id];
  return Boolean(meta) && meta.testament === testamentForBook(bookIndex);
}

// One chapter of one original language as Map(verse -> text). Kept per
// chapter and language, a few kilobytes each, long after the interlinear
// chapter it was made from (getInterlinearChapter keeps only the last forty)
// has gone: a TSK list or the bookmarks can ask for dozens of chapters. A
// chapter that cannot be read comes back empty, and is asked for again next time.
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

// getChapter's data with the text of the original languages in `order` that
// have any for this book added as `originalTexts` ({ HEB: Map(verse -> text) }):
// what the TSK and bookmark lists and the highlight list read a row's verse
// texts from (see verseTextsOf), so every version of a row comes from the one
// load of its chapter. Returns the cached chapter itself when there is
// nothing to add.
async function getChapterWithOriginals(bookIndex, chapter, order) {
  const data = await getChapter(bookIndex, chapter);
  const ids = [...new Set(order)].filter((id) => originalLanguageCovers(id, bookIndex));
  if (!ids.length) return data;
  const maps = await Promise.all(ids.map((id) => getOriginalVerseTexts(bookIndex, chapter, id)));
  return { ...data, originalTexts: Object.fromEntries(ids.map((id, index) => [id, maps[index]])) };
}

// What one verse of a chapter says in each version: the chapter file's own
// `texts` object, with the original-language text of the verse (see
// getChapterWithOriginals) under HEB/GRK/LXX where there is one. `{}` for a
// verse the chapter does not have.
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

// Puts a verse's original words into a window's text element (a result line's
// .search-match-text, or -- `target` -- the highlight mark inside it). Hebrew
// reads right to left, so its line is dir="rtl" (the CSS right-aligns it, as a
// panel's Hebrew row is, see .search-match-line > [dir="rtl"]); the
// variant and compound marks inside a Greek word get the same line-height-0
// span a panel gives them (see fillInterlinearOriginal).
function fillOriginalLanguageText(container, id, text, target = container) {
  container.lang = translationLanguage(id);
  if (id === "HEB") container.dir = "rtl";
  fillInterlinearOriginal(target, text);
}

// The copy as verse lines: `entries` are the passage's verses in order, each
// { chapter, verse, texts } (texts as verseTextsOf gives them, the original
// languages' words included), `reference` the passage as formatVerseRefs
// writes it. A verse is numbered by its verse number -- or chapter:verse when
// the passage runs over several chapters.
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
      // An original language with no text for the passage (the Septuagint
      // lacks some chapters outright) leaves no heading with nothing under it.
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
      // With only one version there's nothing to visually separate within
      // a verse's own block, so skip the blank line and keep verses back
      // to back; multi-version blocks still get one to set them apart.
      if (translations.length > 1) lines.push("");
    }
  }
  return lines.join("\n").trim();
}

// The reading-mode-on counterpart to buildCopyText: always one flowing-
// prose block per version (there's no verse-by-verse interleaving of
// continuous prose), reusing buildReadingCopyBody for the body itself --
// per explicit request, copying this way with two-plus versions selected
// always reads as "version by version", never interleaved.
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
  // A dimmed chip stays in the row but isn't copied. Neither is an original
  // language that has no text in this book's testament (HEB and LXX are the
  // Old Testament's, GRK the New's): the row keeps its chip, the copy leaves
  // out the heading it would have had.
  const chosen = copyTranslationOrder.filter((id) => !copyTranslationStyle.dimmedTranslations.includes(id));
  const translations = chosen.filter((id) => !ORIGINAL_LANGUAGE_IDS.includes(id) || originalLanguageCovers(id, book));
  if (!translations.length) {
    copyStatus.textContent = uiWords(chosen.length
      ? `Nothing to copy here: ${ORIGINAL_LANGUAGE_TESTAMENT_NOTE}`
      : "Select a version.");
    return;
  }
  // Each chapter of the passage once, with the original languages' words of
  // every one selected (see getChapterWithOriginals).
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

// Like appendLookupField, but for the "Original Word" field specifically:
// Bible Hub sits at the trailing edge of its own value row rather than a
// separate row of its own -- its hidden/href state is already managed by
// the caller (showEntry's own entry-loaded branch), so re-appending the
// same link element here each time just moves it into the new field set.
// What Bible Hub itself shows for a word it gives no Strong's number (see
// isClassicalStrongsCode): the word, its pronunciation, its meaning here
// and its parsing -- no dictionary fields, and (the caller returns before
// renderConcordanceSection) no concordance either. A bare code typed or
// linked with no word behind it just says so.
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

// Bible Hub sits at the trailing edge of this row, flush with the right edge
// of the nav row above it (the search button's) -- the spot the fold chevron
// used to take beside it before that moved to the fold bar under the entry
// (see buildStrongsSection).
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

// The two states of a fold bar's chevron: while the block above it shows the
// chevron points up (pressing it folds the block away), and once it is folded
// it points down (pressing it brings the block back).
const FOLD_BAR_ICONS = {
  expanded: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"></path></svg>',
  collapsed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>',
};

// The fold bar (see .fold-bar in styles.css): a hairline across the full
// width with one button in the middle of it, closing a block of content that
// can be folded away -- the Strong's entry in the Strong's views, the KJV and
// 개역개정 verse text in the TSK ones. While the block shows, the chevron
// points up and the bar stands right under the block; pressing it hides the
// block, which leaves the bar as the first thing in the view, at its top, with
// the chevron pointing down; pressing it again brings the block back and the
// bar drops to the foot of it.
//
// `state.collapsed` is where the view remembers the choice -- an object the
// view owns, outside whatever it rebuilds on the next word or verse -- and
// `apply(collapsed)` is the view's own way of showing it (a class on the
// container, which the CSS keys on). The bar syncs once as it is built, so a
// view that rebuilds comes back folded or open the way it was left.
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

// The Strong's views' first row: an entry's rows (`fields`, the
// .word-dictionary-fields container) with the fold bar right under them -- after
// the Morphology row, or after the note that closes an entry the dictionary has
// no text for. A long entry (a many-line Definition, say) leaves the
// Englishman's Concordance below it little room, so the bar folds the whole
// entry away -- every field, the Original Word row and Bible Hub included --
// and the concordance moves up into the room. The bar is not inside `fields`
// but beside it: an entry taller than the view scrolls on its own (see
// .word-dictionary-fields), while the bar stays in sight below it instead of
// being clipped off with the end of the entry.
//
// `details` ({ collapsed }, one object per view that keeps the choice -- the
// dialog's own, or one per panel's STR pane) is where the view remembers it,
// so the next word looked up in the same view (which builds a fresh section)
// comes up folded or open the same way. Without it (nothing worth folding: "No
// dictionary entry found.") there is no bar.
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

// Under the verse text of a TSK view -- `section` is the .tsk-verse-section
// that the dialog's, or a panel pane's, KJV and 개역개정 lines sit in. Folding
// hides those lines, so the bar stands at the top of the view with the cross
// references right below it.
function appendTskVerseFoldBar(section, state) {
  section.append(buildFoldBar(state, {
    hideLabel: "Hide verse text",
    showLabel: "Show verse text",
    apply: (collapsed) => section.classList.toggle("tsk-verse-section--collapsed", collapsed),
  }));
}

// Matches Strong's codes as they appear in derivation text (e.g. "G1615",
// "H08012" -- Hebrew codes here are sometimes padded to 5 digits, unlike
// this app's own 4-digit-padded data keys, hence the normalize step below).
const STRONGS_CODE_RE = /([GH])(\d{1,6})/g;

function normalizeStrongsCode(letter, digits) {
  return `${letter}${String(Number(digits)).padStart(4, "0")}`;
}

// Word Origin and Definition text often reference other Strong's codes
// ("from G1537 and G5055"); wrap each as a button that reopens this same
// dialog for that code, so following a reference doesn't require a fresh
// word click.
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

// Keeps the TSK/search/word-dictionary dialogs the same height as the
// reading panel behind them. Re-run on window resize while one is open,
// since the panel's own height is viewport-dependent. Skipped on mobile/
// touch layouts, where these dialogs go edge-to-edge full screen instead
// (see the mobile @media rules) -- matching panel height there would leave
// a gap rather than true full screen.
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
    // The shell lives inside the dialog's 1px border, so it takes the
    // dialog's inner height, not the panel's whole border-box height. At the
    // panel's it ran 2px past the dialog's inner box, which overflow: hidden
    // turned into 2px of scrollable overflow -- and anything that scrolls
    // such a box (focus or scrollIntoView near its bottom, a selection drag)
    // slid the whole dialog up under its own top edge.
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

// Shared by the two ways this dialog gets its content: clicking an
// interlinear word (word has book/chapter context via panelState, plus its
// own verse, for the Morphology toggle's default) and clicking a Strong's-code
// link inside a Word Origin field (just the code -- there's no clicked
// instance, so the Morphology toggle has nothing to default to and stays
// disabled).
// e.g. "H0430" -> https://biblehub.com/hebrew/430.htm -- Bible Hub keys its
// per-number pages by the plain number, no letter prefix or zero-padding.
function biblehubUrl(code) {
  const language = code[0] === "H" ? "hebrew" : "greek";
  return `https://biblehub.com/${language}/${Number(code.slice(1))}.htm`;
}

function strongsCodeFromParts(lang, number) {
  return `${lang}${String(number).padStart(4, "0")}`;
}

// A small single-select dropdown styled like the translation picker's own
// menu (see .translation-picker-menu) instead of a native <select>, so
// picking Hebrew/Greek reads consistently with the rest of the dialog.
const STRONGS_LANG_LABEL = { H: "Hebrew", G: "Greek" };
let strongsLangCurrent = "H";

function strongsLangValue() {
  return strongsLangCurrent;
}

// Un-padded ("1 - 5624") on mobile, where the code field is sized to fit
// exactly this shorter text (see the mobile .strongs-nav-number-wrap
// override) instead of the desktop field's own, more spelled-out
// "0001 - 5624".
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

// Keeps the placeholder text in the right format if the layout crosses
// the mobile breakpoint (e.g. rotating a tablet) while the dialog is open.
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

// Keeps the language picker, number field, and transliteration field all in
// sync with whichever word is currently loaded, so an arbitrary jump via
// the search button always continues from where the dialog actually is
// rather than whatever was last typed -- and clicking a different
// interlinear word (or paging through history) doesn't leave the previous
// word's own spelling sitting in the transliteration field.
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

// The search button reads the language/number fields live (rather than the
// word that was last rendered), so switching the language picker or editing
// the number always wins over whatever was loaded before.
function goToStrongsNavNumber(number) {
  const lang = strongsLangValue();
  const clamped = Math.min(Math.max(1, number), STRONGS_MAX_NUMBER[lang]);
  openStrongsDialogForCode(strongsCodeFromParts(lang, clamped));
}

// Clears whatever code was last loaded so typing a new one never requires
// manually deleting the old value first; the placeholder (this language's
// own range, see setStrongsLangValue) shows through immediately after. If
// the field is left empty -- clicked into, then clicked away from without
// typing anything -- the cleared value quietly reappears on blur instead
// of staying blank.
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
  // A fully-typed code, once you click away, fills the transliteration
  // field in with this language's own word for it -- the mirror image of
  // the transliteration field auto-filling this one (see
  // renderStrongsSuggestions below).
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

// The only diacritics this app's own Bible Hub-style transliteration ever
// uses (see bible_hub_translit in scripts/export_strongs.py): "é"/"ó" for
// Greek eta/omega, and an apostrophe/backtick marking a Hebrew aleph/ayin.
// None of those are things you'd know to type (or can type at all, for
// the accents) on a plain keyboard, so they're folded away for matching
// purposes only -- the suggestion list and the committed input value
// still show the real spelling.
const STRONGS_SEARCH_KEY_FOLD = { é: "e", ó: "o", "'": "", "’": "", "`": "" };
function strongsSearchKey(text) {
  return text.toLocaleLowerCase().replace(/[éó'’`]/g, (ch) => STRONGS_SEARCH_KEY_FOLD[ch]);
}

// Builds a per-language, alphabetically-sorted {code, lemma, translit}
// list from the same data the dictionary fields use (see getStrongsData),
// so typing a transliteration can be matched/autocompleted without a
// second fetch.
let strongsTranslitIndexPromise = null;
// Same clear-the-memo-and-rethrow-on-failure treatment as getStrongsData
// (which this itself now surfaces if that fetch failed) -- otherwise this
// index's own cache would stay locked onto an empty result forever too,
// independent of getStrongsData ever recovering.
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

// Transliteration field: typing searches by Roman-letter spelling instead
// of by number. strongsEnglishCommitted is the value that quietly
// reappears if the field is focused (which clears it, ready to type a
// fresh search) and then left again without finishing a new one -- same
// pattern as strongsNavNumberBeforeFocus above, just named for what it
// holds here, since a suggestion click or an exact-match keystroke (not
// only blur) can also move it forward.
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

// On mobile the transliteration field is packed in alongside four other
// controls (history arrows, language picker, code field, search), so it's
// much narrower than a suggestion like "H6513 Purah" needs -- widen the
// dropdown out to the whole nav row's own bounds instead (mirrors
// setupCombobox's positionMenu, which re-anchors the book combo's dropdown
// to .panel-selectors for the same reason). Desktop has plenty of room in
// the field itself, so this is a no-op there.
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

// Suggestions are filtered to the currently-selected language (see
// strongsLangValue) -- typing "pu" while Greek is selected only offers
// Greek words, e.g. an "H0000 pual"-style Hebrew match never shows up
// until Hebrew is picked.
async function renderStrongsSuggestions(query) {
  const trimmed = strongsSearchKey(query.trim());
  if (!trimmed) {
    closeStrongsSuggestions();
    return;
  }
  const index = await getStrongsTranslitIndex().catch(() => ({ H: [], G: [] }));
  if (strongsSearchKey(strongsNavEnglish.value.trim()) !== trimmed) return; // superseded by a later keystroke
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
    // Keeps focus on the input through the click (no default mousedown
    // focus-shift to the button), so the blur handler below never fires
    // and restores the pre-edit value out from under this selection.
    option.addEventListener("mousedown", (event) => event.preventDefault());
    option.addEventListener("click", () => chooseStrongsSuggestion(item));
    strongsNavSuggestions.append(option);
  }
  positionStrongsSuggestions();
  strongsNavSuggestions.hidden = false;
  // Finishing an exact match commits it immediately -- no need to open
  // the list and click something already fully typed.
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
// Same reasoning as .strongs-nav-suggestion-option's own mousedown guard --
// without it, the mousedown's default focus-shift blurs the input first,
// which can restore strongsEnglishCommitted out from under this click
// before it ever runs.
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

// Either field alone is enough to search: the code field wins if it's
// filled in, otherwise an exact transliteration match (in the
// currently-selected language) is looked up -- matching the fields' own
// auto-fill of each other, so whichever one you actually finished typing
// already has (or resolves to) everything needed.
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

// Mirrors the TSK/search dialogs' own back/forward history (see
// recordTskHistory/moveTskHistory) but for Strong's codes: the prev/next
// arrows page through every code this dialog has shown, not +/-1 on the
// loaded number -- jumping to an arbitrary code (via the language picker +
// number field + search button) is what those are for instead. One shared
// list of words (not word+panelState pairs -- there's no single "right"
// panel for an entry once it can be shown in any of several at once, so
// whichever pane or dialog is doing the paging always renders into
// itself, not wherever an entry originally came from): every embedded STR
// pane (see createEmbeddedStrongsTool) and this dialog all record into and
// page through the exact same history, whichever of them a given lookup
// happened in -- registerStrongsHistoryButtons is what keeps every one of
// their own prev/next arrows (not just this dialog's) in sync with it.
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

// Moves the shared position and returns the word landed on (or null if
// there's nowhere to move) -- rendering it is the caller's own job, since a
// dialog and an embedded pane each have their own render function.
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

// Returns an unregister function -- a panel's own nav (unlike this
// dialog's, registered once below for the app's whole lifetime) needs one,
// since its buttons stop existing whenever that panel is removed.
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

// Whether the dialog's Strong's fields are folded away (see
// buildStrongsSection) -- kept here, outside the content that every
// lookup rebuilds, so it holds across words and across the dialog closing and
// opening again. Each panel's own STR pane keeps one of its own instead.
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
  // allSettled rather than all: either fetch failing used to leave this
  // stuck on "Loading…" forever (nothing else would ever retry it) --
  // one failing on its own now still lets the other's data show.
  const [entriesResult, concordanceResult] = await Promise.allSettled([
    getStrongsData(),
    getEnglishmansEntry(word.strongs),
  ]);
  if (!strongsDialog.open) return;
  const entries = entriesResult.status === "fulfilled" ? entriesResult.value : {};
  const concordance = concordanceResult.status === "fulfilled" ? concordanceResult.value : null;
  const entry = entries[word.strongs];
  setStrongsEnglishCommitted(entry?.translit ?? "");
  // Bible Hub only covers the classical (1890) Strong's numbers this
  // dictionary itself is keyed by -- STEPBible's own numbering goes well
  // beyond that (see the fallback below), and linking there for one of
  // those would 404, so it only shows once there's a real entry to match.
  strongsBiblehubLink.hidden = !entry;
  if (entry) strongsBiblehubLink.href = biblehubUrl(word.strongs);
  // A dedicated wrapper (rather than appending fields straight into
  // strongsDialogBody) keeps it down to exactly two children -- the entry
  // (its fields and the fold bar under them, see buildStrongsSection), then
  // the concordance section -- so #strongs-dialog-body can use the same
  // auto/1fr grid split as .lookup-shell to let the concordance section grow
  // to fill the rest of the dialog's height.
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
    // STEPBible's interlinear tagging uses its own "Extended Strong's"
    // numbers for words the classical 1890 Strong's dictionary never
    // covered (proper nouns, rarer words, finer-grained verb forms, etc.),
    // so strongs-concordance.db has nothing under this code -- fall back
    // to what the interlinear tagging itself already gave us for this
    // word (see the token tuple in renderPanelBody/buildInterlinearWordRow)
    // instead of leaving the dialog looking empty.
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
  // Only an entry (or the fallback built from the interlinear's own tagging)
  // has anything worth folding; "No dictionary entry found." doesn't.
  strongsDialogBody.replaceChildren(
    buildStrongsSection(fields, entry || word.gloss || word.transliteration ? strongsDialogDetails : null),
  );
  strongsDialogBody.scrollTop = 0;
  await renderConcordanceSection(panelState, word, concordance);
}

// The merged dictionary popup: Strong's lexicon fields first, then the
// Englishman's concordance occurrences for the same Strong's code below.
async function openStrongsDialog(panelState) {
  const word = panelState.selectedWord;
  if (!word) return;
  strongsDialog.showModal();
  // showModal() auto-focuses the first focusable descendant when nothing
  // requests focus itself -- here that's the close button, which then
  // sits with a visible focus ring for no reason a user actually did.
  // Focusing the dialog itself (valid per spec while it's open) is a
  // neutral target with no such ring instead.
  strongsDialog.focus();
  syncDialogHeightToPanel(strongsDialog);
  await renderStrongsDialog(word, panelState);
}

// A Strong's code linked from inside a Word Origin field -- the dialog is
// already open, so this just swaps its content in place.
async function openStrongsDialogForCode(code) {
  await renderStrongsDialog(
    { strongs: code, original: code, lang: code.startsWith("H") ? "he" : "grc" },
    activeOrFirstPanel(),
  );
}

function closeStrongsDialog() {
  strongsDialog.close();
}

// Builds the Englishman's Concordance section: just the results (a book nav
// and the verse list), with no heading of its own -- the dialog used to put a
// bold "Englishman's Concordance" title above them, which the panel's
// embedded STR pane never had, and which only took up room the results could
// use. side is only ever passed by an embedded caller (see
// createEmbeddedStrongsTool), so it doubles here as the signal for which of
// the two layouts to build. Every occurrence of this Strong's number always
// shows, regardless of the grammatical form of the word that was actually
// clicked -- there used to be a Morphology toggle here to narrow that down,
// but "does this verse use the same root word" is what this list is for, not
// "does it use the exact same inflected form."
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

// Word-search-style master/detail, grouped by book instead of by anchor
// word: a left nav of "Book (count)" buttons, and a right column of
// search-result-style rows with the occurrence's own phrase highlighted in
// the KJV verse text.
// isStillWanted lets a caller bail out of a still-in-flight fetch once its
// own target container is no longer the live one to render into -- the
// modal dialog (the only caller until the embedded study-tool panes below)
// checks strongsDialog.open; an embedded pane checks container.isConnected
// instead, since it has no dialog to ask.
// Scrolls `list` alone to bring one of its own descendants (`target`) to
// its own top edge -- unlike target.scrollIntoView({block: "start"}), which
// walks every scrollable ancestor in turn, not just the nearest one. Both
// this results list and its surrounding .lookup-body count as "scrollable"
// there (overflow: hidden still qualifies, not just auto/scroll), and
// .lookup-body's own content already runs a few px taller than its fixed
// height in these dialogs/panes -- scrollIntoView "fixing" that latent
// overflow as a side effect nudges the whole body up along with the list,
// clipping the word-info fields sitting above the list entirely off the
// top. Used by the Englishman's Concordance nav below and both of TSK's
// own anchor-word navs (createEmbeddedTskTool/renderTskReferenceList),
// which share this exact same nested-scroll-container shape.
function scrollListItemIntoView(list, target) {
  if (!target) return;
  // Rows that fill in while the list is still gliding to its target would
  // change the height of everything between here and there and leave it
  // landing short; a list with lazily filled rows (createLazyRowHydrator) is
  // told to wait until the glide has settled, and to keep the target at its
  // top edge through the fills that follow (see pin there): the rows around
  // where it lands are still bare when the glide is aimed, so their filling
  // in afterwards moves it -- and a list whose rows are still bare can be too
  // short to bring a late section to the top at all until they fill.
  const hydrator = lazyRowHydrators.get(list);
  hydrator?.hold();
  hydrator?.pin(target);
  const delta = target.getBoundingClientRect().top - list.getBoundingClientRect().top;
  list.scrollTo({ top: list.scrollTop + delta, behavior: "smooth" });
}

// A concordance or TSK list can touch hundreds of chapters, and a row's text
// comes out of its chapter's own file (every version of that whole chapter --
// and, for the concordance, the chapter's interlinear file too). Fetching all
// of them before showing anything made a common word's list take many seconds
// and well over a thousand requests (590 chapters for Elohim). Instead the
// rows are built at once, bare -- a reference and its buttons -- and each row's
// text is filled in only once it is within `lookahead` px of the visible part
// of its scrolling list, a chapter at a time (every row of that chapter at
// once, then nothing more to keep): the list is there immediately, and what is
// scrolled to fills in a moment after.
//
// - `load(key)` fetches what the rows of one chapter need and resolves to it;
//   each row's own `fill(data)` (see register) draws that row's text from it.
// - Newly wanted chapters are served last-in first-out and dropped again if
//   their rows scroll away before the fetch starts, so a quick scroll doesn't
//   queue up the whole stretch it passed over. `concurrency` caps how many
//   chapters are in flight.
// - The margin is only below the visible part, so the rows being filled are
//   the ones in view and below it -- except that a chapter fills all its rows
//   at once, and some of them can be above. What grows above the row being
//   read would push it down, so fillRows measures that row (the first one in
//   view by more than a sliver) before and after and moves the scroll position
//   along by however far it was pushed.
// - hold() pauses new fetches and fills until the list has stopped scrolling
//   (see scrollListItemIntoView).
// - pin(element) is the section a nav click sent the list to: until the reader
//   scrolls or presses the list themselves, every fill puts it back at the
//   list's top edge instead of holding the first row in view still -- the
//   rows that fill in once the list lands are the bare ones around the target
//   (and, through their chapters, others far above it), and holding the first
//   row in view still let them push the target down out of sight.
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

  // Rows that show less than this much of themselves above the top edge don't
  // count as being read: a row grazing the edge by a pixel or two (a scroll
  // position is whole pixels, so this happens) growing is not what should hold
  // the scroll still.
  const SLIVER = 8;

  // Brings the pinned section (see pin) back to the list's top edge. While the
  // glide to it is still under way (held), the glide is aimed again rather than
  // cut short by a jump; once it has settled, the list just moves by the gap.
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

  // The reader taking the list over -- a wheel turn, a touch, a press (the
  // scrollbar's included) or a key -- ends the pin: from then on a fill holds
  // what they are reading still, as for any other scroll. The list's own
  // programmatic scrolls make none of these, so they never end it.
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

// What a TSK row needs: its chapter's text (a failed fetch leaves the row
// without text rather than failing anything else).
// `order` is the list's own version set: the chapter comes back with the
// original-language text of whichever of HEB/GRK/LXX are in it (see
// getChapterWithOriginals), for verseTextsOf.
function loadChapterForRow(key, order = []) {
  const [bookId, chapter] = key.split(":").map(Number);
  return getChapterWithOriginals(bookId, chapter, order).catch(() => null);
}

// One <svg> icon button's markup, parsed once and then cloned: a long list
// builds three of these per row, and parsing the same string thousands of
// times was a noticeable part of building the list.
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

// code is the Strong's number being looked up (word.strongs) -- occurrences
// only carry the KJV/GAE rendering of each occurrence, not the original
// Greek/Hebrew text itself, so each result row's own original-language line
// (see buildConcordanceResultRow) is built separately here from each
// occurrence's chapter's own interlinear data instead, matched by this code.
async function renderConcordanceResults(container, occurrences, lang, isStillWanted = () => strongsDialog.open, panelState, side, code) {
  const embedded = side !== undefined;
  if (!isStillWanted()) return;
  if (!occurrences.length) {
    showLookupEmpty(container, "No occurrences for this form.");
    return;
  }

  // The rows below are built bare and filled in lazily, a chapter at a time as
  // they near the screen (see createLazyRowHydrator) -- a common word's
  // concordance spans hundreds of chapters, each needing its text file and its
  // interlinear file, so fetching them all before showing anything took many
  // seconds. A chapter whose files fail to load just leaves its rows without
  // the inline KJV/GAE/original-word preview, as it always did, and never
  // holds up any other row.
  //
  // The source dataset's occurrence order isn't chapter/verse order within a
  // book (it's some cross-book concordance ordinal), so sort each group.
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

  // The same Strong's-tagged word can occur more than once in one verse
  // (occurrences carries one entry per *word*, not per verse) -- grouped
  // here into one row per verse instead of one per word, so that verse
  // isn't listed twice; buildConcordanceResultRow shows every one of that
  // row's matches together instead (see its own comment).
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

  // One chapter's text file and its interlinear file, fetched together; either
  // failing leaves just that half out (the row shows what it did get).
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

// TSK's own anchor text (e.g. "Is the Lord's") routinely uses a plain
// straight apostrophe where the real KJV verse text has a curly one (e.g.
// "Is the LORD’S") -- matching either literal character as the needle's
// own apostrophe lets the two line up regardless of which style either
// side happens to use.
const APOSTROPHE_RE = /['‘’]/g;
const APOSTROPHE_CLASS = "['‘’]";

// Finds every place `needle` stands as whole word(s) in `text`, as
// [start, end] pairs in reading order -- a plain substring search
// would also match "me" inside "come"/"came"/"comest", "he" inside "the",
// and so on, so this requires a non-word boundary (or start/end of
// string) on both sides instead. \b is an ASCII-word-character boundary,
// meaningless (and never matching) around non-Latin scripts like Korean --
// see findPhraseMatch for that case instead.
//
// \b itself only fires at a transition between a word character and a
// non-word one (start/end of string counts as the non-word side) -- a
// needle that already ends (or starts) on punctuation, like a whole verse
// quoted up to its own closing period, has no such transition to find at
// that edge when it also happens to sit at the very start/end of `text`,
// so requiring \b there unconditionally made those anchors silently fail
// to match at all. Only asking for a boundary on the sides that actually
// end on a word character avoids that false negative without losing the
// original word-boundary guard where it's still needed.
function findWordMatches(text, needle) {
  if (!needle) return [];
  const escaped = escapeRegExp(needle).replace(APOSTROPHE_RE, APOSTROPHE_CLASS);
  const leadBoundary = /^\w/.test(needle) ? "\\b" : "";
  const trailBoundary = /\w$/.test(needle) ? "\\b" : "";
  const pattern = new RegExp(`${leadBoundary}${escaped}${trailBoundary}`, "gi");
  return Array.from(text.matchAll(pattern), (match) => [match.index, match.index + match[0].length]);
}

// Same idea as findWordMatches but a plain substring search -- for scripts
// (Korean's GAE text, here) where \b's ASCII-only definition of "word
// character" never brackets a real word boundary at all.
function findPhraseMatch(text, needle) {
  if (!needle) return null;
  const index = text.indexOf(needle);
  return index === -1 ? null : [index, index + needle.length];
}

// Highlights every occurrence of every phrase in `phrases` (each may be
// more than one word, e.g. "of Paul") within the fetched verse text --
// the same Strong's word occurring more than once in one verse (see
// buildConcordanceResultRow) means more than one phrase can need marking,
// and a repeated phrase needs every one of its own occurrences marked too,
// not just the first. exact selects a plain substring search (Korean's
// GAE text -- \b's ASCII-only definition of "word character" never
// brackets a real boundary there) over the default word-boundary match.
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
  // Sorted and merged so two matches that overlap (or are simple repeats
  // of each other) don't double up on the same stretch of text.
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

// Expands the abbreviated grammar code shown next to a concordance
// reference (e.g. "V-Qal-Perf", "Adj-NMP") into a full phrase for the
// morphology popup -- see toggleMorphologyPopup. Hebrew codes are this
// app's own Bible-Hub-style conversion of the KJV module's numeric
// Strong's morphology numbers (see hebrew_grammar_display in
// scripts/build_englishmans_concordance.py). Greek codes are converted
// from Robinson's own tagging to Bible Hub's display convention right
// here (see toBibleHubGreekCode) -- the two use the same letters for
// everything, but in a different order, and Bible Hub spells out
// multi-letter part-of-speech prefixes ("Adj", "PPro", ...) where
// Robinson's raw tagging uses a single letter.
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
// X (tense) and E/D/O/N/Q/X (voice) are Robinson's own less-common codes for
// deponent/impersonal/untagged forms -- verified letter-by-letter against
// live Robinson's-Morphological-Analysis-Codes pages (studybible.info/mac/...)
// for real occurrences of each: V-ADP-NSM ("middle Deponent"), V-AOI-3S
// ("passive depOnent"), V-PNI-3P ("middle or passive depoNent"), V-PEI-3S
// ("Either middle or passive"), V-PQI-3S ("Impersonal active"), V-PXI-1S
// ("no voice stated"), V-XXM-2S ("no tense stated (adverbial imperative)").
// Missing any one of these previously blanked the whole expansion down to
// just "Verb" (see the tenseName/moodName/voiceName guard below).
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
// Robinson's tagging marks a handful of nominals that never decline at all
// (foreign proper names, numerals, transliterated letters, titles) with one
// of these suffixes instead of a case+gender+number block -- e.g. Δαυίδ is
// just "N-PRI", not "N-GMS", even where it functions as a genitive. These
// must never be run through the case+gender+number reorder/expansion below.
const GREEK_INDECLINABLE_NAMES = {
  PRI: "Proper Noun, Indeclinable",
  OI: "Numeral, Indeclinable",
  LI: "Letter, Indeclinable",
  TI: "Title, Indeclinable",
};

// Robinson's own raw tagging spells a verb's 2nd block [tense][voice][mood]
// and a nominal's (or a participle's own) case block [case][number][gender]
// -- Bible Hub always shows the last two of those swapped ([tense][mood]
// [voice], [case][gender][number]), confirmed directly against several
// live Bible Hub pages spanning verbs, participles, and adjectives. A
// personal/possessive pronoun's own case block also carries a person digit
// on Bible Hub (e.g. "PPro-GM3S") that Robinson's tagging doesn't capture
// at all (there's nothing to move -- it's just absent here).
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

// A verb's 2nd block is [tense][mood][voice], its 3rd is case+gender+number
// for a participle, person+number for any other finite mood, or absent for
// an infinitive -- everything else (nominals, particles, etc.) is just a
// single case+gender+number block (or nothing, for an indeclinable word).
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
        // Tense-Mood-Voice, matching Bible Hub's own phrasing exactly
        // (confirmed against several live pages, e.g. "Aorist Indicative
        // Active", "Present Participle Active") -- not Tense-Voice-Mood.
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

// STEPBible's own Hebrew/Aramaic morphology codes (its "TEHMC" scheme --
// see STEPBible-Data's "Morphology codes/TEHMC..." documentation and
// scripts/export_interlinear.py), decoded structurally the same way
// toBibleHubGreekCode/expandGreekMorphologyPart decode Robinson's Greek
// tagging, into the terms Bible Hub's own hebrewparse.htm uses. A code
// starts with its language letter (H=Hebrew, A=Aramaic); a word made of
// several morphemes (e.g. article+noun) strings them together with "/",
// dropping every morpheme's own language letter but the first (STEPBible's
// own documented convention) -- expandStepBibleHebrewMorphology re-fills it
// from the previous morpheme before decoding each one.
// The rarer stems (Hebrew D/O/c/u, Aramaic i) cover only a handful of
// words, all of them straight from STEPBible's own TEHMC code list.
const HEBREW_STEM_LETTER_NAMES = {
  H: {
    q: "Qal", N: "Niphal", p: "Piel", P: "Pual", h: "Hiphil", H: "Hophal", t: "Hithpael", v: "Hishtaphel",
    D: "Nithpael", O: "Polal", c: "Tiphil", u: "Hothpaal",
  },
  A: { a: "Aphel", e: "Shaphel", h: "Haphel", H: "Hophal", i: "Hitpeel", M: "Hitpaal", P: "Hitpeel", p: "Pael", Q: "Peil", q: "Peal", u: "Hitpael", v: "Ishtaphel" },
};
// Finite-form letters only -- Participle/Participle-passive ('r'/'s') and
// Infinitive ('a'=Absolute/'c'=Construct, disambiguated by there being no
// person-gender-number after it) are shaped too differently to share this
// table (see describeStepBibleHebrewVerb). Renamed to Bible Hub's own
// terms where they differ from STEPBible's ("Consecutive Perfect" is
// Bible Hub's "ConjPerf", confirmed against its own interlinear pages,
// e.g. Deu.6.5's וְאָהַבְתָּ).
const HEBREW_VERB_FORM_LETTER_NAMES = {
  p: "Perfect", q: "Conjunctive Perfect", n: "Imperfect", i: "Imperfect",
  j: "Jussive", c: "Cohortative", u: "Conjunctive Imperfect", w: "Consecutive Imperfect", v: "Imperative",
};
const HEBREW_PERSON_LETTER_NAMES = { 1: "First", 2: "Second", 3: "Third" };
// Verb person-gender-number spells "either gender" as "c"; every other use
// of a gender letter (nouns, pronouns, suffixes) spells it "b" instead --
// both are folded into this one table since neither position ever uses the
// other's letter for anything else.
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

// One already-language-prefixed morpheme, e.g. "HVqp3ms" or "HTd".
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
  // Only the compound's very first morpheme ever carries the language
  // letter -- STEPBible's own documented convention drops it from every
  // later one, regardless of that morpheme's own function letter (which
  // can itself be "A", e.g. an Adjective segment following a Noun's). A
  // doubled "//" (a token merging two whole Hebrew words, not just one
  // word's own prefix/root/suffix) leaves an empty segment between them --
  // dropped rather than parsed, so it reads as one flat, same-language list.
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

// The Strong's dialog's own Morphology field: this specific occurrence's
// in-context grammar (see the token tuple in buildInterlinearWordRow),
// expanded through the exact same toBibleHubGreekCode + expandMorphologyCode
// pipeline the Englishman's Concordance popup already uses (see
// toggleMorphologyPopup below), so both read a given code identically.
// toBibleHubGreekCode is a no-op on a Hebrew code (none of its patterns
// match STEPBible's or the old TH-derived scheme's letters), so routing
// every language through it here is safe.
// Reads "-" whenever there's no in-context grammar to show at all: the
// dialog was opened by number/search/Word-Origin-link rather than by
// clicking an interlinear word.
// Bible Hub parses a Hebrew/Aramaic loanword in the Greek text like any
// other word (Ταλιθὰ "Noun - Vocative Feminine Singular", σαβαχθάνι "Verb -
// Aorist Indicative Active - 2nd Person Singular"), dropping TAGNT's
// trailing -HEB/-ARAM tag -- unless that tag is all there is: ἀμήν (TAGNT
// "INJ-HEB") is Bible Hub's plain "Heb", i.e. "Hebrew Word".
const GREEK_LOANWORD_ONLY_NAMES = { HEB: "Hebrew Word", ARAM: "Aramaic Word" };

function wordMorphologyDisplay(word) {
  if (!word.morphology) return "-";
  // LXX's own morphology field (see build_interlinear_lxx.py's format_morphology)
  // is already a finished, readable string ("Noun - Dat Sing Fem") built
  // from LXX-Rahlfs-1935's own CATSS-derived codes -- a different scheme
  // from TAGNT's Robinson-style compact codes (e.g. "N-DFS") that
  // toBibleHubGreekCode/expandMorphologyCode below actually parse, so
  // running it through that pipeline would at best pass it through
  // unrecognised and at worst mangle it (it's several words long, and
  // expandMorphologyCode's own Greek branch joins whatever it's given on
  // " / " as if each space-separated piece were its own code). Shown as-is
  // instead.
  if (word.translation === "LXX") return word.morphology;
  let code = word.morphology;
  const loanword = word.lang === "grc" ? /^(?:(.*)-)?(HEB|ARAM)$/.exec(code) : null;
  if (loanword) {
    if (!loanword[1] || loanword[1] === "INJ") return GREEK_LOANWORD_ONLY_NAMES[loanword[2]];
    code = loanword[1];
  }
  return expandMorphologyCode(toBibleHubGreekCode(code), word.lang);
}


// One .search-match-line for either translation (see buildConcordanceResultRow
// below) -- KJV's own highlight stays word-boundary matching (English word
// breaks are meaningful, "he" inside "the" isn't a match); GAE's uses a
// plain substring instead, since \b's ASCII-only definition of "word
// character" never brackets a real boundary around Korean text at all.
// phrases is every distinct rendering this verse's own matches carry for
// this translation (see buildConcordanceResultRow's grouping) -- usually
// one, but the same Strong's word occurring more than once in one verse
// can translate differently each time, and every one of them should mark
// as matched, not just the first.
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

// The original-language line (see buildConcordanceResultRow): always the
// row's first line, since every result in this list shares this Strong's
// number by definition -- unlike KJV/GAE, which only show up when that
// occurrence happens to have a tagged phrase in a verse whose text is
// actually available. forms is every distinct (original, transliteration)
// pair among this verse's interlinear tokens that carry this Strong's
// number (there can be more than one -- see buildConcordanceResultRow),
// each shown as "word (translit)" in order, the word in bold black rather
// than the orange italic .concordance-highlight KJV/GAE get -- this line
// *is* the word, not a highlighted match inside a longer quote -- and the
// transliteration styled to match it exactly (same size and color, same
// -2px lift -- see .concordance-original-translit), even though it's that
// same interlinear data shown in blue and smaller there.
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
      // A plain " / " read too small to tell where one word ends and the next
      // begins -- the slash gets its own span, drawn larger (see
      // .concordance-original-separator), spaces included so they widen with it.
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
      // Parens live inside the same lifted span as the transliteration
      // itself -- as separate text nodes they'd sit at the untouched
      // baseline, out of line with the word and its own pronunciation.
      translitEl.textContent = `(${translit})`;
      textEl.append(translitEl);
    }
  });
  row.append(label, textEl);
  return row;
}

// bookId/chapter/verse/matches: matches is one { english, korean } per
// actual word occurrence the concordance data tagged in this verse (see
// groupByVerse in renderConcordanceResults) -- the same Strong's word can
// occur more than once in one verse, and this is the one row for all of
// them, not one row each. code is the Strong's number itself, used to
// find this verse's own matching interlinear token(s) for the original-
// language line -- the concordance data has no Greek/Hebrew text of its
// own, only the KJV/GAE rendering (see export_englishmans.py).
//
// Returns { item, fill }: the row is built bare -- its reference and buttons --
// and fill({ chapter, interlinear }) draws its text (see createLazyRowHydrator
// and renderConcordanceResults), called once, when this verse's chapter files
// (either may be null: not loaded) have arrived.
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
    // Grammatical form can vary occurrence to occurrence (a verb's tense, a
    // noun's case, ...) even though every one of them shares this same
    // Strong's root -- so this matches by code alone, not by exact original
    // text, and shows each match's own actual form rather than assuming
    // they're all identical.
    const verseTokens = interlinearData?.v.find(([v]) => v === verse)?.[1] ?? [];
    // Deduped by (word, translit) pair rather than by word alone -- the same
    // original text can in principle carry more than one pronunciation
    // reading, and this is meant to mirror the interlinear line's own
    // per-token pronunciation, not collapse them into one.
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
    // Each translation's own line only shows up when at least one of this
    // verse's matches actually has a tagged phrase for it and that verse's
    // own fetched text is available -- the two data sources (KJV/Strong's-
    // morphology tagging, GAE's own Godpeople-sourced tagging) don't always
    // agree on every occurrence, and showing an untagged translation here
    // would just repeat the verse with nothing highlighted in it.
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
    // Same move-picking flow either way now -- embedded (side given) used
    // to jump straight to this panel's own column instead, with no way to
    // send it anywhere else. No dialog of its own to close first for the
    // embedded case: it stays open underneath the move-picking overlay
    // every panel already gets.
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

// Matches openSearchResult exactly: enter move-picking mode for this
// reference and close this dialog.
function openConcordanceResult(bookId, chapter, verse) {
  enterMovePicking(bookId, chapter, verse, closeStrongsDialog);
}

// Matches copySearchResult exactly: select the verse in the active panel and
// open the copy dialog, without closing this one.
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
  // The concordance is tagged against KJV (its English phrases) and GAE (its
  // Korean ones) only -- the two lines its result rows show, see
  // buildConcordanceResultRow -- so default the copy dialog to just those
  // two, KJV first, rather than whatever versions the active panel happens
  // to have enabled. Nothing starts dimmed, even if that panel has either
  // one hidden.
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
    // No status area in this compact toolbar to report a clipboard failure.
  }
}

// Picking a book or chapter only updates the selectors themselves (and the
// verse combo's available options) -- it does not navigate. The dialog only
// jumps to a new passage once a verse is actually chosen from the verse
// combo, via goToTskPassage.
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
    // HEB, GRK and LXX are offered too: a reference's line in one is the
    // verse's original words alone (see appendTranslationMatchLines).
    offerOriginalLanguages: true,
    onChange: () => {
      renderTskReferenceList();
    },
  });
  tskTranslationControl.render();
  // The KJV and 개역개정 lines above the results fold away behind a bar of
  // their own (see appendTskVerseFoldBar). The dialog's choice lives in this
  // one object and so holds across verses and across the dialog closing and
  // opening again; each panel's TSK pane keeps one of its own instead.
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

// Mirrors the panel's own back/forward history (see recordPanelHistory/
// navigatePanelHistory) but for TSK's own lookups: one running list of
// every passage shown, shared by this dialog and every embedded TSK pane
// (see createEmbeddedTskTool) alike -- a lookup in either shows up in the
// other's own back/forward history too. registerTskHistoryButtons is what
// keeps every one of their own prev/next arrows in sync with it.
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

// Moves the shared position and returns the entry landed on (or null) --
// rendering it is the caller's own job (the dialog's goToTskPassage vs. an
// embedded pane's own goTo).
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

// Shared by the link icon on every verse-list row (TSK, word search,
// Englishman's concordance): jumps the TSK dialog to that reference's own
// cross references, opening it first (matching openTskDialog's own setup)
// if it isn't already open. The dialog's versions and text styles start from
// panelState -- the panel whose STR pane the icon is in (see
// openCrossReferencesFromPanel), else whichever panel is active.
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

// The words of the verse an anchor marks: its own, or -- where those are not in
// the KJV line word for word (another spelling or name, "..., etc", a marginal
// reading, an editor's remark) -- the ones its entry names as a third element,
// [anchor, refs, words] (see scripts/fix_tsk_anchor_marks.py). The list of
// anchors always shows the anchor itself.
function anchorWords([anchor, , words]) {
  return (words ?? anchor).trim();
}

// Where in the verse each anchor stands, as unsorted [start, end] pairs.
// TSK lists a verse's anchors in the verse's own order, and an anchor is often a
// word or phrase the verse has more than once: 2 Samuel 7:14 lists "I will be",
// "If he", "I will", and that last one is the "I will chasten" after "If he", not
// the start of "I will be". So each anchor goes to the first place it stands at
// past the anchor before it, choosing the places so that as many anchors as
// possible stand in order, none on another. The few that can't (one listed
// inside a longer one, or out of order) take a place nobody else has if there is
// one, or else share.
// A second name for the words the anchor before it marks already ("Jehoshabeath"
// after "Jehosheba") is a note on that same place: it takes none of its own, or
// it would mark the name again further on.
function placeAnchors(text, anchors) {
  const matches = anchors
    .filter((entry, index) => !(
      index > 0 && entry[2] && findWordMatches(anchorWords(anchors[index - 1]), anchorWords(entry)).length
    ))
    .map((entry) => findWordMatches(text, anchorWords(entry)));
  // Every place of every anchor as the last one of a run of anchors in order:
  // how many the best such run has, how far along the verse its places lie in
  // all (the less the better, so each is the earliest it can be), and the step
  // before it.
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

// The stretches of the KJV line to mark for a verse's TSK anchors (see
// placeAnchors); only meaningful for the KJV line, since TSK's anchors are
// themselves KJV words. They are often whole phrases ("Let there", or even a
// full clause), not single words, so they're matched as phrases of the verse
// text rather than token-by-token -- but still on word boundaries (see
// findWordMatches), so a short anchor like "he" doesn't also light up inside
// "the" or "she". Overlapping/adjacent matches are merged into one
// highlighted run.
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

// The verse text up top is always KJV with GAE under it -- TSK's anchors are
// themselves KJV words, and these lines are independent of the translation
// icons above, which only control the cross-reference results further down.
function renderTskVerseText() {
  tskVerseText.replaceChildren();
  const verseEntry = tskViewState.data?.v.find(([verse]) => verse === tskViewState.verse);
  appendTskVerseLines(tskVerseText, verseEntry ? verseEntry[1] : {}, tskViewState.anchors);
}

// The two lines at the top of a TSK view (the dialog's own verse text above,
// and each panel pane's copy of it -- see createEmbeddedTskTool): the verse in
// KJV, whose words are what TSK's anchors mark, so the anchors are marked
// here -- and, right below it in the same label-and-text format, in GAE
// (개역개정), which has no anchors of its own and so shows plain.
const TSK_VERSE_TRANSLATIONS = ["KJV", "GAE"];

function appendTskVerseLines(container, texts, anchors) {
  for (const translation of TSK_VERSE_TRANSLATIONS) {
    // A verse a translation leaves out (GAE stores a literal "(없음)" for
    // some) is a blank line here, same as it is everywhere else in the app.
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

// Returns { item, fill }: the row is built bare -- its reference and buttons --
// and fill(chapterData) draws its verse text once that verse's chapter has
// loaded (null if it failed: the row then shows no text). See
// createLazyRowHydrator and renderTskReferenceList.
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

// The list currently in #tsk-dialog-body, if any: its hydrator is stopped when
// the list is rebuilt (another verse, another version set).
let tskListHydrator = null;

async function renderTskReferenceList() {
  tskListHydrator?.dispose();
  tskListHydrator = null;
  const anchors = tskViewState.anchors;
  if (!anchors.length) {
    showLookupEmpty(tskDialogBody, "No cross references found.");
    return;
  }

  // Word-search-style master/detail: the left nav lists each anchored KJV
  // word with its reference count, and clicking one scrolls the matching
  // section (its first reference verse) into view on the right.
  //
  // The rows are built bare and each fills in as it nears the screen (see
  // createLazyRowHydrator): a single verse's cross references can span dozens
  // of chapters, and fetching every one of them before showing anything made
  // the list wait on the slowest. A chapter that fails to load just leaves its
  // rows without verse text, and never holds up the others.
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

// Matches openSearchResult exactly: enter move-picking mode for this
// reference and close this dialog.
function openTskResult(bookId, chapter, verse) {
  enterMovePicking(bookId, chapter, verse, closeTskDialog);
}

// Matches copySearchResult exactly: open the copy dialog for this
// reference verse, without moving any panel or closing this one.
async function copyTskResult(bookId, chapter, verse) {
  await openCopyDialogForVerse(bookId, chapter, verse, tskTranslationOrder, tskTranslationStyle.dimmedTranslations);
}

// Called two ways: from a panel's own link icon (panelState given -- jump
// straight to that panel's verse) or from the page-header TSK icon (no
// argument -- resume wherever this dialog was last left, since both entry
// points share the same tskViewState/history, or default to Genesis 1:1 if
// it's never been opened this session). That first default is deliberately
// not recorded -- it's never something the user actually looked up, so
// history should start from whatever real navigation comes after it.
async function openTskDialog(panelState) {
  if (panelState) {
    const verse = panelState.lastClickedVerse ?? panelState.verse;
    tskViewState.book = panelState.book;
    // The clicked verse's own chapter: on a page that runs into the next
    // chapter it need not be the panel's (see selectVerse).
    tskViewState.chapter = panelState.lastClickedVerse != null
      ? panelState.lastClickedChapter ?? panelState.chapter
      : panelState.chapter;
    tskViewState.verse = verse;
    recordTskHistory(currentPassage(tskViewState));
    // The translation icons only govern which versions' text appears in the
    // cross-reference results below, so default them to whatever this panel is
    // currently showing (STR/TSK/NOTE excluded -- they have no text of their own;
    // HEB/GRK/LXX come along, as just the original words of each verse).
    tskTranslationOrder = enabledTranslationIds(panelState).filter(isDialogTranslationId);
    // Along with each version's bold/italic/underline/text-color/hidden pick
    // there (see seedDialogTranslationStyle), so its text reads the same as in
    // the panel.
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
  // See the matching comment in openStrongsDialog -- same default-focus
  // fix, so the close button doesn't end up wearing an unearned focus ring.
  tskDialog.focus();
  syncDialogHeightToPanel(tskDialog);
  await loadTskChapter();
}

function closeTskDialog() {
  tskDialog.close();
}

// ---- Panel options menu (header ⋮ button) ---------------------------------
// A small fixed menu, not tied to any one panel, a row each (see index.html):
// the panels to the screen, every panel's text size and light or dark, set
// right there with the menu left open; then highlight/bookmark/memo, which
// open their own "every verse with one of these" list dialogs below, and
// dictionary/cross-references/info, which open the Strong's/TSK/info dialogs.

// Anchored directly under the ⋮ button, its right edge under the button's
// own -- the header's last icon, as far from the screen's edge as the header
// keeps it -- (clamped to stay fully on screen either way) rather than
// centered like a real dialog -- same clamping
// approach as positionTranslationPickerMenuFor, just simpler (this menu
// never needs that one's dialog-aware escape hatch, since the ⋮ button
// only ever lives in the page's own top-level header, never inside another
// dialog or a study tool's own embedded shell). Taller than the room it opens
// into (a phone held sideways, a short window), it stops 8px short of the
// screen's edge and its rows scroll, as a panel's settings popup does (see
// fitPanelMoreMenu).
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

// .show(), not .showModal() -- this menu is a small anchored dropdown, not
// a real dialog: the rest of the page must stay fully interactive while
// it's open (a reader can still tap a verse, scroll a panel, etc. -- doing
// so just also closes the menu, see the outside-press listener below),
// which .showModal()'s own inert-background behavior would otherwise block.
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

// The list under the Panel View row's number, closed the way a press outside
// it closes it (see the combo menus' outside-press listener).
function closePanelFitCountList() {
  if (panelFitCountMenu.hidden) return;
  panelFitCountMenu.hidden = true;
  panelFitCountInput.setAttribute("aria-expanded", "false");
  panelFitCountInput.closest(".combo").dispatchEvent(new CustomEvent("combo-restore"));
}

// The word-actions toolbar's own dictionary button (see openStrongsDialog)
// only ever appears once a panel's interlinear word is actually selected, so
// it never needs a fallback. This menu has no such selection to fall back
// on, so it opens on the same default entry (Strong's H0001) the embedded
// STR pane itself opens cold on (see showEntry's own fallback).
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
// A non-modal dialog has no ::backdrop click to catch an outside press the
// way the shared .lookup-dialog pattern does elsewhere -- same
// shield-the-press-that-closed-it approach as the translation-picker menus
// (see shieldOutsidePress's own comment) so tapping, say, a verse to
// dismiss this menu doesn't also select that verse.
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
// Escape closes the menu -- or, with the Panel View row's list of numbers
// open, that list alone (heard before the list's own Escape has closed it).
document.addEventListener(
  "keydown",
  (event) => {
    if (event.key !== "Escape" || !panelOptionsDialog.open) return;
    if (!panelFitCountMenu.hidden) closePanelFitCountList();
    else closePanelOptionsDialog();
  },
  true,
);
// A window resized, or a phone turned, with the menu open: placed again.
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

// Fetches every distinct chapter a set of "book:chapter" keys touches, in
// parallel, into a request-scoped map -- same allSettled-based approach as
// renderTskReferenceList's own prefetch (see its comment), so one bad
// chapter fetch doesn't sink the whole batch. Shared by the Highlight and
// Bookmark list dialogs below, both of which need real verse text for an
// arbitrary scatter of book/chapter combos across the whole Bible.
// `order` is the versions the list shows, for the original languages among
// them (see getChapterWithOriginals).
async function fetchChaptersByKey(chapterKeys, order = []) {
  const settled = await Promise.allSettled(
    [...chapterKeys].map(async (key) => {
      const [bookId, chapter] = key.split(":").map(Number);
      return [key, await getChapterWithOriginals(bookId, chapter, order)];
    }),
  );
  return new Map(settled.filter((result) => result.status === "fulfilled").map((result) => result.value));
}

// Builds the shared reference-title/actions row every result below starts
// from (see buildTskResultRow/renderSearchResults) -- the per-translation
// lines in the body are each caller's own job, since Highlight shows
// highlighted text, Bookmark shows plain text, and Note shows note text.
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

// Deleting takes two presses wherever a trash icon removes something -- the
// highlight, bookmark and note popups over the verse text, and every row of
// the highlight, bookmark and note lists. The trash itself only asks: pressing
// it opens a check (delete) and an X (keep) right after it -- a popup grows to
// the right to make room for them; a list row's icons move left instead, its
// trash already being the row's last -- and stays lit while they show. The
// check deletes; the X, or the trash pressed again, puts everything back the
// way it was. `buttonClass` gives the two the size of the trash beside them;
// `onToggle(open)` runs after every opening and closing, for an owner that has
// to re-place a popup that just changed width; `onCancel` runs after the X
// (only), for a popup that has nothing left to show without the question.
const DELETE_CONFIRM_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
const DELETE_CANCEL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>';

function attachDeleteConfirm(trashButton, { buttonClass, confirmLabel, cancelLabel, about, onConfirm, onToggle, onCancel }) {
  const control = document.createElement("span");
  control.className = "delete-control";
  // The popups' trash buttons are already in place in index.html; a list
  // row's is still loose here, and goes in with the control.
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

// The one list row (highlight, bookmark or note list) whose trash is asking
// right now: opening another row's check/X closes this one's, so only ever
// one question is open at a time.
let openResultDeleteConfirm = null;

// Same trash icon as highlight-manage-remove/bookmark-manage-remove/
// note-view-remove, sized like every other search-result-action -- goes
// last in each row's actions, right of the cross-reference link button, and
// asks before it deletes (see attachDeleteConfirm). Returns the control to
// append: the trash with its check/X after it.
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

// The copy icon of a list row (highlight, bookmark and note lists alike):
// opens the copy window on that one verse -- which versions it offers is the
// caller's call (see each row builder).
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

// ---- Highlight list dialog -------------------------------------------------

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
    // A highlight on a version the app doesn't offer right now (LXX while it
    // is switched off -- see LXX_ENABLED) stays saved, just out of the list,
    // and so out of reach of the row's remove button too.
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
  // The versions of the highlights themselves: any HEB, GRK or LXX one needs
  // its original words fetched along with the chapter.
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

// ---- Bookmark list dialog ---------------------------------------------------
// Unlike Highlight/Note, a bookmark marks a verse regardless of translation
// (see bookmarkKey), so there's no fixed set of "which versions" to show --
// the reader picks, same version-picker control TSK's own dialog uses for
// the same reason.

let bookmarkListTranslationOrder = [];
let bookmarkListTranslationControl;
// Seeded together with the order below (see openBookmarkListDialog).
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
    // HEB, GRK and LXX are offered too (see setupTskControls).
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

// ---- Note list dialog -------------------------------------------------------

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

// Same reference-title/actions row as Highlight/Bookmark, but the body is
// just this verse's own note text -- no per-translation breakdown, since a
// note isn't attached to any one translation (see noteKey) -- and directly
// editable in place via buildEditableNoteField, same as the panel's own
// NOTE row.
function buildNoteResultRow({ book: bookId, chapter, verse, text }) {
  const { item, body, actions, reference } = buildStateListReferenceRow(bookId, chapter, verse, closeNoteListDialog);
  const key = noteKey(bookId, chapter, verse);
  body.append(buildEditableNoteField(key, text, () => renderNoteList()));

  actions.append(
    // A note belongs to no version (see noteKey), so the copy window takes the
    // versions of the panel clicked last -- in its order, its hidden ones faded
    // (and so left out) the same way the panel's own copy icon opens it (see
    // openCopyDialog).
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

// ---- Info dialog -------------------------------------------------------

// Content is fully static (see #info-dialog in index.html, and showInfoLanguage
// below), so unlike every other panel-options-menu dialog above, opening this
// one needs no render step -- just show it and wire the nav once. Same word-search-style
// master/detail click-to-scroll as the TSK cross-reference list's own
// .tsk-word-nav (see renderTskReferenceList): clicking a nav item, or a
// section's number where another one mentions it (.info-link), scrolls that
// section into view rather than swapping content in/out.
function openInfoDialog() {
  showInfoLanguage();
  infoDialog.showModal();
  infoDialog.focus();
  syncDialogHeightToPanel(infoDialog);
}

function closeInfoDialog() {
  infoDialog.close();
}

// What the window says, in either language: the English is in index.html, the
// Korean -- the same sections, made by the same script -- a file of its own,
// asked for once it is wanted. Until it is here, or while it can't be had, the
// window stays English.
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
  // Search isn't tied to a single panel, so default it to whatever the
  // currently active panel is showing. STR/TSK/NOTE have no search index, so
  // none of them are ever offered here even if the active panel has one
  // enabled; HEB, GRK and LXX each have one (see scripts/export_original_search.py,
  // and search-worker.js for how their words are matched).
  const activePanel = state.panels.find((panel) => panel.id === activePanelId);
  searchTranslationOrder = enabledTranslationIds(activePanel).filter(isDialogTranslationId);
  // Whatever that panel has hidden (chip faded) starts out faded here too,
  // and so isn't searched unless its chip is clicked back on.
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
  // A dimmed chip stays in the row but isn't searched, so verses that only
  // match in a dimmed version don't show up (and don't count) either.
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

// One running list of every query submitted this session. registerSearchHistoryButtons
// keeps this dialog's own prev/next arrows in sync with it.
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

// Moves the shared position and returns the query landed on (or null) --
// running it is the caller's own job.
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

// A broad word can match thousands of verses (4,317 for 하나님 across four
// versions), and building a result's row for every one of them at once held
// the page up for seconds. The first rows are built immediately and the rest
// as the list is scrolled toward its end; choosing a book from the list on the
// left builds whatever is needed to reach it first.
const SEARCH_RESULTS_CHUNK = 60;
const SEARCH_RESULTS_JUMP_CHUNK = 150;
// Identifies the results currently on screen, so a chunk or a jump left over
// from an earlier search never adds rows to a newer one.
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

  // The order of each row's version lines is the one in force when the search
  // was shown, however much later a row ends up being built.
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

  // Builds rows [rendered, end) and moves the sentinel -- an empty block the
  // observer watches -- to the end of what is built.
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
      // Observing it afresh reports where it stands now: it may still be within
      // reach of the visible part of the list, which would otherwise go unnoticed.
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
      // That book's first result may not be built yet.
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
      // HEB/GRK/LXX: the verse's original words, the terms found in them
      // through the same folding the worker matched with (see
      // appendHighlightedOriginal).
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

// Each space-separated term in `query` (see search-worker.js's matching)
// gets its own highlight pass; overlapping/adjacent hits are merged so a
// run of matched text isn't split into multiple <mark> elements.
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

// Sorts [start, end) ranges and joins the ones that overlap or touch.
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

// `text` into `element`, each of the (sorted, disjoint) `ranges` in a <mark>.
// appendText says how a piece of text gets into a container; plain text by
// default.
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

// What search-worker.js's foldOriginal makes of a verse of HEB, GRK or LXX
// (combining marks gone, lower-cased, final sigma and the Hebrew final letters
// plain, maqaf and dashes spaces, other non-letters dropped) -- done here one
// character at a time, so that every character of the folded text also
// remembers where it came from: starts[i] .. ends[i] is the span of the
// displayed text holding folded character i, with the marks written on that
// letter included. That is what lets the words a search matched be marked in
// the verse as it is displayed, points and accents and all.
function foldOriginalWithMap(text) {
  let folded = "";
  const starts = [];
  const ends = [];
  let offset = 0;
  for (const char of text) {
    const next = offset + char.length;
    for (const part of char.normalize("NFD")) {
      if (/\p{M}/u.test(part)) {
        // A mark belongs to the letter before it.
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

// appendHighlighted for a verse of HEB, GRK or LXX. A term is looked for in
// the folded verse (so "λογος" finds "λόγος" and a Hebrew word typed without
// its points finds the pointed one), and what it found is marked in the verse
// as written. The variant and compound marks inside Greek words get their
// line-height-0 span here too (see fillInterlinearOriginal).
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

// Has the browser keep the site on the device (see sw.js), once the page has
// loaded and so out of its way. Not at localhost: there the files change under
// the same version while being worked on.
function keepFilesOnDevice() {
  if (!("serviceWorker" in navigator) || window.location.hostname === "localhost") return;
  const { serviceWorker } = navigator;
  const firstVisit = !serviceWorker.controller;
  const start = async () => {
    try {
      await serviceWorker.register("./sw.js");
      if (!firstVisit) return;
      // It wasn't there yet while this page loaded.
      const { active } = await serviceWorker.ready;
      active.postMessage({ type: "keep", urls: performance.getEntriesByType("resource").map(({ name }) => name) });
    } catch {
      // Without it the site loads from the server every time.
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
    // Restored panels may already carry linkGroupId values from before
    // reload; catch linkGroupIdCounter up to whatever was restored so the
    // next brand-new group created this session can never collide with
    // (and silently merge into) a still-active restored group's id.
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
      // A chip body click fades/unfades it, same as a panel's own chips do --
      // a faded one is skipped by the copy (see copySelectedVerses). Not
      // dialogTranslationStyleControls: its "..." popup picks (bold/italic/
      // underline/text color) mean nothing to a copy.
      ...dialogTranslationHideControls(copyTranslationStyle),
      // HEB, GRK and LXX are offered like any other version -- copied as the
      // verse's original words alone (see buildCopyText) -- and, unlike a
      // reading panel's own picker (which passes getOriginalLanguageTestament),
      // with no testament gating: a passage of the other testament simply
      // has nothing of that language to copy.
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
      // A chip body click fades/unfades it, same as a panel's own chips do --
      // a faded one isn't searched (see runSearch), so the onChange below
      // re-runs the search for it just as it does for adding/removing one.
      ...dialogTranslationHideControls(searchTranslationStyle),
      // HEB, GRK and LXX are searched too, in their own words (see
      // search-worker.js's foldOriginal).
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
      // A chip body click fades/unfades it, as in the copy dialog above -- a
      // faded one is left out of the highlight (see applyHighlight).
      ...dialogTranslationHideControls(highlightTranslationStyle),
      // HEB, GRK and LXX are offered here too, like in the copy dialog above.
      // A highlight on one paints the original word of every word block of the
      // verse (see buildInterlinearWordRow), and only exists for the testament
      // the language has text for (see applyHighlight).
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
    // Same combobox as every book/chapter/verse selector (see
    // setupCombobox) -- picking a number here is immediate, exactly like
    // picking a verse navigates immediately: it lists 2 up to
    // MAX_PANEL_FIT_COUNT (one panel is the single-panel icon's own preset,
    // not a split), updates panelFitCount and (on desktop) activates the
    // fit-count preset with it right away, which turns the adjacent "fit"
    // button green (see updatePanelCountControls's own twoSelected check).
    // The selector keeps showing the split last chosen, whichever of the two
    // icons is lit -- it is what the fit icon goes back to. A split whose
    // panels would come out narrower than MIN_PANEL_WIDTH can't be had on this
    // window (applyDesktopPanelWidths would drop it again at once), so its
    // cell is shown faded and can't be picked.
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
        // Off the desktop layouts (a narrow mouse window; a phone held upright
        // shows no such control) two is the only split there is.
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
  // A panel added is a panel to see: out of full screen first.
  exitPanelFullscreen();
  if (pendingMoveReference) moveToNewPanel();
  else if (pendingLinkSource) linkToNewPanel();
  else addPanel();
});
cancelMovePickingButton.addEventListener("click", exitMovePicking);
cancelLinkPickingButton.addEventListener("click", exitLinkPicking);
// Either panel-count icon lays out the row of panels -- a panel full screen
// goes back into it first.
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

// Reading mode for the copy: the passage as continuous prose. Picked one of
// two, as the panel's settings popup picks its verse separation (the same two
// icons): verses separated -- reading mode off, the default, except for
// verses picked in the prose, which open it on prose (see openCopyDialog) --
// or prose. The pick lit, pressed again, changes nothing. Prose (reading mode
// on) swaps the "Order" fieldset's own verse/version buttons for text-only/
// text-with-numbers ones (see copySelectedVerses' matching branch) --
// continuous prose has no verse-by-verse interleaving to choose, so there's
// nothing left for that fieldset to offer but numbering.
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
// Pressing the popup's own dead space (its padding, or the gap between
// the swatch/colors and the remove button) is a mousedown on the popup
// element itself, not on any button inside it -- left alone, that still
// runs the browser's default mousedown behavior of blurring whatever's
// currently focused and leaving nothing focused (or moving focus to the
// popup's own nearest focusable ancestor), which visibly shows as a
// blinking caret landing back on the swatch/color button that was
// focused a moment ago. Blocking the default there (while still leaving
// clicks on the swatch/remove/color buttons themselves untouched, since
// their own target isn't the popup) keeps focus exactly where it was.
highlightManagePopup.addEventListener("mousedown", (event) => {
  if (event.target === highlightManagePopup) event.preventDefault();
});
highlightColorPopup.addEventListener("mousedown", (event) => {
  if (event.target === highlightColorPopup) event.preventDefault();
});
// The trash asks first (see attachDeleteConfirm): its check/X widen the
// popup to the right, so it is placed again -- held inside the panel the way
// it was placed in the first place -- and the palette under it follows.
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
// The color icon opens/shuts the palette grid under the popup; a cell in
// the grid is the actual pick.
highlightManageSwatch.addEventListener("click", () => {
  if (highlightManageTarget) setHighlightColorGridOpen(highlightColorPopup.hidden);
});
highlightColorPopup.addEventListener("click", (event) => {
  const cell = event.target.closest(".chip-color-cell");
  if (cell) setHighlightManageColor(cell.dataset.color);
});
// The four popups' outside-press closers below (highlight, bookmark, version
// chip style, note) listen in the capture phase, like every other popup's. A
// chip's own buttons stop their pointerdown (see renderTranslationChipList), so
// a closer listening in the bubble phase never saw a press on a chip's dots or
// x, and those left the popup open behind a press that had acted.
document.addEventListener("pointerdown", (event) => {
  if (highlightManagePopup.hidden) return;
  if (highlightManagePopup.contains(event.target) || highlightColorPopup.contains(event.target)) return;
  hideHighlightManagePopup();
  // Same reasoning as shieldOutsidePress's own comment -- the press that
  // dismissed this popup shouldn't also land on whatever verse or button
  // happened to be underneath it.
  shieldOutsidePress(event);
}, true);
// Capture phase: .panel-content's own scroll (like any nested scrollable
// element) never bubbles to document, but a capturing listener still sees
// it on the way down -- the simplest way to notice "the highlighted text
// this popup was placed next to just moved" without tracking every
// scrollable ancestor individually.
document.addEventListener("scroll", () => {
  if (!highlightManagePopup.hidden) hideHighlightManagePopup();
}, true);
// Same reasoning as highlightManagePopup's own mousedown guard above.
bookmarkManagePopup.addEventListener("mousedown", (event) => {
  if (event.target === bookmarkManagePopup) event.preventDefault();
});
// Asks first, the same way as the highlight popup's trash above. Its X closes
// the whole popup, though: the trash is all this popup holds, so once the
// reader has decided to keep the bookmark there is nothing left in it to use.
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
// Same reasoning as highlightManagePopup's own mousedown guard above.
chipModePopup.addEventListener("mousedown", (event) => {
  if (event.target === chipModePopup) event.preventDefault();
});
chipColorPopup.addEventListener("mousedown", (event) => {
  if (event.target === chipColorPopup) event.preventDefault();
});
for (const button of chipModeStyleButtons) {
  button.addEventListener("click", () => toggleChipModeStyle(button.dataset.style));
}
// The color icon opens/shuts the palette grid under the popup; a cell in
// the grid is the actual pick.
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
  // The dots that opened the popup toggle it: a press there closes it for good
  // instead of going on to open it again. Read before the popup forgets its chip.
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
// Same reasoning as highlightManagePopup's own mousedown guard above.
noteViewPopup.addEventListener("mousedown", (event) => {
  if (event.target === noteViewPopup) event.preventDefault();
});
// Asks first, the same way as the highlight popup's trash above. The check/X
// sit in the title row, right of the trash; the note below gets a right
// margin as wide as they are, so the whole popup grows to the right by that
// much (a note wide enough to fill the popup would otherwise just give up
// room in the title row, sliding the trash left instead).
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
// Going to edit the note instead (a click on its text) drops the question.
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
// Crossing into/out of phone portrait changes the columns-mode force in
// updatePanelVerseLayoutControls above, but that only ever runs as part of
// renderPanelBody -- a bare rotation/resize past this breakpoint doesn't
// otherwise trigger one, so the attribute it sets (and the popup's own
// .selected state) would keep showing whatever was true before the cross
// until some unrelated re-render happened to come along.
phonePortraitLayout.addEventListener("change", refreshPanelBodies);
touchPanelToggleLayout.addEventListener("change", schedulePanelLayoutAlignment);
touchPanelToggleLayout.addEventListener("change", syncTrackFreeScroll);

init();
