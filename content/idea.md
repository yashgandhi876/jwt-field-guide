= Think of a theme park. You show your ticket once at the entrance and get a **wristband**. At each ride, the guard looks at the wristband and lets you in. Nobody calls the entrance to ask who you are. A **JWT** (JSON Web Token, often said “jot”) is that wristband for websites.
You log in once. The server gives you a small signed text. You show it with every request, and the server believes it, because nobody else could have made that signature.
## The older way: a session
A **session** is like a coat-check number. The number means nothing by itself, so every guard must look it up in the book. That book is called the **session store**. One trip to a database or a store is called a **lookup**.
@demo idea
| | Session | JWT |
|---|---|---|
| What the browser holds | a random number | a signed note with facts about you |
| Where the facts live | on the server | inside the token |
| Cost of each request | one lookup | one signature check |
| Ending it early | easy: delete the row | needs extra work |
| Good fit | one website with one server | many services, or an API used by several apps |
> A JWT saves the lookup, but it is hard to take back early. A session needs the lookup, but you can end it at once. Most of this guide is about living with that trade.
## Try it with your own hands
This page contains a small tea shop with a login server. You give it commands, one per line. The tokens are real. The clock only moves when you say `wait`. Here `rhea` logs in on her `laptop` and calls the shop:
```auth One login, two requests
login rhea laptop
call laptop /me
call laptop /orders/1
```
Look at the last line of the picture: there was one lookup, for the password. Both requests went through without any.
| Command | What it does |
|---|---|
| `login rhea laptop` | checks the password and gives the device two tokens |
| `show laptop` | shows what is written in the access token |
| `call laptop /me` | sends a request with the token. Also `/admin` and `/orders/1` to `/orders/3` |
| `wait 16m` | moves the clock. Also `30s`, `8h`, `7d` |
| `refresh laptop` | swaps the refresh token for a new access token |
| `logout laptop` | logs this device out |
| `steal laptop thief` | the thief gets a copy of the tokens |
| `edit thief role=ADMIN` | changes the text inside the token |
| `server --access=5m` | changes a setting of the server |
| `kick rhea` | logs her out everywhere |
There are three people: `rhea` (user 7), `omar` (user 8, an ADMIN) and `zoya` (user 9). Order 1 is Rhea’s, order 2 Omar’s and order 3 Zoya’s.
```task i1 | Log `omar` in on his `phone` and open the page `/admin` with it.
state: both
hint: Two commands: `login` and `call`.
sol:
login omar phone
call phone /admin
```
```task i2 | Is the login gone when time passes? Log `zoya` in on a `tablet`, let 20 minutes go by, and call `/me`.
state: both
hint: `wait 20m`
sol:
login zoya tablet
wait 20m
call tablet /me
```
```quiz A shop has ten servers. A person logs in on server 1 and the next request goes to server 7. Which way needs nothing extra?
* A JWT | Server 7 checks the signature by itself. It only needs the key.
- A session in the memory of server 1 | Server 7 has never heard of that number. You would need a shared store, or always send this person to server 1.
- Both work the same | A session needs a store that all ten servers can reach.
```
~ “A JWT is a signed set of facts about a user. After login the client sends it with each request, and the server trusts it by checking the signature, so it needs no session lookup. The price is that it is hard to cancel before it ends.”
?* What is a JWT, and why use one?
A signed piece of text that carries facts about a user, such as an id and roles. After login the client sends it with every request, and the server trusts it by checking the signature, with no session lookup. It suits APIs with several clients or services.
?* What is the difference between a JWT and a server session?
With a session the browser holds a random number and the server keeps the facts. With a JWT the facts travel in the token. Sessions are easy to cancel, JWTs need no shared store.
?* What is the difference between authentication and authorization?
Authentication is “who are you?” and fails with 401. Authorization is “may you do this?” and fails with 403. A JWT helps with both: `sub` says who, and roles or scopes say what.
? What does stateless mean here?
The server keeps nothing about the login between two requests. Everything it needs comes with the request.
? Are JWTs really stateless?
Partly. Checking one needs no lookup, but refresh tokens, denylists and key lists are all stored somewhere.
? What are sticky sessions?
The load balancer always sends a person to the same server, because only that one knows the session. It works until that server goes down. A shared store or a JWT avoids it.
?+ Is a JWT faster than a session?
It saves the trip to the store, which matters when that store is far away or busy. With Redis next door the difference is about a millisecond. Speed is seldom the best reason.
