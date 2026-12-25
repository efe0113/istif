/* Kâğıtlar: adisyon, bilgi fişi, mutfak fişi, gün sonu. Hepsi 80 ya da 58 mm fiş yazıcısına göre. */
self.FIS = (() => {
'use strict';
const { SEV, bul, para, katlar, yuv, tarifAd, fark, D } = IS;
const el = (t, c, m) => { const e = document.createElement(t); if (c) e.className = c; if (m !== undefined) e.textContent = m; return e; };
const gun = z => new Date(z).toLocaleDateString('tr-TR'), saat = z => new Date(z).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
const bas0 = (a, tur) => { const k = el('div', 'kagit' + (+a.en === 58 ? ' dar' : '')); k.append(el('p', 'k-ad', a.ad || 'İşletme')); for (const x of [a.adres, a.tel, a.vergi && 'Vergi no ' + a.vergi]) if (x) k.append(el('p', 'k-orta', x)); k.append(cizgi(), el('p', 'k-tur', tur)); return k; };
const cizgi = () => el('hr', 'k-cizgi'), satir = (a, b, c = '') => { const s = el('p', 'k-s ' + c); s.append(el('span', '', a), el('span', '', b)); return s; };
const liste = L => { const u = el('ul'); L.forEach((k, i) => { const l = el('li'); l.dataset.i = i; l.append(el('span', '', k.adet), el('b', '', k.ad), el('span', '', para(k.tutar))); if (k.alt) l.append(el('small', '', k.alt)); u.append(l); }); return u; };
const alt = (k, a, y) => { k.append(cizgi()); if (y) k.append(el('p', 'k-orta', y)); k.append(el('p', 'k-orta', 'Bilgi fişidir, mali değeri yoktur.')); return k; };
const ozet = (k, h) => { k.append(cizgi()); if (h.ind) k.append(satir('Ara toplam', para(h.ara)), satir('İndirim', '-' + para(h.ind))); k.append(satir('Toplam', para(h.toplam), 'k-top')); };

function adisyon({ masa, kalem, h, kisi, zaman }, a) {
  const k = bas0(a, 'Adisyon'); k.append(satir('Masa ' + masa, gun(Date.now()) + ' ' + saat(Date.now()))); if (zaman) k.append(satir('Masa açıldı', saat(zaman))); k.append(cizgi(), liste(kalem)); ozet(k, h);
  if (kisi > 1) k.append(satir(kisi + ' kişi, kişi başı', para(Math.ceil(h.toplam / kisi * 100) / 100))); return alt(k, a, 'Fiyatlara KDV dahildir. Ödeyince yazar kasa fişinizi alın.');
}
function fis(b, a) {
  const k = bas0(a, 'Bilgi fişi'); k.append(satir('Fiş no ' + b.no, gun(b.zaman) + ' ' + saat(b.zaman)), satir('Masa ' + b.masa, ''), cizgi(), liste(b.kalem)); ozet(k, b);
  if (b.kdv) k.append(satir(`KDV %${b.kdv} (içinde)`, para(yuv(b.toplam - b.toplam / (1 + b.kdv / 100))))); k.append(cizgi()); if (b.nakit) k.append(satir('Nakit', para(yuv(b.nakit + b.ustu)))); if (b.ustu) k.append(satir('Para üstü', para(b.ustu))); if (b.kart) k.append(satir('Kart', para(b.kart))); return alt(k, a, a.son);
}
function mutfak(s, a) {
  const k = el('div', 'kagit' + (+a.enm === 58 ? ' dar' : '')), u = el('div', 'k-s'), g = el('div'); g.append(el('p', 'k-masa', 'Masa ' + s.masa), el('p', '', (s.isim ? s.isim + ', ' : '') + saat(s.zaman))); u.append(el('p', 'k-no', s.no), g); k.append(u, cizgi()); 
  if (s.secim) { k.append(el('p', 'k-tur', tarifAd(s.secim))); const f = fark({ ...s.secim, cikan: [] }); if (f) k.append(el('p', 'k-orta k-mut', f)); k.append(cizgi()); for (const c of s.secim.cikan) k.append(el('p', 'k-ters', bul(c).tr + ' yok')); const say = new Map(); for (const l of katlar(s.secim).reverse()) { const e = say.get(l.id); if (e) e.n++; else say.set(l.id, { l, n: 1 }); } for (const { l, n } of say.values()) k.append(satir((n > 1 ? n + ' ' : '') + l.tr, l.sos ? SEV[l.v] : '', 'k-mut')); if (s.yan) k.append(cizgi()); } for (const y of s.yan || []) k.append(satir(y.adet + ' ' + y.ad, '', 'k-mut')); if (s.not) k.append(el('p', 'k-not', s.not)); return k;
}
const iptal = (s, a) => { const k = mutfak({ ...s, not: '' }, a); k.prepend(el('p', 'k-ters k-orta', 'İptal, yapma')); return k; };
function gunSonu(r, a) {
  const k = bas0(a, 'Gün sonu'); k.append(satir(gun(r.gun), 'Yazıldı ' + saat(Date.now())), cizgi(), satir('Kapanan masa', r.adet), satir('Nakit', para(r.nakit)), satir('Kart', para(r.kart)), satir('İndirim', para(r.ind)), satir(`İptal (${r.iptal.length} ürün)`, para(yuv(r.iptal.reduce((a, i) => a + i.tutar, 0))))); k.append(satir('Toplam', para(r.toplam), 'k-top')); if (r.urun.length) k.append(cizgi(), liste(r.urun)); if (r.acik) k.append(cizgi(), satir('Açık masalarda bekleyen', para(r.acik))); return alt(k, a);
}
/* yazdır: kâğıdın boyunu ölçüp sayfayı ona göre ayarlar, boş kâğıt çıkmaz */
let sira = Promise.resolve();
const bas = (k, a) => sira = sira.then(async () => {
  await document.fonts.ready; let o = document.querySelector('#baski'), s = document.querySelector('#baskiboy'); if (!o) { o = el('div'); o.id = 'baski'; document.body.append(o); s = el('style'); s.id = 'baskiboy'; document.head.append(s); }
  k = k.cloneNode(true); k.removeAttribute('style'); o.replaceChildren(k); o.style.cssText = 'display:block;position:absolute;left:-999mm;top:0'; const mm = Math.ceil(k.getBoundingClientRect().height * 25.4 / 96) + 2; o.style.cssText = ''; s.textContent = `@page{size:${+a.en === 58 ? 58 : 80}mm ${Math.max(mm, 60)}mm;margin:0}`;
  document.body.classList.add('fisbas'); await new Promise(r => { addEventListener('afterprint', r, { once: true }); setTimeout(r, 9e4); print(); }); document.body.classList.remove('fisbas'); s.textContent = '';
});
const TUR = { adisyon, fis, mutfak, iptal, gun: gunSonu }, enOf = (is, a) => +(is.rol === 'mutfak' ? a.enm : a.en) === 58 ? 58 : 80;
/* yazdır düğmelerinin hepsi buradan geçer: yazıcı seçiliyse sessizce kuyruğa, değilse tarayıcının yazdırma penceresine */
function yazdir(is) { const a = D.ayar(); if (D.SUNUCU && (is.rol === 'mutfak' ? a.ym : a.yk)) return D.yap('yazdir', { is }); bas(TUR[is.tur](is.veri, a), { en: enOf(is, a) }); }
/* kâğıdı termal yazıcının nokta düzenine çevirir: 80 mm = 576 nokta, 58 mm = 384 nokta */
let stil = null; const b64 = async y => { const v = new Uint8Array(await (await fetch(y)).arrayBuffer()); let s = ''; for (const c of v) s += String.fromCharCode(c); return btoa(s); };
async function nokta(is, a) {
  stil ??= Promise.all([fetch('fis.css').then(y => y.text()), b64('yazi/gabarito.woff2'), b64('yazi/gabarito-ext.woff2')]).then(([c, x, y]) => `@font-face{font-family:Gab;font-weight:400 900;src:url(data:font/woff2;base64,${x}) format("woff2");unicode-range:U+0000-00FF,U+0131,U+2000-206F}@font-face{font-family:Gab;font-weight:400 900;src:url(data:font/woff2;base64,${y}) format("woff2");unicode-range:U+0100-0130,U+0132-02BA,U+1E00-1EFF,U+20A0-20C0}*{box-sizing:border-box;margin:0}` + c.replace(/@media print\{[\s\S]*$/, ''));
  await document.fonts.ready; const en = enOf(is, a), W = en === 58 ? 384 : 576, ic = (en === 58 ? 48 : 72) * 96 / 25.4, k = TUR[is.tur](is.veri, a), o = el('div'); o.style.cssText = 'position:absolute;left:-999mm;top:0'; k.style.cssText = `width:${ic}px;padding:2mm 0 1mm`; o.append(k); document.body.append(o); const h = Math.ceil(k.getBoundingClientRect().height); o.remove();
  const H = Math.ceil(h * W / ic), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${ic} ${h}"><foreignObject width="${ic}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml"><style>${(await stil).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style>${new XMLSerializer().serializeToString(k)}</div></foreignObject></svg>`, im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); await new Promise(r => setTimeout(r, 60));
  const c = el('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(im, 0, 0, W, H); const p = x.getImageData(0, 0, W, H).data, v = new Uint8Array(W / 8 * H); let dolu = 0; for (let i = 0; i < W * H; i++) if (p[i * 4] * .3 + p[i * 4 + 1] * .59 + p[i * 4 + 2] * .11 < 150) { v[i >> 3] |= 128 >> (i & 7); dolu++; } if (!dolu) throw new Error('Fiş çizilemedi.'); return { v, W };
}
/* kasa bilgisayarındaki ekran kuyruğu sırayla basar */
let basiyor = false; async function kuyruk() {
  if (basiyor || !D.st().yerel) return; basiyor = true;
  try { for (;;) { const { is } = await D.iste('/api/al', {}); if (!is) break; let u = '', g = new Uint8Array(0); try { if (is.tur !== 'cekmece') { const n = await nokta(is, D.ayar()); g = n.v; u = '&w=' + n.W; } } catch (e) { u = '&hata=' + encodeURIComponent(e.message); } await fetch(`/api/bas?id=${is.id}${u}`, { method: 'POST', headers: { 'content-type': 'application/octet-stream' }, body: g }); } } catch {} finally { basiyor = false; }
}
return { el, gun, saat, adisyon, fis, mutfak, iptal, gunSonu, bas, yazdir, nokta, kuyruk, TUR };
})();
