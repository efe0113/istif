/* İSTİF: menü ve mutfak ekranının ortak parçası. Menüyü değiştirmek için yalnız MALZEME, SOS ve TARIF listeleri düzenlenir. Fiyatlar örnektir. */
self.IS = (() => {
'use strict';
// sira: aşağıdan yukarı yeri, t: kalınlık, g: genişlik oranı, enCok: en fazla adet
const M = {
  'ekmek-alt': { tr: 'Alt ekmek', sira: 0, t: .13, g: .93, al: 'gluten' },
  marul: { tr: 'Marul', sira: 10, t: .035, g: 1.08, al: [] },
  kofte: { tr: 'Dana köfte', sira: 20, t: .15, g: .97, al: [] },
  domates: { tr: 'Domates', sira: 40, t: .05, g: .95, al: [] },
  'ekmek-ust': { tr: 'Üst ekmek', sira: 100, t: .2, g: .98, al: 'gluten' },
  'ekstra-kofte': { tr: 'Ekstra köfte', sira: 21, t: .15, g: .97, al: [], fiyat: 120, enCok: 2, img: 'kofte' },
  cheddar: { tr: 'Cheddar', sira: 25, t: .03, g: 1.04, al: ['sut'], fiyat: 35, enCok: 2 },
  fume: { tr: 'Dana füme', sira: 30, t: .05, g: 1.03, al: [], fiyat: 55, enCok: 2 },
  yumurta: { tr: 'Sahanda yumurta', sira: 27, t: .035, g: .96, al: ['yumurta'], fiyat: 30, enCok: 1 },
  mantar: { tr: 'Mantar', sira: 28, t: .06, g: .93, al: [], fiyat: 35, enCok: 1 },
  tursu: { tr: 'Turşu', sira: 42, t: .045, g: .86, al: ['sulfit'], fiyat: 15, enCok: 1 },
  karamelize: { tr: 'Karamelize soğan', sira: 45, t: .06, g: .93, al: [], fiyat: 30, enCok: 1 },
  jalapeno: { tr: 'Jalapeño', sira: 46, t: .045, g: .92, al: [], fiyat: 25, enCok: 1 },
};
const S = {
  mayonez: { tr: 'Mayonez', sira: 12, al: ['yumurta'], fiyat: 0 },
  truf: { tr: 'Trüf mayonez', sira: 13, al: ['yumurta'], fiyat: 30 },
  ketcap: { tr: 'Ketçap', sira: 35, al: [], fiyat: 0 },
  'burger-sos': { tr: 'Burger sos', sira: 36, al: 'yumurta', fiyat: 15 },
  hardal: { tr: 'Hardal', sira: 37, al: ['hardal'], fiyat: 0 },
  barbeku: { tr: 'Barbekü', sira: 38, al: [], fiyat: 15 },
  aci: { tr: 'Acı sos', sira: 39, al: [], fiyat: 15 },
};
const TABAN = { fiyat: 290, kat: ['ekmek-alt', 'marul', 'kofte', 'domates', 'ekmek-ust'] };
const T = [
  { id: 'klasik', tr: 'Klasik', ek: {}, sos: { ketcap: 2, mayonez: 2 }, notr: 'Marul, köfte, domates. Hiçbir şey fazla değil.' },
  { id: 'double', tr: 'Çift Peynirli', ek: { 'ekstra-kofte': 1, cheddar: 2 }, sos: { ketcap: 2, mayonez: 2 }, notr: 'İki köfte, iki kat cheddar. İki elle tutulur.' },
  { id: 'fume', tr: 'Füme Barbekü', ek: { fume: 1, karamelize: 1, cheddar: 1 }, sos: { barbeku: 3, mayonez: 1 }, notr: 'Dana füme, karamelize soğan, bol barbekü.' },
  { id: 'aci', tr: 'Acı Seven', ek: { jalapeno: 1, cheddar: 1 }, sos: { aci: 4, mayonez: 1 }, notr: 'Jalapeño ve acı sos. Yanına su iste.' },
];
const AL = { gluten: 'Gluten', susam: 'Susam', sut: 'Süt', yumurta: 'Yumurta', hardal: 'Hardal', sulfit: 'Sülfit' };
const SEV = ['', 'az', 'normal', 'bol', 'çok bol'];
const bul = id => M[id] || S[id];

/* seçim: { tarif, cikan:[], ek:{}, sos:{} } -> kat listesi (aşağıdan yukarı) */
const sec = t => ({ tarif: t.id, cikan: [], ek: { ...t.ek }, sos: { ...t.sos } });
function katlar(s) {
  const L = []; for (const id of TABAN.kat) if (!s.cikan.includes(id)) L.push({ id, k: id, ...M[id] });
  for (const [id, n] of Object.entries(s.ek)) for (let i = 0; i < n; i++) L.push({ id, k: id + '#' + i, ...M[id], ek: true, sira: M[id].sira + i * .1 });
  for (const [id, v] of Object.entries(s.sos)) if (v > 0) L.push({ id, k: id, ...S[id], t: .016 + v * .006, g: .66 + v * .075, sos: true, v });
  // iki köfte varsa ikinci peynir ikinci köftenin üstüne iner
  const ik = L.find(x => x.id === 'ekstra-kofte'), p = L.filter(x => x.id === 'cheddar'); if (ik && p.length > 1) p[0].sira = 20.5;
  return L.sort((a, b) => a.sira - b.sira);
}
const fiyatOf = (id, menu) => menu.fiyat[id] ?? bul(id).fiyat ?? 0;
function toplam(s, menu) { let f = menu.fiyat.taban ?? TABAN.fiyat; for (const [id, n] of Object.entries(s.ek)) f += n * fiyatOf(id, menu); const tr = T.find(t => t.id === s.tarif); for (const [id, v] of Object.entries(s.sos)) if (v > 0) f += fiyatOf(id, menu); return f; }
const para = n => new Intl.NumberFormat('tr-TR').format(n) + ' ₺';

/* ---------- depo: aynı cihazdaki pencereler arasında çalışır ---------- */
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem('istif:' + k)) ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem('istif:' + k, JSON.stringify(v)); } catch {} kanal?.postMessage(1); };
let kanal = null; try { kanal = new BroadcastChannel('istif'); } catch {}
const siparisler = () => oku('siparis', []).filter(x => Date.now() - x.zaman < 864e5);
const D = {
  liste: siparisler, menu: () => ({ fiyat: {}, tukendi: [], ...oku('menu', {}) }), menuYaz: m => yaz('menu', m),
  gonder(s) { const l = siparisler(), no = (l.at(-1)?.no ?? 40) + 1, x = { ...s, no, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), zaman: Date.now(), durum: 0 }; yaz('siparis', [...l, x]); return x; },
  degis(id, d) { yaz('siparis', siparisler().map(x => x.id === id ? { ...x, ...d } : x)); },
  temizle() { yaz('siparis', []); },
  dinle(f) { let son = ''; const b = () => { const y = (localStorage.getItem('istif:siparis') || '') + (localStorage.getItem('istif:menu') || ''); if (y !== son) { son = y; f(); } }; kanal?.addEventListener('message', b); addEventListener('storage', b); setInterval(b, 1200); b(); },
};

