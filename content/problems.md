= The interviewer describes a fault or a system. They want to see how you search and how you decide. Go through the way of the token: made, stored, sent, checked, renewed, cancelled.
## Find the fault
| What people report | Look here first |
|---|---|
| Logged out every few minutes | the refresh fails: cookie path, `SameSite`, or a second tab |
| Works on one server, 401 on another | different secret, old key list, or clocks |
| 401 for everybody since the last release | key changed without a transition, wrong `aud` or `iss` |
| 403 although the role is in the token | the name of the claim or a prefix |
| “Still logged in” after logout | access token works until `exp` |
| 431 or 400 from the web server | the token got too big |
```auth A case: “I log in, and it works for a while. Then I am thrown out.”
login rhea tab1
copy tab1 tab2
wait 16m
refresh tab1
call tab1 /me
refresh tab2
wait 16m
refresh tab1
```
Two tabs, one refresh token. The second refresh rang the alarm, and tab 1 noticed it only 16 minutes later.
## Design: login for a shop with web and app
Say it in this order:
1. **Ask first.** How many services? Which clients? How fast must a logout work? Is there already a login provider?
2. **Tokens.** Access token: JWT, ES256, 10 minutes, with `sub`, `role`, `aud`. Refresh token: random, 30 days, rotated, stored as a hash.
3. **Storing.** Website: memory and an HttpOnly cookie, or a BFF. App: Keychain or Keystore.
4. **Checking.** Each service: algorithm fixed, signature with the JWKS, `exp`, `iss`, `aud`. Then: does this order belong to this user?
5. **Cancelling.** Logout deletes the refresh token. For theft: a version number. For a leaked key: a new one at once.
6. **Watching.** Count failed checks by reason, refreshes with used tokens, and logins per account. Never log tokens.
## Write it yourself
Five short programs that come up in interviews. Skip them if your interview is without code.
@demo code
## Tasks
```task q1 | “Omar was fired at 5 pm. At 5:05 he downloaded the customer list.” This server only has short tokens. Change **one** setting and do **one** action, so that this can’t happen: his `phone` must be refused at once.
given: login omar phone ; server --versions=on ; refresh phone ; server --versions=off
then: call phone /admin ; refresh phone
hint: Which list or number is compared on every request, and which command raises it?
sol:
server --versions=on
kick omar
```
```task q2 | Yesterday’s release opened several holes. Look at the settings, and set everything back that a safe shop needs. (`access` should be `10m`.)
given: server --check-aud=off --trust-alg=on --rotation=off --access=30d --check-owner=off
hint: `server` without anything shows the settings.
sol:
server --check-aud=on --trust-alg=off --rotation=on --access=10m --check-owner=on
```
```task q3 | A thief copied both tokens of Rhea’s `laptop` an hour ago. Neither of them has refreshed since. Throw out the thief without Rhea having to type her password on the laptop **now**: let the laptop refresh first. Then see what the thief gets.
given: login rhea laptop ; steal laptop thief ; wait 1h
state: both
hint: Rotation is on. What happens to `R1`?
sol:
refresh laptop
refresh thief
```
After q3, the alarm has ended Rhea’s login as well. Her access token still works for some minutes, then she has to log in again. That is the price of the alarm.
```quiz “After the key change, some people get 401 and others don’t.” What is the most likely reason?
* Some services still have the old key list in memory | The new key was used before everybody had fetched it.
- The new key is weaker | Then the signature would still fit.
- Some people have an old browser | The browser never checks the signature.
```
?* Design the login for a system with a website, a mobile app and several services.
One login server, short JWTs signed with a private key, public keys in a JWKS, rotated refresh tokens stored as hashes, checks in every service, and a plan for logout, theft and key change.
?* People say they are logged out again and again. How do you look for the cause?
Is it the access or the refresh token? Look at the log of the refresh: used twice (tabs), cookie not sent (path, SameSite, domain), ended, or unknown because another server has another store.
? It works on your computer and gives 401 in production. What do you check?
Key or secret, `iss` and `aud` of that environment, the clock, and whether a proxy removes the Authorization header. Decode the token and compare it with the settings.
? How do you move a system from sessions to JWTs without logging people out?
Accept both for a time. Whoever comes with a valid session gets tokens. After the longest session life, remove the old way.
? Which numbers would you watch?
Failed checks by reason, used refresh tokens that come back, logins and failed logins per account, and the age of the key list. A sudden rise of “wrong signature” is an attack or a key problem.
?+ How do you support “log in as this customer” for the help desk?
A token with the customer in `sub` and the helper in `act`, short, with fewer rights, and everything written down. Never by knowing the password.
