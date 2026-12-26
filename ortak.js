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
const URUN = [{ ad: 'Patates', fiyat: 90, mutfak: 1 }, { ad: 'Soğan halkası', fiyat: 95, mutfak: 1 }, { ad: 'Ayran', fiyat: 40 }, { ad: 'Kola', fiyat: 60 }, { ad: 'Limonata', fiyat: 70 }, { ad: 'Su', fiyat: 20 }];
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
const para = n => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n) + ' ₺';

/* ---------- hesap: hem ekranda hem kasa programında aynı kod çalışır ---------- */
const yuv = n => Math.round(n * 100) / 100, GUNBASI = 4 * 36e5, kimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const gunu = z => { const d = new Date(z - GUNBASI); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const kucuk = id => bul(id).tr.toLocaleLowerCase('tr'), tarifAd = s => (T.find(t => t.id === s.tarif) || T[0]).tr;
/* tarife göre ne değişmiş */
function fark(s) {
  const t = T.find(x => x.id === s.tarif) || T[0], A = [];
  for (const id of new Set([...Object.keys(t.ek), ...Object.keys(s.ek)])) { const n = (s.ek[id] || 0) - (t.ek[id] || 0); if (n > 0) A.push((n > 1 ? n + ' ' : '') + 'ek ' + kucuk(id).replace(/^ekstra /, '')); else if (n < 0) A.push(s.ek[id] ? 'az ' + kucuk(id) : kucuk(id) + ' yok'); }
  for (const id of new Set([...Object.keys(t.sos), ...Object.keys(s.sos)])) { const y = s.sos[id] || 0, e = t.sos[id] || 0; if (y !== e) A.push(!y ? kucuk(id) + ' yok' : !e ? 'ek ' + kucuk(id) : SEV[y] + ' ' + kucuk(id)); }
  for (const id of s.cikan) A.push(kucuk(id) + ' yok');
  return A.join(', ');
}
/* aynı olanları tek satırda toplar; ids eskiden yeniye: iptal en son ekleneni alır */
function kalemler(sip, ek) {
  const K = new Map(), at = (ad, alt, f, id) => { const a = ad + '|' + alt + '|' + f, k = K.get(a) || { ad, alt, adet: 0, tutar: 0, ids: [] }; k.adet++; k.tutar = yuv(k.tutar + f); k.ids.push(id); K.set(a, k); };
  for (const s of sip) if (s.secim) at(tarifAd(s.secim), fark(s.secim), s.tutar, 's' + s.id); for (const e of ek) at(e.ad, '', e.fiyat, 'e' + e.id); return [...K.values()];
}
function hesapla(kalem, ind) { const ara = yuv(kalem.reduce((a, k) => a + k.tutar, 0)), i = !ind?.v ? 0 : yuv(Math.min(ara, ind.tur === 'y' ? ara * Math.min(100, ind.v) / 100 : ind.v)); return { ara, ind: i, toplam: yuv(ara - i) }; }
const ayarTam = a => ({ ad: 'İstif', adres: '', tel: '', vergi: '', son: 'Afiyet olsun, yine bekleriz.', masa: 12, en: 80, enm: 80, kdv: 10, oto: false, yk: '', ym: '', cekmece: true, kapali: false, wifi: '', wifis: '', kilit: null, acilis: '12:00', kapanis: '23:00', rezerv: true, paket: false, urun: URUN, ...a }), menuTam = m => ({ fiyat: {}, tukendi: [], ...m });
function masaD(st, m) {
  const sip = st.siparis.filter(s => s.masa === m && !s.iptal && !s.hesap), ek = st.ek.filter(e => e.masa === m), b = { kisi: 1, ind: { tur: 'y', v: 0 }, ...st.masa[m] }, kalem = kalemler(sip, ek), bekle = sip.filter(s => s.bekle).length + ek.filter(e => e.bekle).length;
  return { m, sip, ek, kalem, kisi: b.kisi, ind: b.ind, yazildi: b.yazildi, h: hesapla(kalem, b.ind), bekle, zaman: Math.min(...sip.map(s => s.zaman), ...ek.map(e => e.zaman)), dolu: kalem.length > 0 };
}
const sonNo = (st, z) => Math.max(st.no0 ?? 40, ...st.siparis.filter(s => gunu(s.zaman) === gunu(z)).map(s => s.no || 0)) + 1, dokun = (st, m) => { if (st.masa[m]) st.masa[m] = { ...st.masa[m], yazildi: 0 }; };
/* is: yazıcı kuyruğu, yalnız kasa programında vardır */
const yazIs = (st, x, z) => { if (st.is) st.is.push({ id: kimlik(), zaman: z, ...x }); }, mutfaga = (st, tur, s, z) => { if (ayarTam(st.ayar).ym) yazIs(st, { rol: 'mutfak', tur, veri: { ...s } }, z); };
const dur = m => { throw Object.assign(new Error(m), { bizim: true }); };
const iptalYaz = (st, id, z, masa, ad, tutar) => { st.iptaller = [...(st.iptaller || []).filter(x => z - x.zaman < 3456e6), { id, zaman: z, masa, ad, tutar }]; };
const OP = {
  siparis(st, { id, z, masa, isim = '', not = '', secim, bekle, ekler }) { const x = { id, no: sonNo(st, z), masa, isim, not, secim, tutar: toplam(secim, menuTam(st.menu)), zaman: z, durum: 0, ...(bekle ? { bekle: 1, no: 0 } : {}) }; st.siparis.push(x); dokun(st, masa);
    /* müşterinin yanına istediği ürünler: fiyat listeden alınır, aynı mutfak fişine yazılır */
    if (Array.isArray(ekler)) for (const e of ekler.slice(0, 12)) { const u = ayarTam(st.ayar).urun.find(i => i.ad === e?.ad), n = Math.min(10, Math.floor(+e?.adet || 0)); if (!u || n < 1) continue; (x.yan ??= []).push({ ad: u.ad, adet: n }); for (let i = 0; i < n; i++) st.ek.push({ id: kimlik(), masa, ad: u.ad, fiyat: u.fiyat, zaman: z, yid: id }); }
    if (!bekle) mutfaga(st, 'mutfak', x, z); return x; },
  durum(st, { id, durum }) { const s = st.siparis.find(x => x.id === id); if (s) s.durum = durum; }, puan(st, { id, puan }) { const s = st.siparis.find(x => x.id === id); if (s) s.puan = puan; },
  ekle(st, { id, z, masa, ad, fiyat, mutfak }) { st.ek.push({ id, masa, ad, fiyat, zaman: z, ...(mutfak ? { bekle: 1 } : {}) }); dokun(st, masa); },
  /* kasadan girilenler mutfağa tek seferde gider */
  yolla(st, { id, z, masa }) {
    for (const s of st.siparis) if (s.masa === masa && s.bekle && !s.iptal) { s.no = sonNo(st, z); s.zaman = z; delete s.bekle; mutfaga(st, 'mutfak', s, z); }
    const y = st.ek.filter(e => e.masa === masa && e.bekle); if (!y.length) return; const n = new Map(); for (const e of y) { n.set(e.ad, (n.get(e.ad) || 0) + 1); delete e.bekle; e.yid = id; } const x = { id, no: sonNo(st, z), masa, isim: '', not: '', yan: [...n].map(([ad, adet]) => ({ ad, adet })), tutar: 0, zaman: z, durum: 0 }; st.siparis.push(x); mutfaga(st, 'mutfak', x, z);
  },
  iptal(st, { id, z }) {
    const n = id.slice(1); if (id[0] === 's') { const s = st.siparis.find(x => x.id === n); if (!s || s.iptal) return; dokun(st, s.masa); s.iptal = z; iptalYaz(st, id, z, s.masa, tarifAd(s.secim), s.tutar); if (s.yan?.length) { const y = { ...s, id: kimlik(), secim: undefined, tutar: 0 }; delete y.iptal; delete y.puan; st.siparis.push(y); for (const e of st.ek) if (e.yid === s.id) e.yid = y.id; delete s.yan; } if (!s.bekle && s.durum < 3) mutfaga(st, 'iptal', s, z); return { s: { ...s } }; }
    const e = st.ek.find(x => x.id === n); if (!e) return; st.ek = st.ek.filter(x => x !== e); dokun(st, e.masa); if (!e.bekle) iptalYaz(st, id, z, e.masa, e.ad, e.fiyat); const s = e.yid && st.siparis.find(x => x.id === e.yid); if (s?.yan && s.durum < 3) { const y = s.yan.find(x => x.ad === e.ad); if (y && !--y.adet) s.yan = s.yan.filter(x => x !== y); if (!s.yan.length) { if (s.secim) delete s.yan; else s.iptal = z; } mutfaga(st, 'iptal', { ...s, secim: undefined, yan: [{ ad: e.ad, adet: 1 }] }, z); } return { e };
  },
  geriAl(st, { z, s, e }) { const i = s ? 's' + s.id : 'e' + e?.id; st.iptaller = (st.iptaller || []).filter(x => x.id !== i); if (s) { const x = st.siparis.find(i => i.id === s.id); if (x) { delete x.iptal; if (!x.bekle && x.durum < 3) mutfaga(st, 'mutfak', x, z); } } if (e) { const { yid, ...y } = e; st.ek.push(yid ? { ...y, bekle: 1 } : y); } },
  masa(st, { m, d }) { st.masa[m] = { kisi: 1, ind: { tur: 'y', v: 0 }, ...st.masa[m], ...d }; },
  tasi(st, { a, b }) { if (a === b) return; for (const x of [...st.siparis, ...st.ek]) if (x.masa === a && !x.hesap) x.masa = b; if (st.masa[a] && !st.masa[b]) st.masa[b] = { ...st.masa[a], yazildi: 0 }; else dokun(st, b); delete st.masa[a]; },
  kapat(st, { id, z, masa, alinan, kart, beklenen, yaz }) {
    OP.yolla(st, { id: kimlik(), z, masa }); const d = masaD(st, masa), a = ayarTam(st.ayar); if (!d.dolu) dur('Bu masa zaten kapanmış.'); if (beklenen !== d.h.toplam) dur('Adisyon az önce değişti, yeni toplama bak.'); alinan = Math.max(0, yuv(alinan)); kart = Math.max(0, yuv(kart)); const ustu = yuv(alinan + kart - d.h.toplam); if (kart > d.h.toplam || ustu < 0) dur('Ödeme toplamı tutmuyor.');
    const b = { id, no: Math.max(st.hesapNo || 0, ...st.hesap.map(h => h.no)) + 1, masa, zaman: z, kalem: d.kalem.map(({ ad, alt, adet, tutar }) => ({ ad, alt, adet, tutar })), ...d.h, kdv: +a.kdv || 0, nakit: yuv(alinan - ustu), kart, ustu, kisi: d.kisi, sip: d.sip.map(s => s.id), ek: d.ek };
    st.hesap.push(b); st.hesapNo = b.no; const v = new Set(b.sip); for (const s of st.siparis) if (v.has(s.id)) { s.hesap = id; if (s.durum === 2) s.durum = 3; } st.ek = st.ek.filter(e => e.masa !== masa); delete st.masa[masa];
    if (a.yk && (yaz || (b.nakit && a.cekmece))) yazIs(st, { rol: 'kasa', tur: yaz ? 'fis' : 'cekmece', veri: b, cekmece: !!(b.nakit && a.cekmece) }, z); return b;
  },
  geriAc(st, { id, z }) { const b = st.hesap.find(x => x.id === id); if (!b || !acilir(st, b, z)) dur('Bu hesap artık geri açılamaz.'); st.hesap = st.hesap.filter(x => x !== b); (st.silinen ??= []).push(id); for (const s of st.siparis) if (s.hesap === id) delete s.hesap; st.ek.push(...b.ek); st.masa[b.masa] = { kisi: b.kisi, ind: { tur: 't', v: b.ind } }; return b.masa; },
  menu(st, { fiyat, tukendi }) { const m = menuTam(st.menu); if (fiyat) m.fiyat = { ...m.fiyat, ...fiyat }; if (tukendi) { const [id, v] = tukendi; m.tukendi = m.tukendi.filter(x => x !== id); if (v) m.tukendi.push(id); } st.menu = m; },
  ayar(st, { d }) { st.ayar = { ...st.ayar, ...d }; },
  yazdir(st, { z, is }) { yazIs(st, is, z); }, isSil(st, { id }) { if (st.is) st.is = st.is.filter(x => x.id !== id); }, isTekrar(st, { id }) { const x = st.is?.find(i => i.id === id); if (x) { delete x.hata; delete x.alindi; } },
  ornek(st, { sip, ek }) { st.siparis.push(...sip); st.ek.push(...ek); }, temizle(st) { st.siparis = []; st.ek = []; st.masa = {}; if (!st.is) { st.hesap = []; st.iptaller = []; } else st.is = []; },
};
const acilir = (st, b, z) => z - b.zaman < 432e5 && b.sip.every(i => st.siparis.some(s => s.id === i));

/* ---------- uzaktan sipariş kilidi: kilit = { lat, lng, m }. Kasa programında gerek yok, orada masa kodu ve dükkânın ağı korur. ---------- */
const metre = (a, b) => { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2; return 12742e3 * Math.asin(Math.sqrt(x)); };
const neredeyim = () => new Promise((ok, no) => { const h = () => no(Object.assign(new Error('Konum alınamadı. Tarayıcıdan konum izni verip yeniden dene.'), { bizim: true })); if (!navigator.geolocation) return h(); navigator.geolocation.getCurrentPosition(p => ok({ lat: p.coords.latitude, lng: p.coords.longitude, hata: Math.round(p.coords.accuracy) }), h, { enableHighAccuracy: true, timeout: 9000, maximumAge: 6e4 }); });
const iceride = (k, y) => metre(k, y) - Math.min(y.hata || 0, 100) <= k.m;

/* ---------- depo: örnek sitede tarayıcıda, kasa programında bilgisayardaki dosyada durur ---------- */
const SUNUCU = !!self.ISTIF_SUNUCU, KASA = SUNUCU && /yonetim|mutfak/.test(self.location?.pathname || ''), ANAHTAR = ['siparis', 'ek', 'masa', 'hesap', 'menu', 'ayar', 'iptaller'];
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem('istif:' + k)) ?? v; } catch { return v; } };
let kanal = null, ST = { siparis: [], ek: [], hesap: [], masa: {}, menu: {}, ayar: {} }, dinleyen = [], imza = ''; try { if (!SUNUCU && self.document) kanal = new BroadcastChannel('istif'); } catch {}
const yerel = () => ({ siparis: oku('siparis', []).filter(x => Date.now() - x.zaman < 864e5), ek: oku('ek', []), masa: oku('masa', {}), hesap: oku('hesap', []), menu: oku('menu', {}), ayar: oku('ayar', {}), iptaller: oku('iptaller', []) }), st = () => SUNUCU ? ST : yerel();
function kaydet(s) { try { for (const k of ANAHTAR) localStorage.setItem('istif:' + k, JSON.stringify(k === 'hesap' ? s.hesap.slice(-3000) : s[k])); } catch { dur('Kaydedilemedi, tarayıcının yeri dolmuş.'); } kanal?.postMessage(1); }
const iste = async (yol, g) => { let y; try { y = await fetch(yol, g === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(g) }); } catch { dur('Kasa programına ulaşılamadı. Wi-Fi bağlantısına bak.'); } if (y.status === 401) { location.href = 'giris.html'; dur('Giriş gerekli.'); } const j = await y.json().catch(() => ({})); if (!y.ok) dur(j.hata || 'İşlem yapılamadı.'); return j; };
const haber = () => dinleyen.forEach(f => f()), tazele = async () => { try { if (KASA) ST = await iste('/api/durum'); else { const b = ST.siparis.map(s => s.id).join(','); ST = await iste('/api/musteri?s=' + b); } } catch {} haber(); };
const D = {
  st, SUNUCU, KASA, liste: () => st().siparis, ek: () => st().ek, hesap: () => st().hesap, masa: () => st().masa, menu: () => menuTam(st().menu), ayar: () => ayarTam(st().ayar), hata: () => {},
  /* hemen ekranda uygular, sonra kaydeder */
  yap(op, v = {}) { v = { id: kimlik(), ...v, z: Date.now() }; if (!SUNUCU) { const s = yerel(), c = OP[op](s, v); kaydet(s); return c; } const y = structuredClone({ ...ST, is: undefined }), c = OP[op](y, v); ST = { ...y, is: ST.is }; iste('/api/is', { op, v }).catch(e => { D.hata(e.message); tazele(); }); return c; },
  /* para işlerinde önce kaydeder, sonra ekrana yazar */
  async yapBekle(op, v = {}) { v = { id: kimlik(), ...v, z: Date.now() }; if (!SUNUCU) return D.yap(op, v); const c = await iste('/api/is', { op, v }); await tazele(); return c.c; },
  async gonder(s) { if (D.ayar().kapali) dur('Şu an telefondan sipariş alınmıyor, garsona seslen.'); if (!SUNUCU && D.ayar().kilit) { let y; try { y = await neredeyim(); } catch { dur('Sipariş için dükkânda olman gerekiyor. Konum iznini aç ya da garsona seslen.'); } if (!iceride(D.ayar().kilit, y)) dur('Dükkândan uzaktasın. Sipariş yalnız masadan verilir.'); } s.k = new URLSearchParams(location.search).get('k') || ''; if (!SUNUCU) return D.yap('siparis', s); const x = await iste('/api/siparis', s); ST.siparis.push(x); try { sessionStorage.setItem('istif:benim', x.id); } catch {} return x; },
  puan(id, puan) { if (!SUNUCU) return D.yap('puan', { id, puan }); const s = ST.siparis.find(x => x.id === id); if (s) s.puan = puan; iste('/api/puan', { id, puan }).catch(() => {}); },
  gun: async g => SUNUCU ? (await iste('/api/gun?g=' + g)).hesap : st().hesap.filter(h => gunu(h.zaman) === g), ay: async a => SUNUCU ? (await iste('/api/ay?a=' + a)).hesap : st().hesap.filter(h => gunu(h.zaman).startsWith(a)), iste, tazele,
  dinle(f) {
    dinleyen.push(f); if (KASA) { const o = new EventSource('/api/olay'); o.onmessage = e => { ST = JSON.parse(e.data); D.hata(''); haber(); }; o.onerror = () => { D.hata('Kasa programıyla bağlantı koptu, yeniden deneniyor.'); if (o.readyState === 2) setTimeout(() => location.reload(), 3000); }; return; }
    if (SUNUCU) { const b = (() => { try { return sessionStorage.getItem('istif:benim'); } catch {} })(); if (b) ST.siparis = [{ id: b, durum: 0 }]; tazele(); setInterval(tazele, 4000); return; }
    const b = () => { const y = ANAHTAR.map(k => localStorage.getItem('istif:' + k)).join('|'); if (y !== imza) { imza = y; f(); } }; kanal?.addEventListener('message', b); addEventListener('storage', b); setInterval(b, 1200); b();
  },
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
const golge = self.document && (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.scale(1, .5); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(38,12,4,1)'); g.addColorStop(.62, 'rgba(38,12,4,.86)'); g.addColorStop(1, 'rgba(38,12,4,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; })();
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
const masaAdres = n => { if (!/^https?:/.test(location.protocol)) return `İSTİF masa ${n}`; const k = SUNUCU && (ST.kod?.[n] || new URLSearchParams(location.search).get('k')); return new URL(`index.html?masa=${n}${k ? '&k=' + k : ''}`, ST.adres || location.href).href; };
return { M, S, T, AL, SEV, TABAN, bul, sec, katlar, toplam, fiyatOf, para, D, OP, yuv, gunu, fark, kalemler, hesapla, masaD, acilir, ayarTam, menuTam, tarifAd, resim, hazir, kat, golge, ciz, qr, masaAdres, neredeyim, iceride };
})();
