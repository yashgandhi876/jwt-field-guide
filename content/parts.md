= A JWT is one line of text with two dots, so it has three parts. The **header** says how it was signed. The **payload** says who you are. The **signature** proves that nobody changed the other two.
@demo parts
## How the text is made
1. Write the header and the payload as **JSON**, text with names and values.
2. Write each of them in **Base64URL**. That is a way to spell any data with letters, numbers, `-` and `_`, so that it can travel in a web address or a header.
3. Sign the two parts, and write the signature in Base64URL too.
4. Join the three with dots.
That is why almost every JWT begins with `eyJ`: it is how `{"` looks in Base64URL.
```auth Look inside a real one
login rhea laptop
show laptop
```
The colours are the same everywhere in this guide: first part header, second payload, third signature.
## Everybody can read it
! Base64URL is not a lock. It is more like writing in block letters: anyone can read it. Never put a password, a card number or a secret in a JWT.
Reading is called **decoding**. It needs no key. Checking the signature is called **verifying**. It needs the key.
| | Decode | Verify |
|---|---|---|
| Needs a key | no | yes |
| Tells you | what the token says | whether it is true |
| Good for | showing a name in the page | letting somebody in |
> A web page may decode a token to show a name. A server must never act on a token that it only decoded.
## Where it travels
```show One request
GET /orders HTTP/1.1
Host: api.tea.example
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI3In0.Zm9v...
```
**Bearer** means “whoever carries it may use it”, exactly like cash. So it must only travel over HTTPS, the encrypted kind of web connection.
## Size
The token goes along with every request, so it should be small. Base64URL makes text a third longer. A cookie can hold about 4 KB, and many servers refuse headers over 8 KB in total.
@demo size
```task p1 | Log `zoya` in on her `phone` and look into her token. Which number does she have? Then ask the shop for `/me`.
state: both
sol:
login zoya phone
show phone
call phone /me
```
```task p2 | See that anyone can write into a token, but not make it valid. `rhea` is logged in on her `laptop`. Change the role in her token to `ADMIN` and call `/admin`.
given: login rhea laptop
state: both
hint: `edit laptop role=ADMIN`
sol:
edit laptop role=ADMIN
call laptop /admin
```
```quiz A colleague says: “We put the salary in the JWT. It’s fine, it is encoded.” What do you answer?
* Anyone who holds the token can read it | Encoded only means spelled differently. No key is needed.
- It is safe, because the signature protects it | The signature stops changes. It doesn’t stop reading.
- It is safe, as long as we use HTTPS | On the way yes, but the person, their browser add-ons and every log can still read it.
```
~ “Three parts, joined with dots: header, payload, signature. The first two are Base64URL-encoded JSON, so anybody can read them. The signature is made over both, so nobody can change them.”
?* What are the three parts of a JWT?
Header (type and algorithm), payload (the claims) and signature. Header and payload are Base64URL-encoded JSON. The parts are joined with dots.
?* Is the payload encrypted?
No. It is only encoded, so anybody holding the token can read it. The signature stops changes, not reading. If the content must be hidden, use JWE, or don’t put it in the token.
?* What is the difference between decoding and verifying?
Decoding only reads the text and needs no key. Verifying checks the signature and the claims. A server must never act on a token it only decoded.
? What does Bearer mean?
Whoever carries the token may use it. The server doesn’t ask how you got it. That is why theft is the main danger.
? How big should a JWT be?
Small. It goes with every request, and a cookie can hold only about 4 KB. Keep an id, roles and times, and load the rest when it is needed.
? Why not send a token in the web address?
Addresses are saved in browser history, server logs and sometimes the Referer header. Use the Authorization header or a cookie.
?+ What is the difference between Base64 and Base64URL?
Base64 uses `+`, `/` and `=`, which mean something else in web addresses. Base64URL writes `-` and `_` instead and leaves the `=` out.