/* ---------- görseller ---------- */
const R = new Map(); const resim = id => { id = bul(id).img || id; let r = R.get(id); if (!r) { r = new Image(); r.src = `img/${id}.webp`; R.set(id, r); } return r; };
const hazir = L => Promise.all(L.map(id => resim(id).decode().catch(() => {})));
const EZ = .74, hazirKat = new Map();
/* bir katın istenen genişlikte önceden küçültülmüş hâli ve gölgesi */
function kat(id, w) {
  const im = resim(id), a = (bul(id).img || id) + ':' + w; let k = hazirKat.get(a); if (k) return k; if (!im.complete || !im.naturalWidth) return null;
  const h = Math.round(w * im.naturalHeight / im.naturalWidth * EZ), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h);
  if (hazirKat.size > 90) hazirKat.clear(); k = { c, w, h }; hazirKat.set(a, k); return k;
}
const golge = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.scale(1, .5); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(38,12,4,1)'); g.addColorStop(.62, 'rgba(38,12,4,.86)'); g.addColorStop(1, 'rgba(38,12,4,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; })();
/* burgeri kapalı olarak çizer (mutfak fişi için) */
function ciz(x, L, W, mx, my) { let y = my; L.forEach((l, i) => { const k = kat(l.id, Math.round(W * l.g)); if (!k) return; const e = k.h - l.t * W; if (i) { x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .5; x.drawImage(golge, mx - k.w * .54, y - e * .4, k.w * 1.08, e * 1.0); x.restore(); } x.drawImage(k.c, mx - k.w / 2, y + e / 2 - k.h); y -= l.t * W; }); return my - y; }

