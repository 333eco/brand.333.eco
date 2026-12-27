#!/usr/bin/env node
// The bodies' logos, drawn from ONE place (founder 2026-12-21, MA roadmap A837). Writes logos/<body>.svg (for a light ground),
// -dark.svg (for a dark ground) and -mono.svg (one color, currentColor); site/public/logos/ gets the same files, which the page shows.
//   node scripts/logos.mjs            write
//   node scripts/logos.mjs --check    exit 1 if any file is not what this draws
//   node scripts/logos.mjs --png      also the app icons, 512 and 180 px (headless Chrome)
//   node scripts/logos.mjs --social   ONLY the profile pictures, logos/social/<name>.png, 1024 px square (headless Chrome); every site's APP ICON too (2026-12-26)
// ⭐ Each is BISTABLE, as the B-Emblem is (a heart and a B): two readings of one drawing. H3 keeps the B-Emblem (emblem/).
// ⛔ These are marks: NOTICE, not the Apache License, says what may be done with them.
import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const root = new URL("..", import.meta.url).pathname;
const EMBLEM = readFileSync(join(root, "emblem/emblem.path.txt"), "utf8").trim();
const n = (x) => String(Math.round(x * 100) / 100);

// SW: five glass towers. The glass is real transparency: where two towers cross, both are seen.
const tower = (x, w, h, base = 77) => `M${n(x - w / 2)} ${base}V${n(base - h * 0.42)}C${n(x - w / 2)} ${n(base - h * 0.72)} ${n(x - w * 0.12)} ${n(base - h * 0.86)} ${x} ${n(base - h)}C${n(x + w * 0.12)} ${n(base - h * 0.86)} ${n(x + w / 2)} ${n(base - h * 0.72)} ${n(x + w / 2)} ${n(base - h * 0.42)}V${base}Z`;
const TOWERS = [[17, 17, 35, 0], [83, 17, 35, 0], [33.5, 19, 48, 1], [66.5, 19, 48, 1], [50, 24, 69, 2]];
const BASE = `<rect x="5" y="80" width="90" height="6.5" rx="1.6"/>`;
const sw = (c, op) => `<g fill="${c}">${TOWERS.map(([x, w, h, k]) => `<path fill-opacity="${op[k]}" d="${tower(x, w, h)}"/>`).join("")}${BASE}</g>`;
// one color: no transparency, so each tower is cut free of the one in front of it
const swMono = () => `<mask id="sw"><rect width="100" height="100" fill="#fff"/><path d="${tower(50, 24, 69)}" stroke="#000" stroke-width="5"/></mask><mask id="sw2"><rect width="100" height="100" fill="#fff"/><path d="${tower(50, 24, 69)}${tower(33.5, 19, 48)}${tower(66.5, 19, 48)}" stroke="#000" stroke-width="5"/></mask>`
    + `<g fill="currentColor"><path mask="url(#sw2)" d="${tower(17, 17, 35)}${tower(83, 17, 35)}"/><path mask="url(#sw)" d="${tower(33.5, 19, 48)}${tower(66.5, 19, 48)}"/><path d="${tower(50, 24, 69)}"/>${BASE}</g>`;

// F333: three B-Emblems, humankind, robotkind, naturekind. Each covers the left of the next, which leaves its "3".
const K = 2.5, DX = 21.2, X0 = -5.2, Y0 = 50 - 11.06 * K;
const heart = (i, extra) => `<path transform="translate(${n(X0 + DX * i)} ${n(Y0)}) scale(${K})" d="${EMBLEM}"${extra}/>`;
const cut = (i) => `<mask id="h${i}"><rect width="100" height="100" fill="#fff"/>${heart(i - 1, ` stroke="#000" stroke-width="1.7" stroke-linejoin="round"`)}</mask>`;
const f333 = (c) => cut(1) + cut(2) + `<g mask="url(#h2)">${heart(2, ` fill="${c[2]}"`)}</g><g mask="url(#h1)">${heart(1, ` fill="${c[1]}"`)}</g>${heart(0, ` fill="${c[0]}"`)}`;

// TH: a T and an H, or three people: one with arms open, two holding hands
const th = (c) => `<g fill="${c}"><circle cx="26.5" cy="16.5" r="7.5"/><circle cx="60" cy="16.5" r="7.5"/><circle cx="88" cy="16.5" r="7.5"/></g><path fill="none" stroke="${c}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round" d="M9 36H44M26.5 36V85M60 36V85M88 36V85M60 57H88"/>`;

