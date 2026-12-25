// /logos/ — each logo's motion. The drawings are the very files the page offers: each <img> is swapped for its own file's
// markup, so what moves is what you download, and without this script the still images stay.
// Three logos move by /logos/motion.js; Miss Aquarius's waves by /miss-aquarius/waves.js and her own recording. sey has its script.
import voice from "../miss-aquarius/voice.json";

type Waves = {
    unpack(text: string): number[];
    at(list: number[], t: number): number;
    paths(o: { loud?: number; loudBefore?: number; t?: number }): string[];
};
const { WAVES: W, logoMotion } = window as unknown as { WAVES: Waves; logoMotion: { play(svg: Element): Promise<boolean> } };
const still = matchMedia("(prefers-reduced-motion: reduce)");
const loudness = W.unpack(voice.loudness);
const seconds = loudness.length / 50;
// Nothing that starts by itself moves for over five seconds (WCAG 2.2.2): the silent pass ends at her last pause before that.
const silentSeconds = loudness.slice(0, 245).lastIndexOf(0) / 50;
let audio: HTMLAudioElement | undefined;
let turn = 0;
let REST = ""; // her still logo, read from the file

// Her waves follow one recording. Unasked they make one silent pass of it; pressed, you hear her. Then they are still again.
function waves(svgs: Element[], sound: boolean, done: () => void) {
    const mine = ++turn;
    let refused = false;
    // Her logo is one line holding both waves, so the two moving waves are written into it together.
    const lines = svgs.map((s) => s.querySelector("path")!);
    const end = () => {
        lines.forEach((p) => p.setAttribute("d", REST));
        done();
    };
    if (sound) {
        audio ??= new Audio("/miss-aquarius/voice.m4a");
        audio.currentTime = 0;
        audio.play().catch(() => (refused = true));
    }
    const start = performance.now();
    const frame = (now: number) => {
        const t = sound ? audio!.currentTime : (now - start) / 1000;
        if (mine !== turn) return; // pressed again: the newer pass draws from here
        if (refused || t >= (sound ? seconds : silentSeconds) || (sound && audio!.ended)) return end();
        if (!still.matches) {
            const d = W.paths({ loud: W.at(loudness, t), loudBefore: W.at(loudness, t - 0.02), t }).join("");
            lines.forEach((p) => p.setAttribute("d", d));
        }
        requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
}

async function inline(img: HTMLImageElement) {
    const file = await fetch(img.src);
    if (!file.ok) throw new Error(`${img.src}: ${file.status}`);
    const svg = document.importNode(new DOMParser().parseFromString(await file.text(), "image/svg+xml").documentElement, true);
    if (svg.localName !== "svg") throw new Error(`${img.src}: not a drawing`);
    if (img.alt) svg.setAttribute("aria-label", img.alt);
    else {
        svg.removeAttribute("aria-label");
        svg.removeAttribute("role");
        svg.setAttribute("aria-hidden", "true");
    }
    return () => (img.replaceWith(svg), svg);
}

for (const button of document.querySelectorAll<HTMLButtonElement>(".logo-play")) {
    const logo = button.closest<HTMLElement>(".logo")!;
    const hers = logo.id === "missaquarius";
    void Promise.all([...logo.querySelectorAll("img")].map(inline)).then((ready) => {
        const svgs = ready.map((swap) => swap());
        let busy = false;
        const label = button.textContent;
        if (hers) REST = svgs[0].querySelector("path")!.getAttribute("d")!;
        const play = (asked: boolean) => {
            if (busy && !hers) return;
            busy = true;
            const done = () => {
                busy = false;
                button.textContent = label;
            };
            if (hers) {
                // While she can be heard the button says so: with reduced motion the word is all there is to see (#103).
                if (asked) button.textContent = "Speaking";
                waves(svgs, asked, done);
            }
            else void Promise.all(svgs.map((s) => logoMotion.play(s))).then(done);
        };
        // With reduced motion the logos never move, so only her voice still has something to play.
        button.hidden = still.matches && !hers;
        button.addEventListener("click", () => play(true));
        if (still.matches) return;
        const seen = new IntersectionObserver((e) => {
            if (!e.some((x) => x.isIntersecting)) return;
            seen.disconnect();
            if (!busy) play(false);
        }, { threshold: 0.6 });
        seen.observe(logo.querySelector(".logo-pair")!);
    }, () => {}); // a file that did not arrive: the still image stays, and no button is offered
}