/* ---------- QR (bayt kipi, M düzeyi, sürüm 1-10) ---------- */
const QT = [0, [10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27], [18, 4, 31], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]], QA = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
function qr(metin, maske = 2) {
  const d = [...new TextEncoder().encode(metin)]; let v = 1; const kap = i => QT[i][1] * QT[i][2] + (QT[i][3] || 0) * (QT[i][4] || 0); while (v < 11 && kap(v) * 8 < 4 + (v > 9 ? 16 : 8) + d.length * 8) v++; if (v > 10) return null;
  const B = [], it = (n, b) => { for (let i = b - 1; i >= 0; i--) B.push(n >> i & 1); }; it(4, 4); it(d.length, v > 9 ? 16 : 8); d.forEach(x => it(x, 8)); const K = kap(v) * 8; it(0, Math.min(4, K - B.length)); while (B.length % 8) B.push(0); for (let p = 236; B.length < K; p ^= 253) it(p, 8);
  const V = []; for (let i = 0; i < B.length; i += 8) V.push(parseInt(B.slice(i, i + 8).join(''), 2));
  const X = [], G = []; for (let i = 0, x = 1; i < 255; i++) { X[i] = x; G[x] = i; x <<= 1; if (x > 255) x ^= 285; } const c = (a, b) => a && b ? X[(G[a] + G[b]) % 255] : 0;
  const [ec, n1, b1, n2 = 0, b2 = 0] = QT[v]; let g = [1]; for (let i = 0; i < ec; i++) { const y = Array(g.length + 1).fill(0); g.forEach((a, j) => { y[j] ^= a; y[j + 1] ^= c(a, X[i]); }); g = y; }
  const DB = [], EB = []; let o = 0; for (let i = 0; i < n1 + n2; i++) { const b = V.slice(o, o += i < n1 ? b1 : b2), r = [...b, ...Array(ec).fill(0)]; b.forEach((_, j) => { const q = r[j]; if (q) g.forEach((a, m) => { r[j + m] ^= c(a, q); }); }); DB.push(b); EB.push(r.slice(b.length)); }
  const C = []; for (let i = 0; i < Math.max(b1, b2); i++) DB.forEach(b => i < b.length && C.push(b[i])); for (let i = 0; i < ec; i++) EB.forEach(b => C.push(b[i]));
  const N = 17 + 4 * v, m = Array.from({ length: N }, () => Array(N).fill(null)), kare = (r, k) => { for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) if (m[r + i] && r + i >= 0 && k + j >= 0 && k + j < N) m[r + i][k + j] = +((i >= 0 && i < 7 && (j === 0 || j === 6)) || (j >= 0 && j < 7 && (i === 0 || i === 6)) || (i > 1 && i < 5 && j > 1 && j < 5)); };
  kare(0, 0); kare(0, N - 7); kare(N - 7, 0); for (const r of QA[v]) for (const k of QA[v]) if (m[r][k] === null) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) m[r + i][k + j] = +(Math.max(Math.abs(i), Math.abs(j)) !== 1); for (let i = 8; i < N - 8; i++) { m[6][i] ??= +!(i % 2); m[i][6] ??= +!(i % 2); }
  let f = maske, r = f << 10; for (let i = 4; i >= 0; i--) if (r >> i + 10 & 1) r ^= 1335 << i; f = (f << 10 | r) ^ 21522; for (let i = 0; i < 15; i++) { const b = f >> i & 1; m[i < 6 ? i : i < 8 ? i + 1 : N - 15 + i][8] = b; m[8][i < 8 ? N - 1 - i : i < 9 ? 7 : 14 - i] = b; } m[N - 8][8] = 1;
  if (v > 6) { let q = v << 12; for (let i = 5; i >= 0; i--) if (q >> i + 12 & 1) q ^= 7973 << i; q |= v << 12; for (let i = 0; i < 18; i++) { const b = q >> i & 1; m[Math.floor(i / 3)][i % 3 + N - 11] = b; m[i % 3 + N - 11][Math.floor(i / 3)] = b; } }
  const Mk = [(i, j) => (i + j) % 2, i => i % 2, (i, j) => j % 3, (i, j) => (i + j) % 3, (i, j) => ((i >> 1) + Math.floor(j / 3)) % 2, (i, j) => i * j % 2 + i * j % 3, (i, j) => (i * j % 2 + i * j % 3) % 2, (i, j) => (i * j % 3 + (i + j) % 2) % 2][maske]; let bi = 0, yu = true;
  for (let k = N - 1; k > 0; k -= 2) { if (k === 6) k--; for (let i = 0; i < N; i++) { const s = yu ? N - 1 - i : i; for (const j of [k, k - 1]) if (m[s][j] === null) { let b = C[bi >> 3] >> 7 - (bi & 7) & 1 || 0; bi++; if (!Mk(s, j)) b ^= 1; m[s][j] = b; } } yu = !yu; }
  return m;
}
/* masanın adresi: site yayındaysa gerçek bağlantı, dosyadan açıldıysa düz yazı */
const masaAdres = n => /^https?:/.test(location.protocol) ? new URL(`index.html?masa=${n}`, location.href).href : `İSTİF masa ${n}`;
return { M, S, T, AL, SEV, TABAN, bul, sec, katlar, toplam, fiyatOf, para, D, resim, hazir, kat, golge, ciz, qr, masaAdres };
})();
