import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';

const SECRET = Buffer.from(process.env.JWT_SECRET, 'base64');   // 32 random bytes or more
if (SECRET.length < 32) throw new Error('JWT_SECRET is too short');
const issuer = 'https://auth.tea.example', audience = 'tea-api';

export const accessToken = user => jwt.sign({ roles: user.roles }, SECRET, {
  algorithm: 'HS256', subject: String(user.id), issuer, audience, expiresIn: '15m', jwtid: randomUUID(),
});

export function requireLogin(req, res, next) {
  const [type, token] = (req.get('Authorization') ?? '').split(' ');
  if (type?.toLowerCase() !== 'bearer' || !token) return res.status(401).json({ error: 'Log in first' });
  try {
    // we name the algorithm; the token never chooses it
    const claims = jwt.verify(token, SECRET, { algorithms: ['HS256'], issuer, audience });
    if (!claims.exp) throw new Error('no end time');            // the library allows tokens without exp
    req.user = { id: claims.sub, roles: claims.roles ?? [] };
  } catch {
    return res.status(401).json({ error: 'Log in again' });
  }
  next();
}

export const requireRole = role => (req, res, next) =>
  req.user.roles.includes(role) ? next() : res.status(403).json({ error: 'Not allowed' });
