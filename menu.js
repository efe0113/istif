(() => {
'use strict';
const { M, S, T, AL, SEV, TABAN, bul, sec, katlar, toplam, fiyatOf, para, D, resim, hazir, kat, golge, qr, masaAdres } = IS;
const $ = s => document.querySelector(s), g = document.body, AZ = matchMedia('(prefers-reduced-motion:reduce)').matches, kis = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const q = new URLSearchParams(location.search), MASA = (q.get('masa') || '7').replace(/\D/g, '').slice(0, 3) || '7', BAK = q.has('bak'); // ?bak: evden gezilen menü, sipariş verilmez
let Z = sec(T[0]), menu = D.menu(), sekme = 0, L = [], vw, vh, dar, siparisim = null, giris = 0, YAN = {}; if (D.SUNUCU) try { siparisim = sessionStorage.getItem('istif:benim'); } catch {}
const Y = { masa: 'Masa ' + MASA, okut: 'Kodu okut', ac: 'Yukarı çek, aç', kapat: 'Kapat', mal: 'Malzeme', sos: 'Sos', malnot: 'Dokun ya da burgerin üstüne sürükle.', sosnot: 'Basılı tut, sosu sık.', top: 'Toplam', ver: 'Siparişi ver', cikar: 'çıkar', geri: 'geri koy', bitti: 'Bugün bitti', fis: 'Masa ' + MASA + ' için', yok: 'yok', lad: 'Adın (istersen)', lnot: 'Mutfağa not', gonder: 'Mutfağa gönder', vaz: 'Düzenlemeye dön', ornek: D.SUNUCU ? 'Siparişin masana yazılır, hesabı kasada ödersin.' : 'Tasarım örneği, fiyatlar örnek. Gerçek sipariş oluşmaz.', al: 'Alerjen: ', adim: ['Mutfağa düştü', 'Hazırlanıyor', 'Hazır', 'Masana geldi'], bas: ['mutfakta', 'ızgarada', 'yola çıktı', 'afiyet olsun'], mutfak: 'Mutfak ekranını aç', yeni: 'Yeni sipariş', no: n => n + ' numara', tes: 'Teşekkürler, işletmeye ilettik.', cikti: 'çıkarıldı', ekle: 'eklendi' };
const t = k => Y[k], ad = id => bul(id).tr;
const duyur = m => { $('#duyuru').textContent = m; };

/* ---------- sahne ---------- */
const cv = $('#sahne'), x = cv.getContext('2d'); let P = 1, Q = 1, yavas = 0, ort = 16, cw, ch, cx, taban, W, W0, W1, acik = 0, ha = 0, hedefA = 0, elA = null, egim = 0, hegim = 0, sallan = 0;
const B = new Map(); // anahtar -> { y, vy, x, vx, r, vr, o, l, giden }
let uyan = 0, son = 0, donuyor = false, soguk = 0;
const dur = () => performance.now(), kos = (ms = 1200) => { uyan = Math.max(uyan, dur() + ms); if (!donuyor) { donuyor = true; son = dur(); requestAnimationFrame(kare); } };
function olc() {
  vw = innerWidth; vh = document.documentElement.clientHeight; if (g.clientHeight) vh = g.clientHeight; dar = vw <= 820 || vw < vh; P = Q = Math.min(devicePixelRatio || 1, 2);
  if (dar) { W0 = Math.min(vw * .74, vh * .37); taban = Math.min(vh * .705, vh - 212); } else { W0 = Math.min(vw * .3, vh * .6); taban = vh * .81; }
  cw = dar ? vw : Math.min(vw * .66, W0 * 2.4); ch = vh; cx = cw / 2; cv.width = cw * P; cv.height = ch * P; cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.style.left = (vw - cw) / 2 + 'px'; cv.style.top = 0;
  kartYap(); isimCiz(); onYap(); kos(400);
}
/* açıkken katlar ekrana sığsın */
const duzen = () => { const n = L.length, tav = dar ? 74 : 86, tb = dar ? vh - 292 : vh * .85, yer = tb - tav; let w = dar ? Math.min(vw * .45, W0) : W0 * .92, kal = L.reduce((a, l) => a + l.t, 0) + .62, b = (yer - kal * w) / (n - 1); if (b < w * .12) { w = yer / (kal + .12 * (n - 1)); b = w * .12; } return { w, bos: Math.min(b, w * .27), tb, cx: dar ? vw * .285 : cw / 2 }; };
function kare(z) {
  if (z - son < 200) ort += (z - son - ort) * .12; if (ort > 20 && yavas < 2) { yavas++; ort = 16; } else if (ort < 17 && yavas && !--kare.s) { yavas--; kare.s = 400; }
  netlik(P * [1, .7, .5][yavas]);
  const dt = Math.min(34, z - son); son = z; const n = Math.max(1, Math.round(dt / 8)), h = dt / n / 1000, d = duzen();
  // aç / kapat yayı
  for (let i = 0; i < n; i++) { if (elA !== null) { ha = 0; acik += (elA - acik) * .3; } else { ha += ((hedefA - acik) * 150 - ha * 17) * h; acik += ha * h; } }
  egim += (hegim - egim) * Math.min(1, dt / 160);
  const a = acik, ak = kis(a); W = W0 + (d.w - W0) * ak; const ty = taban + (d.tb - taban) * ak, X0 = (dar ? vw / 2 : cw / 2) + (d.cx - (dar ? vw / 2 : cw / 2)) * ak; sahne = { ty, X0, bos: d.bos * a };
  let yy = 0, i = 0; const acl = z < soguk ? W * .5 : 0; let gec = false;
  for (const l of L) { const b = B.get(l.k); b.hy = yy + (i ? d.bos * a * i : 0) + (gec && !b.yeni ? acl : 0); if (b.yeni && z > b.yeni) b.yeni = 0; if (b.yeni) { gec = true; } yy += l.t * W; i++; }
  let oyn = Math.abs(hedefA - acik) + Math.abs(ha) * .1;
  for (const [k, b] of B) {
    if (b.giden) { b.x += b.vx * dt / 1000; b.y += b.vy * dt / 1000; b.vy -= 2600 * dt / 1000; b.r += b.vr * dt / 1000; b.o -= dt / 420; if (b.o <= 0) B.delete(k); oyn = 1; continue; }
    if (b.bek > z) { oyn = 1; continue; }
    const sert = 320 - Math.min(150, b.i * 14), son2 = 21 - Math.min(7, b.i * .5);
    for (let j = 0; j < n; j++) { if (tut?.b === b) { b.x += (tut.dx - b.x) * .4; b.y += (tut.dy + b.hy - b.y) * .4; b.r += (tut.dx * .0011 - b.r) * .3; b.vx = b.vy = 0; } else { b.vy += ((b.hy - b.y) * sert - b.vy * son2) * h; b.y += b.vy * h; b.vx += (-b.x * 240 - b.vx * 20) * h; b.x += b.vx * h; b.vr += (-b.r * 200 - b.vr * 14) * h; b.r += b.vr * h; if (ak < .02 && b.y < b.hy - W * .02) { b.y = b.hy - W * .02; b.vy *= -.25; } } }
    oyn += Math.abs(b.hy - b.y) + Math.abs(b.vy) * .02 + Math.abs(b.x) + Math.abs(b.r) * 40;
  }
  ciz(z, a); etiket(); isimCiz(); if (sik) sikis(z);
  if (oyn > .4 || z < uyan || tut || elA !== null || giris === 1 || sik || Math.abs(hegim - egim) > .004) requestAnimationFrame(kare); else { donuyor = false; if (Q !== P) { netlik(P); ciz(z, acik); } }
}
kare.s = 400; let sahne = { ty: 0, X0: 0, bos: 0 }, tut = null, sik = null;
/* cihaz yetişemiyorsa hareket sırasında daha az nokta çizilir, durunca tam netlik döner */
function netlik(v) { if (v === Q) return; Q = v; cv.width = cw * Q; cv.height = ch * Q; }
const tamB = l => Math.round(W0 * P * l.g / 2) * 2;
/* bütün malzemeleri boş anda bir kez hazırla ki seçerken beklemesin */
function onYap() { const o = [...Object.keys(M).map(id => ({ id, g: M[id].g })), ...Object.keys(S).flatMap(id => [1, 2, 3, 4].map(v => ({ id, g: .66 + v * .075 })))], s = W0; (function a() { if (s !== W0) return; const l = o.shift(); if (l) { kat(l.id, tamB(l)); setTimeout(a, 12); } })(); }
function ciz(z, a) {
  x.setTransform(Q, 0, 0, Q, 0, 0); x.clearRect(0, 0, cw, ch); const { ty, X0 } = sahne, ak = kis(a);
  kartCiz(z, X0, ty); if (!L.length) return;
  // yer gölgesi
  if (giris !== 1 || z > kt0 + 1000) { x.globalAlpha = .55; x.drawImage(golge, X0 - W * .62, ty - W * .235, W * 1.24, W * .5); x.globalAlpha = 1; }
  let i = 0; const s = [...L.map(l => B.get(l.k)), ...[...B.values()].filter(b => b.giden)];
  for (const b of s) { const l = b.l; if (b.bek > z) continue; const w = Math.max(8, Math.round(W * l.g / 2) * 2), k0 = kat(l.id, tamB(l)); if (!k0) continue; const k = { c: k0.c, w, h: w * k0.h / k0.w }, e = k.h - l.t * W, yuk = b.y, par = egim * (yuk / W) * W * .13, X = X0 + b.x + par, Yb = ty - yuk;
    if (i && !b.giden) { const al = B.get(L[i - 1]?.k), bos = Math.max(0, b.y - (al ? al.y + L[i - 1].t * W : 0)), f = kis(bos / (W * .5)); x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .52 * (1 - f * .55) * b.o; const gy = Yb + bos + e * .06, gw = k.w * (1.06 - f * .12); x.drawImage(golge, X - gw / 2, gy - e * .46, gw, e * 1.02); x.restore(); }
    x.save(); x.globalAlpha = Math.max(0, b.o); x.translate(X, Yb + e / 2 - k.h / 2); if (b.r || egim) x.rotate(b.r + egim * .02 * ak); if (b.s !== 1) x.scale(b.s, b.s); x.drawImage(k.c, -k.w / 2, -k.h / 2, k.w, k.h); x.restore(); if (b.s < 1) b.s = Math.min(1, b.s + .06); i++; }
}

/* ---------- masadaki QR kartı: düzlemde durur, okutunca kareleri kalkar ---------- */
const QM = qr(masaAdres(MASA)), QN = QM.length, KD = .44, KA = -.32; let kart = null, kt0 = 0;
const duz = (X0, Y0, o) => { const c = Math.cos(KA), s = Math.sin(KA); return [c * o, s * KD * o, -s * o, c * KD * o, X0, Y0]; };
function kartYap() { kart = document.createElement('canvas'); const n = 640; kart.width = n; kart.height = n; const k = kart.getContext('2d'); k.fillStyle = '#fffdf6'; k.beginPath(); k.roundRect(0, 0, n, n, 26); k.fill(); const u = 500 / QN; k.fillStyle = '#2b0d12'; QM.forEach((r, i) => r.forEach((v, j) => { if (v) k.fillRect(70 + j * u, 44 + i * u, u + .5, u + .5); })); k.font = '800 58px Gab,sans-serif'; k.textAlign = 'center'; k.fillText(BAK ? 'İstif' : t('masa'), 320, 610); }
const kart0 = () => { const o = Math.min(vw * (dar ? .7 : .42), vh * .62); return { o, x: dar ? vw / 2 : cw / 2, y: vh * .5 }; };
function kartCiz(z, X0, ty) {
  const w1 = W0 * (dar ? 1.2 - .06 * kis(acik) : 1.34), k0 = kart0(), u = giris === 0 ? 0 : giris === 2 ? 1 : kis((z - kt0 - 120) / 900), e = u * u * (3 - 2 * u), o = (k0.o + (w1 * (1 + (W / W0 - 1)) - k0.o) * e) / 640, X = k0.x + (X0 - k0.x) * e, Yk = k0.y + (ty + W0 * .03 - k0.y) * e, m = duz(X, Yk, o);
  // kart gölgesi
  x.save(); x.transform(...duz(X + 6, Yk + 10 + 14 * (1 - e), o)); x.globalAlpha = .2; x.fillStyle = '#26100a'; x.beginPath(); x.roundRect(-320, -320, 640, 640, 26); x.fill(); x.restore();
  x.save(); x.transform(...m); x.drawImage(kart, -320, -320); if (giris === 1 && z < kt0 + 1500) { x.fillStyle = '#fffdf6'; x.fillRect(-252, -278, 504, 504); } x.restore();
  if (giris === 1 && z < kt0 + 1500) { const uu = 500 / QN, tt = (z - kt0) / 1000; x.fillStyle = '#2b0d12'; for (let i = 0; i < QN; i++) for (let j = 0; j < QN; j++) if (QM[i][j]) { const d = Math.hypot(i - QN / 2, j - QN / 2) / QN, p = kis((tt - d * .7) / .62), y = Math.sin(p * Math.PI) * W0 * (.42 - d * .3); x.setTransform(Q, 0, 0, Q, 0, 0); if (y > 1) { x.save(); x.transform(m[0], m[1], m[2], m[3], m[4], m[5]); x.globalAlpha = .13; x.fillRect(-250 + j * uu, -276 + i * uu, uu, uu); x.restore(); } x.transform(m[0], m[1], m[2], m[3], m[4], m[5] - y); x.fillRect(-250 + j * uu, -276 + i * uu, uu + .5, uu + .5); } x.setTransform(Q, 0, 0, Q, 0, 0); }
  if (giris === 0) { const p = AZ ? 1 : .5 + .5 * Math.sin(z / 420), f = 330 + 16 * p; x.save(); x.transform(...m); x.strokeStyle = getComputedStyle(g).getPropertyValue('--h'); x.lineWidth = 15; x.lineCap = 'round'; x.lineJoin = 'round'; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.moveTo(a * f, b * (f - 92)); x.lineTo(a * f, b * f); x.lineTo(a * (f - 92), b * f); x.stroke(); } x.restore(); }
}
function okut() {
  if (giris) return; giris = 1; g.classList.remove('giris'); g.classList.add('kuruluyor'); kt0 = dur(); yenile(); const t0 = kt0 + 900;
  acik = hedefA = AZ ? 0 : .48; ha = 0; L.forEach((l, i) => { const b = B.get(l.k); b.bek = AZ ? 0 : t0 + i * 95; b.y = 0; b.s = .45; b.vy = 1500; }); kos(4200);
  setTimeout(() => { hedefA = 0; }, AZ ? 0 : 900 + L.length * 95 + 260); setTimeout(() => { giris = 2; g.classList.remove('kuruluyor'); kos(); }, AZ ? 60 : 2450);
}

/* ---------- uzayan isim: harfler çizgi kalınlığını bozmadan uzar ---------- */
const isim = $('#isim'); let isimD = '';
function isimCiz() {
  const gen = dar ? vw - 36 : vw * .932, s = gen / 14, ust = dar ? 66 : 84, mh = giris === 0 ? .4 : 1, a = Math.max(-.12, acik), alt = dar ? vh * (.36 + .3 * a) : vh * (.7 + .19 * a), h = Math.max(s * 3.9, (alt - ust) * (giris === 1 ? kis((dur() - kt0 - 300) / 1100) * .9 + .1 : mh)), X = (vw - gen) / 2, y0 = alt - h, H = s / 2; let p = X; const R = [];
  const yt = y0 + H, ya = alt - H, yo = y0 + h * .5; const ii = () => { R.push(`M${p + H} ${y0}v${s}M${p + H} ${y0 + s * 1.38}V${alt}`); p += s * 1.6; };
  ii(); { const w = s * 3.2, a0 = p + H, b0 = p + w - H, r = Math.min((b0 - a0) / 2, (yo - yt) / 2); R.push(`M${b0} ${yt + r + s * .25}V${yt + r}A${r} ${r} 0 0 0 ${b0 - r} ${yt}H${a0 + r}A${r} ${r} 0 0 0 ${a0} ${yt + r}V${yo - r}A${r} ${r} 0 0 0 ${a0 + r} ${yo}H${b0 - r}A${r} ${r} 0 0 1 ${b0} ${yo + r}V${ya - r}A${r} ${r} 0 0 1 ${b0 - r} ${ya}H${a0 + r}A${r} ${r} 0 0 1 ${a0} ${ya - r}V${ya - r - s * .25}`); p += w + s * .6; }
  R.push(`M${p} ${yt}H${p + s * 3.4}M${p + s * 1.7} ${yt}V${alt}`); p += s * 4; ii(); R.push(`M${p + H} ${alt}V${yt}M${p} ${yt}H${p + s * 3}M${p + H} ${yo}H${p + s * 2.6}`);
  const d = R.join('').replace(/(\d+\.\d)\d+/g, '$1'); if (d !== isimD) { isimD = d; isim.innerHTML = `<path d="${d}" stroke-width="${s.toFixed(1)}"/>`; }
}

/* ---------- etiketler ---------- */
const etk = $('#etiketler'), ET = new Map();
function etiketKur() { const v = new Set(); for (const l of [...L].reverse()) { v.add(l.k); let e = ET.get(l.k); if (!e) { e = document.createElement('div'); e.className = 'et'; e.innerHTML = '<b></b>'; if (l.id === 'ekmek-ust') { const c = document.createElement('button'); c.type = 'button'; c.className = 'kapa'; c.textContent = t('kapat'); c.onclick = () => { acKapa(0); $('#ac').focus({ preventScroll: true }); }; e.append(c); } else if (!l.id.startsWith('ekmek')) { const c = document.createElement('button'); c.type = 'button'; c.textContent = '−'; c.onclick = () => cikar(l.k, 1); e.append(c); } ET.set(l.k, e); } etk.append(e); e.firstChild.textContent = ad(l.id) + (l.sos && !dar ? ', ' + SEV[l.v] : ''); const c = e.querySelector('button:not(.kapa)'); if (c) c.setAttribute('aria-label', `${ad(l.id)} ${t('cikar')}`); } for (const [k, e] of ET) if (!v.has(k)) { e.remove(); ET.delete(k); } etk.inert = hedefA < .5; }
function etiket() { if (acik < .15) return; const ol = (vw - cw) / 2, ara = dar ? 33 : 39; let on = 1e9; const lx = ol + sahne.X0 + W * .5; for (const l of L) { const b = B.get(l.k), e = ET.get(l.k); if (!e) continue; let y = sahne.ty - b.y - l.t * W * .5; if (l.id === 'ekmek-ust') y -= W * .1; y = Math.min(y, on - ara); on = y; const sx = b.x + egim * b.y * .13; e.style.transform = `translate(${(lx + sx * .4).toFixed(1)}px,${y.toFixed(1)}px)`; } etk.style.setProperty('--cz', (dar ? 14 : Math.max(26, W * .16)) + 'px'); }

/* ---------- seçim ---------- */
function yenile() {
  menu = D.menu(); L = katlar(Z); const v = new Set(L.map(l => l.k)); L.forEach((l, i) => { let b = B.get(l.k); if (!b || b.giden) { b = { x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, o: 1, s: 1, bek: 0 }; B.set(l.k, b); b.taze = true; } b.l = l; b.i = i; });
  for (const [k, b] of B) if (!v.has(k) && !b.giden) { if (b.at) { b.giden = true; } else { b.giden = true; b.vx = (Math.random() < .5 ? -1 : 1) * 700; b.vy = 500; b.vr = 3; } }
  for (const l of L) { const b = B.get(l.k); if (b.taze) { b.taze = false; if (giris === 2) { b.y = (sahne.ty + W * .3); b.vy = -900; b.yeni = dur() + 330; soguk = dur() + 330; } } }
  metin(); kos(1600);
}
function tarifSec(id) { if (Z.tarif === id && giris) return; const i = T.find(t => t.id === id); Z = sec(i); for (const k of Object.keys(Z.ek)) if (menu.tukendi.includes(k)) delete Z.ek[k]; for (const k of Object.keys(Z.sos)) if (menu.tukendi.includes(k)) Z.sos[k] = 0; g.dataset.t = id; $('[name=theme-color]').content = getComputedStyle(g).getPropertyValue('--z').trim(); if (giris === 2) { const h = [...B.values()].filter(b => !b.giden); h.forEach(b => { b.vy = 260 + b.i * 150; b.vr = (Math.random() - .5) * 2; }); } yenile(); }
function ekle(id, konum) { if (menu.tukendi.includes(id)) return; const m = M[id]; if (TABAN.kat.includes(id)) Z.cikan = Z.cikan.filter(x => x !== id); else { const n = Z.ek[id] || 0; if (n >= m.enCok) return; Z.ek[id] = n + 1; } yenile(); if (konum) { const l = L.filter(l => l.id === id).at(-1), b = B.get(l.k); b.x = konum.x - (vw - cw) / 2 - sahne.X0; b.y = sahne.ty - konum.y; b.vy = 0; b.yeni = 0; } duyur(ad(id) + ' ' + t('ekle')); titre(12); }
function cikar(k, yon) { const l = L.find(l => l.k === k); if (!l || l.id.startsWith('ekmek')) return; const b = B.get(k); b.at = true; b.vx = yon * Math.max(900, Math.abs(tut?.hx || 0) * 700); b.vy = 420; b.vr = yon * 3.4; const id = l.id; if (l.sos) Z.sos[id] = 0; else if (l.ek) { Z.ek[id]--; if (!Z.ek[id]) delete Z.ek[id]; if (k.endsWith('#0') && Z.ek[id]) { const o = B.get(id + '#1'); if (o) { B.delete(id + '#1'); B.set('x' + dur(), b); b.giden = true; B.set(k, o); } } } else Z.cikan.push(id); yenile(); duyur(ad(id) + ' ' + t('cikti')); titre(18); }
const titre = n => { try { navigator.vibrate?.(n); } catch {} };
const acKapa = v => { hedefA = v; g.classList.toggle('acik', v > .5); etk.inert = v < .5; rafYap(); acYer(); kos(2200); };
function acYer() { const b = $('#ac'); { b.style.left = vw / 2 + 'px'; const h = (L.reduce((a, l) => a + l.t, 0) + .3) * W0; b.style.top = taban - h - 16 + 'px'; } }

/* ---------- metinler ve raf ---------- */
function metin() {
  const m = { '#masano': BAK ? 'Menüye bakıyorsun' : t('masa'), '#okut': t('okut'), '#s0': t('mal'), '#s1': t('sos'), '#fiyatad': t('top'), '#siparis': BAK ? 'Siparişi masada verirsin' : D.ayar().kapali ? 'Şu an sipariş yok' : t('ver'), '#fisbas': t('fis'), '#lad': t('lad'), '#lnot': t('lnot'), '#gonder': t('gonder'), '#vazgec': t('vaz'), '#ornek': t('ornek'), '#mutfak': t('mutfak'), '#yeni': t('yeni') }; for (const k in m) { const e = $(k); if (e.textContent !== m[k]) e.textContent = m[k]; }
  $('#ac span').textContent = t('ac'); const r = T.find(i => i.id === Z.tarif); $('#ad').textContent = r.tr; $('#not').textContent = r.notr; $('#fiyat').textContent = para(toplam(Z, menu));
  const tr = $('#tarifler'); if (!tr.children.length) { for (const i of T) { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = i.id; b.textContent = i.tr; b.onclick = () => { tarifSec(i.id); acYer(); }; tr.append(b); } } for (const b of tr.children) b.setAttribute('aria-pressed', b.dataset.id === Z.tarif);
  etiketKur(); rafYap(); acYer();
}
let rafImza = '';
function rafYap() {
  const ids = sekme ? Object.keys(S) : [...Z.cikan, ...Object.keys(M).filter(i => M[i].fiyat !== undefined)], raf = $('#raf'), im = sekme + ids.join(); $('#rafnot').textContent = sekme ? t('sosnot') : t('malnot');
  if (im !== rafImza) { rafImza = im; const kay = raf.scrollLeft; raf.innerHTML = ''; for (const id of ids) { const b = document.createElement('button'); b.type = 'button'; b.className = 'mal'; b.dataset.id = id; b.innerHTML = `<img src="img/${bul(id).img || id}.webp" alt="" draggable="false"><span></span><small></small>`; raf.append(b); } raf.scrollLeft = kay; }
  for (const b of raf.children) { const id = b.dataset.id, tk = menu.tukendi.includes(id), n = sekme ? Z.sos[id] || 0 : Z.ek[id] || 0, taban = TABAN.kat.includes(id), f = fiyatOf(id, menu); b.disabled = tk; b.children[1].textContent = ad(id); b.children[2].textContent = tk ? t('bitti') : taban ? t('geri') : sekme && n ? SEV[n] : f ? '+' + para(f) : 'ücretsiz'; let i = b.querySelector('i'); if (n && !sekme) { if (!i) b.append(i = document.createElement('i')); i.textContent = n; } else if (sekme && n) { if (!i) b.append(i = document.createElement('i')); i.textContent = n; } else i?.remove(); }
}
/* raf: dokun = ekle, sürükle = üstüne bırak, sosta basılı tut = sık */
let sr = null; const rafE = $('#raf');
rafE.addEventListener('pointerdown', e => { const b = e.target.closest('.mal'); if (!b || b.disabled || e.button) return; sr = { b, id: b.dataset.id, x: e.clientX, y: e.clientY, pid: e.pointerId, fare: e.pointerType === 'mouse' }; if (sekme) { sik = { id: sr.id, t: dur(), v: Z.sos[sr.id] || 0, ilk: true }; kos(600); } });
addEventListener('pointermove', e => { if (!sr || e.pointerId !== sr.pid) return; const dx = e.clientX - sr.x, dy = e.clientY - sr.y; if (sekme) { if (Math.abs(dx) > 14 && !sr.fare) { sik = null; sr = null; } return; } if (!sr.u && (sr.fare ? Math.hypot(dx, dy) > 8 : dy < -14 && Math.abs(dy) > Math.abs(dx))) { const im = sr.b.firstChild.cloneNode(), w = W * bul(sr.id).g; im.className = 'ucan'; im.style.width = w + 'px'; im.style.height = 'auto'; document.body.append(im); sr.u = im; sr.w = w; } if (sr.u) { e.preventDefault(); sr.u.style.transform = `translate(${e.clientX - sr.w / 2}px,${e.clientY - sr.w * .36}px) scaleY(.74)`; } });
const rafBirak = e => { if (!sr || (e.pointerId !== undefined && e.pointerId !== sr.pid)) return; const s = sr; sr = null; if (sik) { if (sik.ilk) sosYap(sik.id, (sik.v % 4) + 1); sik = null; son1 = dur(); return; } if (s.u) { s.u.remove(); son1 = dur(); const m = (vw - cw) / 2 + sahne.X0; if (e.type === 'pointerup' && Math.abs(e.clientX - m) < W * .95 && e.clientY < sahne.ty + 60) ekle(s.id, { x: e.clientX, y: e.clientY }); } };
let son1 = 0; addEventListener('pointerup', rafBirak); addEventListener('pointercancel', rafBirak);
rafE.addEventListener('click', e => { const b = e.target.closest('.mal'); if (!b || b.disabled) return; if (dur() - son1 < 350 && e.detail) return; if (sekme) sosYap(b.dataset.id, ((Z.sos[b.dataset.id] || 0) + 1) % 5); else ekle(b.dataset.id); });
rafE.addEventListener('contextmenu', e => e.preventDefault());
rafE.addEventListener('touchmove', e => { if (sr?.u) e.preventDefault(); }, { passive: false });
function sosYap(id, v) { Z.sos[id] = v; const vardi = L.some(l => l.k === id); yenile(); if (vardi && v) { const b = B.get(id); b.s = .93; } titre(8); duyur(`${ad(id)} ${SEV[v] || t('yok')}`); }
function sikis(z) { const s = kis(Math.floor((z - sik.t) / 380), 0, 4); if (s >= 1) { const v = Math.min(4, (sik.v >= 4 ? 0 : sik.v) + s); sik.ilk = false; if (v !== Z.sos[sik.id]) sosYap(sik.id, v); } }

/* ---------- burgeri elle tutma ---------- */
const bulKat = (X, Yy) => { for (let i = L.length - 1; i >= 0; i--) { const l = L[i], b = B.get(l.k), k0 = kat(l.id, tamB(l)), kw = W * l.g; if (!k0) continue; const k = { w: kw, h: kw * k0.h / k0.w }, e = k.h - l.t * W, mx = sahne.X0 + b.x + egim * b.y * .13, my = sahne.ty - b.y + e / 2 - k.h / 2; if (((X - mx) / (k.w * .5)) ** 2 + ((Yy - my) / (k.h * .5)) ** 2 < 1.02) return l; } return null; };
let cek = null;
cv.addEventListener('pointerdown', e => { if (giris === 0) return okut(); if (giris !== 2 || g.classList.contains('gitti')) return; const r = cv.getBoundingClientRect(), X = e.clientX - r.left, Yy = e.clientY - r.top, l = bulKat(X, Yy); if (!l) return; cv.setPointerCapture(e.pointerId); cek = { l, x: e.clientX, y: e.clientY, a: acik, tur: null, hx: 0, sx: e.clientX, st: e.timeStamp }; if (acik > .5 && !l.id.startsWith('ekmek')) { tut = { b: B.get(l.k), dx: 0, dy: 0, hx: 0 }; cek.tur = 'kat'; } g.classList.add('tutuyor'); kos(); });
cv.addEventListener('pointermove', e => { if (!cek) { if (e.pointerType === 'mouse' && giris === 2) { const r = cv.getBoundingClientRect(), l = bulKat(e.clientX - r.left, e.clientY - r.top); cv.style.cursor = l ? 'grab' : ''; } return; } const dx = e.clientX - cek.x, dy = e.clientY - cek.y; if (tut) { tut.hx = (e.clientX - cek.sx) / Math.max(1, e.timeStamp - cek.st); cek.sx = e.clientX; cek.st = e.timeStamp; tut.dx = dx; tut.dy = -dy; } else { const d = duzen(), yol = d.bos * (L.length - 1); elA = kis(cek.a - dy / Math.max(140, yol * .8), -.06, 1.16); if (elA > 1) elA = 1 + (elA - 1) * .4; g.classList.toggle('acik', elA > .55); } kos(); });
const cvBirak = e => { if (!cek) return; const c = cek; cek = null; g.classList.remove('tutuyor'); if (tut) { const b = tut, l = c.l; if (Math.abs(b.dx) > W * .52 || Math.abs(b.hx) > .9 && Math.abs(b.dx) > 30) cikar(l.k, Math.sign(b.dx)); tut = null; } else { const v = elA; elA = null; if (v === null) { if (acik < .5) acKapa(1); } else acKapa((c.a < .5 ? v > .25 : v > .75) ? 1 : 0); } kos(); };
cv.addEventListener('pointerup', cvBirak); cv.addEventListener('pointercancel', cvBirak);
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || AZ) return; hegim = (e.clientX / vw - .5) * 2 * .55; if (giris) kos(200); });
addEventListener('wheel', e => { if (giris !== 2 || g.classList.contains('gitti') || $('#fis').open || e.target.closest('#raf')) return; if (e.deltaY < -4 && hedefA < .5) acKapa(1); else if (e.deltaY > 4 && hedefA > .5) acKapa(0); }, { passive: true });
$('#ac').onclick = () => { acKapa(1); etk.querySelector('.kapa')?.focus({ preventScroll: true }); }; $('#okut').onclick = okut;
[0, 1].forEach(i => { $('#s' + i).onclick = () => { sekme = i; $('#s0').setAttribute('aria-selected', !i); $('#s1').setAttribute('aria-selected', !!i); $('#raf').scrollLeft = 0; rafYap(); }; });

