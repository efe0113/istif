(() => {
'use strict';
const { M, S, T, TABAN, bul, sec, katlar, toplam, fiyatOf, para, D, hazir, ciz, yuv, gunu, kalemler, hesapla, masaD, tarifAd } = IS, { el, gun, saat, adisyon, fis, gunSonu, yazdir, kuyruk } = FIS;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], g = document.body;
let ekran = 'masalar', secili = null, imza = '', raporGun = gunu(Date.now()), rapor = null, bildirS = 0, tasinan = null;
const kimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function bildir(m, ad, f) { const b = $('#bildir'), d = b.lastElementChild; b.hidden = false; b.firstElementChild.textContent = m; d.textContent = ad || ''; d.onclick = () => { b.hidden = true; f?.(); }; clearTimeout(bildirS); bildirS = setTimeout(() => { b.hidden = true; }, 6000); }

/* ---------- masalar ---------- */
const durum = m => masaD(D.st(), m), masaKoy = (m, d) => D.yap('masa', { m, d }), dene = async f => { try { return await f(); } catch (e) { bildir(e.message); ciz2(); } };
const masalar = () => { const n = +D.ayar().masa || 12, L = Array.from({ length: n }, (_, i) => String(i + 1)); for (const x of [...D.liste().filter(s => !s.iptal && !s.hesap && s.secim), ...D.ek()]) if (!L.includes(x.masa)) L.push(x.masa); return L; };
const cizim = new Map();
function burger(s) { let c = cizim.get(s.id); if (c) return c; const L = katlar(s.secim), kal = L.reduce((a, l) => a + l.t, 0); c = el('canvas'); c.width = 220; c.height = Math.round(196 * kal + 130); ciz(c.getContext('2d'), L, 196, 110, c.height - 44); c.setAttribute('aria-hidden', 'true'); cizim.set(s.id, c); return c; }
const dakika = z => { const d = Math.floor((Date.now() - z) / 6e4); return d < 1 ? 'şimdi' : d < 60 ? d + ' dk' : Math.floor(d / 60) + ' sa ' + d % 60 + ' dk'; };
function plan() {
  const o = $('#plan'), od = document.activeElement?.dataset?.masa; o.replaceChildren(...masalar().map(m => {
    const d = durum(m), b = el('button', 'm' + (d.dolu ? ' dolu' : '') + (d.dolu && d.yazildi ? ' yazildi' : '')); b.type = 'button'; b.dataset.masa = m; b.setAttribute('aria-pressed', m === secili); b.append(el('b', '', m));
    if (d.dolu) { b.append(...d.sip.filter(s => s.secim).slice(-2).reverse().map(burger)); if (d.bekle) b.append(el('span', 'yeni', 'mutfağa gitmedi')); else if (d.sip.some(s => !s.durum)) b.append(el('span', 'yeni', 'yeni')); b.append(el('span', 't', para(d.h.toplam)), el('small', '', d.yazildi ? 'adisyon yazıldı' : dakika(d.zaman))); } else b.append(el('small', 't', 'boş'));
    b.setAttribute('aria-label', `Masa ${m}, ${d.dolu ? para(d.h.toplam) + (d.yazildi ? ', adisyon yazıldı' : '') : 'boş'}`); b.onclick = () => { if (tasinan) { const a = tasinan; tasinan = null; if (a !== m) { D.yap('tasi', { a, b: m }); bildir(`Masa ${a}, masa ${m} oldu`); } } masaSec(m); }; return b;
  })); if (od) o.querySelector(`[data-masa="${od}"]`)?.focus();
  $('#bos').hidden = masalar().some(m => durum(m).dolu) || D.SUNUCU || D.hesap().some(h => gunu(h.zaman) === gunu(Date.now())); $('#tasibilgi').hidden = !tasinan; if (tasinan) $('#tasibilgi').firstElementChild.textContent = `Masa ${tasinan} nereye taşınsın? Dolu masa seçersen hesaplar birleşir.`;
}
function masaSec(m) { secili = m; $('#odeal').hidden = true; $('#ind').value = durum(m).ind.v || ''; $('#ind').blur(); ciz2(true); if (innerWidth < 761) scrollTo(0, 0); }

/* ---------- kâğıt ---------- */
function koy(k, cik) { const o = $('#kagit'); o.replaceChildren(...(k ? [k] : [])); if (cik) { $('#rulo').scrollTop = 0; o.classList.remove('cik'); void o.offsetWidth; o.classList.add('cik'); } }
const bosluk = m => { const k = el('div', 'kagit' + (+D.ayar().en === 58 ? ' dar' : '')); k.append(el('p', 'k-ad', m)); return k; };
function sagTaraf(cik) {
  const a = D.ayar(), m = ekran === 'masalar'; $('#raporis').hidden = ekran !== 'gun'; $('#deneis').hidden = ekran !== 'ayarlar'; g.classList.toggle('secili', m && !!secili); $('#secilmedi').hidden = !m || !!secili;
  const ode = !$('#odeal').hidden && m && secili; $('#hazirla').hidden = !m || !secili || ode; if (!ode) $('#odeal').hidden = true;
  if (ekran === 'gun') return koy(gunSonu(rapor, a), cik); if (ekran === 'ayarlar') return koy(ornekFis(a), cik); if (!m || !secili) return koy(null);
  const d = durum(secili), k = d.dolu ? adisyon({ masa: secili, kalem: d.kalem, h: d.h, kisi: d.kisi, zaman: d.zaman }, a) : bosluk('Masa ' + secili);
  if (d.dolu) k.querySelectorAll('li').forEach(l => { const q = d.kalem[l.dataset.i], b = el('button', '', '×'); b.type = 'button'; b.setAttribute('aria-label', q.ad + ' iptal');  b.onclick = () => iptal(q); l.append(b); }); koy(k, cik);
  $('#masaad').textContent = 'Masa ' + secili; const bek = d.sip.filter(s => s.durum < 3 && !s.bekle).length; $('#yolla').hidden = !d.bekle; $('#yolla').textContent = `Mutfağa gönder (${d.bekle})`; $('#tasi').disabled = !d.dolu; $('#masadurum').textContent = !d.dolu ? 'Boş. Ürün ekleyerek masayı aç.' : bek ? `${bek} sipariş mutfakta` : 'Hepsi masada'; $('#kisi').textContent = d.kisi; $('#kisie').disabled = d.kisi < 2; $('#indtur').textContent = d.ind.tur === 'y' ? '%' : '₺'; $('#indtur').setAttribute('aria-label', 'İndirim türü: ' + (d.ind.tur === 'y' ? 'yüzde' : 'lira'));
  $('#tutar').textContent = para(d.h.toplam); $('#adyaz').disabled = $('#odeme').disabled = !d.dolu; if (ode) { if (!d.dolu) { $('#odeal').hidden = true; return sagTaraf(); } $('#odebas').textContent = `Masa ${secili}, ${para(d.h.toplam)}`; kalanYaz(); }
}
function iptal(q) { const g = D.yap('iptal', { id: q.ids.at(-1) }); ciz2(); if (g) bildir(q.ad + ' iptal edildi', 'Geri al', () => { D.yap('geriAl', g); ciz2(); }); }
function ekleYap() {
  const m = D.menu(); $('#ekle').replaceChildren(...T.map(t => { const s = sec(t), b = el('button', '', t.tr); b.type = 'button'; for (const i of m.tukendi) { delete s.ek[i]; if (s.sos[i]) s.sos[i] = 0; } b.append(el('small', '', para(toplam(s, m)))); b.onclick = () => { D.yap('siparis', { masa: secili, secim: s, bekle: 1 }); ciz2(); }; return b; }),
    ...D.ayar().urun.map(u => { const b = el('button', '', u.ad); b.type = 'button'; b.append(el('small', '', para(u.fiyat))); b.onclick = () => { D.yap('ekle', { masa: secili, ad: u.ad, fiyat: u.fiyat, mutfak: u.mutfak }); ciz2(); }; return b; })); $('#kurdur').href = `index.html?masa=${secili}`;
}
$('#yolla').onclick = () => { D.yap('yolla', { masa: secili }); ciz2(); bildir('Mutfağa gitti'); };
$('#tasi').onclick = () => { tasinan = secili; secili = null; ciz2(); }; $('#tasivaz').onclick = () => { secili = tasinan; tasinan = null; ciz2(); };
$('#kisia').onclick = () => { masaKoy(secili, { kisi: Math.min(40, durum(secili).kisi + 1) }); ciz2(); };
$('#kisie').onclick = () => { masaKoy(secili, { kisi: Math.max(1, durum(secili).kisi - 1) }); ciz2(); };
const indKoy = tur => { let v = Math.max(0, yuv(+$('#ind').value || 0)); if (tur === 'y') v = Math.min(100, v); masaKoy(secili, { ind: { tur, v }, yazildi: 0 }); ciz2(); };
$('#ind').oninput = () => indKoy(durum(secili).ind.tur); $('#indtur').onclick = () => indKoy(durum(secili).ind.tur === 'y' ? 't' : 'y');
$('#adyaz').onclick = async () => { const m = secili; if (durum(m).bekle) D.yap('yolla', { masa: m }); const { kalem, h, kisi, zaman } = durum(m); masaKoy(m, { yazildi: Date.now() }); ciz2(true); await bekle(); yazdir({ rol: 'kasa', tur: 'adisyon', veri: { masa: m, kalem, h, kisi, zaman } }); };
const bekle = () => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 620));
$('#geri').onclick = () => { secili = null; ciz2(); };