// MA: the sign of Aquarius, or an M over an M
const ma = (c) => `<path fill="none" stroke="${c}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round" d="M9 48L29.5 21L50 48L70.5 21L91 48M9 79L29.5 52L50 79L70.5 52L91 79"/>`;

// sey: a ball, or an S: the seam runs from edge to edge, and leaves along the rim (tangent to it), so neither half has a corner (founder 2026-12-24)
const SEAM = "M100.36 46.57L95.58 33.41C82.92 -1.36 20.75 12.35 28 37C33 54 67 46 72 63C79.25 87.65 17.08 101.36 4.42 66.59L-0.36 53.43";
const sey = (a, b) => `<mask id="s"><circle cx="50" cy="50" r="45" fill="#fff"/><path fill="none" stroke="#000" stroke-width="7" d="${SEAM}"/></mask><g mask="url(#s)"><rect width="100" height="100" fill="${b}"/><path fill="${a}" d="${SEAM}L-10 60V-10H110V46.57Z"/></g>`;

export const LOGOS = {
    siliconwat: { name: "Silicon Wat", light: sw("#e8590c", [0.45, 0.62, 0.94]), dark: sw("#ff9a4d", [0.5, 0.68, 0.96]), mono: swMono() },
    factory333: { name: "Factory 333", light: f333(["#c1121f", "#1d4ed8", "#15803d"]), dark: f333(["#ef3e4a", "#4f7df5", "#2fae62"]), mono: f333(["currentColor", "currentColor", "currentColor"]) },
    thonly: { name: "THonly", light: th("#0c8fd0"), dark: th("#38bdf8"), mono: th("currentColor") },
    missaquarius: { name: "Miss Aquarius", light: ma("#46484f"), dark: ma("#f4f7ff"), mono: ma("currentColor") },
    sey: { name: "sey", light: sey("#dc2f3c", "#8f0b16"), dark: sey("#f0515c", "#a81522"), mono: sey("currentColor", "currentColor") },
};
const svg = (name, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="${name}">${body}</svg>\n`;
const files = new Map();
for (const [id, l] of Object.entries(LOGOS)) for (const [k, sfx] of [["light", ""], ["dark", "-dark"], ["mono", "-mono"]]) {
    // ids carry the file's name, so several logos can stand inline on one page
    const s = svg(l.name, l[k].replace(/(id="|url\(#)([a-z0-9]+)/g, `$1${id}${sfx}-$2`));
    files.set(`logos/${id}${sfx}.svg`, s); files.set(`site/public/logos/${id}${sfx}.svg`, s);
}

// HeartBank's heart in a domain's color, on no ground: the browser TAB icon (founder 2026-12-26: "browser tab icons get the svg versions (for the transparent
// background)"). One heart, six colors: gold .org · purple .com · blue .net and 333.eco · orange .me · red .us · green .ceo (data/tlds.json; light, dark).
const HEARTS = { gold: ["#9a6f0b", "#f0b429"], purple: ["#632b94", "#a87cd3"], blue: ["#0f52ba", "#4e8ef1"], orange: ["#c95103", "#f16104"], red: ["#c8102e", "#f25972"], green: ["#15803d", "#2fae62"] };
for (const [k, [light, dark]] of Object.entries(HEARTS)) for (const [c, sfx] of [[light, ""], [dark, "-dark"]])
    files.set(`logos/heartbank-${k}${sfx}.svg`, svg("HeartBank", `<path fill="${c}" transform="translate(50 50) scale(4.7) translate(-12.7237 -11.2776)" d="${EMBLEM}"/>`));

// Profile pictures for social accounts, and every site's app icon: the same drawings, white on the body's color (HeartBank's in gold), sized to survive a round crop. Factory 333
// needs its three colors, so it takes the dark-ground drawing on night. r = how far the farthest ink may sit from the center
// (0.5 is the edge of the circle); [cx, cy, reach] = where the ink's center is in the drawing, and its farthest point from there.
// HeartBank's is the Heart of Gold (founder 2026-12-24: "make gold the default for 'heart of gold'"): the heart itself is gold.
// ⛔ THonly's is an app icon ONLY: the founder's portrait is always the picture on the @thonly accounts and on thonly.org (his word, same day).
// A HeartBank site wears its own domain's heart (founder 2026-12-26: "the heart color differs per our domain ruling"); the ground is one for all six.
const hb = (id, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient><path fill="url(#${id})" d="${EMBLEM}"/>`;
const NIGHT = ["#5a4a80", "#2f2450", "#181030"], HB_AT = { at: [12, 12, 11.5], r: 0.345, ground: NIGHT };
const SOCIAL = {
    heartbank: { art: hb("gold", ["#ffdf7a", "#f3b62b", "#d8920c"]), ...HB_AT },
    "heartbank-purple": { art: hb("purple", ["#dcbcff", "#a45fe8", "#7429b5"]), ...HB_AT },
    "heartbank-blue": { art: hb("blue", ["#93c8ff", "#3d86f5", "#0f52ba"]), ...HB_AT },
    "heartbank-orange": { art: hb("orange", ["#ffba73", "#f77a1c", "#c95103"]), ...HB_AT },
    "heartbank-red": { art: hb("red", ["#ff929f", "#e6344c", "#b00f29"]), ...HB_AT },
    "heartbank-green": { art: hb("green", ["#86e5ac", "#27ab5e", "#0f7a3d"]), ...HB_AT },
    thonly: { art: th("#fff"), at: [50.6, 49.4, 57.5], r: 0.385, ground: ["#3cc0fa", "#0c8fd0", "#05619c"] },
    siliconwat: { art: sw("#fff", [0.5, 0.68, 1]), at: [50, 53, 56], r: 0.405, ground: ["#ff9838", "#ec640f", "#bd3d04"] },
    factory333: { art: LOGOS.factory333.dark, at: [47.8, 51.2, 48.5], r: 0.405, ground: ["#535a80", "#2a2f4a", "#171a2b"] },
    missaquarius: { art: ma("#f4f7ff"), at: [50, 50, 55.5], r: 0.385, ground: ["#7b7f8c", "#4a4d57", "#26282f"] },
    sey: { art: LOGOS.sey.mono, at: [50, 50, 45], r: 0.325, ground: ["#f0515c", "#cf2130", "#8f0b16"] },
};
if (process.argv.includes("--social")) {
    const tmp = mkdtempSync(join(tmpdir(), "social-")), px = 1024;
    mkdirSync(join(root, "logos/social"), { recursive: true });
    await Promise.all(Object.entries(SOCIAL).map(async ([id, { art, at: [cx, cy, reach], r, ground: [hi, mid, lo] }]) => {
        const k = (r * px) / reach;
        const page = join(tmp, `${id}.html`);
        writeFileSync(page, `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}" style="display:block;color:#fff"><defs><radialGradient id="ground" gradientUnits="userSpaceOnUse" cx="${px * 0.3}" cy="${px * 0.16}" r="${px * 1.02}"><stop offset="0" stop-color="${hi}"/><stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></radialGradient></defs><rect width="${px}" height="${px}" fill="url(#ground)"/><g transform="translate(${n(px / 2 - cx * k)} ${n(px / 2 - cy * k)}) scale(${k})">${art}</g></svg>`);
        await promisify(execFile)(process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--hide-scrollbars", "--force-device-scale-factor=1", `--user-data-dir=${tmp}/${id}`, `--window-size=${px},${px}`, `--screenshot=${join(root, `logos/social/${id}.png`)}`, `file://${page}`], { timeout: 40000 });
    }));
    console.log(`logos: wrote ${Object.keys(SOCIAL).length} profile pictures to logos/social/`);
    process.exit(0);
}

if (process.argv.includes("--check")) {
    const bad = [...files].filter(([p, s]) => !existsSync(join(root, p)) || readFileSync(join(root, p), "utf8") !== s).map(([p]) => p);
    if (bad.length) { console.error(`logos: not what scripts/logos.mjs draws: ${bad.join(", ")}`); process.exit(1); }
    console.log(`logos: ${files.size} files are what scripts/logos.mjs draws`);
} else {
    for (const d of ["logos", "site/public/logos"]) mkdirSync(join(root, d), { recursive: true });
    for (const [p, s] of files) writeFileSync(join(root, p), s);
    console.log(`logos: wrote ${files.size} files`);
}
if (process.argv.includes("--png")) {
    const tmp = mkdtempSync(join(tmpdir(), "logos-"));
    for (const id of Object.keys(LOGOS)) for (const px of [512, 180]) {
        const page = join(tmp, `${id}-${px}.html`), m = Math.round(px * 0.14);
        writeFileSync(page, `<body style="margin:0;background:#fcfbfe"><img src="data:image/svg+xml;base64,${Buffer.from(files.get(`logos/${id}.svg`)).toString("base64")}" style="display:block;margin:${m}px;width:${px - 2 * m}px;height:${px - 2 * m}px">`);
        execFileSync(process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--hide-scrollbars", `--user-data-dir=${tmp}/p`, `--window-size=${px},${px}`, `--screenshot=${join(root, `site/public/logos/${id}-${px}.png`)}`, `file://${page}`], { stdio: "ignore" });
    }
    console.log("logos: app icons written");
}
