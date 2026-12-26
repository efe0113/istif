/* İSTİF mesaj asistanı, tanıtım ekranı. Cevaplar hazır kurallarla verilir; hiçbir yere bağlanmaz, yazışma saklanmaz. */
(() => {
'use strict';
const { T, AL, TABAN, sec, katlar, toplam, para, D, hazir, ciz, resim } = IS, $ = s => document.querySelector(s), AZ = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, c = '', y = '') => { const e = document.createElement(t); if (c) e.className = c; if (y) e.textContent = y; return e; }, bekle = ms => new Promise(r => setTimeout(r, ms));
const sade = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => 'cgiosuaiu'['çğıöşüâîû'.indexOf(c)]).replace(/['’`]/g, ' ');
const dk = s => { const [a, b] = s.split(':').map(Number); return a * 60 + b; }, ss = n => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
const acikMi = (n, a = D.ayar()) => { const x = dk(a.acilis), y = dk(a.kapanis); return x < y ? n >= x && n < y : n >= x || n < y; };
const adres = () => D.ayar().adres || 'Örnek Caddesi 12', satilan = () => T.map(t => { const s = sec(t), k = D.menu().tukendi; for (const i in s.ek) if (k.includes(i)) delete s.ek[i]; for (const i in s.sos) if (k.includes(i)) s.sos[i] = 0; return { t, s, f: toplam(s, D.menu()), al: [...new Set(katlar(s).flatMap(l => l.al))] }; });
const listele = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' ve ' + L.at(-1);

/* ---------- masa isteği: kişi, gün, saat, ad ---------- */
const GUN = [['pazartesi', 'Pazartesi'], ['cumartesi', 'Cumartesi'], ['pazar', 'Pazar'], ['sali', 'Salı'], ['carsamba', 'Çarşamba'], ['persembe', 'Perşembe'], ['cuma', 'Cuma'], ['yarin', 'Yarın'], ['bugun', 'Bugün'], ['bu aksam', 'Bugün'], ['bu gece', 'Bugün']];
const SAYI = { bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10 };
let R = null, sorulan = '';
function ayikla(m) {
  const b = {}, g = GUN.find(([k]) => new RegExp(`\\b${k}`).test(m)); if (g) b.gun = g[1];
  let k = m.match(/(\d{1,3}|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on) ?(kisi|kisilik)/); if (!k && sorulan === 'kisi') k = m.match(/\b(\d{1,3}|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on)\b/); if (k) b.kisi = SAYI[k[1]] || +k[1];
  const s = m.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/) || m.match(/saat (\d{1,2})( bucuk)?/) || m.match(/\b(\d{1,2})( bucuk)? ?(?:de|da|te|ta|gibi)\b/) || (sorulan === 'saat' && m.match(/\b(\d{1,2})( bucuk)?\b/));
  if (s && +s[1] < 24) { let n = +s[1] * 60 + (/^\d+$/.test(s[2] || '') ? +s[2] : s[2] ? 30 : 0); if (!/^\d+$/.test(s[2] || '') && n < 720 && !acikMi(n) && acikMi(n + 720)) n += 720; b.saat = n; }
  return b;
}
function masaIste(m, ham) {
  const b = ayikla(m); if (sorulan === 'ad' && !Object.keys(b).length) b.ad = ham.replace(/^(adım|ismim|ben)\s+/i, '').replace(/[.!]+$/, '').trim().slice(0, 24); Object.assign(R, b);
  if (R.saat !== undefined && !acikMi(R.saat)) { const s = ss(R.saat); delete R.saat; sorulan = 'saat'; return [`${s} bizim için uygun değil, ${D.ayar().acilis} ile ${D.ayar().kapanis} arası açığız. Hangi saat olsun?`]; }
  if (R.kisi === 0 || R.kisi > 40) { delete R.kisi; sorulan = 'kisi'; return ['Kaç kişi olacaksınız?']; }
  for (const [k, s] of [['kisi', 'Tabii. Kaç kişisiniz?'], ['gun', 'Hangi gün gelirsiniz?'], ['saat', 'Saat kaçta?'], ['ad', 'Kimin adına yazayım?']]) if (R[k] === undefined || R[k] === '') { sorulan = k; return [s]; }
  const r = R; R = null; sorulan = ''; fisKes({ tur: 'masa', ...r, saat: ss(r.saat) });
  return [`Not aldım ${r.ad}: ${r.gun} ${ss(r.saat)}, ${r.kisi} kişi.`, 'İşletme onaylayınca buradan yazacağım.'];
}

/* ---------- cevaplar ---------- */
const ILET = ham => { fisKes({ tur: 'soru', soz: ham }); };
const NIYET = [
  ['insan', /yetkili|insan|gercek kisi|sahibi|sikayet|rezalet|berbat|bozuk|soguk geldi|zehir|iade|telefonla konus/, ham => { ILET(ham); return ['Bunu benim değil, işletmenin cevaplaması doğru. Mesajını ilettim, buradan dönecekler.']; }],
  ['paket', /\beve\b|paket|kurye|yolla|gonder|getir|adrese|siparis|teslim/, () => D.ayar().paket
    ? [`Paket servisimiz var. Siparişi telefonla alıyoruz${D.ayar().tel ? ': ' + D.ayar().tel : ''}.`, { yazi: 'Önce menüye bakmak istersen:', bag: 'Menüyü gez' }]
    : ['Paket servisimiz yok. Siparişi masada, masandaki kodu okutunca veriyorsun.', { yazi: 'Gelmeden burgerini kurup bakabilirsin:', bag: 'Menüyü gez' }]],
  ['masa', /rezerv|yer var|yer ayir|yeriniz var|masa ayir|masa var|\d ?kisi|kisilik/, (ham, m) => { if (!D.ayar().rezerv) return ['Masa ayırmıyoruz, gelen oturuyor. Kalabalıksanız gelmeden yaz, işletmeye haber vereyim.']; R = {}; return masaIste(m, ham); }],
  ['alerji', /alerj|gluten|colyak|laktoz|\bsut|yumurta|susam|hardal/, (ham, m) => {
    const A = { gluten: /gluten|colyak|bugday/, sut: /laktoz|\bsut/, yumurta: /yumurta/, susam: /susam/, hardal: /hardal/ }, k = Object.keys(A).filter(i => A[i].test(m)); ILET(ham);
    if (!k.length) return ['Neye alerjin var? Gluten, süt, yumurta, hardal gibi yazarsan bakayım.', 'Mutfağa da sordum, buradan dönecekler.'];
    return [...k.map(i => { const v = satilan().filter(x => x.al.includes(i)).map(x => x.t.tr); return `${AL[i]}: ${v.length ? (v.length === T.length ? 'bütün burgerlerimizin' : listele(v) + ' burgerlerinin') + ' tarifinde var.' : 'burger tariflerimizde yazmıyor.'}`; }), 'Hepsi aynı mutfakta hazırlanıyor. Kesin cevap için mutfağa sordum, buradan dönecekler.']; }],
  ['etsiz', /vejetaryen|vegan|etsiz|koftesiz/, ham => { ILET(ham); return ['Burgerlerimizin hepsi dana köfteli. Menüden köfteyi çıkarabilirsin ama aynı mutfakta hazırlanıyor.', 'Etsiz seçenek için işletmeye sordum, buradan dönecekler.']; }],
  ['urun', null, (ham, m) => { const u = bulUrun(m); return [u.t ? `${u.t.tr} ${para(u.f)}. ${u.t.notr}` : `${u.ad} ${para(u.fiyat)}.`]; }],
  ['menu', /menu|ne var|neler var|burger|fiyat|ne kadar|kac para|kaca\b(?! kadar)|yemek|\bac(iz|im)\b/, () => ['Dört burgerimiz var. Dokun, içini kat kat aç:', { kart: 1 }, `Yanına ${listele(D.ayar().urun.slice(0, 4).map(u => u.ad.toLocaleLowerCase('tr')))} alabilirsin.`]],
  ['saat', /acik ?mi|aciksin|acik misin|kapali|kacta|kaca kadar|saat|kapan|acil|calisiyor/, () => { const a = D.ayar(), d = new Date(), n = d.getHours() * 60 + d.getMinutes(); return [acikMi(n) ? `Şu an açığız, ${a.kapanis} olunca kapatıyoruz.` : `Şu an kapalıyız, ${a.acilis} olunca açıyoruz. Kapanış ${a.kapanis}.`]; }],
  ['yer', /nerede|konum|adres|nasil gel|yol tarif|neresi/, () => [`${adres()} adresindeyiz.`]],
  ['tesekkur', /tesekkur|sagol|sag ol|eyvallah|tamam|super|gorusuruz/, () => ['Rica ederim, bekleriz.']],
  ['selam', /selam|merhaba|\bslm\b|\bmrb\b|iyi (gunler|aksamlar)|gunaydin|\bhey\b/, () => ['Merhaba, ben İstif\'in mesaj asistanıyım. Menü, saat ya da masa için yazabilirsin.']],
];
function bulUrun(m) { const b = satilan().find(x => m.includes(sade(x.t.tr)) || (x.t.id === 'double' && /cift|double/.test(m)) || (x.t.id === 'fume' && /fume/.test(m)) || (x.t.id === 'aci' && /\baci(li)?\b/.test(m))); return b || D.ayar().urun.find(u => new RegExp(`\\b${sade(u.ad).replace(/[^a-z0-9 ]/g, '.')}\\b`).test(m)); }
let selamli = false;
function cevap(ham) {
  const m = sade(ham), n = NIYET.find(([k, r]) => k === 'urun' ? bulUrun(m) : r.test(m));
  if (R && !['insan', 'paket', 'alerji', 'yer', 'menu', 'urun'].includes(n?.[0])) return masaIste(m, ham);
  let c; if (n) c = n[2](ham, m); else { ILET(ham); c = ['Bunu bilmiyorum, yanlış bir şey söylemeyeyim. İşletmeye sordum, buradan dönecekler.']; }
  if (R && n?.[0] !== 'masa') c.push({ kisi: 'Masa için: kaç kişisiniz?', gun: 'Masa için: hangi gün gelirsiniz?', saat: 'Masa için: saat kaçta?', ad: 'Masa kimin adına olsun?' }[sorulan]);
  if (!selamli) { selamli = true; if (n?.[0] !== 'selam') c.unshift('Merhaba, ben İstif\'in mesaj asistanıyım.'); } return c;
}

/* ---------- sohbet ---------- */
const akis = $('#akis'), kay = () => akis.scrollTo({ top: akis.scrollHeight, behavior: AZ ? 'auto' : 'smooth' }), koy = e => { akis.append(e); kay(); return e; };
let tur = 0, isci = Promise.resolve();
function burgerCiz(c, s, W) { const L = katlar(s), h = L.reduce((a, l) => a + l.t, 0); c.width = Math.round(W * 1.12); c.height = Math.round(W * h + W * .64); ciz(c.getContext('2d'), L, W, c.width / 2, c.height - W * .22); }
function kartlar() { const k = el('div', 'kartlar'); for (const x of satilan()) { const a = el('a'), c = el('canvas'); a.href = 'index.html?bak'; a.target = '_blank'; a.rel = 'opener'; burgerCiz(c, x.s, 260); a.append(c, el('b', '', x.t.tr), para(x.f)); k.append(a); } return k; }
function balon(c, sinif) { if (c.kart) return koy(kartlar()); const b = el('p', 'b ' + sinif, c.yazi || c); if (c.bag) { const a = el('a', '', c.bag); a.href = 'index.html?bak'; a.target = '_blank'; a.rel = 'opener'; b.append(a); } return koy(b); }
async function yanitla(L, no) { for (const c of L) { if (no !== tur) return; const n = el('p', 'b o nokta'); n.setAttribute('aria-hidden', 'true'); n.append(el('i'), el('i'), el('i')); $('#hal').textContent = 'yazıyor'; koy(n); await bekle(AZ ? 150 : 480 + Math.min(700, (c.yazi || c).length * 9 || 300)); n.remove(); $('#hal').textContent = 'Mesaj asistanı'; if (no !== tur) return; balon(c, 'o'); await bekle(AZ ? 60 : 200); } }
function sor(ham, no = tur) { balon(ham, 'ben'); return isci = isci.then(() => bekle(AZ ? 0 : 320)).then(() => { if (no === tur) return yanitla(cevap(ham), no); }); }
function sahipYaz(m) { koy(el('p', 'kim', 'İşletme yazdı')); balon(m, 'o sahip'); }

/* ---------- fişler ---------- */
function fisKes(f) {
  $('#bosfis').hidden = true; const k = el('div', 'kagit cik'), bitir = m => { k.querySelectorAll('button,input').forEach(x => x.remove()); k.append(el('p', 'bitti', m)); };
  if (f.tur === 'masa') {
    k.append(el('p', 'k-tur', 'Masa isteği'), el('p', 'buyuk', f.saat), el('p', 'soz', `${f.gun}, ${f.kisi} kişi`), el('p', '', f.ad)); const o = el('button', '', 'Masayı ayır'), y = el('button', 'iki', 'Yer yok'); o.type = y.type = 'button'; o.className = 'onay'; k.append(o, y);
    o.onclick = () => { bitir('Masa ayrıldı'); sahipYaz(`${f.ad}, masan hazır: ${f.gun} ${f.saat}, ${f.kisi} kişi. Görüşürüz.`); }; y.onclick = () => { bitir('Yer yok dendi'); sahipYaz(`${f.ad}, ${f.gun} ${f.saat} için yerimiz dolu. Başka bir saat olur mu?`); };
  } else {
    const g = el('form'), i = el('input'), o = el('button', '', 'Cevapla'); i.maxLength = 160; i.required = true; i.placeholder = 'Cevabını yaz'; i.setAttribute('aria-label', 'Müşteriye cevap'); g.append(i, o); k.append(el('p', 'k-tur', 'Sana soruyor'), el('p', 'soz', f.soz), g); g.onsubmit = e => { e.preventDefault(); const m = i.value.trim(); if (!m) return; durdur(); bitir('Cevapladın'); sahipYaz(m); };
  }
  $('#rulo').prepend(k); $('#rulo').scrollTop = 0;
}

/* ---------- kendi kendine oynayan örnek ---------- */
const OYUN = ['Selam, açık mısınız?', 'Menüde ne var?', 'Eve yolluyor musunuz?', 'Cuma 20:00 için 4 kişi yer var mı?', 'Deniz'];
let oynuyor = false; const durdur = () => { if (oynuyor) { oynuyor = false; $('#metin').value = ''; } };
function sifirla() { tur++; isci = Promise.resolve(); R = null; sorulan = ''; selamli = false; akis.replaceChildren(); $('#hal').textContent = 'Mesaj asistanı'; $('#rulo').querySelectorAll('.kagit').forEach(k => k.remove()); $('#bosfis').hidden = false; }
async function oyna() {
  sifirla(); oynuyor = true; const no = tur, dur = () => no !== tur || !oynuyor, i = $('#metin'); await bekle(700);
  for (const m of OYUN) { if (dur()) return; if (!AZ) for (let n = 1; n <= m.length; n++) { if (dur()) return; i.value = m.slice(0, n); await bekle(38); } await bekle(220); if (dur()) return; i.value = ''; await sor(m, no); await bekle(1500); }
  await bekle(900); if (dur()) return; oynuyor = false; $('#rulo .onay')?.click();
}
$('#hazir').append(...['Açık mısınız?', 'Menüde ne var?', 'Eve yolluyor musunuz?', 'Masa ayırır mısın?', 'Yumurtaya alerjim var', 'Neredesiniz?', 'Doğum günü süslemesi yapıyor musunuz?'].map(m => { const b = el('button', '', m); b.type = 'button'; b.onclick = () => { durdur(); sor(m); }; return b; }));
$('#yaz').onsubmit = e => { e.preventDefault(); const i = $('#metin'), m = i.value.trim(); if (oynuyor) return durdur(); if (!m) return; i.value = ''; sor(m); };
$('#metin').addEventListener('pointerdown', durdur); $('#metin').addEventListener('keydown', durdur); $('#bastan').onclick = oyna;

/* ---------- asistanın bildikleri ---------- */
const F = $('#bilgi').elements, doldur = () => { const a = D.ayar(); for (const k of ['acilis', 'kapanis', 'adres']) if (document.activeElement !== F[k]) F[k].value = a[k]; F.rezerv.checked = a.rezerv; F.paket.checked = a.paket; };
$('#bilgi').onsubmit = e => e.preventDefault(); $('#bilgi').oninput = () => { const a = D.ayar(); D.yap('ayar', { d: { acilis: F.acilis.value || a.acilis, kapanis: F.kapanis.value || a.kapanis, adres: F.adres.value.trim(), rezerv: F.rezerv.checked, paket: F.paket.checked } }); };
D.dinle(doldur); doldur();
Promise.all([document.fonts.load('900 20px Gab', 'İşğ').catch(() => {}), hazir(['ekmek-alt', 'ekmek-ust', ...TABAN.kat, ...T.flatMap(t => [...Object.keys(t.ek), ...Object.keys(t.sos)])])]).then(() => { burgerCiz($('#burger'), sec(T[1]), 620); window.__ok = 1; oyna(); });
window.__a = { cevap, sifirla, sor, get R() { return R; } };
})();