/* ---------- ödeme ---------- */
const odenen = () => { const t = durum(secili).h.toplam, n = Math.max(0, yuv(+$('#nakit').value || 0)), k = Math.max(0, yuv(+$('#kart').value || 0)), kalan = yuv(t - n - k); return { t, n, k, kalan, tamam: k <= t && kalan <= 0 }; };
function kalanYaz() { const o = odenen(); $('#kalan').textContent = o.k > o.t ? 'Karttan toplamdan fazla çekilmez.' : o.kalan > 0 ? 'Kalan ' + para(o.kalan) : o.kalan < 0 ? 'Para üstü ' + para(-o.kalan) : 'Tamam'; $('#kapatyaz').disabled = $('#kapat').disabled = !o.tamam; }
$('#odeme').onclick = () => { $('#nakit').value = $('#kart').value = ''; $('#odeal').hidden = false; sagTaraf(); $('#nakit').focus({ preventScroll: true }); };
$('#vazgec').onclick = () => { $('#odeal').hidden = true; sagTaraf(); $('#odeme').focus(); };
$$('[data-o]').forEach(b => { b.onclick = () => { const t = durum(secili).h.toplam; $('#nakit').value = b.dataset.o === 'nakit' ? t : ''; $('#kart').value = b.dataset.o === 'kart' ? t : ''; kalanYaz(); $('#kapatyaz').focus(); }; });
$('#nakit').oninput = $('#kart').oninput = kalanYaz;
$('#odeal').onsubmit = e => dene(async () => {
  e.preventDefault(); const o = odenen(), m = secili, a = D.ayar(); if (!o.tamam) return; const yaz = e.submitter?.value !== 'sessiz', b = await D.yapBekle('kapat', { masa: m, alinan: o.n, kart: o.k, beklenen: o.t, yaz }); $('#odeal').hidden = true;
  if (yaz) { koy(fis(b, a), true); await bekle(); if (!D.SUNUCU || !a.yk) yazdir({ rol: 'kasa', tur: 'fis', veri: b }); await new Promise(r => setTimeout(r, 300)); } if (secili === m) secili = null; ciz2(); bildir(`Masa ${m} kapandı, ${b.ustu ? 'para üstü ' + para(b.ustu) : para(b.toplam)}`, 'Geri aç', () => geriAc(b.id));
});
const acilir = b => IS.acilir(D.st(), b, Date.now()), geriAc = id => dene(async () => { const m = await D.yapBekle('geriAc', { id }); git('masalar'); masaSec(m); });

