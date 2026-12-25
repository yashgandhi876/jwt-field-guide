= A burglar doesn’t break the seal. They look for a guard who doesn’t check it properly. All famous JWT attacks are mistakes in the **checking**, not holes in the mathematics.
## Break in yourself
Everything here runs in your browser against a made-up shop. The careless server makes the classic mistakes. Try to get in as ADMIN, then try the same trick on the careful one.
@demo attack
| Trick | Why it works | The fix |
|---|---|---|
| `alg: none` | the server believes the token when it says “no signature needed” | the server names the one algorithm it accepts |
| Key confusion | the server uses its public key as an HS256 secret, and everybody has the public key | tie each key to one algorithm |
| Weak secret | `secret123` can be guessed at home | 32 random bytes |
| Bad `kid` or `jku` | the token tells the server which file or web address to read keys from | look `kid` up in your own list, ignore web addresses in tokens |
| Wrong audience | a token made for another service is accepted | check `aud` and `iss` |
| Replay | a stolen token is simply used again | HTTPS, short life. For high risk: DPoP (chapter 13) |
> All the famous tricks have one root: the server let the **token** choose how it is checked. The header is written by whoever sends it.
## Key confusion, step by step
It is the hardest one to picture. The shop signs with a private key (RS256) and hands its public key to everybody.
1. The attacker writes a token that says ADMIN and changes the header to “signed with HS256”.
2. HS256 needs one shared secret. The attacker uses the public key as that secret, because everybody can get it.
3. The careless server reads “HS256” in the token, takes the only key it has, which is the public key, and does the same mixing.
4. The two results are equal, so the server believes it.
## alg none, by hand
```auth No signature needed
server --trust-alg=on
login zoya phone
edit phone alg=none role=ADMIN
call phone /admin
server --trust-alg=off
call phone /admin
```
```task a1 | This shop trusts what the token says about its algorithm. As `zoya`, open Omar’s order 2 without becoming an ADMIN.
given: server --trust-alg=on ; login zoya phone
state: both
hint: Omar is user 8. Which claim says who you are?
sol:
edit phone alg=none sub=8
call phone /orders/2
```
```task a2 | Repair that server with one setting. A forged token must fail, and an honest one must go on working.
given: server --trust-alg=on ; login zoya phone ; login rhea laptop ; edit phone alg=none role=ADMIN
then: call phone /admin ; call laptop /me
sol:
server --trust-alg=off
```
```quiz `kid` in the header is `../../dev/null`. The server opens the file with that name as its key. What happens?
* It reads an empty key, and the attacker signs with an empty key | The name should have been looked up in a fixed list.
- Nothing, the file doesn’t exist | On Linux it always exists, and it is always empty.
- The signature fails | It fits: both sides used the same empty key.
```
~ “The classic attacks are alg none, RS256 to HS256 confusion, weak secrets and misuse of kid or jku. The common fix: the server decides the algorithm and the key, never the token.”
?* What is the `alg: none` attack?
The attacker writes `alg: none`, changes the payload and leaves the signature empty. A careless library accepts it. The fix is to give the library a fixed list of allowed algorithms.
?* What is the RS256 to HS256 confusion attack?
The attacker changes `alg` to HS256 and signs with the public key as if it were the secret. A server that lets the token pick the algorithm checks it with that same public key and says yes. Fix: one key, one algorithm, chosen by the server.
?* How do you limit the damage of a stolen token?
HTTPS everywhere, short life, narrow `aud` and scopes, no tokens in logs or web addresses, rotation with theft detection. For high-value APIs, tie the token to a key on the device.
? How can `kid` or `jku` be abused?
If `kid` goes straight into a file path or SQL, it can be used for injection. `jku` is a web address for keys, so an attacker can point it at their own. Look up `kid` in a known list and don’t follow addresses from tokens.
? What is a replay attack?
Using a captured message again, unchanged. The signature still fits. Against it help HTTPS, a short life, one-time ids (`jti`) and tokens tied to a key.
? You find a JWT in a log file. How bad is it?
As bad as the time it still has. An access token of 10 minutes is over soon. A refresh token must be cancelled at once. Then stop the logging, for example by hiding the Authorization header.
?+ How would you test a system for these mistakes?
With tokens that must all fail: `none`, another algorithm, wrong key, old, wrong `aud`, no `exp`, one letter changed. Put them in the automatic tests. Only test systems that are yours.
