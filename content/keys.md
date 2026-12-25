= HS256 is a door key that you copy for everybody: each copy can open the door and also lock it. RS256 and ES256 are like a passport. Only the passport office can make one, but every border guard can check it.
## One key or two
**HS256** uses one secret. Whoever can check a token can also make one, like a rubber stamp shared by the whole office.
**RS256** and **ES256** use two keys. The **private key** signs and never leaves the login server. The **public key** only checks, so you can hand it to everybody.
@demo keys
| | Keys | Signature | Use it when |
|---|---|---|---|
| HS256 | one shared secret, at least 32 random bytes | 32 bytes | the same app makes and checks the token |
| RS256 | private and public, 2048 bits or more | 256 bytes | other services check it. Supported everywhere |
| ES256 | private and public | 64 bytes | same as RS256, with smaller tokens |
| Ed25519 | private and public | 64 bytes | newer and fast. Check that all sides support it |
> One app: HS256 is fine. Several services: two keys. The question is always who may **make** tokens, not who may check them.
## How services get the public key
The login server lists its public keys at a web address. The list is called a **JWKS**. Each key has an id, `kid`, and the header of the token says which one was used. Services fetch the list once and keep a copy.
## Changing the key
Keys should be changed now and then, and at once when one leaks. Find the right order:
@demo jwks
In our shop the new key is known everywhere at once, so there are only three steps:
```auth A quiet change
login rhea laptop
newkey
call laptop /me
wait 15m
refresh laptop
show laptop
dropkey k1
call laptop /me
```
`k1` may go as soon as the last token signed with it has ended.
```task y1 | The key `k1` was put on GitHub by mistake. Anybody could make tokens now. Change it at once, without waiting. Then bring the `laptop` back in without a password, and call `/me`.
given: login rhea laptop
state: both
hint: `newkey`, `dropkey k1`, then a refresh.
sol:
newkey
dropkey k1
refresh laptop
call laptop /me
```
```task y2 | Change the key so that nobody notices. Access tokens live 15 minutes here. In the end only `k2` should be left, and at no moment may a valid token be refused.
given: login zoya phone
hint: New key, wait until the old tokens have ended, drop the old one.
then: refresh phone ; call phone /me
sol:
newkey
wait 15m
dropkey k1
```
```quiz Twelve services check tokens. All of them have the HS256 secret. One is hacked. What can the attacker do?
* Make tokens for any user, for all twelve | The same secret signs and checks.
- Only read tokens of that one service | It would be so with RS256: there they find only the public key.
- Nothing, the secret is hashed | It can’t be. The service needs it as it is, to do the mixing.
```
~ “With HS256 whoever verifies can also forge. So with several services I sign with RS256 or ES256. The private key stays in the login server, the services fetch the public keys from the JWKS and pick by kid.”
?* HS256 or RS256: when do you use which?
HS256 when the same app creates and checks tokens. RS256 or ES256 when other services check them, because they only get the public key and so can’t create tokens.
?* What are JWKS and `kid`?
A JWKS is a web address where the login server lists its public keys. `kid` in the token’s header says which key signed it. Services cache the list and fetch it again when they meet an unknown `kid`, with a limit on how often.
? How do you change signing keys without logging people out?
Publish the new public key first and wait until caches have it. Then sign with the new key. Keep the old public key in the list until the last old token has ended, then remove it.
? The signing key leaked. What do you do?
Remove it at once and sign with a new one. Old access tokens fail and apps refresh. Then find out how it leaked and look in the logs for tokens that you never issued.
? What does ES256 give you over RS256?
The same two-key idea with much smaller keys and signatures: 64 bytes against 256. Signing is fast. RSA is usually faster at checking.
? Where do you keep the private key?
In a key service (KMS or HSM) that signs for you and never gives the key out, or at least in a secret manager. Never in Git or in an image.
?+ Why limit how often an unknown `kid` leads to a new download?
Otherwise anybody can send tokens with invented ids and make your service flood the login server with requests.