/* ---------- gün sonu ---------- */
async function raporYap() {
  const g0 = raporGun, H = await D.gun(raporGun); if (g0 !== raporGun || ekran !== 'gun') return;
  const top = k => yuv(H.reduce((a, h) => a + h[k], 0)), U = new Map(); for (const h of H) for (const k of h.kalem) { const u = U.get(k.ad) || { ad: k.ad, alt: '', adet: 0, tutar: 0 }; u.adet += k.adet; u.tutar = yuv(u.tutar + k.tutar); U.set(k.ad, u); }
  const bugun = raporGun === gunu(Date.now()); rapor = { gun: new Date(raporGun + 'T12:00').getTime(), adet: H.length, toplam: top('toplam'), nakit: top('nakit'), kart: top('kart'), ind: top('ind'), iptal: (D.st().iptaller || []).filter(i => gunu(i.zaman) === raporGun), urun: [...U.values()].sort((a, b) => b.tutar - a.tutar), acik: bugun ? yuv(masalar().reduce((a, m) => a + durum(m).h.toplam, 0)) : 0 };
  const o = $('#rapor'); o.textContent = ''; const p = el('div', 'para'); for (const [ad, v] of [['Kasaya giren', rapor.toplam], ['Nakit', rapor.nakit], ['Kart', rapor.kart], ['Açık masalarda', rapor.acik], ...(rapor.iptal.length ? [['İptal edilen', yuv(rapor.iptal.reduce((a, i) => a + i.tutar, 0))]] : [])]) { const d = el('div'); d.append(el('span', '', ad), el('strong', '', para(v))); p.append(d); } o.append(p);
  if (!H.length) return o.append(el('p', 'acikla', 'Bu gün kapanmış masa yok.')); const s = Array(24).fill(0); H.forEach(h => { s[new Date(h.zaman).getHours()] += h.toplam; }); const dol = s.map((v, i) => v ? (i + 20) % 24 : -1).filter(i => i >= 0), a0 = Math.min(...dol, 7), b0 = Math.max(...dol, 18), enc = Math.max(...s), G = el('div', 'saatler'); G.setAttribute('role', 'img'); G.setAttribute('aria-label', 'Saatlere göre kasa: ' + s.map((v, i) => v ? `${i}:00 ${para(yuv(v))}` : '').filter(Boolean).join(', '));
  for (let i = a0; i <= b0; i++) { const h = (i + 4) % 24, d = el('div'), y = s[h] / enc * 100; d.innerHTML = `<svg viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="${100 - y}" width="10" height="${y}"/></svg>`; d.append(el('span', '', String(h).padStart(2, '0'))); d.title = para(yuv(s[h])); G.append(d); } o.append(G);
  const u = el('ul', 'kapali'); for (const h of [...H].reverse()) { const l = el('li'), y = el('button', '', 'Fişi yazdır'), r = el('button', '', 'Geri aç'); y.type = r.type = 'button'; y.onclick = () => yazdir({ rol: 'kasa', tur: 'fis', veri: h }); r.onclick = () => geriAc(h.id); r.disabled = !acilir(h); l.append(el('span', '', saat(h.zaman)), el('b', '', 'Masa ' + h.masa), el('span', '', h.nakit && h.kart ? 'nakit ve kart' : h.kart ? 'kart' : 'nakit'), el('b', '', para(h.toplam)), y, r); u.append(l); } o.append(el('h3', '', 'Kapanan masalar'), u);
}
$('#tarih').onchange = e => { raporGun = e.target.value || gunu(Date.now()); ciz2(true); }; $('#gunyaz').onclick = () => yazdir({ rol: 'kasa', tur: 'gun', veri: rapor });

