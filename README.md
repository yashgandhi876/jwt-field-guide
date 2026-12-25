# JWT Field Guide

Logins with tokens in plain words: 15 chapters, visual demos with real tokens, a small login server inside the page to type into, and interview questions.

**Use it here: https://yashgandhi.app/jwt-field-guide/**

## Change it

The pages are built from `content/` and the chapter list in `guide.mjs`. Edit those, then run `node build.mjs`. It runs every example and every solution, and stops if a solution is wrong. If you change a `.js` or `.css` file, raise `v` in `guide.mjs`.

The page template and the writing format come from `guide-kit/` in the repository [yashgandhi876.github.io](https://github.com/yashgandhi876/yashgandhi876.github.io) (branch `gh-pages`). Put that repository next to this one in a folder called `site`, or give its `guide-kit` folder in `KIT_DIR`. The finished pages load the kit from `/guide-kit/` on the same website.

This guide adds these kinds of block:

- `auth label`: runs in the page. One command per line. `# text` is a comment.
- `show label`: only shown.
- `task id | question`: `given:` (commands separated by ` ; `), `other:` (a second start for the check), `then:` (commands run afterwards, whose answers must be the same), `state: both` (also compare the last answer) or `state: then` (only what `then:` says), `hint:`, `sol:`.

## How the practice works

- `auth.js` is a small login server and shop. It makes real HS256 tokens. The clock only moves with `wait`. Its commands are our own.
- `jwt.js` is the engine of the demos: HS256, RS256 and ES256 with the browser's own crypto. One function in it, `naive`, is wrong on purpose, for the chapter about attacks. Don't use either file in a real system.
- Nothing leaves the browser.

## Tests

- `node test/run.mjs`: checks the hash code against Node's `crypto`, runs every example and solution, and checks the pages.
- The same with `TOOLS=<folder>`, where `npm install jsonwebtoken` was run, also asks that library about every request in the examples and solutions. Both must accept or refuse the same tokens. The denylist, the version numbers and the order owner check are our own and not part of any library.
- `node guide-kit/test/browser.cjs jwt-field-guide`, from the main folder of the homepage repository, with this folder linked into it: plays the finished pages at phone and desktop widths.
