/* Turns content/ into index.html. Run: node build.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
const V = '2', dir = new URL('./', import.meta.url), read = p => readFileSync(new URL(p, dir), 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = s => s.split(/(`[^`]+`)/).map(p => p[0] === '`' && p.length > 1 ? `<code>${esc(p.slice(1, -1))}</code>` : esc(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')).join('');
/* comments and strings get a colour */
const color = (code, lang) => { const com = lang === 'yaml' ? '(?<=^|\\s)#[^\\n]*' : lang === 'http' ? '(?!)' : '(?<![:\\w])\\/\\/[^\\n]*'; let out = '', at = 0; for (const m of code.matchAll(new RegExp(`(${com})|('(?:[^'\\\\\\n]|\\\\.)*'|"(?:[^"\\\\\\n]|\\\\.)*")`, 'g'))) { out += esc(code.slice(at, m.index)) + `<span class="${m[1] ? 'c' : 's'}">${esc(m[0])}</span>`; at = m.index + m[0].length; } return out + esc(code.slice(at)); };
const codeBox = (label, lang, code) => `<div class="code"><div class="lbl">${esc(label)}</div><pre tabindex="0">${color(code, lang)}</pre></div>`;
const toc = [], demos = []; let nq = 0, nhot = 0, chapters = 0;
function page(text) { const L = text.split('\n'), out = []; let i = 0, open = ''; const cells = l => l.split('|').slice(1, -1).map(x => inline(x.trim()));
  while (i < L.length) { const l = L[i]; let m;
    if ((m = l.match(/^@chapter (\w+) \| (.+?) \| (.+)$/))) { chapters++; out.push(open, `<section class="chapter" id="${m[1]}"><p class="eyebrow">${chapters}. ${esc(m[3])}</p><h2>${esc(m[2])}</h2>`); open = '</section>'; toc.push([m[1], m[2]]); i++; }
    else if ((m = l.match(/^@demo (\w+)$/))) { demos.push(m[1]); out.push(`<section class="lab" id="lab-${m[1]}" data-demo="${m[1]}"></section>`); i++; }
    else if ((m = l.match(/^@file (\S+) \| (\w+) \| (.+)$/))) { out.push(codeBox(m[3], m[2], read('content/code/' + m[1]).trimEnd())); i++; }
    else if ((m = l.match(/^@group (.+)$/))) { out.push(`<h3>${esc(m[1])}</h3>`); i++; }
    else if ((m = l.match(/^```(\w+) (.+)$/))) { const b = []; while (L[++i] !== '```') { if (i >= L.length) throw new Error('open code block'); b.push(L[i]); } i++; out.push(codeBox(m[2], m[1], b.join('\n'))); }
    else if ((m = l.match(/^\?(\*?) (.+)$/))) { nq++; nhot += m[1] ? 1 : 0; if (!L[i + 1]?.trim()) throw new Error('no answer: ' + l); out.push(`<details class="qa${m[1] ? ' hot' : ''}"><summary><span class="qt">${inline(m[2])}</span>${m[1] ? '<span class="star" title="Asked often"><span aria-hidden="true">★</span><span class="sr">Asked often</span></span>' : ''}</summary><div>${inline(L[i + 1])}</div></details>`); i += 2; }
    else if (l.startsWith('|')) { const r = []; while (L[i]?.startsWith('|')) { if (r.length === 1 || !/^\|[-|]+\|$/.test(L[i])) { if (r.length && /^\| (You are building|Word) \|/.test(L[i])) break; r.push(L[i]); } i++; } const [h, , ...rows] = r; const names = cells(h); out.push(`<div class="tbl"><table><thead><tr>${names.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(x => `<tr>${cells(x).map((c, k) => k ? `<td data-h="${names[k].replace(/<[^>]+>/g, '')}">${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`); }
    else if (l.startsWith('- ')) { const r = []; while (L[i]?.startsWith('- ')) r.push(L[i++].slice(2)); out.push(`<ul>${r.map(x => `<li>${inline(x)}</li>`).join('')}</ul>`); }
    else if (/^\d+\. /.test(l)) { const r = []; while (/^\d+\. /.test(L[i] ?? '')) r.push(L[i++].replace(/^\d+\. /, '')); out.push(`<ol>${r.map(x => `<li>${inline(x)}</li>`).join('')}</ol>`); }
    else if (l.startsWith('> ')) { out.push(`<div class="tip"><strong>Remember</strong>${inline(l.slice(2))}</div>`); i++; }
    else if (l.startsWith('= ')) { out.push(`<div class="plain"><strong>In plain words</strong>${inline(l.slice(2))}</div>`); i++; }
    else if (l.startsWith('@')) throw new Error('unknown ' + l);
    else { if (l.trim()) out.push(`<p>${inline(l)}</p>`); i++; } }
  return out.join('\n') + open; }
const body = page(read('content/guide.md')), qa = page(read('content/qa.md'));
toc.push(['questions', 'Interview questions'], ['interview', 'Mock interview'], ['cheat', 'One-page summary']);
const fill = { V, body, qa, nq, nhot, chapters, ndemos: demos.length + 1, toc: toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('') };
if (new Set(demos).size !== demos.length) throw new Error('demo used twice');
const html = read('content/page.template').replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in fill)) throw new Error('no value for ' + k); return fill[k]; });
if (process.argv[2] === '--check') { if (html !== read('index.html')) { console.error('index.html is old: run node build.mjs'); process.exit(1); } } else writeFileSync(new URL('index.html', dir), html);
console.log(chapters, 'chapters,', nq, 'questions,', nhot, 'starred,', fill.ndemos, 'demos');