/* muhasebeciye gidecek liste: Excel'de doğrudan açılır */
$('#ayindir').onclick = () => dene(async () => {
  const a = raporGun.slice(0, 7), H = await D.ay(a); if (!H.length) return bildir('Bu ay kapanmış masa yok.'); const s = n => String(n).replace('.', ','), y = v => '"' + String(v).replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"';
  const c = ['Tarih;Saat;Fiş no;Masa;Ürünler;Ara toplam;İndirim;Toplam;Nakit;Kart', ...H.map(h => [gun(h.zaman), saat(h.zaman), h.no, h.masa, y(h.kalem.map(k => k.adet + ' ' + k.ad).join(', ')), s(h.ara), s(h.ind), s(h.toplam), s(h.nakit), s(h.kart)].join(';'))].join('\r\n'), b = el('a'); b.href = URL.createObjectURL(new Blob(['\ufeff' + c], { type: 'text/csv' })); b.download = `istif-${a}.csv`; b.click(); setTimeout(() => URL.revokeObjectURL(b.href), 5000);
});
$('#durdur').onclick = () => { const k = !D.ayar().kapali; D.yap('ayar', { d: { kapali: k } }); ciz2(); bildir(k ? 'Telefondan sipariş durdu' : 'Telefondan sipariş açıldı'); };

