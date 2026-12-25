= The refresh token is the valuable one. If a thief copies it, they can make new wristbands for weeks. So each receipt works only **once**. If the same receipt turns up twice, two people hold it, and the alarm rings.
## Rotation
Each refresh gives a new refresh token, and the old one is used up. This is **rotation**.
@demo rotate
```auth The thief is first
login rhea laptop
steal laptop thief
wait 16m
refresh thief
refresh laptop
refresh thief
```
The server can’t tell who the thief is. It only sees `R1` a second time. So it ends the login for both, and Rhea logs in again with her password. The thief can’t.
All refresh tokens that come from one login are called a **family**. When one of them is used twice, the whole family is cancelled.
> The alarm only rings when **both** copies are used. If Rhea never comes back, the thief stays in. So also end every login after a fixed time, such as 30 days.
## Without rotation
```auth Nobody notices
server --rotation=off
login rhea laptop
steal laptop thief
wait 16m
refresh thief
refresh laptop
wait 7d
refresh thief
call thief /orders/1
```
## The false alarm
Two tabs of the same browser share one refresh token. Both see a 401 in the same second. Both refresh. The second one looks like a thief.
```auth Two tabs, one token
login rhea tab1
copy tab1 tab2
refresh tab1
refresh tab2
refresh tab1
```
Two ways out: let one tab refresh for all of them, or let the server accept the previous token for a few more seconds.
! A mobile phone in a tunnel does the same: the server swapped the token, but the answer never arrived. The app tries again with the old one. A short grace time helps here too.
```task r1 | A thief copied the tokens of the `laptop` and has already refreshed. Let the alarm ring, then log `rhea` in again on the same laptop and call `/me`.
given: login rhea laptop ; steal laptop thief ; wait 16m ; refresh thief
state: both
then: refresh thief
hint: What happens when the laptop refreshes with the old token?
sol:
refresh laptop
login rhea laptop
call laptop /me
```
```task r2 | This server lets a stolen refresh token work for weeks without an alarm. Change the setting. It should catch the thief in the logins that already exist.
given: server --rotation=off ; login zoya phone ; steal phone thief
then: refresh phone ; refresh thief ; refresh phone
sol:
server --rotation=on
```
```quiz With rotation on, a thief copies the refresh token, and the owner never opens the app again. What happens?
* The thief stays in until the login reaches its fixed end | No second use, no alarm.
- The server sees another computer and stops it | Not by itself. Some systems do compare the address or the device, but that is extra.
- The token is useless without the password | It isn’t. That is its whole purpose.
```
~ “Every refresh returns a new refresh token and kills the old one. If a dead one is used again, there are two copies, so the server cancels the whole family. I add a fixed end, and a short grace time for tabs and bad networks.”
?* What is refresh token rotation?
Every refresh gives a new refresh token and kills the old one. If a dead one is used again, there are two copies, so the server cancels that login and the person logs in again.
?* How does the server notice a stolen refresh token?
It remembers the used ones of each login. When a used one comes back, it cancels the family. It only notices when both copies are used.
? Two tabs refresh at the same time and the user is logged out. Why?
Both sent the same refresh token. The second looked like theft. Let one tab refresh for all (Web Locks or BroadcastChannel), or accept the previous token for a few seconds.
? What do you store for a refresh token?
The hash, the user, the login it belongs to, when it ends, and whether it was used. Useful for the person: device and last use, for a list of active logins.
? What is the difference between a sliding and a fixed end?
Sliding: every refresh makes the login longer, so an active person stays in. Fixed: the login ends after, say, 30 days, whatever happens. Use both.
?+ Two refresh requests with the same token arrive at the same moment. How do you let only one win?
With one atomic update: “set the new hash where the hash is still the old one”. The database lets one through, and the other changes zero rows. Reading first and writing later would let both through.
