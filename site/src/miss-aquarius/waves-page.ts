// /miss-aquarius/ — her two waves, drawn by the file the page offers for download (/miss-aquarius/waves.js), so the page is
// wrong the moment the drawing is. The recording's loudness is made from the narration by scripts/waves-voice.mjs.
import voice from "./voice.json";

type Waves = {
    unpack(text: string): number[];
    at(list: number[], t: number): number;
    paths(o: { loud?: number; loudBefore?: number; t?: number; work?: number; ripple?: number }): string[];
};
type Mode = "quiet" | "working" | "talking";

const W = (window as unknown as { WAVES: Waves }).WAVES;
const lines = [...document.querySelectorAll<SVGPathElement>("#waves path")];
const say = document.getElementById("say")!;
const buttons = [...document.querySelectorAll<HTMLButtonElement>("#pick button")];
const still = matchMedia("(prefers-reduced-motion: reduce)");
const loudness = W.unpack(voice.loudness);
const audio = new Audio("/miss-aquarius/voice.m4a");
audio.preload = "none";

const WORDS: Record<Mode, string> = {
    quiet: "Quiet. Completely still.",
    working: "Working. One slow ripple, again and again until the work is done.",
    talking: `“${voice.words}”`
};
let mode: Mode = "quiet";
let work = 0;
let ripple = 0;
let last = 0;
let running = false;

const draw = (o: Parameters<Waves["paths"]>[0]) => W.paths(o).forEach((d, i) => lines[i].setAttribute("d", d));

function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const moving = !still.matches;
    // The ripple's strength eases in and out, so it never starts or stops with a jerk.
    work += ((mode === "working" && moving ? 1 : 0) - work) * Math.min(1, dt * 4);
    if (work < 0.002) work = 0;
    ripple = work ? ripple + dt : 0;
    const t = audio.currentTime;
    const speaking = mode === "talking" && moving && !audio.paused;
    draw({ loud: speaking ? W.at(loudness, t) : 0, loudBefore: speaking ? W.at(loudness, t - 0.02) : 0, t, work, ripple });
    // Quiet costs nothing: the drawing stops once she is still.
    if (mode === "quiet" && !work) running = false;
    else requestAnimationFrame(frame);
}

function set(next: Mode) {
    mode = next;
    say.textContent = (next === "talking" && still.matches ? "Speaking: " : "") + WORDS[next];
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.m === next));
    if (next === "talking") {
        audio.currentTime = 0;
        audio.play().catch(() => set("quiet"));
    } else audio.pause();
    if (!running) {
        running = true;
        last = performance.now();
        requestAnimationFrame(frame);
    }
}

audio.addEventListener("ended", () => set("quiet"));
for (const b of buttons) b.addEventListener("click", () => set(b.dataset.m as Mode));