/* ---------- menü ---------- */
const sayi = (v, ad, f) => { const i = el('input'); i.type = 'number'; i.min = 0; i.max = 99999; i.step = .01; i.value = v; i.setAttribute('aria-label', ad + ' fiyatı, TL'); i.onchange = () => { i.value = Math.max(0, Math.min(99999, yuv(+i.value || 0))); f(+i.value); bildir(ad + ' artık ' + para(+i.value)); }; return i; };
function menuYap() {
  const m = D.menu(), fiyat = id => v => D.yap('menu', { fiyat: { [id]: v } }), t = el('div'), im = el('img'); im.src = 'img/ekmek-ust.webp'; im.alt = ''; t.append(im, el('b', '', 'Klasik burger'), sayi(m.fiyat.taban ?? TABAN.fiyat, 'Klasik burger', fiyat('taban')));
  $('#malzeme').replaceChildren(t, ...[...Object.keys(M).filter(i => M[i].fiyat !== undefined), ...Object.keys(S)].map(id => { const b = m.tukendi.includes(id), d = el('div', b ? 'bit' : ''), i = el('img'), k = el('button', '', b ? 'Bitti' : 'Var'); i.src = `img/${bul(id).img || id}.webp`; i.alt = ''; k.type = 'button'; k.setAttribute('aria-label', `${bul(id).tr}: ${b ? 'bitti' : 'var'}`); k.onclick = () => { D.yap('menu', { tukendi: [id, !b] }); menuYap(); $(`#malzeme [data-i="${id}"]`).focus(); }; k.dataset.i = id; d.append(i, el('b', '', bul(id).tr), sayi(fiyatOf(id, m), bul(id).tr, fiyat(id)), k); return d; }));
  const uy = f => D.yap('ayar', { d: { urun: f(D.ayar().urun) } }); $('#yan').classList.add('yansiz'); $('#yan').replaceChildren(...D.ayar().urun.map((u, n) => { const d = el('div'), k = el('button', '', 'Kaldır'); k.type = 'button'; k.setAttribute('aria-label', u.ad + ' kaldır'); k.onclick = () => { uy(L => L.filter((_, j) => j !== n)); menuYap(); bildir(u.ad + ' kaldırıldı', 'Geri al', () => { uy(L => L.toSpliced(n, 0, u)); menuYap(); }); }; const mt = el('button', 'yer', u.mutfak ? 'Mutfak' : 'Kasa'); mt.type = 'button'; mt.setAttribute('aria-label', `${u.ad} hazırlandığı yer: ${mt.textContent}`); mt.onclick = () => { uy(L => L.map((x, j) => j === n ? { ...x, mutfak: x.mutfak ? 0 : 1 } : x)); menuYap(); }; d.append(el('b', '', u.ad), mt, sayi(u.fiyat, u.ad, v => uy(L => L.map((x, j) => j === n ? { ...x, fiyat: v } : x))), k); return d; }));
}
$('#yeniurun').onsubmit = e => { e.preventDefault(); const ad = $('#uad').value.trim(); if (!ad) return; D.yap('ayar', { d: { urun: [...D.ayar().urun, { ad, fiyat: Math.max(0, yuv(+$('#ufi').value || 0)), mutfak: $('#umu').checked ? 1 : 0 }] } }); e.target.reset(); menuYap(); $('#uad').focus(); bildir(ad + ' eklendi'); };

