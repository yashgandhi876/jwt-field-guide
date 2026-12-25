= Where do you put your house key? Under the mat it is handy, and everybody looks there first. In the browser it is the same: the handiest place is the easiest to rob.
## Two attacks to know
**XSS**: a bad script runs inside your page. It can do what your page can do.
**CSRF**: another website makes your browser send a request to the shop. Cookies go along by themselves, so the shop thinks it was you.
@demo store
## What the cookie marks do
| Mark | Meaning | Helps against |
|---|---|---|
| `HttpOnly` | scripts can’t read it | carrying the token away |
| `Secure` | only over HTTPS | listening on the network |
| `SameSite=Strict` | not sent when the request starts on another site | CSRF |
| `Path=/auth` | only sent to the refresh address | showing it everywhere |
> A good default for a website: the access token in memory (a JavaScript variable), and the refresh token in a cookie marked `HttpOnly`, `Secure` and `SameSite=Strict`.
! No storage makes XSS harmless. A bad script can’t read an HttpOnly cookie, but it can still send requests as you while the page is open. So prevent XSS first: let your framework escape text, and add a Content-Security-Policy.
## Safer still: the backend for frontend
In the **BFF** pattern your own small server holds all tokens. The browser only gets a normal session cookie. A script in the page finds no token at all.
@demo bff
## Same site, different address
`shop.tea.example` and `blog.tea.example` count as the **same site**. So `SameSite` lets a hacked blog send your cookie. An extra check of the `Origin` header closes that gap.
**CORS** is something else. The page is on `shop.tea.example`, the API on `api.tea.example`. The browser asks the API first: may this page read your answers? The API must name that exact address, and allow **credentials** if cookies should travel. CORS protects people’s browsers. It is not a lock on your API: other programs don’t ask.
On a phone, use the Keychain (iPhone) or the Keystore (Android).
```quiz A page keeps the token in an HttpOnly cookie. A bad script runs in the page. What can it still do?
* Send requests as you while the page is open | The browser adds the cookie. The script never sees it, and doesn’t need to.
- Copy the token and use it at home | It can’t read the cookie.
- Nothing | That is the most common wrong answer in interviews.
```
```quiz An API only accepts a token in the Authorization header, never in a cookie. Do you need protection against CSRF?
* No | Another site can make your browser send cookies, but it can’t make it add this header.
- Yes, always | It depends on whether the browser adds something by itself.
- Only with HTTPS | HTTPS has nothing to do with it.
```
```task b1 | What a stolen token is worth depends on **which** one. Rhea is logged in. A script takes only the access token and gives it to `thief1`. A stolen backup gives only the refresh token to `thief2`. After 16 minutes let `thief1` call `/me`. Then let `thief2` refresh and call `/me`.
given: login rhea laptop
state: both
hint: `steal laptop thief1 --only=access`
sol:
steal laptop thief1 --only=access
steal laptop thief2 --only=refresh
wait 16m
call thief1 /me
refresh thief2
call thief2 /me
```
~ “Access token in memory, refresh token in an HttpOnly, Secure, SameSite=Strict cookie. localStorage can be read by any script. HttpOnly doesn’t stop XSS, it only stops the token from being carried away. The safest is a BFF that keeps the tokens on the server.”
?* Where do you store a JWT in a browser?
Access token in memory, refresh token in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie. Best of all is a small backend that keeps the tokens and gives the browser a session cookie.
?* What is wrong with localStorage?
Any script on the page can read it. One XSS hole, or one bad package, can copy the token and use it from another computer until it ends.
?* Do HttpOnly cookies solve XSS?
No. The script can’t read the cookie, so it can’t carry it away. But it can still send requests from the open page. You still need to prevent XSS.
?* When does CSRF matter with JWTs?
When the browser sends the token by itself, which means cookies. Use `SameSite` plus a CSRF token or an `Origin` check, because `SameSite` still trusts your other subdomains. A token you add to the Authorization header yourself is not sent by other sites.
? Why do people switch CSRF protection off for token APIs? Is it safe?
It is safe when the API only accepts a token in the Authorization header. If any endpoint uses a cookie, such as refresh, protect that one.
? The access token is in memory. What happens on a page reload?
It is gone. The page calls refresh first, and the cookie brings a new one.
? What has CORS to do with JWTs?
If the page and the API have different addresses, the browser asks the API first. The API must allow that exact address, the `Authorization` header and, for cookies, credentials. It is not a check of who may call your API.
?+ What is a BFF and when is it worth it?
A small server of your own between page and APIs. It does the login, keeps the tokens and adds them to the calls. It is worth it for banks, health and everything where a stolen token hurts. The price is one more server and session storage.
