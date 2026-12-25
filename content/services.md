= In a big company, the visitor’s badge is made at reception. Every department can check it by itself, and nobody calls reception. But the badge should also say **which** departments it is for.
## One login, many services
@demo mesh
1. The login server signs with its private key.
2. The **gateway**, the front door of the system, checks the token.
3. Each service checks it **again**, with the public key, and looks whether `aud` names it.
> Don’t trust a call only because it came from inside. “It passed the gateway” is no proof: one broken service could call all others. Checking everywhere is called **zero trust**.
## Passing the token on
Service A gets a call from Rhea and needs service B. What does it send?
| Way | Good | Danger |
|---|---|---|
| Rhea’s token as it is | simple, B knows who is asking | the token must be valid for everything, so a thief gets everything |
| A’s own token (client credentials) | B knows that A is asking | Rhea is lost, unless A adds her id and B believes it |
| **Token exchange** | a new, narrow token: Rhea, through A, only for B | one more call to the login server |
## A key instead of cash
A bearer token is cash. High-value APIs want something like a card with a PIN: a token that is tied to a **key on the device**.
With **DPoP** the app makes a key pair and signs a small note for each request: the method, the address and the time. The token contains the fingerprint of that key. A thief with the token but without the key gets nothing. **mTLS** does the same with a certificate for the connection.
@demo dpop
## Tokens in long work
A token of 10 minutes and a job that runs for an hour don’t fit. Don’t put the token in the queue. Put in the user id and what was allowed at the start, and let the worker call others with its own token.
```quiz The gateway checks the token and then sends a header `X-User-Id: 7` to the services. What is the danger?
* Anyone who reaches a service directly can write that header | Services should check the token themselves, or accept calls only from the gateway, proven by mTLS.
- The header is too short | Its length isn’t the problem.
- None, the network is private | One hacked service is already inside.
```
```task e1 | One service is meant to be a safe place. Rhea has a token for the `reports` service. Show that the shop refuses it. Then break the shop’s check and show what a thief from `reports` could do with it.
given: login rhea laptop --for=reports ; steal laptop thief
state: both
hint: `call`, `server --check-aud=off`, `call`
sol:
call thief /orders/1
server --check-aud=off
call thief /orders/1
```
~ “The login server signs with a private key. Each service verifies with the public key from the JWKS and checks that aud names it. For calls between services I use client credentials or token exchange, and for high risk DPoP or mTLS.”
?* How do JWTs work with microservices?
The login server signs with a private key. Each service checks with the public key from the JWKS, and checks that `aud` names it. Services shouldn’t trust a call only because it came from the gateway.
?* Where do you check the token: in the gateway or in each service?
Both. The gateway refuses rubbish early. Each service checks again and decides about its own data, because only it knows whose order that is.
? How does one service call another?
With its own token from the client credentials flow, or with token exchange if the user should stay visible. Passing on the user’s token is simple, but makes that token too powerful.
? What is DPoP?
The client proves with each request that it holds a private key. The token names the fingerprint of that key. A stolen token alone is useless.
? What is mTLS?
Both sides of the connection show a certificate, not only the server. Between services it proves who is calling.
? The login server is down. What still works?
People who are logged in go on until their access token ends, because services have the public keys. New logins and refreshes fail. That is one of the good sides of JWTs.
?+ A job runs for an hour, but the token lives 10 minutes. What do you do?
Check the rights when the job starts, save who started it, and let the worker use its own token. For very sensitive steps check the rights again when they run.
