# JWT Field Guide

JSON Web Tokens in plain words, with live demos, Spring Boot and Node code, and interview questions.

**Use it here: https://yashgandhi.app/jwt-field-guide/**

The demos make and check real tokens in your browser. Nothing is sent anywhere.

## Change it

The page is built from `content/`. Edit a file there, then run `node build.mjs`. There is nothing to install. If you change `style.css`, `jwt.js` or `demos.js`, raise `V` in `build.mjs` so browsers fetch the new copy.

## Tests

- `TOOLS=/folder node test/run.mjs`: checks the token engine and runs the Node code over real HTTP. The folder needs `express`, `jsonwebtoken` and `cookie` installed.
- `test/browser.js`: load it on the page and call `await testDemos()`. It plays every demo and marks the goals as done in that browser.
