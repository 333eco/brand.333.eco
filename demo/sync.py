#!/usr/bin/env python3
"""Put this kit into a demo repo:   python3 demo/sync.py <path to demo repo>     Writes only its kit/ folder; never a drawing, never its brand files."""
import json, pathlib, shutil, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent; to = pathlib.Path(sys.argv[1]).resolve()
subprocess.run([sys.executable, str(HERE / "release.py"), "--check"], check=True)
if not (to / "demo.json").exists(): sys.exit("sync: %s has no demo.json, so it is not a demo site using this kit" % to)
lock = json.loads((HERE / "kit.lock").read_text()); (to / "kit").mkdir(exist_ok=True)
for f in [*lock["files"], "kit.lock"]: shutil.copyfile(HERE / f, to / "kit" / f)
print("synced v%s -> %s. Next, there: node kit/shots.mjs" % (lock["version"], to / "kit"))
