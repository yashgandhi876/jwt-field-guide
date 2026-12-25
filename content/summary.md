Read this the evening before.
## The big picture
- A JWT is a **signed note**: everybody can read it, nobody can change it.
- It saves the lookup. The price: it is **hard to cancel**.
- **Short** access token, **long** refresh token that can be cancelled.
- The **server** chooses algorithm and key, never the token.
- The token says who is asking. **Whose data** it is, your code must check.
## Words you must be able to explain
| Word | In one line |
|---|---|
| claim | a fact in the payload |
| JWS, JWE | signed token, encrypted token |
| JWKS, `kid` | list of public keys, and the id of one |
| rotation | each refresh token works once |
| family | all refresh tokens from one login |
| denylist | ids of cancelled tokens, until they end |
| opaque token | random text, only its maker knows more |
| XSS, CSRF | bad script in your page, bad site uses your cookies |
| BFF | your own server keeps the tokens for the page |
| OAuth 2.0, OIDC | limited access for an app, and login on top |
| PKCE | one-time secret that makes a stolen code useless |
| ID token | tells the app who logged in. Not for APIs |
| scope, role | what the app may do, what the person is |
| DPoP | ties the token to a key on the device |
| IDOR | somebody else’s record with your own valid token |
## The seven checks
1. Shape: three parts, readable
2. Algorithm: the one I chose
3. Signature
4. `exp`: not over
5. `nbf`: already begun
6. `iss`: from my login server
7. `aud`: meant for me
And then: may **this** user touch **this** record?
## Numbers to know
| What | Usual |
|---|---|
| access token | 5 to 15 minutes |
| refresh token | days to 30 days, with a fixed end |
| slack for clocks | up to 60 seconds |
| HS256 secret | at least 32 random bytes |
| RSA key | 2048 bits or more |
| signature | HS256 32, ES256 64, RS256 256 bytes |
| times in the token | **seconds** since 1970 |
| cookie | about 4 KB |
## One-line answers
- **Encrypted?** No, only encoded and signed.
- **HS256 or RS256?** One app, or many who check.
- **Where in the browser?** Access in memory, refresh in an HttpOnly cookie.
- **Does HttpOnly stop XSS?** It stops carrying the token away, no more.
- **Logout?** Delete the refresh token. At once: denylist or version.
- **Used refresh token comes back?** Cancel the whole family.
- **`alg: none`?** Fix the list of allowed algorithms.
- **Leaked key?** New key, drop the old one now.
- **401 or 403?** Who are you? You may not.
- **Session or JWT?** One website: session. Many services: JWT.
- **JWT = OAuth?** Format, and a set of rules.
