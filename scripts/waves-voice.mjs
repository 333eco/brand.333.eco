#!/usr/bin/env node
// The loudness of the recording on /miss-aquarius/, from the published file itself, by the same waves.js the page uses.
//   node scripts/waves-voice.mjs           write site/src/miss-aquarius/voice.json
//   node scripts/waves-voice.mjs --check   fail if the recording and its loudness have parted (needs ffmpeg; not run in CI)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
await import(join(root, "site/public/miss-aquarius/waves.js"));
const WORDS = "Hello. I'm Miss Aquarius, an AI. When I speak, these waves move with my voice. When I stop, they are still.";
const b = execFileSync("ffmpeg", ["-v", "error", "-i", join(root, "site/public/miss-aquarius/voice.m4a"), "-ac", "1", "-ar", "24000", "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
const pcm = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
const out = JSON.stringify({ words: WORDS, loudness: WAVES.pack(WAVES.loudness(pcm, 24000)) }, null, 4) + "\n";
const file = join(root, "site/src/miss-aquarius/voice.json");
if (process.argv.includes("--check")) {
    const same = readFileSync(file, "utf8") === out;
    console.log(same ? "waves-voice: voice.json matches the recording" : "waves-voice: STALE, run node scripts/waves-voice.mjs");
    process.exit(same ? 0 : 1);
}
writeFileSync(file, out);
console.log(`waves-voice: ${(pcm.length / 24000).toFixed(1)} s, ${out.length} bytes`);
