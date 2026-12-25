= Each fact in the payload is a **claim**. The token claims that this is user 7, that it ends at ten past nine, and that the login server wrote it. The signature is what makes you believe it.
## The seven standard names
They are all optional in the standard. Your own server must decide which ones it insists on.
| Claim | Short for | On the wristband |
|---|---|---|
| `iss` | issuer | which park printed it |
| `sub` | subject | whose wrist it is on (a user id) |
| `aud` | audience | which park it is for |
| `exp` | expires | when it stops working |
| `nbf` | not before | when it starts working |
| `iat` | issued at | when it was printed |
| `jti` | JWT id | the serial number of this one band |
! Times are **seconds** since 1 January 1970, not milliseconds. JavaScript’s `Date.now()` gives milliseconds, so divide it by 1000. If you forget, the token ends in the year 58,000 or so.
You can add your own claims, such as `role`. Keep them few.
## In the token or not?
Two questions decide it. May everybody read it? Will it still be true when the token ends?
@demo claims
## The photo gets old
A token is a **photo**, not a window. It shows the facts at the moment of login. If the facts change in the database, the token doesn’t know.
```auth Omar loses his ADMIN role
login omar phone
role omar USER
call phone /admin
wait 16m
refresh phone
call phone /admin
```
Until the token ended, Omar was still an ADMIN for the shop. The refresh wrote a new token with the new role.
> The access token’s life is also the longest time a wrong role can survive. For risky actions, read the current role from the database.
```task c1 | Take the admin role away from `omar` in the database. Make sure that his `phone` knows it at once, without waiting: swap the token. Then call `/admin`.
given: login omar phone
state: both
hint: `role`, then `refresh`, then `call`.
sol:
role omar USER
refresh phone
call phone /admin
```
```task c2 | `zoya` becomes an ADMIN while she is logged in on her `tablet`. Show with one call that nothing changed for her yet. Then make her tablet see the new role, and call `/admin` again.
given: login zoya tablet ; role zoya ADMIN
state: both
hint: `call`, `refresh`, `call`.
sol:
call tablet /admin
refresh tablet
call tablet /admin
```
```quiz Which of these belongs in an access token?
* The user id and the role | Small, needed on every request, and fine to read.
- The email address, the phone number and the postal address | Private data, readable by anyone with the token, and the shop can look it up.
- The number of items in the basket | It changes all the time. The photo would be wrong a minute later.
```
~ “Claims are the facts in the payload. The standard names seven: iss, sub, aud, exp, nbf, iat, jti. I keep the token to an id, roles and times, because everybody can read it, it travels with every request, and it stays frozen until it ends.”
?* Name the standard claims.
`iss` issuer, `sub` subject, `aud` audience, `exp` end time, `nbf` start time, `iat` issue time, `jti` unique id. All are optional in the standard, so the server must insist on the ones it needs.
?* What should never go into a JWT?
Passwords, card numbers, secrets and private data, because everybody can read it. Also things that change all the time or are big.
?* The token says ADMIN, but the admin was demoted a minute ago. What now?
The token stays right until it ends. Keep the life short, and for risky actions read the current role from the database.
? What are registered, public and private claims?
Registered claims are the seven names in the standard. Public claims are names registered with IANA or made unique, for example with a web address. Private claims are names the two sides agree on, such as `roles`.
? A user has 400 permissions. Do you put them in the token?
No. The token would be too big for a header. Put in a role or a group, and let the service look up what that role may do.
? Which unit does `exp` have?
Seconds since 1 January 1970, UTC. A common mistake is to write milliseconds. The token then never ends.
?+ Why should `sub` be an id and not an email address?
People change their email address, and an old address can go to somebody else. An id stays. It also tells less to whoever reads the token.