/* ---------- sipariş ---------- */
function fisYap() { const u = $('#fisliste'), r = T.find(i => i.id === Z.tarif), s = [[r.tr, para(menu.fiyat.taban ?? TABAN.fiyat)]]; u.innerHTML = ''; const li = (a, b, c) => { const e = document.createElement('li'); if (c) e.className = c; const p = document.createElement('span'), o = document.createElement('span'); p.textContent = a; o.textContent = b; e.append(p, o); u.append(e); }; s.forEach(i => li(...i)); Z.cikan.forEach(i => li(ad(i), t('yok'), 'yok')); for (const [i, n] of Object.entries(Z.ek)) li((n > 1 ? n + ' ' : '') + ad(i), '+' + para(n * fiyatOf(i, menu))); for (const [i, v] of Object.entries(Z.sos)) if (v) li(`${ad(i)}, ${SEV[v]}`, fiyatOf(i, menu) ? '+' + para(fiyatOf(i, menu)) : ''); const U = D.ayar().urun; let yt = 0; for (const x of U) { const n = YAN[x.ad]; if (!n) continue; yt += n * x.fiyat; li(n + ' ' + x.ad, para(n * x.fiyat), 'yan'); const e = document.createElement('button'); e.type = 'button'; e.textContent = '-'; e.setAttribute('aria-label', x.ad + ' azalt'); e.onclick = () => { YAN[x.ad]--; fisYap(); }; u.lastChild.prepend(e); } li(t('top'), para(IS.yuv(toplam(Z, menu) + yt)), 'top');
  $('#yanina').hidden = !U.length; $('#yansec').replaceChildren(...U.map(x => { const e = document.createElement('button'), f = document.createElement('small'); e.type = 'button'; e.textContent = x.ad; f.textContent = para(x.fiyat); e.append(f); e.onclick = () => { YAN[x.ad] = Math.min(10, (YAN[x.ad] || 0) + 1); fisYap(); duyur(x.ad + ' ' + t('ekle')); }; return e; })); const a = [...new Set(L.flatMap(l => bul(l.id).al))]; $('#fisal').textContent = t('al') + a.map(k => AL[k]).join(', '); }
