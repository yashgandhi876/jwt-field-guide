/* The practice login server is in auth.js. */
KIT.practice({ label: 'Commands', tint: AUTH.tint, html: r => Array.isArray(r?.[0]) ? AUTH.html(r[0]) : AUTH.html(r.out, r.S), placeholder: () => 'login rhea laptop', run: AUTH.run, grade: (text, t) => AUTH.grade(text, t) });
