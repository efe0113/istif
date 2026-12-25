(() => {
'use strict';
const { M, S, T, SEV, TABAN, bul, katlar, para, D, hazir, ciz, qr, masaAdres, fiyatOf } = IS, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], F = new Map();
const el = (t, c, m) => { const e = document.createElement(t); if (c) e.className = c; if (m !== undefined) e.textContent = m; return e; };
const DUG = ['Izgaraya al', 'Hazır, garsona ver', 'Masaya gitti'];
let ses = null, ilk = true;
function zil() { if (!ses) return; const t = ses.currentTime; for (const [f, z] of [[1318, 0], [1760, .16]]) { const o = ses.createOscillator(), g = ses.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + z); g.gain.linearRampToValueAtTime(.28, t + z + .01); g.gain.exponentialRampToValueAtTime(.001, t + z + 1.1); o.connect(g).connect(ses.destination); o.start(t + z); o.stop(t + z + 1.2); } }
$('#ses').onclick = e => { if (ses) { ses.close(); ses = null; } else { ses = new AudioContext(); zil(); } e.target.textContent = ses ? 'Zili kapat' : 'Zili aç'; e.target.setAttribute('aria-pressed', !!ses); };
function fisYap(s) {
  const f = el('article', 'fis' + (ilk ? '' : ' yeni')), h = el('header'); h.append(el('h3', '', s.no), el('p', '', 'Masa ' + s.masa + (s.isim ? ', ' + s.isim : '')), el('time')); f.append(h);
  const o = el('div', 'orta'), c = el('canvas'), L = katlar(s.secim); c.width = 420; const kal = L.reduce((a, l) => a + l.t, 0); c.height = Math.round(376 * kal + 285); ciz(c.getContext('2d'), L, 376, 210, c.height - 96); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Burgerin hâli'); const u = el('ol'); const say = {};
  for (const l of [...L].reverse()) { const t = T.find(x => x.id === 'klasik'), fark = l.ek || (l.sos && t.sos[l.id] === undefined), i = el('li', fark ? 'ek' : '', l.tr); if (l.sos) i.append(el('i', '', SEV[l.v])); u.append(i); } o.append(c, u); f.append(o);
  if (s.secim.cikan.length) f.append(el('p', 'yok', s.secim.cikan.map(i => bul(i).tr + ' yok').join(', '))); if (s.not) f.append(el('p', 'notu', s.not)); const b = el('button'); b.type = 'button'; b.onclick = () => { const x = D.liste().find(i => i.id === s.id); if (x) D.degis(s.id, { durum: Math.min(3, x.durum + 1) }); goster(); }; f.append(b); return f;
}
function goster() {
  const l = D.liste(), acik = l.filter(s => s.durum < 3), v = new Set(acik.map(s => s.id)); let yeni = 0;
  for (const s of acik) { let f = F.get(s.id); if (!f) { f = fisYap(s); F.set(s.id, f); if (!ilk) yeni++; } if (f.dataset.du !== String(s.durum)) { f.dataset.du = s.durum; f.lastChild.textContent = DUG[s.durum]; $(`[data-d="${s.durum}"]`).append(f); } }
  for (const [k, f] of F) if (!v.has(k)) { f.remove(); F.delete(k); }
  if (yeni) { zil(); $('#duyuru').textContent = 'Yeni fiş geldi'; document.title = 'Yeni fiş, İstif mutfak'; setTimeout(() => { document.title = 'İstif mutfak'; }, 4000); }
  const p = l.filter(s => s.puan), t = l.reduce((a, s) => a + s.tutar, 0); $('#ozet').textContent = l.length ? `Son 24 saat: ${l.length} sipariş, ${para(t)}${p.length ? `, puan ${(p.reduce((a, s) => a + s.puan, 0) / p.length).toFixed(1).replace('.', ',')}` : ''}` : 'Henüz sipariş yok'; ilk = false; sure();
}
const sure = () => { for (const s of D.liste()) { const t = F.get(s.id)?.querySelector('time'); if (!t) continue; const d = Math.floor((Date.now() - s.zaman) / 6e4); t.textContent = d ? d + ' dk' : 'şimdi'; t.className = d > 12 ? 'gec' : ''; } };
setInterval(sure, 15000);
function menuYap() { const m = D.menu(), o = $('#liste'); o.textContent = ''; for (const id of [...Object.keys(M).filter(i => M[i].fiyat !== undefined), ...Object.keys(S)]) { const b = m.tukendi.includes(id), d = el('div', b ? 'bit' : ''), i = el('img'); i.src = `img/${bul(id).img || id}.webp`; i.alt = ''; const f = el('input'); f.type = 'number'; f.min = 0; f.max = 9999; f.value = fiyatOf(id, m); f.setAttribute('aria-label', bul(id).tr + ' fiyatı, TL'); f.onchange = () => { const y = D.menu(); y.fiyat[id] = Math.max(0, Math.min(9999, Math.round(+f.value) || 0)); f.value = y.fiyat[id]; D.menuYaz(y); }; const k = el('button', '', b ? 'Bitti' : 'Var'); k.type = 'button'; k.setAttribute('aria-label', `${bul(id).tr}: ${b ? 'bitti' : 'var'}`); k.onclick = () => { const y = D.menu(); y.tukendi = b ? y.tukendi.filter(x => x !== id) : [...y.tukendi, id]; D.menuYaz(y); menuYap(); }; d.append(i, el('b', '', bul(id).tr), f, k); o.append(d); } }
function kodYap() { const n = Math.max(1, Math.min(60, +$('#kac').value || 1)), o = $('#kartlar'); o.textContent = ''; for (let i = 1; i <= n; i++) { const m = qr(masaAdres(i)), N = m.length, k = el('div', 'kart'); let d = ''; m.forEach((r, y) => r.forEach((v, x) => { if (v) d += `M${x + 4} ${y + 4}h1v1h-1z`; })); k.innerHTML = `<svg viewBox="0 0 ${N + 8} ${N + 8}" role="img" aria-label="Masa ${i} QR kodu" shape-rendering="crispEdges"><path d="${d}" fill="#2b0d12"/></svg>`; k.append('Masa ' + i, el('small', '', 'Okut, burgerini kur')); o.append(k); } $('#kodnot').textContent = /^https?:/.test(location.protocol) ? 'Her kod kendi masasının menüsünü açar. Yazdır, kes, masaya koy.' : 'Site şu an bilgisayardan açık, bu yüzden kodlar yalnız masa adını taşır. Site yayına girince aynı sayfa gerçek bağlantılı kodları üretir.'; }
$('#kac').oninput = kodYap; $('#yazdir').onclick = () => print();
$$('nav button').forEach(b => { b.onclick = () => { $$('nav button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('main>section').forEach(s => { s.hidden = s.id !== b.dataset.s; }); if (b.dataset.s === 'menu') menuYap(); if (b.dataset.s === 'kodlar') kodYap(); }; });
hazir([...Object.keys(M), ...Object.keys(S)]).then(() => { D.dinle(goster); window.__ok = 1; });
})();
