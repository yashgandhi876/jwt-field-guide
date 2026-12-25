/* Checks the token code, every example and solution, and the pages. With TOOLS=<folder with jsonwebtoken installed> each decision of the practice shop is also compared with that library. */
import { createRequire } from 'node:module'; import { readFileSync, readdirSync } from 'node:fs'; import crypto from 'node:crypto';
import { blocks, tasks } from '../build.mjs';

const A = globalThis.AUTH, bad = [], dir = new URL('..', import.meta.url), nl = s => (s || '').replaceAll(' ; ', '\n'), text = f => readFileSync(new URL(f, dir), 'utf8'); let n = 0;
const eq = (what, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };
const mod = { exports: {} }; new Function('module', text('jwt.js'))(mod); const J = mod.exports;

/* the hash code of the practice shop against Node */
for (const len of [0, 1, 31, 55, 56, 63, 64, 65, 119, 120, 500]) { const t = 'é'.repeat(len >> 1) + 'x'.repeat(len & 1), k = 'k'.repeat(len); eq('sha256 ' + len, Buffer.from(A.sha256(new TextEncoder().encode(t))).toString('hex'), crypto.createHash('sha256').update(t).digest('hex')); eq('hmac ' + len, Buffer.from(A.hmac(k, t)).toString('hex'), crypto.createHmac('sha256', k).update(t).digest('hex')); }

/* examples and tasks */
const calls = []; for (const [name, t] of [...blocks.map(b => [`${b.file}: ${b.label}`, b.text]), ...tasks.flatMap(t => [t.given || '', t.other].filter(x => x !== undefined).map(g => [`${t.file} ${t.id}`, `${nl(g)}\n${t.sol}\n${nl(t.then)}`]))]) { n++; const r = A.run(t); for (const x of r.out) if (x.err) bad.push(`${name}: ${x.src}: ${x.err}`); calls.push(...r.S.calls.map(c => [name, c])); }
for (const t of tasks) for (const [w, a] of [['nothing', '# nothing'], ['too much', t.sol + '\nlogin zoya extra']]) { n++; const g = A.grade(a, t); if (g.ok) bad.push(`${t.file} ${t.id}: ${w} is accepted`); else if (process.env.SHOW && w === 'nothing') console.log(t.id, '→', g.text); }

if (process.env.TOOLS) { const jwt = createRequire(process.env.TOOLS + '/x.js')('jsonwebtoken'); let same = 0;
  /* the shop first asks: is it a good token? jsonwebtoken gets the same settings. Slack counts differently at the last second there, so it is not tested on that second. */
  for (const [name, c] of calls) { n++; const h = jwt.decode(c.token, { complete: true }).header, off = c.conf['trust-alg'] === 'on' && h.alg === 'none', slack = { s: 1, m: 60 }[c.conf.slack.at(-1)] * parseInt(c.conf.slack); let ok = true; try { jwt.verify(c.token, off ? '' : c.keys[h.kid], { algorithms: off ? ['none'] : ['HS256'], clockTimestamp: c.now, clockTolerance: slack, issuer: A.ISS, ignoreExpiration: c.conf['check-exp'] !== 'on', ...(c.conf['check-aud'] === 'on' && { audience: 'shop-api' }) }); } catch (e) { ok = false; }
    const mine = !['alg', 'kid', 'sig', 'exp', 'iss', 'aud'].includes(c.id); if (ok === mine) same++; else bad.push(`${name}: the library says ${ok}, the page says ${mine} (${c.id || 'ok'})`); }
  console.log(`${same} requests got the same decision from jsonwebtoken`);
  /* the engine of the demos */
  const sec = 'a test secret that is long enough 32', k = await J.secret(sec), now = Math.floor(Date.now() / 1000), body = { iss: 'i', aud: 'a', sub: '7', name: 'Zoë ☕', exp: now + 60 }, want = { alg: 'HS256', key: k, iss: 'i', aud: 'a' };
  eq('library accepts ours', jwt.verify(await J.sign({ alg: 'HS256', typ: 'JWT' }, body, k), sec, { algorithms: ['HS256'] }).name, 'Zoë ☕'); eq('we accept theirs', (await J.check(jwt.sign(body, sec), want)).ok, true);
  for (const alg of ['RS256', 'ES256']) { const p = await J.pair(alg), x = await J.sign({ alg }, body, p.privateKey); eq(alg, jwt.verify(x, await J.pem(p.publicKey), { algorithms: [alg] }).sub, '7'); eq(alg + ' size', J.unb64(x.split('.')[2]).length, alg === 'RS256' ? 256 : 64); }
  const last = async (b, o = {}) => { const r = await J.check(await J.sign({ alg: 'HS256' }, b, k), { ...want, ...o }); return r.ok ? 'ok' : r.steps.at(-1).id; };
  eq('exact end', await last({ ...body, exp: 1000 }, { now: 1000 }), 'exp'); eq('just before', await last({ ...body, exp: 1000 }, { now: 999.9 }), 'ok'); eq('no exp', await last({ ...body, exp: undefined }), 'exp'); eq('nbf later', await last({ ...body, nbf: now + 50 }), 'nbf'); eq('iss', await last({ ...body, iss: 'x' }), 'iss'); eq('aud', await last({ ...body, aud: 'x' }), 'aud'); eq('aud list', await last({ ...body, aud: ['x', 'a'] }), 'ok');
  for (const x of ['', 'a', 'a.b', 'a.b.c', '..', null, undefined, 42]) eq('garbage ' + x, (await J.check(x, want)).steps.at(-1).id, 'shape'); }

/* pages: links, ids, and no leftovers */
const htmls = readdirSync(dir).filter(f => f.endsWith('.html')), ids = Object.fromEntries(htmls.map(f => [f, new Set([...text(f).matchAll(/ id="([^"]+)"/g)].map(m => m[1]))]));
for (const f of htmls) { const s = text(f); for (const [, h] of s.matchAll(/ href="([^"]+)"/g)) { if (/^(https?:|data:|\.\.\/|\/)/.test(h)) continue; n++; const [p, id] = h.replace(/\?.*/, '').replace('./', '').split('#'), t = p || f; if (t.endsWith('.html') && !ids[t]) bad.push(`${f}: no page ${h}`); else if (id && !ids[t]?.has(id)) bad.push(`${f}: no place ${h}`); } if (/\{\{\w+\}\}/.test(s)) bad.push(`${f}: open {{ }}`); }
console.log(bad.length ? bad.join('\n') + `\n${bad.length} of ${n} checks failed` : `All ${n} checks passed`); process.exit(bad.length ? 1 : 0);
