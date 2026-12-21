@group Basics
?* What is a JWT, and why use one?
A signed piece of text that carries facts about a user, such as an id and roles. After login the client sends it with every request, and the server trusts it by checking the signature, with no session lookup. It suits APIs with several clients or services.
?* What are the three parts of a JWT?
Header (type and algorithm), payload (the claims) and signature. Header and payload are Base64URL-encoded JSON. The parts are joined with dots.
?* Is the payload encrypted?
No. It is only encoded, so anybody holding the token can read it. The signature stops changes, not reading. If the content must be hidden, use JWE, or don’t put it in the token.
?* What is the difference between authentication and authorization?
Authentication is “who are you?” and fails with 401. Authorization is “may you do this?” and fails with 403. A JWT helps with both: `sub` says who, and roles or scopes say what.
?* Name the standard claims.
`iss` issuer, `sub` subject, `aud` audience, `exp` end time, `nbf` start time, `iat` issue time, `jti` unique id. All are optional in the standard, so the server must insist on the ones it needs.
? What are registered, public and private claims?
Registered claims are the seven names in the standard. Public claims are names registered with IANA or made unique, for example with a web address. Private claims are names the two sides agree on, such as `roles`.
? How do JWT, JWS and JWE fit together?
A JWT is the set of claims. JWS is the signed form (three parts), and JWE is the encrypted form (five parts). When people say JWT they nearly always mean the signed form.
? How big should a JWT be?
Small. It goes with every request, and a cookie can hold only about 4 KB. Keep an id, roles and times; load the rest when it is needed.
@group Signing and keys
?* How does HS256 work?
The server runs HMAC-SHA-256 over `header.payload` with a secret and puts the result at the end. To check, it computes the same thing again and compares. One secret does both jobs.
?* HS256 or RS256: when do you use which?
HS256 when the same app creates and checks tokens. RS256 or ES256 when other services check them, because they only get the public key and so can’t create tokens.
?* How do you choose and store an HS256 secret?
At least 32 random bytes from a secure generator, never a word. Keep it in a secret manager or environment variable, not in Git. A weak secret can be guessed offline from a single token.
?* What are JWKS and kid?
A JWKS is a web address where the login server lists its public keys. `kid` in the token’s header says which key signed it. Services cache the list and fetch it again when they meet an unknown `kid`, with a limit on how often.
? How do you change signing keys without logging people out?
Publish the new public key first and wait until caches have it. Then sign with the new key. Keep the old public key in the list until the last old token has ended, then remove it.
? What does ES256 give you over RS256?
The same two-key idea with much smaller keys and signatures: 64 bytes against 256. Signing is fast; RSA is usually faster at checking.
@group Checking a token
?* Walk me through validating a JWT.
Split and parse it. Check that the algorithm is the one I expect. Pick the key and check the signature. Then `exp` and `nbf` with a little slack, `iss`, and `aud`. Only then use the claims, and still check that this user may touch this record.
?* What is the difference between decoding and verifying?
Decoding only reads the text and needs no key. Verifying checks the signature and the claims. A page may decode a token to show a name, but a server must never act on a token it only decoded.
?* Why must you check aud?
The login server may issue tokens for many services. Without the check, a token meant for the newsletter service would also open the payments API.
? Two servers disagree about the time. What happens?
A fresh token can look “not valid yet”, or an old one still valid. Keep clocks in sync with NTP and allow a small slack, up to about a minute.
? The token says ADMIN, but the admin was demoted a minute ago. What now?
The token stays right until it ends. Keep the life short, and for risky actions read the current role from the database.
? User 7 has a valid token and opens /orders/99, which belongs to user 8. Does JWT stop that?
No. The token only says who is asking. The API must check that order 99 belongs to `sub`. Forgetting this is called broken object level authorization (IDOR).
@group Access and refresh tokens
?* Why two tokens?
The access token goes everywhere, so it should end in minutes. The refresh token goes only to the login server, lives longer and can be cancelled in the database. You get short risk without constant logins.
?* What is refresh token rotation?
Every refresh gives a new refresh token and kills the old one. If a dead one is used again, there are two copies, so the server cancels that login and the person logs in again. It only notices when both copies are used, so also set a fixed end, such as 30 days after login.
?* The access token expired. What should the client do?
On a 401, call refresh once, save the new token and repeat the request. If several requests fail together they should share one refresh call. If refresh fails, send the person to login.
? Should the refresh token be a JWT?
It doesn’t need to be. The server looks it up anyway, so random text is simpler. Store only its SHA-256 hash, so a leaked table is useless.
? Two tabs refresh at the same time and the user is logged out. Why?
Both sent the same refresh token. The second looked like theft. Let one tab refresh for all (Web Locks API or BroadcastChannel), or accept the previous token for a few seconds.
@group Storage and attacks
?* Where do you store a JWT in a browser?
Access token in memory, refresh token in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie. Best of all is a small backend that keeps the tokens and gives the browser a session cookie.
?* What is wrong with localStorage?
Any script on the page can read it. One XSS hole, or one bad package, can copy the token and use it from another computer until it ends.
?* Do HttpOnly cookies solve XSS?
No. The script can’t read the cookie, so it can’t carry it away. But it can still send requests from the open page. You still need to prevent XSS.
?* When does CSRF matter with JWTs?
When the browser sends the token by itself, which means cookies. Use `SameSite` plus a CSRF token or an `Origin` check, because `SameSite` still trusts your other subdomains. A token you add to the Authorization header yourself is not sent by other sites.
?* What is the alg none attack?
The attacker writes `alg: none`, changes the payload and leaves the signature empty. A careless library accepts it. The fix is to give the library a fixed list of allowed algorithms.
?* What is the RS256 to HS256 confusion attack?
The attacker changes `alg` to HS256 and signs with the public key as if it were the secret. A server that lets the token pick the algorithm checks it with that same public key and says yes. Fix: one key, one algorithm, chosen by the server.
? How can kid or jku be abused?
If `kid` goes straight into a file path or SQL, it can be used for injection. `jku` is a web address for keys, so an attacker can point it at their own. Look up `kid` in a known list and don’t follow addresses from tokens.
? How do you limit damage from a stolen token?
HTTPS everywhere, short life, narrow `aud` and scopes, no tokens in logs or web addresses, rotation with theft detection. For high-value APIs, tie the token to a client key with DPoP or mutual TLS.
? What has CORS to do with JWTs?
If the page and the API have different addresses, the browser asks the API first. The API must allow that exact address, the `Authorization` header and, for cookies, credentials. CORS protects the user’s browser; it is not a check of who may call your API.
? Why not send a token in the web address?
Addresses are saved in browser history, server logs and sometimes the Referer header. Use the Authorization header or a cookie.
@group Logout and design
?* How do you log out with JWTs?
Delete the refresh token on the server, clear the cookie and drop the access token from memory. The access token itself works until `exp`; if that is not acceptable, add its `jti` to a denylist.
?* How do you revoke a JWT before it expires?
With a denylist of `jti` values, or a version number per user that the API compares. Both need a lookup, so you give up part of the “no lookup” benefit. Delete the refresh token too, or a new access token is one call away.
?* JWT or server sessions?
Sessions for one web app: small cookie, instant logout. JWTs when several services or clients must trust one login without asking a central store. In practice, many systems use both.
?* How do JWTs work with microservices?
The login server signs with a private key. Each service checks with the public key from the JWKS, and checks that `aud` names it. Services shouldn’t trust a call only because it came from the gateway.
? What is the difference between an ID token and an access token?
The ID token tells the app who logged in, and its audience is the app. The access token is for the API. Sending an ID token to an API is a common mistake.
? Is JWT the same as OAuth?
No. OAuth 2.0 is a set of rules for giving an app access. JWT is a token format. OAuth can use JWTs, but it can also use random tokens.
? JWT or opaque token?
A JWT can be checked locally. An opaque token must be checked with the login server, which costs a call but lets you cancel it instantly and shows nothing to the client.
? Are JWTs really stateless?
Partly. Checking one needs no lookup, but refresh tokens, denylists and key lists are all stored somewhere. Saying so shows you have run it for real.
@group Spring Boot and Node
?* How do you set up JWT in Spring Boot?
Add the OAuth2 resource server starter, define a `JwtDecoder` (or set `issuer-uri`), and call `oauth2ResourceServer(o -> o.jwt(...))` with stateless sessions. The built-in filter reads the header, checks the token and fills the security context.
? Your token has roles ADMIN, but hasRole("ADMIN") gives 403. Why?
Spring reads `scope` or `scp` by default and adds `SCOPE_`. `hasRole` looks for `ROLE_ADMIN`. Set up a `JwtAuthenticationConverter` that reads `roles` with the prefix `ROLE_`.
? Why do people disable CSRF in Spring for JWT APIs? Is it safe?
It is safe when the API only accepts a token in the Authorization header, because browsers don’t add that by themselves. If any endpoint uses a cookie, protect that one with SameSite or a CSRF token.
? In Node, what must you pass to jwt.verify?
The key and options: `algorithms`, `issuer` and `audience`. The library checks `exp` only when the token has one, so also insist that it is there. Never use `jwt.decode` to decide access.
