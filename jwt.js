/* The JWT engine behind every demo: real HMAC, RSA and ECDSA from Web Crypto. Also runs in Node for the tests. */
(root => {
  const te = new TextEncoder(), td = new TextDecoder('utf-8', { fatal: true });
  const b64 = bytes => { let s = ''; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = text => { if (!/^[\w-]*$/.test(text) || text.length % 4 === 1) throw new Error('not Base64URL text'); return Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); };
  const encode = value => b64(te.encode(typeof value === 'string' ? value : JSON.stringify(value)));
  const read = part => { const v = JSON.parse(td.decode(unb64(part))); if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('not a JSON object'); return v; };
  const RSA = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, EC = { name: 'ECDSA', hash: 'SHA-256' };
  const hmacKey = bytes => crypto.subtle.importKey('raw', bytes.length ? bytes : new Uint8Array(1), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  const secret = text => hmacKey(te.encode(text));
  const pair = alg => alg === 'RS256' ? crypto.subtle.generateKey({ ...RSA, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['sign', 'verify']) : crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const pem = async key => '-----BEGIN PUBLIC KEY-----\n' + btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.exportKey('spki', key)))).match(/.{1,64}/g).join('\n') + '\n-----END PUBLIC KEY-----\n';
  const how = alg => ({ HS256: 'HMAC', RS256: RSA, ES256: EC })[alg];
  async function sign(header, payload, key) { const text = encode(header) + '.' + encode(payload); return text + '.' + b64(await crypto.subtle.sign(how(header.alg), key, te.encode(text))); }
  async function sealFits(token, alg, key) { const [h, p, s] = token.split('.'); let sig; try { sig = unb64(s); } catch { return false; } return crypto.subtle.verify(how(alg), key, sig, te.encode(h + '.' + p)); }
  /* What a careful server does, in order. It stops at the first check that fails. */
  async function check(token, { alg, key, iss, aud, now = Date.now() / 1000, skew = 0 }) {
    const steps = [], add = (id, ok, text) => { steps.push({ id, ok, text }); return ok; }, end = ok => ({ ok, steps, header, payload }); let header, payload;
    const parts = String(token).split('.');
    try { if (parts.length !== 3) throw new Error(`it has ${parts.length} part${parts.length === 1 ? '' : 's'}, not 3`); header = read(parts[0]); payload = read(parts[1]); add('shape', true, 'Three parts, and the first two are JSON.'); } catch (e) { add('shape', false, 'Not a JWT: ' + (parts.length === 3 ? 'a part can’t be read' : e.message) + '.'); return end(false); }
    if (!add('alg', header.alg === alg, header.alg === alg ? `alg is ${alg}, the one this server uses.` : `alg is “${header.alg}”, but this server only accepts ${alg}.`)) return end(false);
    const fits = await sealFits(token, alg, key); if (!add('sig', fits, fits ? 'The signature matches: nobody changed the token.' : 'The signature doesn’t match. Someone changed the token, or signed it with another key.')) return end(false);
    const time = t => new Date(t * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const live = Number.isFinite(payload.exp) && now < payload.exp + skew; if (!add('exp', live, !Number.isFinite(payload.exp) ? 'There is no exp, so it would never end.' : live ? `Still valid. It ends at ${time(payload.exp)}.` : `Too late. It ended at ${time(payload.exp)}.`)) return end(false);
    const begun = payload.nbf === undefined || Number.isFinite(payload.nbf) && now >= payload.nbf - skew; if (!add('nbf', begun, begun ? payload.nbf === undefined ? 'No start time is set, so it is valid now.' : 'The start time has passed.' : 'Too early. The start time (nbf) is still ahead.')) return end(false);
    if (!add('iss', payload.iss === iss, payload.iss === iss ? 'It comes from the login server we trust.' : `It comes from “${payload.iss}”, which we don’t trust.`)) return end(false);
    const forUs = [].concat(payload.aud ?? []).includes(aud); add('aud', forUs, forUs ? 'It is meant for this API.' : `It is meant for “${[].concat(payload.aud ?? 'nobody').join(', ')}”, not for this API.`); return end(forUs);
  }
  /* DELIBERATELY WRONG: trusts the alg written in the token. The attack lab needs it. */
  async function naive(token, { key, publicPem }) { const parts = token.split('.'), header = read(parts[0]); const alg = String(header.alg); if (alg.toLowerCase() === 'none') return true; if (alg === 'HS256') return sealFits(token, 'HS256', await secret(publicPem)); return alg === 'RS256' && sealFits(token, alg, key); }
  const api = { b64, unb64, encode, read, secret, pair, pem, sign, sealFits, check, naive }; if (typeof module !== 'undefined') module.exports = api; else root.JWTX = api;
})(globalThis);
