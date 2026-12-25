#!/usr/bin/env python3
"""Run in brand.333.eco after changing anything in demo/:   python3 demo/release.py [--check]
Copies what the kit borrows (the neutrals from css/tokens.css, the bodies' logos from logos/, their one motion) into it, then writes kit.lock.
The kit has its OWN version and lock: it is not in brand.lock or the npm package, so a change here asks nothing of a live site."""
import hashlib, json, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent; TOP = HERE.parent; CHECK = "--check" in sys.argv
VERSION = "0.4.1"
FILES = ["art.py", "build.py", "check.py", "logo-motion.js", "logos.json", "shell.css", "shell.js", "shots.mjs", "tokens.json", "wall.css", "wall.js", "words.json"]
css = (TOP / "css/tokens.css").read_text(); tok = lambda k: re.search(r"^\s*--%s:\s*([^;]+);" % k, css, re.M)[1].strip()
tokens = {t: {k: tok("%s-%s" % (t, k)) for k in ("bg", "ink", "ink-dim")} for t in "ld"}
BOX = {"siliconwat": (3, 6, 94, 82), "factory333": (3, 21, 94, 58), "thonly": (3, 7, 92, 84), "missaquarius": (3, 15, 94, 70)}  # .claude/lib/logos/header.py's boxes
inner = lambda b, x: re.search(r"<svg[^>]*>(.*)</svg>", (TOP / "logos" / (b + x + ".svg")).read_text(), re.S)[1]
def mark(b):
    x, y, w, h = BOX[b]
    return '<svg class="body-logo" viewBox="%d %d %d %d" style="width:%.2fem;height:1.25em" aria-hidden="true"><g style="display:var(--bl-l,inline)">%s</g><g style="display:var(--bl-d,none)">%s</g></svg>' % (x, y, w, h, 1.25 * w / h, inner(b, ""), inner(b, "-dark"))
logos = {b: mark(b) for b in BOX}
logos["heartbank"] = '<span class="word"><span aria-hidden="true">Heart<svg viewBox="0 0 24 24"><path fill="currentColor" d="%s"/></svg>ank<sup>®</sup></span><span style="position:absolute;clip-path:inset(50%%);width:1px;height:1px;overflow:hidden">HeartBank®</span></span>' % (TOP / "emblem/emblem.path.txt").read_text().strip()
want = {"tokens.json": json.dumps(tokens, indent=1) + "\n", "logos.json": json.dumps(logos, ensure_ascii=False, indent=1) + "\n", "logo-motion.js": (TOP / "site/public/logos/motion.js").read_text()}
for f, t in want.items():
    if CHECK and (HERE / f).read_text() != t: sys.exit("demo kit: %s is older than what it borrows. Run: python3 demo/release.py" % f)
    if not CHECK: (HERE / f).write_text(t)
lock = json.dumps({"version": VERSION, "files": {f: hashlib.sha256((HERE / f).read_bytes()).hexdigest() for f in FILES}}, indent=1) + "\n"
if CHECK and (HERE / "kit.lock").read_text() != lock: sys.exit("demo kit: kit.lock does not match. Raise VERSION if a site should take the change, then: python3 demo/release.py")
if not CHECK: (HERE / "kit.lock").write_text(lock)
print("demo kit v%s: %s" % (VERSION, "current" if CHECK else "released"))
