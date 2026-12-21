import express from 'express';
import cookieParser from 'cookie-parser';
import { accessToken, requireLogin, requireRole } from './tokens.js';
import { Refused } from './refresh.js';

const cookie = { httpOnly: true, secure: true, sameSite: 'strict', path: '/auth', maxAge: 30 * 24 * 60 * 60 * 1000 };

export function createApp({ users, refresh }) {
  const app = express();
  app.use(express.json(), cookieParser());

  app.post('/auth/login', async (req, res) => {
    const user = await users.checkPassword(req.body?.email, req.body?.password);
    if (!user) return res.status(401).json({ error: 'Wrong email or password' });
    res.cookie('refresh', await refresh.login(user.id), cookie);
    res.json({ accessToken: accessToken(user) });               // the page keeps this in memory
  });

  app.post('/auth/refresh', async (req, res) => {
    try {
      const { userId, token } = await refresh.rotate(req.cookies.refresh);
      const user = await users.byId(userId);                    // roles may have changed
      if (!user || user.blocked) throw new Refused('Log in again');
      res.cookie('refresh', token, cookie);
      res.json({ accessToken: accessToken(user) });
    } catch (err) {
      if (!(err instanceof Refused)) throw err;                 // database down is a 500, not a logout
      res.clearCookie('refresh', cookie).status(401).json({ error: 'Log in again' });
    }
  });

  app.post('/auth/logout', async (req, res) => {
    await refresh.logout(req.cookies.refresh);
    res.clearCookie('refresh', cookie).sendStatus(204);
  });

  app.get('/orders', requireLogin, (req, res) => res.json({ ordersOf: req.user.id }));
  app.get('/admin/report', requireLogin, requireRole('ADMIN'), (req, res) => res.json({ sales: 42 }));
  return app;
}
