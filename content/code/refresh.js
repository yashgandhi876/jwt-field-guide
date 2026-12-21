import { createHash, randomBytes, randomUUID } from 'node:crypto';

const DAYS_30 = 30 * 24 * 60 * 60 * 1000;
const hash = text => createHash('sha256').update(text).digest('hex');
const newSecret = () => randomBytes(32).toString('base64url');

export class Refused extends Error {}                    // “log in again”, not a crash

// db: a table “logins” with id (text), user_id, hash, expires_at. One row per login.
export function refreshTokens(db, now = Date.now) {
  return {
    async login(userId) {
      const id = randomUUID(), secret = newSecret();
      await db.insert({ id, userId, hash: hash(secret), expiresAt: now() + DAYS_30 });
      return `${id}.${secret}`;                          // random text, not a JWT; only its hash is saved
    },
    async rotate(token) {
      const [id, secret = ''] = String(token).split('.');
      const next = newSecret();
      // Check and swap in ONE statement, so two requests can never both win:
      // UPDATE logins SET hash = :next WHERE id = :id AND hash = :old AND expires_at > :now RETURNING user_id
      const userId = await db.swap({ id, old: hash(secret), next: hash(next), now: now() });
      if (userId === undefined) {                        // too old, or used before: maybe a thief
        await db.remove(id);                             // end this login for everybody who holds a copy
        throw new Refused('Log in again');
      }
      return { userId, token: `${id}.${next}` };
    },
    logout: token => db.remove(String(token).split('.')[0]),
  };
}
