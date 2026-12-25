= A wristband that lasts for ever is dangerous when it is stolen. One that lasts ten minutes is annoying, because you keep running back to the entrance. So you get two things: a **wristband** for a few minutes, and a **receipt** that you can swap for a new wristband.
## One login, step by step
Press Next and watch. Notice when the user table is read, and when it isn’t.
@demo flow
## Two tokens
| | Access token | Refresh token |
|---|---|---|
| Like | the wristband | the receipt |
| Lives | 5 to 15 minutes | days or weeks |
| Shown to | every API call | only the login server |
| Usually | a JWT | random text. The database keeps only its **hash**: a fingerprint that can’t be turned back |
| Can be cancelled | not easily | yes, delete the row |
@demo time
```auth A morning with two tokens
login rhea laptop
wait 10m
call laptop /orders/1
wait 6m
call laptop /orders/1
refresh laptop
call laptop /orders/1
```
Rhea notices nothing of this. The app does the refresh by itself and repeats the request.
> The access token is shown everywhere, so it must be short. The refresh token is shown in one place only, so it may be long, and that place can say no.
## How the app does it
1. A request comes back with 401.
2. Call refresh **once**. If five requests failed together, they all wait for the same refresh.
3. Repeat the requests with the new token.
4. If the refresh fails, go to the login page. Don’t try for ever.
```quiz An access token lives 24 hours “so that people are not disturbed”. What is the problem?
* A stolen token works for up to 24 hours | And a role that was taken away also stays for a day. The refresh token is there so that nobody is disturbed.
- The server must store it for 24 hours | It stores nothing.
- Browsers delete tokens after an hour | They don’t.
```
```task l1 | The access token of the `laptop` is old. Get back to `/orders/1` without a new password.
given: login rhea laptop ; wait 40m
state: both
sol:
refresh laptop
call laptop /orders/1
```
```task l2 | Make the shop stricter: access tokens live 5 minutes and refresh tokens 8 hours, one working day. Log `omar` in on a `desktop`. After 9 hours, show that the refresh is refused.
state: both
hint: `server --access=5m --refresh=8h`, and `wait 9h`
sol:
server --access=5m --refresh=8h
login omar desktop
wait 9h
refresh desktop
```
~ “The access token is short, a few minutes, and goes to every API. The refresh token is long, goes only to the login server, and is stored there as a hash, so it can be cancelled. Short risk, no constant logins.”
?* Why two tokens?
The access token goes everywhere, so it should end in minutes. The refresh token goes only to the login server, lives longer and can be cancelled in the database. You get short risk without constant logins.
?* The access token expired. What should the client do?
On a 401, call refresh once, save the new token and repeat the request. If several requests fail together they should share one refresh call. If refresh fails, send the person to login.
?* How long should an access token live?
Usually 5 to 15 minutes. Ask: how long may a stolen token or a wrong role go on working? Shorter means more refreshes, which costs little.
? Should the refresh token be a JWT?
It doesn’t need to be. The server looks it up anyway, so random text is simpler. Store only its SHA-256 hash, so that a leaked table is useless.
? Why is a plain SHA-256 enough for refresh tokens, but not for passwords?
A refresh token is long and random, so nobody can guess it. Passwords are guessable, so they need a slow hash such as Argon2 or bcrypt.
? Refresh shortly before the end, or after a 401?
Before the end saves a failed request. You still need the 401 way, because clocks differ and tokens can be cancelled.
?+ What is silent refresh?
The app gets a new access token in the background, so the person notices nothing. Older apps used a hidden frame for that. Today it is a call with the refresh token.
