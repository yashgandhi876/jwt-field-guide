= You can’t take back a wristband that somebody has already copied. You can only wait until it ends, or give every guard a list of wristbands to refuse. This is the hard part of JWTs, and interviewers love it.
## What “log out” really does
```auth Is she out?
login rhea laptop
steal laptop thief
logout laptop
refresh thief
call thief /orders/1
wait 15m
call thief /orders/1
```
The refresh token was dead at once. The copy of the access token went on until its end.
! Deleting the token in the browser does not kill it. It only forgets one copy.
## Four answers, from simple to strict
| Answer | Stops | Price |
|---|---|---|
| Short life, and delete the refresh token | this login, within minutes | nothing |
| **Denylist**: save the `jti` until it ends | this one token, at once | a lookup on every request |
| **Version number** on the user and in the token | all tokens of a person, at once | a lookup on every request |
| **Change the signing key** and drop the old one | everybody | everybody must refresh |
> Be honest in interviews: every way to cancel a JWT at once needs a lookup. If you need that on every request, a session may be simpler.
@demo logout
## The denylist
```auth One token, dead at once
server --denylist=on
login rhea laptop
steal laptop thief
logout laptop
call thief /orders/1
```
The list stays short, because a `jti` can be removed as soon as its token has ended. Redis fits well: it deletes the entry by itself.
## The version number
```auth All devices, dead at once
server --versions=on
login rhea laptop
login rhea phone
kick rhea
call laptop /me
call phone /me
refresh phone
```
```task o1 | A bank needs it strict. Switch on what makes a single logout work at once. Log `omar` in on a `kiosk`, let a `thief` copy the tokens, log out, and let the thief call `/admin`.
state: both
hint: `server --denylist=on` first.
sol:
server --denylist=on
login omar kiosk
steal kiosk thief
logout kiosk
call thief /admin
```
```task o2 | Rhea’s laptop was stolen from the train. Throw her out on all devices. The server already compares version numbers. The thief must get neither an order nor a new token. Then log her in on a `newlaptop`.
given: server --versions=on ; login rhea laptop ; login rhea phone ; steal laptop thief
then: call thief /orders/1 ; refresh thief ; call newlaptop /orders/1 ; call phone /me
hint: `kick`
sol:
kick rhea
login rhea newlaptop
```
```task o3 | No denylist and no versions here, only short tokens. `rhea` changes her password after a theft: throw her out everywhere. How long can the thief go on? Show one call right away, and one after 15 minutes.
given: login rhea laptop ; steal laptop thief
state: both
sol:
kick rhea
call thief /me
wait 15m
call thief /me
```
```quiz A student closes a quiz site and logs out. Which answer is good enough?
* Short life, and delete the refresh token | Nobody is hurt by ten more minutes.
- A denylist checked on every request | It works, but you pay a lookup each time for nothing.
- Change the signing key | Then the whole school is logged out.
```
~ “On logout I delete the refresh token, so the person is out within minutes. If it must be at once, I add the jti to a denylist, or raise a version number for all devices. Both need a lookup, so part of the stateless benefit is gone.”
?* How do you log out with JWTs?
Delete the refresh token on the server, clear the cookie and drop the access token from memory. The access token itself works until `exp`. If that is not acceptable, add its `jti` to a denylist.
?* How do you revoke a JWT before it expires?
With a denylist of `jti` values, or a version number per user that the API compares. Both need a lookup, so you give up part of the “no lookup” benefit. Delete the refresh token too, or a new access token is one call away.
?* How do you log somebody out on all devices?
Delete all their refresh tokens. If it must work at once, also raise the version number of the user, and let the API compare it with the one in the token.
? A person changes their password. What happens to the tokens?
End all other logins: delete the refresh tokens and raise the version. Otherwise a thief who was the reason for the change stays in.
? How long must an entry stay on the denylist?
Until the token would have ended anyway, plus the slack. With 15 minute tokens the list stays small.
? The denylist is down. Let people in or not?
That is a business decision. A shop may go on, because the tokens still end in minutes. A bank refuses. Decide it before it happens.
?+ How can services know about a cancelled token without a lookup each time?
Send the cancelled ids to all services, for example over Kafka or Redis pub/sub, and keep them in memory. The list is short. The answer is then seconds, not at once.
