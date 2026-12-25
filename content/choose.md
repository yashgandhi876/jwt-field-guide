= A wristband is great for a park with thirty rides. For a small café with one door it is a lot of printing. A JWT is a tool, not a goal.
## Pick for the case
| You are building | Pick |
|---|---|
| One website with its own server | a session cookie. Simple, and logout works at once |
| An API for a website and a phone app | short JWTs and refresh tokens |
| Many services behind one login | JWTs signed with RS256 or ES256, keys from a JWKS |
| A bank screen that must cut access this second | sessions, or random tokens checked at the login server |
| A password-reset link | a random one-time code saved in the database |
| Access for another company’s program | an API key or client credentials |
@demo choose
## JWT or random text?
A token that is only random text is called **opaque**. Only the server that made it knows what it means, so services ask that server. This is called **introspection**.
| | JWT | Opaque token |
|---|---|---|
| Check | locally, with the key | ask the login server |
| Cancel at once | needs a list | yes |
| Shows facts to the client | yes | no |
| If the login server is down | goes on | stops |
A common mix: opaque tokens outside, and the gateway swaps them for JWTs inside.
## Bad reasons for a JWT
- “It is more secure than a session.” It isn’t. A session has fewer ways to go wrong.
- “Sessions don’t scale.” A Redis can answer hundreds of thousands of lookups a second.
- “Everybody uses it.” Many of them have one server and one website.
> Good reasons: several services that should trust one login, several kinds of client, or login by somebody else (OpenID Connect).
## Use what exists
Writing your own login is a lot of work: passwords, resets, second factor, locked accounts, rotation. Keycloak, Auth0, Cognito or Entra ID do it, and give you standard JWTs. In an interview, say that you would think about this first.
```quiz Your team builds a small shop: one server, one website, logout must work at once. What do you suggest?
* A session cookie | Everything they need, with the least that can go wrong.
- JWT in localStorage | More risk and a harder logout, for no gain.
- JWT with a denylist | You would build a session again, in a complicated way.
```
~ “For one web app I take a session cookie: small, and cancelled at once. JWTs pay off when several services or clients must trust one login without asking a central store. Many systems use both: a session for the browser, JWTs behind it.”
?* JWT or server sessions?
Sessions for one web app: small cookie, instant logout. JWTs when several services or clients must trust one login without asking a central store. In practice, many systems use both.
?* What are the disadvantages of JWTs?
Hard to cancel, facts get old, bigger than a session number, readable by everybody, and easy to check wrongly. And keys must be looked after.
? JWT or opaque token?
A JWT can be checked locally. An opaque token must be checked with the login server, which costs a call but lets you cancel it at once and shows nothing to the client.
? Would you use a JWT for a password reset link?
Better not. It must work exactly once and be easy to cancel, so you need a database row anyway. Random text with a short life is simpler.
? What is the difference between an API key and a JWT?
An API key is a long-lived random text that names a program. It says nothing by itself and needs a lookup. A JWT names a user or program, carries facts and ends soon.
? When do you need encrypted tokens (JWE)?
When a token must carry something that its holder may not read. That is rare. Usually it is better to leave the data out.
?+ What is PASETO?
Another token format without the choice of algorithm in the header, so `alg: none` and key confusion can’t happen. Fewer tools support it than JWT.