/* ---------- ayarlar ---------- */
const ornekVeri = a => { const L = kalemler([{ id: 1, tutar: 480, secim: sec(T[1]) }, { id: 2, tutar: 290, secim: sec(T[0]) }], [{ id: 3, ad: 'Ayran', fiyat: 40 }, { id: 4, ad: 'Ayran', fiyat: 40 }]); return { no: 'deneme', masa: '7', zaman: Date.now(), kalem: L, ...hesapla(L), kdv: +a.kdv || 0, nakit: 850, kart: 0, ustu: 50 }; }, ornekFis = a => fis(ornekVeri(a), a);
const YAZI = ['ad', 'adres', 'tel', 'vergi', 'son', 'wifi', 'wifis'];
function ayarDoldur() {
  const a = D.ayar(), f = $('#ayar').elements; for (const k of [...YAZI, 'masa', 'kdv']) f[k].value = a[k]; f.en.value = a.en; f.enm.value = a.enm; f.oto.checked = a.oto; f.cekmece.checked = a.cekmece; $('#programlik').hidden = !D.SUNUCU; $('#otokutu').hidden = D.SUNUCU; kilitYaz(); if (!D.SUNUCU) return;
  $('#adresyaz').textContent = D.st().adres || ''; D.iste('/api/yazicilar').then(({ ad }) => { for (const [k, bos] of [['yk', 'Seçilmedi, pencere açılsın'], ['ym', 'Yazıcı yok, ekran yeter']]) { const s = f[k], v = a[k], ip = v.startsWith('ip:'); s.replaceChildren(new Option(bos, ''), ...ad.map(x => new Option(x, 'w:' + x)), new Option('Ağ yazıcısı (IP ile)', 'ip')); if (v.startsWith('w:') && !ad.includes(v.slice(2))) s.append(new Option(v.slice(2) + ' (bağlı değil)', v)); s.value = ip ? 'ip' : v; f[k + 'ip'].value = ip ? v.slice(3) : ''; f[k + 'ip'].hidden = !ip; } }).catch(e => bildir(e.message));
}
/* uzaktan sipariş kilidi */
function kilitYaz() {
  const k = D.ayar().kilit; $('#kilit').checked = !!k; $('#kilit').parentNode.hidden = D.SUNUCU; $('#kilitac').hidden = !k || D.SUNUCU; if (k) $('#kilitm').value = k.m;
  $('#kilitnot').textContent = D.SUNUCU ? 'Bu programda hep engelli. Menü yalnız dükkânın Wi-Fi ağında ve masadaki kodla açılır, dışarıdan sipariş verilemez.' : k ? 'Koruma çalışıyor. Müşteri siparişi gönderirken konumu sorulur, uzaktaysa sipariş gitmez. Müşterinin konumu saklanmaz.' : 'Kodun fotoğrafını çekip evden sipariş verilmesini önler. Bunu dükkândayken aç, bulunduğun yer dükkânın yeri olarak kaydedilir.';
}
async function kilitKoy() { $('#kilit').disabled = true; try { const { lat, lng, hata } = await IS.neredeyim(); D.yap('ayar', { d: { kilit: { lat, lng, m: kilitMetre() } } }); bildir(`Dükkânın yeri kaydedildi, yanılma payı ${hata} metre`); } catch (e) { bildir(e.message); } $('#kilit').disabled = false; kilitYaz(); }
const kilitMetre = () => Math.max(30, Math.min(1000, Math.round(+$('#kilitm').value) || 150));
$('#kilitkutu').oninput = e => e.stopPropagation(); $('#kilit').onchange = e => { if (e.target.checked) kilitKoy(); else { D.yap('ayar', { d: { kilit: null } }); kilitYaz(); } }; $('#kilityer').onclick = kilitKoy; $('#kilitm').onchange = () => { const k = D.ayar().kilit; if (k) D.yap('ayar', { d: { kilit: { ...k, m: kilitMetre() } } }); kilitYaz(); };
$('#mesajlar').hidden = D.SUNUCU;
$('#ayar').onsubmit = e => e.preventDefault(); $('#ayar').oninput = () => {
  const f = $('#ayar').elements, s = (k, x, y) => Math.max(x, Math.min(y, Math.round(+f[k].value) || x)), d = { masa: s('masa', 1, 60), kdv: s('kdv', 0, 50), en: +f.en.value, enm: +f.enm.value, oto: f.oto.checked, cekmece: f.cekmece.checked }; for (const k of YAZI) d[k] = f[k].value.trim(); d.vergi = d.vergi.replace(/\D/g, '');
  if (D.SUNUCU && f.yk.options.length) for (const k of ['yk', 'ym']) { const ip = f[k].value === 'ip', v = f[k + 'ip'].value.trim(); f[k + 'ip'].hidden = !ip; d[k] = ip ? (/^\d{1,3}(\.\d{1,3}){3}$/.test(v) ? 'ip:' + v : '') : f[k].value; } D.yap('ayar', { d }); ciz2();
};
$('#cik').onclick = async () => { await fetch('/api/cik', { method: 'POST' }); location.href = 'giris.html'; };
$('#denemut').onclick = () => yazdir({ rol: 'mutfak', tur: 'mutfak', veri: { no: 0, masa: '7', isim: '', not: 'Deneme fişi', zaman: Date.now(), secim: { ...sec(T[1]), cikan: ['domates'] } } });
$('#deneyaz').onclick = () => yazdir({ rol: 'kasa', tur: 'fis', veri: ornekVeri(D.ayar()) });
const SIL = D.SUNUCU ? 'Açık masaları temizle' : 'Tüm siparişleri ve hesapları sil'; $('#temizle').textContent = SIL; let emin = 0; $('#temizle').onclick = e => { const b = e.target; if (!emin) { b.textContent = 'Emin misin? Geri gelmez, bir daha bas'; b.classList.add('emin'); emin = setTimeout(() => { emin = 0; b.textContent = SIL; b.classList.remove('emin'); }, 4000); return; } clearTimeout(emin); emin = 0; b.textContent = SIL; b.classList.remove('emin'); D.yap('temizle'); secili = null; ciz2(); bildir(D.SUNUCU ? 'Açık masalar temizlendi, kapanan hesaplar duruyor' : 'Hepsi silindi'); };