$('#siparis').onclick = () => { if (BAK || D.ayar().kapali) return;  fisYap(); $('#fis').showModal(); $('#gonder').focus(); };
$('#fis').addEventListener('click', e => { if (e.target === $('#fis')) $('#fis').close(); });
$('#form').addEventListener('submit', async e => { if (e.submitter?.value === 'kapat') return; let x; $('#ornek').textContent = t('ornek'); try { x = await D.gonder({ masa: MASA, isim: $('#isimg').value.trim(), not: $('#notg').value.trim(), secim: Z, ekler: Object.entries(YAN).map(([ad, adet]) => ({ ad, adet })) }); } catch (h) { $('#fis').showModal(); $('#ornek').textContent = h.message; duyur(h.message); return; } siparisim = x.id; YAN = {}; $('#isimg').value = $('#notg').value = ''; acKapa(0); g.classList.add('gitti'); [...B.values()].forEach(b => { if (!b.giden) { b.vy = 500 + b.i * 190; } }); takip(); kos(2500); });
let onceki = -1;
const $$a = document.querySelectorAll('#takip a');
function takip() { const s = siparisim && D.liste().find(i => i.id === siparisim && i.no); $('#takip').hidden = !s; $$a.forEach(a => { a.hidden = D.SUNUCU; }); if (!s) { onceki = -1; return; } if (s.iptal) { $('#takipbas').textContent = s.no + ' numara iptal edildi, garsona sor.'; $('#adimlar').innerHTML = ''; $('#puan').hidden = true; return; } $('#takipbas').textContent = s.no + ' numara: ' + t('bas')[s.durum].toLocaleLowerCase('tr').replace('.', ''); const o = $('#adimlar'); o.innerHTML = ''; t('adim').forEach((a, i) => { const e = document.createElement('li'); e.textContent = a; if (i <= s.durum) e.className = 'ol'; if (i === s.durum) e.setAttribute('aria-current', 'step'); o.append(e); }); if (s.durum !== onceki) { if (onceki >= 0 && s.durum > onceki) { [...B.values()].forEach(b => { b.vy = 200 + b.i * 120; }); titre(60); kos(1500); } onceki = s.durum; } const p = $('#puan'); p.hidden = s.durum < 3; if (s.durum === 3) { p.innerHTML = ''; if (s.puan) p.textContent = t('tes'); else for (let i = 1; i < 6; i++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '★'; b.setAttribute('aria-label', `${i} / 5`); b.onmouseenter = () => [...p.children].forEach((c, j) => c.classList.toggle('dol', j < i)); b.onclick = () => { D.puan(s.id, i); takip(); }; p.append(b); } } }
$('#yeni').onclick = () => { siparisim = null; g.classList.remove('gitti'); Z = sec(T.find(i => i.id === Z.tarif)); takip(); yenile(); };
D.dinle(() => { $('#siparis').disabled = BAK || !!D.ayar().kapali; if (giris === 2 || D.ayar().kapali) metin(); const e = JSON.stringify(menu); menu = D.menu(); if (JSON.stringify(menu) !== e) { for (const i of menu.tukendi) { delete Z.ek[i]; if (Z.sos[i]) Z.sos[i] = 0; } if (giris === 2) yenile(); else metin(); } takip(); });

$('#fis').addEventListener('close', () => kos(300));
Z = sec(T[0]); L = katlar(Z); metin(); L = []; addEventListener('resize', () => { olc(); acYer(); });
Promise.all([...['İşğ', 'Masa'].map(y => document.fonts.load('800 20px Gab', y).catch(() => {})), hazir([...Object.keys(M), ...Object.keys(S)])]).then(() => { olc(); window.__ok = 1; if (AZ) okut(); else { const n = () => { if (giris === 0) { kos(300); setTimeout(n, 250); } }; n(); setTimeout(() => okut(), BAK ? 500 : 2600); } });
window.__i = { get Z() { return Z; }, get L() { return L; }, B, okut, acKapa, get acik() { return acik; }, get sahne() { return { ...sahne, W, ol: (vw - cw) / 2 }; } };
})();
