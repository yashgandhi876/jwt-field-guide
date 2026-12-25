= A guard who only looks at the seal lets in yesterday’s visitors and people with a ticket for the park next door. A good signature is only one of seven checks.
@demo checks
> Say it in one breath: shape, algorithm, signature, end time, start time, issuer, audience. If any one fails, answer 401.
| Check | The question | What happens without it |
|---|---|---|
| shape | three parts, readable? | the program crashes on rubbish |
| algorithm | the one **I** chose? | tokens without a seal get in |
| signature | does it fit? | anybody can be anybody |
| `exp`, `nbf` | valid now? | a stolen token works for ever |
| `iss` | from my login server? | another server can make users for me |
| `aud` | meant for me? | a token for the newsletter opens the shop |
## Each check stops something
Switch one off and see what gets in. Here a token is made for the `newsletter`, and the shop doesn’t look at `aud`:
```auth A careless shop
server --check-aud=off
login rhea laptop --for=newsletter
call laptop /orders/1
server --check-aud=on
call laptop /orders/1
```
## 401 or 403?
**401** means “I don’t know who you are: log in”. **403** means “I know you, but you may not do this”.
## The check that no library does
The token says who is asking. It says nothing about whether order 2 belongs to them. Your own code must check that.
```auth Whose order is it?
login rhea laptop
call laptop /orders/2
server --check-owner=off
call laptop /orders/2
```
! The second answer is one of the most common holes in real APIs. It is called **broken object level authorization**, or IDOR. A perfect JWT doesn’t help against it.
## Clocks
The clocks of two servers are never exactly equal. So many teams allow a little **slack**, often up to a minute. A token may then be used a few seconds after its end.
```auth Twenty seconds too late
login rhea laptop
wait 15m
wait 20s
call laptop /me
server --slack=60s
call laptop /me
```
```task k1 | Someone switched off the check of the end time. Prove it: let a day pass, call `/me`, repair the server, and call `/me` again.
given: server --check-exp=off ; login zoya phone
state: both
hint: `wait 1d`, and `server --check-exp=on`
sol:
wait 1d
call phone /me
server --check-exp=on
call phone /me
```
```task k2 | `rhea` got into the shop with a token for the newsletter. Switch on the check that stops this. Then log her in for the shop on the same laptop and call `/orders/1`.
given: server --check-aud=off ; login rhea laptop --for=newsletter
state: both
hint: `server --check-aud=on`, then a normal login.
sol:
server --check-aud=on
login rhea laptop
call laptop /orders/1
```
```task k3 | Zoya can open Rhea’s order. Find the setting that is missing on the server and switch it on. Afterwards Zoya must still see her own order.
given: server --check-owner=off ; login zoya phone
then: call phone /orders/1 ; call phone /orders/3
hint: Look at the settings with `server`.
sol:
server --check-owner=on
```
```quiz A request has a valid token of user 7 and asks for the invoice of user 8. What should the API say?
* 403, or 404 to give nothing away | We know who it is. They just may not see this.
- 401 | That would mean: log in again. A new login changes nothing.
- 200, the token is valid | Valid only tells who is asking.
```
~ “I pin the algorithm, check the signature with the right key, then exp and nbf with a small slack, iss and aud. Only then do I use the claims. And I still check that this user may touch this record.”
?* Walk me through validating a JWT.
Split and parse it. Check that the algorithm is the one I expect. Pick the key and check the signature. Then `exp` and `nbf` with a little slack, `iss`, and `aud`. Only then use the claims, and still check that this user may touch this record.
?* Why must you check `aud`?
The login server may issue tokens for many services. Without the check, a token meant for the newsletter would also open the payments API.
?* What is the difference between 401 and 403?
401: you are not logged in, or the token is bad. 403: we know you, but you may not do this.
?* User 7 has a valid token and opens `/orders/99`, which belongs to user 8. Does JWT stop that?
No. The token only says who is asking. The API must check that order 99 belongs to `sub`. Forgetting this is called broken object level authorization (IDOR).
? Two servers disagree about the time. What happens?
A fresh token can look “not valid yet”, or an old one still valid. Keep clocks in sync with NTP and allow a small slack, up to about a minute.
? The token has no `exp`. Accept it?
No. Many libraries only check `exp` if it is there. Tell yours to insist on it.
? The token has the role ADMIN, but the app answers 403. Where do you look?
At the name the app expects. The claim may be called `roles` or `scope`, and Spring Security, for example, looks for `ROLE_ADMIN`. The token is right, the translation into rights is not.
?+ Should the answer say which check failed?
Not in detail. “Invalid token” is enough for the caller. Write the exact reason to your own log.
