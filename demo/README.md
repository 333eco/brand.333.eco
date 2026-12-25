# The demo sites' template

One front page and one wall for every `demo.*` site. The drawings themselves are dated records: this template goes around them and never into them.

- **Source:** here. A demo site carries a copy in `kit/`, never edited there (`python3 kit/check.py` compares it with `kit.lock`).
- **Change it:** edit here, `python3 demo/release.py`, then for each site `python3 demo/sync.py <demo repo>` and, there, `node kit/shots.mjs`.
- **A site's own part** is its `demo.json`: name, colors, words in English and Khmer, the screens pinned over the table, and the groups. A group is one subdomain; its `parts` are the products on it, each a section of the sheet and of the wall. A canvas page no group names stops the build, and so does a drawing that would be listed twice or not at all.
- **Covers** are pictures of the real drawings. Each remembers the files it was taken from; a changed drawing stops the build until `node kit/shots.mjs` takes it again.
- It has its own version and lock, apart from `brand.lock`: a demo keeps the brand layer its drawings were made with.
