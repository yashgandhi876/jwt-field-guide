= Imagine a wax seal pressed over the text. The server mixes the header, the payload and a **secret key** into a short code: the signature. Change one letter and the code comes out completely different.
## Seal, change, check
The mixing recipe has a name, and the header says which one was used. **HS256** is the most common: “HS” for mixing with a secret (HMAC), “256” for the size of the result in bits.
To check a token, the server does the same mixing again and compares the two codes. It never “opens” the signature. That isn’t possible.
@demo sign
> Signing proves two things: somebody with the key made the token, and nobody changed it since. It hides nothing.
## Signing is not encrypting
| | Signing (JWS) | Encrypting (JWE) |
|---|---|---|
| Like | a seal on an open postcard | a letter in a locked box |
| Can others read it? | yes | no |
| Can others change it? | no | no |
| Parts | three | five |
| How common | almost every JWT | rare |
## The secret must be hard to guess
Whoever has one token can try secrets at home: mix, compare, next. Nobody notices, because the server is never asked. So the secret must be long and **random**.
@demo guess
! `tea-shop-2026` looks fine and is a bad secret. Programs try words, years and names first. Take at least 32 random bytes from a secure generator, and keep them out of Git.
## What really runs
```show The recipe in four lines
text      = base64url(header) + "." + base64url(payload)
signature = base64url( HMAC-SHA256(secret, text) )
token     = text + "." + signature
// checking: do line 2 again and compare
```
In real programs a library does this. The comparison takes the same time for a wrong first letter and a wrong last letter, so that nobody can learn the signature by measuring time.
```task s1 | `rhea` copies her tokens to a second device called `copy` (use `steal`). There she changes the user number `sub` to 8, which is Omar’s, and calls `/me`. Then call `/me` with the untouched `laptop`.
given: login rhea laptop
state: both
hint: `steal laptop copy`, then `edit copy sub=8`
sol:
steal laptop copy
edit copy sub=8
call copy /me
call laptop /me
```
```task s2 | Somebody wants a longer life for the token: set `exp` in the `laptop` token to 1900000000 and call `/me`.
given: login rhea laptop
state: both
sol:
edit laptop exp=1900000000
call laptop /me
```
```quiz The attacker changes USER to ADMIN in the payload. Why can’t they just make a new signature?
* They don’t have the secret | The mixing needs it. Without it the code comes out different.
- The signature is encrypted | It isn’t. Everybody can read it. That just doesn’t help.
- The browser stops them | The attacker doesn’t need a browser to change text.
```
~ “HS256 runs HMAC with SHA-256 over header dot payload with a secret key. To verify, the server computes it again and compares in constant time. It gives integrity and proves who made it, not secrecy.”
?* How does HS256 work?
The server runs HMAC-SHA-256 over `header.payload` with a secret and puts the result at the end. To check, it computes the same thing again and compares. One secret does both jobs.
?* How do you choose and store an HS256 secret?
At least 32 random bytes from a secure generator, never a word. Keep it in a secret manager or an environment variable, not in Git. A weak secret can be guessed offline from a single token.
?* What does the signature protect, and what not?
It shows who made the token and that nobody changed it. It doesn’t hide the content, and it doesn’t stop a thief who uses the whole token as it is.
? How do JWT, JWS and JWE fit together?
A JWT is the set of claims. JWS is the signed form with three parts, JWE the encrypted form with five. When people say JWT they nearly always mean the signed form.
? Why compare signatures in constant time?
A normal comparison stops at the first wrong letter. By measuring the time, an attacker could find the signature letter by letter. Libraries avoid that.
? What is the difference between a hash and an HMAC?
A hash needs no key, so anybody could compute it again after changing the text. An HMAC mixes a secret in, so only somebody with the secret can.
?+ Is SHA-256 broken by quantum computers?
Not in practice. HMAC with SHA-256 stays strong. RSA and elliptic curves are the ones in danger, and new signatures such as ML-DSA are being added to the standards for tokens.