/* ---------- örnek ---------- */
$('#ornek').onclick = () => {
  const n = Date.now(), dk = 6e4, menu = D.menu(), kur = (t, d = {}) => { const s = sec(T[t]); return { ...s, ...d, ek: { ...s.ek, ...d.ek }, sos: { ...s.sos, ...d.sos } }; }; let no = D.liste().at(-1)?.no ?? 40;
  const L = [['2', 22, 0, {}, 3], ['2', 22, 3, { cikan: ['domates'] }, 3], ['4', 3, 1, { ek: { fume: 1 } }, 0], ['5', 11, 2, {}, 1], ['5', 11, 0, { ek: { mantar: 1 }, sos: { ketcap: 0 } }, 1], ['7', 41, 1, {}, 3], ['7', 41, 2, {}, 3], ['7', 38, 0, {}, 3], ['9', 6, 3, {}, 2], ['11', 1, 0, { cikan: ['marul'] }, 0]].map(([masa, d, t, x, durum]) => { const secim = kur(t, x); return { masa, isim: '', not: '', secim, tutar: toplam(secim, menu), no: ++no, id: kimlik(), zaman: n - d * dk, durum }; });
  const U = D.ayar().urun, e = (masa, i, d) => U[i] && ({ id: kimlik(), masa, ad: U[i].ad, fiyat: U[i].fiyat, zaman: n - d * dk }); D.yap('ornek', { sip: L, ek: [e('2', 0, 20), e('2', 2, 20), e('7', 0, 40), e('7', 2, 40), e('7', 2, 40), e('7', 3, 40), e('9', 4, 5)].filter(Boolean) }); masaKoy('7', { kisi: 3 }); masaSec('7'); bildir('Örnek masalar açıldı, Ayarlar\'dan silebilirsin');
};

