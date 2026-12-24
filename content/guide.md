@chapter idea | The idea | A wristband instead of a guest list
Think of a theme park. You show your ticket once at the entrance and get a **wristband**. At each ride, the guard looks at the wristband and lets you in. Nobody calls the entrance to ask who you are.
Two words you will meet everywhere: an **API** is the part of a server that apps talk to, and a **lookup** is one trip to a database.
A **JWT** (JSON Web Token, often said “jot”) is that wristband for websites. You log in once, the server gives you a small signed text, and you show it with every request.
The older way is a **session**. That is like a coat-check number: the number means nothing by itself, so every guard must look it up in the book. That book is called the **session store**.
@demo idea
> A JWT saves the lookup, but it is hard to take back early. A session needs the lookup, but you can end it at once. Most of this guide is about living with that trade.
| | Session | JWT |
|---|---|---|
| What the browser holds | A random number | A signed note with facts about you |
| Where the facts live | On the server | Inside the token |
| Cost of each request | One lookup | One signature check |
| Ending it early | Easy: delete the row | Needs extra work |
| Good fit | One website with one server | Many services, or an API used by several apps |
@chapter parts | The three parts | header . payload . signature
A JWT is one line of text with two dots, so it has three parts. The **header** says how it was signed. The **payload** says who you are. The **signature** proves nobody changed the other two.
@demo parts
The first two parts are ordinary **JSON** (text with names and values) written in **Base64URL**, a way to spell any data with letters, numbers, `-` and `_`, so it can travel in a web address or a header.
> Base64URL is not a lock. It is more like writing in block letters: anyone can read it. Never put a password, card number or secret in a JWT.
@chapter claims | What goes inside | The facts, called claims
Each fact in the payload is a **claim**. Seven short names are reserved by the standard. All of them are optional there, so your own server must decide which ones it insists on.
| Claim | Short for | On the wristband |
|---|---|---|
| `iss` | issuer | Which park printed it |
| `sub` | subject | Whose wrist it is on (a user id) |
| `aud` | audience | Which park it is for |
| `exp` | expires | When it stops working |
| `nbf` | not before | When it starts working |
| `iat` | issued at | When it was printed |
| `jti` | JWT id | The serial number of this one band |
Times are **seconds** since 1 January 1970, not milliseconds. JavaScript’s `Date.now()` gives milliseconds, so divide it by 1000.
You can add your own claims, such as `roles`. Keep them few: the token travels with every request, and what it says stays frozen until it ends.
@demo claims
@chapter sign | Signing and checking | The seal nobody can copy
Imagine a wax seal pressed over the text. The server mixes the header, the payload and a **secret key** into a short code: the signature. Change one letter and the code comes out completely different.
The mixing recipe has a name, and the header says which one was used. **HS256** is the most common: “HS” for mixing with a secret (HMAC), “256” for the size of the result in bits.
To check a token, the server does the same mixing again and compares the two codes. It never needs to “open” the signature.
@demo sign
> Signing proves two things: somebody with the key made the token, and nobody changed it since. It does not hide anything. Hiding is encryption, which is a different kind of token (JWE).
@chapter flow | Login, step by step | Who talks to whom
Press Next and watch one login and one request. Notice when the user table is read, and when it isn’t.
@demo flow
The token travels in a header that looks like this. **Bearer** means “whoever carries it may use it”, exactly like cash, so it must only travel over HTTPS, the encrypted kind of web connection.
```http One request
GET /orders HTTP/1.1
Host: api.tea.example
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI3In0.Zm9v...
```
**401** means “I don’t know who you are: log in”. **403** means “I know you, but you may not do this”.
@chapter checks | What the server must check | Seven checks, every time
A good signature is only the third check. A real token can still be too old, or be meant for another service. Be the guard: guess which check stops each token.
@demo checks
> Say it in one breath: shape, algorithm, signature, end time, start time, issuer, audience. If any one fails, answer 401 and don’t tell the caller which.
Clocks on two servers are never exactly equal, so many teams allow a little slack, often up to a minute. Spring Security allows 60 seconds by default.
@chapter refresh | Short life, easy renewal | Access and refresh tokens
If someone steals a wristband, it works until it ends. So make it end soon: 5 to 15 minutes is common. But nobody wants to log in every 15 minutes, so you get two things at login:
| | Access token | Refresh token |
|---|---|---|
| Like | The wristband | The receipt you swap for a new wristband |
| Lives | Minutes | Days or weeks |
| Shown to | Every API call | Only the login server |
| Usually | A JWT | Random text. The database keeps only its **hash**: a fingerprint that can’t be turned back |
@demo time
A morning with two tokens, when the access token lasts 15 minutes:
1. **9:00** Rhea logs in and gets both tokens.
2. **9:10** The app loads her orders with the access token. It works.
3. **9:16** The app tries again. The access token has ended, so the API answers 401.
4. **9:16** The app quietly swaps the refresh token for a new pair and repeats the request. Rhea notices nothing.
5. **9:20** Her laptop is stolen. She presses “log out everywhere”, and the server deletes her refresh token. The access token in the laptop still works until 9:31, and after that the thief has nothing.
**Rotation:** each time a refresh token is used, it is replaced and the old one dies. If an old one shows up again, two people hold copies. The server can’t tell who is the thief, so it ends that login for both. The alarm only rings when **both** copies are used, so also end every login after a fixed time, such as 30 days.
@demo rotate
> Two browser tabs can refresh at the same moment and look like a thief. Let one tab refresh for all of them, or allow the previous token for a few seconds.
@chapter keys | One key or two | HS256, RS256 and ES256
= HS256 is a door key that you copy for everybody: each copy can open the door and also lock it. RS256 and ES256 are like a passport. Only the passport office can make one, but every border guard can check it.
**HS256** uses one secret. Whoever can check a token can also make one, like a rubber stamp shared by the whole office.
**RS256** and **ES256** use two keys. The **private key** signs and never leaves the login server. The **public key** only checks, so you can hand it to everybody.
@demo keys
| | Keys | Signature | Use it when |
|---|---|---|---|
| HS256 | One shared secret, at least 32 random bytes | 32 bytes | The same app makes and checks the token |
| RS256 | Private + public, 2048 bits or more | 256 bytes with a 2048-bit key | Other services check it; supported everywhere |
| ES256 | Private + public | 64 bytes | Same as RS256, with smaller tokens |
Services fetch public keys from a web address called a **JWKS** (a list of keys). Each key has an id, `kid`, and the token’s header says which one to use. That is how keys are changed without logging everyone out. Services keep a copy of the list for a while, so publish a new key well before you sign with it.
@demo jwks
@chapter store | Where to keep it | Browser storage and its risks
Two attacks matter here. **XSS**: a bad script runs inside your page. **CSRF**: another website makes your browser send a request, and cookies go along by themselves.
A cookie can carry three safety marks. `HttpOnly`: scripts can’t read it. `Secure`: it only travels over HTTPS. `SameSite=Strict`: it is not sent when the request starts on another site.
@demo store
> A good default for a website: keep the access token in memory (a JavaScript variable), and the refresh token in a cookie marked `HttpOnly`, `Secure` and `SameSite=Strict`. Safer still is the **BFF** pattern (backend for frontend): your own small server holds all tokens and the browser only gets a session cookie.
No storage makes XSS harmless. A bad script can’t read an HttpOnly cookie, but it can still send requests as you while the page is open. So prevent XSS first: let your framework escape text, and add a Content-Security-Policy.
`SameSite` looks at the whole site, not the exact address: `shop.tea.example` and `blog.tea.example` count as the same site. So a hacked blog could still send the cookie. An extra check of the `Origin` header closes that gap.
**Page and API on different addresses?** Say the page is on `shop.tea.example` and the API on `api.tea.example`. The browser then asks the API first: “may this page read your answers?”. This is **CORS**, and it needs three things:
- The API names your page’s exact address. Never allow every address.
- The API also allows **credentials**, which means cookies.
- The page calls the API with `credentials: 'include'`, so the cookie travels.
Keep both under the same site, as here. If the API were on a completely different site, a Strict cookie would not be sent at all.
On a phone app, use the Keychain (iPhone) or the Keystore (Android).
@chapter attacks | Break it yourself | Famous attacks, on a pretend server
Everything here runs in your browser against a made-up shop. The careless server makes the classic mistakes. Try to get in as ADMIN, then try the same trick on the careful one.
@demo attack
**Key confusion, step by step.** It is the hardest one to picture. The shop signs with a private key (RS256) and hands its public key to everybody.
1. The attacker writes a token that says ADMIN and changes the header to “signed with HS256”.
2. HS256 needs one shared secret. The attacker uses the public key as that secret, because everybody can get it.
3. The careless server reads “HS256” in the token, takes the only key it has, which is the public key, and does the same mixing.
4. The two results are equal, so the server believes it.
The mistake is in step 3: the server let the token choose the recipe.
| Trick | Why it works | The fix |
|---|---|---|
| `alg: none` | The server believes the token when it says “no signature needed” | The server names the one algorithm it accepts |
| Key confusion | The server uses its public key as an HS256 secret, and everybody has the public key | Tie each key to one algorithm |
| Weak secret | `secret123` can be guessed on a laptop, without asking the server | 32 random bytes from a secure generator |
| Bad `kid` or `jku` | The token tells the server which file or web address to read keys from | Look `kid` up in your own list; ignore web addresses in tokens |
| Wrong audience | A token made for another service is accepted | Check `aud` and `iss` |
| Replay | A stolen token is simply used again | HTTPS, short life; for high risk, tie it to a key on the device (DPoP, explained in the last chapter) |
@chapter logout | Logout and taking it back | The hard part
Deleting the token in the browser does not kill it. A copy still works until `exp`. These are the usual answers, from simple to strict:
- **Short life + delete the refresh token.** The person is out within minutes. This is enough for most apps.
- **Denylist.** Also save the `jti` of the cancelled token (in Redis, until it ends) and check that list on every request.
- **Version number.** Store a number on the user and inside the token. Raise it to cancel all of that person’s access tokens, and delete all their refresh tokens too. The API must read the current number on every request.
- **Change the signing key** and remove the old one at once. This cancels everybody’s access tokens. For a leaked key only.
**Which one?** Start with the first. Add a denylist when one stolen token must stop at once, and a version number when you need “log out on all devices” to work at once.
Whichever you pick, the refresh token must go too. Otherwise the person, or the thief, simply swaps it for a new access token.
> Be honest in interviews: every way to cancel a JWT at once needs a lookup. If you need that on every request, a session may be simpler.
@demo logout
@chapter spring | Build it in Spring Boot | Java, with Spring Security
Spring Security already knows how to check JWTs, so you don’t write your own filter. The code below is for Spring Boot 4 with Spring Security 7. Add these two starters:
- `spring-boot-starter-security-oauth2-resource-server` (in Spring Boot 3 it was called `spring-boot-starter-oauth2-resource-server`)
- `spring-boot-starter-jdbc`, for the refresh tokens
Four files, four jobs. `SecurityConfig` says which addresses need a login and how tokens are checked. `TokenService` makes access tokens. `RefreshService` looks after refresh tokens in the database. `AuthController` is the door: login, refresh and logout.
@file SecurityConfig.java | java | Settings: make, check and read roles
@file TokenService.java | java | Make a token, use a token
@file RefreshService.java | java | Refresh tokens with rotation
@file AuthController.java | java | Login, refresh and logout
> If a provider such as Keycloak or Auth0 does your login, you need no `JwtEncoder`, `JwtDecoder` or refresh code. Keep the filter chain and the roles converter, and point Spring at the provider:
@file application.yml | yaml | application.yml when somebody else issues the tokens
`hasRole("ADMIN")` looks for `ROLE_ADMIN`. Without the converter above, Spring reads `scope` and makes names such as `SCOPE_read`. This is the most common reason for a surprise 403.
@chapter node | Build it in Node | Express with jsonwebtoken
Three files, three jobs. `tokens.js` makes and checks access tokens. `refresh.js` swaps refresh tokens and notices when one is used twice. `routes.js` joins them to web addresses.
@file tokens.js | js | tokens.js: make and check
@file refresh.js | js | refresh.js: rotation and theft detection
@file routes.js | js | routes.js: login, refresh, logout
In the page, keep the access token in a variable. On a 401, call `/auth/refresh` **once**, without the old access token, then try the request again. If that fails, go to the login page.
@demo code
@chapter choose | Should you use a JWT? | And the words around it
| You are building | Pick |
|---|---|
| One website with its own server | A session cookie. Simple, and logout is instant. |
| An API for a website and a phone app | Short JWTs + refresh tokens |
| Many services behind one login | JWTs signed with RS256 or ES256, keys from a JWKS |
| A bank screen that must cut access this second | Sessions, or random tokens checked at the login server |
| A password-reset link | A random one-time code saved in the database |
**“Log in with Google” in five lines.** This is OAuth 2.0 with OpenID Connect, and it is where most JWTs come from:
1. Your app sends the browser to the login server, with a scrambled one-time secret (**PKCE**).
2. The person logs in there. Your app never sees the password.
3. The browser comes back to your app with a short **code**.
4. Your app swaps the code and the original secret for tokens.
5. It gets an ID token (who logged in), an access token (for the API) and maybe a refresh token.
Why the secret in steps 1 and 4? Think of a banknote torn in half. The app shows one half at the start and the other half at the end. Somebody who steals the code in step 3 doesn’t have the second half, so the code is useless to them.
**Role or scope?** A role says what the person is, such as ADMIN. A scope says what the app may do for them, such as `orders:read`. An admin can use an app that may only read orders: the person is allowed more, the app isn’t. Check both when you have both.
| Word | In plain words |
|---|---|
| **JWS** | A signed token. Almost every JWT you meet is one. |
| **JWE** | An encrypted token: others can’t read it. |
| **typ** | A header field with the kind of token, such as `at+jwt` for access tokens. Checking it stops one kind being used as another. |
| **JWK / JWKS** | One key written as JSON / a list of such keys |
| **Opaque token** | Random text. Only the server that made it knows what it means. |
| **OAuth 2.0** | Rules for letting one app use another on your behalf. It may use JWTs. |
| **OpenID Connect** | Login on top of OAuth. It adds the **ID token**, always a JWT. |
| **ID token** | Tells the app who logged in. Don’t send it to APIs; send the access token. |
| **DPoP** | Ties a token to a key on your device, so a stolen copy is useless alone |
