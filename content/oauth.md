= You stay in a hotel and want a cleaner to do your room. You don’t hand over your own key. The desk gives them a card that opens **one door** for **two hours**. That is **OAuth**: an app gets limited access to your things, and never sees your password.
## Who is who
| Role | In the hotel | For “Log in with Google” |
|---|---|---|
| Resource owner | the guest | you |
| Client | the cleaner | the tea shop app |
| Authorization server | the desk | Google’s login |
| Resource server | the door | Google’s API with your calendar |
**OAuth 2.0** is only about access. **OpenID Connect** (OIDC) adds login on top: it tells the app **who** you are, with an **ID token**. That one is always a JWT.
## The way with the code
Today nearly everybody uses the **authorization code flow with PKCE** (say “pixie”). Press Next.
@demo pkce
Why the secret? Think of a banknote torn in half. The app shows one half at the start and the other half at the end. Somebody who steals the code on the way doesn’t have the second half, so the code is useless to them.
> The code travels through the browser, where others may see it. The tokens don’t: the app fetches them directly.
## ID token or access token?
| | ID token | Access token |
|---|---|---|
| Says | who logged in | what the app may do |
| Is for (`aud`) | the app | the API |
| Format | always a JWT | a JWT or random text |
| Send it to an API? | never | yes |
@demo which
## Role or scope?
A **role** says what the person is, such as ADMIN. A **scope** says what the app may do for them, such as `orders:read`. An admin can use an app that may only read orders: the person is allowed more, the app isn’t. Check both when you have both.
## Ways you should no longer use
- **Implicit flow**: the token came back in the web address. Replaced by the code with PKCE.
- **Password flow**: the app asks for the password itself. That is what OAuth wanted to end.
The draft **OAuth 2.1** collects these rules: PKCE always, and those two ways gone. It was still a draft in September 2026, but the safety advice in RFC 9700 already says much the same.
For two servers without a person there is the **client credentials** flow: the program logs in as itself.
```quiz The app gets an ID token and sends it to its own API as proof of login. What is wrong?
* The ID token is for the app, the API needs an access token | Its `aud` is the app. An API that checks `aud` refuses it.
- Nothing, both are JWTs | The format is the same. The purpose isn’t.
- It must be encrypted first | That wouldn’t change whom it is for.
```
```task h1 | A token must only open the door that it is for. Log `rhea` in on a `watch` for the `calendar`, and let the watch call `/orders/1` in the shop. Then log in for the shop on the same watch and call again.
state: both
hint: `--for=calendar`
sol:
login rhea watch --for=calendar
call watch /orders/1
login rhea watch
call watch /orders/1
```
~ “OAuth 2.0 gives an app limited access without the password. OpenID Connect adds login with an ID token. I use the authorization code flow with PKCE: the browser only carries a one-time code, and the app swaps the code and its verifier for the tokens.”
?* Is JWT the same as OAuth?
No. OAuth 2.0 is a set of rules for giving an app access. JWT is a token format. OAuth can use JWTs, but it can also use random tokens.
?* What is the difference between OAuth 2.0 and OpenID Connect?
OAuth is about access: may this app read my calendar? OpenID Connect adds identity: who logged in? It brings the ID token and an address for user details.
?* What is the difference between an ID token and an access token?
The ID token tells the app who logged in, and its audience is the app. The access token is for the API. Sending an ID token to an API is a common mistake.
?* Explain the authorization code flow with PKCE.
The app sends the browser to the login server with the hash of a one-time secret. The person logs in there. The browser returns with a code. The app swaps the code and the secret for tokens. A stolen code is useless without the secret.
? What are `state` and `nonce` for?
`state` ties the answer to the request of this browser, against CSRF. `nonce` goes into the ID token, so that an old one can’t be used again.
? What is the difference between a role and a scope?
A role says what the person is. A scope says what the app may do in their name. The app may never do more than the person.
? Which flow for two servers without a person?
Client credentials. The program logs in with its own id and secret, or better with a key, and gets an access token for itself.
? Why is the implicit flow gone?
The token came back in the web address, where the history, logs and scripts could see it. Since browsers can call the token address directly, the code with PKCE does the same more safely.
?+ How does login work on a TV without a keyboard?
With the device flow. The TV shows a short code. You type it on your phone and log in there. The TV asks the login server every few seconds until it gets its tokens.