/* ---------- ekranlar ---------- */
function git(s) { ekran = s; g.dataset.s = s; scrollTo(0, 0); $('#' + s).scrollTop = 0; $('#bildir').hidden = true; $$('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s)); $$('.is').forEach(x => { x.hidden = x.id !== s; }); if (s === 'urunler') menuYap(); if (s === 'ayarlar') ayarDoldur(); if (s === 'gun') { raporGun = gunu(Date.now()); $('#tarih').value = $('#tarih').max = raporGun; } ciz2(true); }
$$('nav button').forEach(b => { b.onclick = () => git(b.dataset.s); });
function ciz2(cik) { if (ekran === 'masalar') { plan(); ekleYap(); } if (ekran === 'gun') dene(raporYap).then(() => { if (ekran === 'gun' && rapor) sagTaraf(cik); }); else sagTaraf(cik); hataYaz(); const A = masalar().map(durum).filter(d => d.dolu); $('#ozet').textContent = A.length ? `${A.length} masa açık, ${para(yuv(A.reduce((a, d) => a + d.h.toplam, 0)))}` : 'Açık masa yok'; $('#durdur').textContent = D.ayar().kapali ? 'Siparişleri aç' : 'Siparişleri durdur'; $('#durdur').setAttribute('aria-pressed', D.ayar().kapali); imza = simdi(); }
const simdi = () => D.SUNUCU ? JSON.stringify(D.st()) : ['siparis', 'ek', 'hesap', 'masa', 'ayar', 'menu'].map(k => localStorage.getItem('istif:' + k)).join('|');
/* yazıcı ve bağlantı uyarıları */
let baglanti = ''; D.hata = m => { baglanti = m; hataYaz(); };
function hataYaz() { const o = $('#hata'), s = D.st(), k = s.is?.find(i => i.hata), bek = s.is?.some(i => !i.hata && Date.now() - i.zaman > 15000); o.replaceChildren(); const y = baglanti || (k ? `${k.rol === 'mutfak' ? 'Mutfak' : 'Kasa'} yazıcısı basmadı: ${k.hata}` : bek ? 'Fişler bekliyor. Kasa bilgisayarında bu ekran açık olmalı.' : ''); o.hidden = !y; if (!y) return; o.append(el('span', '', y)); if (k && !baglanti) for (const [ad, op] of [['Tekrar dene', 'isTekrar'], ['Vazgeç', 'isSil']]) { const b = el('button', '', ad); b.type = 'button'; b.onclick = () => D.yap(op, { id: k.id }); o.append(b); } }
hazir([...Object.keys(M), ...Object.keys(S)]).then(() => { ciz2(); D.dinle(() => { if (simdi() !== imza) { if (ekran === 'masalar') ciz2(); else { hataYaz(); if (ekran === 'gun') ciz2(); imza = simdi(); } } kuyruk(); }); setInterval(() => { hataYaz(); kuyruk(); }, 5000); setInterval(() => { if (ekran === 'masalar' && !document.activeElement?.closest('#plan')) plan(); }, 30000); window.__ok = 1; });
})();
