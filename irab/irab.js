/* İ'râbmatik (KURAL §5.7): başka bir hocanın İ'râbmatik'i, sitenin görünümüyle. Ders yoluna ve ders yüzdesine girmez; kaydı ayrıdır (ha-irab).
   Ekranlar ve sıraları hocanınki gibidir: #irab ana, #sec "Cümle nereden gelsin?", #tam cümlenin tam i'râbı, #alis alıştırmalar, #calis alıştırma turu. Veri: k<kitap>.js (irab/aktar.py), adlar: tanim.js, ipuçları: ipucu.js */
(() => {
const T = IRTAN, IP = IRIPUCU, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const kar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const AR = (t, c = '') => `<span class="ar ${c}" lang="ar">${esc(t)}</span>`;
const arMix = s => esc(s).replace(/([؀-؋؍-ۿ](?:[؀-؋؍-ۿ]| (?=[؀-؋؍-ۿ]))*)/g, '<span class="ar">$1</span>');
const SAT = s => String(s).replace(/([.!?])\s+/g, '$1\n').split('\n').map(x => `<span>${arMix(x)}</span>`).join('');
const say = n => n.toLocaleString('tr');

/* ---------- veri */
const KITAPLAR = window.IRABK, X = {};   /* {kitap: dosya sürümü} */
const iz = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
function kur(b) {
  if (X[b]) return X[b];
  const D = IRAB[b], x = X[b] = {b, d: D.d, ds: D.ds, bul: {}, konum: new Set()};
  x.c = D.c.map(([c, a, y1, y2, ct, kn, s, W, n]) => {
    const o = {b, c, a, y: [y1, y2], ct, kn: kn.slice(), s, n, id: b + '-' + iz(c)};
    o.w = W.map(w => w.map((p, i) => { const q = Object.assign({}, D.l[p[1]], {w: p[0], gz: p[0][0] === '(', son: i === w.length - 1}); if (p.length > 2) { q.mi = p[2]; q.mj = p[3]; } if (q.k) x.konum.add(q.k); return q; }));
    o.w.forEach(w => w.forEach(p => { if (p.mi !== undefined) p.m = duz(o.w[p.mi][p.mj].w); }));
    o.yz = c.split(' '); x.bul[o.id] = o; return o;
  });
  return x;
}
const duz = w => w.replace(/ـ/g, ''), sesiz = w => w.replace(/[\u064b-\u0652\u0670ـ.؟!،]/g, '');
const kelime = (c, i) => duz(c.w[i].filter(p => !p.gz).map(p => p.w).join(''));
const nokta = c => c.c.slice(-1);
const konular = p => T.konu.reduce((r, k, i) => { if (k[5] && k[5](p)) r.push(i); return r; }, []);
/* i'râb satırı: [metin, hangi sorudan sonra yazılır] (İ'râbmatik'teki parcalar) */
function parcalar(p) {
  const C = T.cesit[p.t][p.c], ces = [C[0] + (p.mechul ? ' مَبْنِيٌّ لِلْمَجْهُولِ' : ''), p.gz ? '' : 'c'], B = p.b && ['مَبْنِيٌّ' + ' عَلَى ' + T.bina[p.b][0], 'b'], al = p.a && [T.alamet[p.a][1], 'a'];
  if (p.t === 2) return [ces, B];
  if (p.t === 1) return p.b ? [ces, B] : [ces, [T.grup[p.g][0], 'g'], al];
  const k = T.konum[p.k], bag = p.m ? [[k[7] + ' «' + p.m + '»', 'm']] : [], bas = p.c === 'اسم ظاهر' && !p.b ? [] : [ces];
  if (p.b || p.gz) return [...bas, ...(p.b ? [B] : []), ['فِي مَحَلِّ ' + (p.k === 'اسم مجرور' ? 'جَرٍّ' : T.grup[p.g][2]), 'g'], [p.k === 'اسم مجرور' ? 'بِحَرْفِ الْجَرِّ' : k[1], 'k'], ...bag];
  return [...bas, [k[0], 'k'], ...bag, ...(p.k === 'اسم مجرور' ? [] : [[T.grup[p.g][p.k === 'صفة' || p.k === 'حال' ? 1 : 0], 'g']]), al];
}
const metin = p => parcalar(p).map(x => x[0]).join(' ').replace('لِـ «', 'لِـ«');

/* ---------- kayıt: yalnız bu cihazda; üyelik açılınca öğretmenin tablosunda ayrı "İ'râb" bölümü olur. Ders yüzdesine girmez.
   s: seçim {K: kitaplar, D: dersler [[kitap, ders, konu ya da -1]], N: konular}; hepsi boşsa Karışık. y: son seçtiği dersler içinde en ilerisi, gr: görülen cümleler, tam: {cümle: [gün, yanlış sayısı]}, ko: {konu: [doğru, yanlış]}, et: {etkinlik: [tur, son doğru, son soru]},
   yar: yarım kalan tam i'râb, tur: yarım kalan tur, kisa: adım adımda doğrudan konumdan başla */
const AN = 'ha-irab', oku = () => { const r = Object.assign({s: {}, gr: {}, tam: {}, ko: {}, et: {}}, HA.al(AN)); if (!r.s.K) r.s = {K: [], D: [], N: []}; return r; };
let R = oku();
const yaz = () => { R.z = Date.now(); HA.koy(AN, R); };
const konuYaz = (L, ok) => { L.forEach(k => { const o = R.ko[k] = R.ko[k] || [0, 0]; o[ok ? 0 : 1]++; }); };

/* ---------- seçim: "Konuya göre" ve "Kitaba göre" (hocanın iki kapısı). Birden çok kitap, ders ve konu seçilir; kitap ile konu birlikteyse o kitapların o konudaki cümleleri gelir */
const BK = Object.keys(KITAPLAR).map(Number), var_ = b => !!(window.IRAB && IRAB[b]), bulC = id => { const b = parseInt(id, 10); return var_(b) ? kur(b).bul[id] : undefined; };
const nrm = s => ({K: (s.K || []).slice().sort(), D: (s.D || []).slice().sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]), N: (s.N || []).slice().sort((a, b) => a - b)}), anh = s => JSON.stringify(nrm(s));
const bos = (s = R.s) => !s.K.length && !s.D.length && !s.N.length, sKit = (s = R.s) => { const k = BK.filter(b => s.K.includes(b) || s.D.some(d => d[0] === b)); return k.length ? k : BK; };
const enb = (a, b) => a[0] > b[0] || a[0] === b[0] && a[1] >= b[1] ? a : b;
/* SRB: her cümlede geçen, henüz işlenmese de cümleyi eletmeyen konular (kelime türü, mâzînin binâsı gibi) */
const SRB = [0, 1, 2, 3, 7, 18, 23, 26, 27], isl = (k, v) => !v || T.konu[k][3] < v[0] || T.konu[k][3] === v[0] && T.konu[k][4] <= v[1], gor = (k, v) => SRB.includes(k) || isl(k, v);
/* konusu görülmemiş kelime sorulmaz, i'râbı önden yazılır (hal 'on') */
const yeniK = (w, v) => !!v && w.some(p => konular(p).some(k => !gor(k, v)));
const dersK = (b, d) => T.konu.reduce((r, k, i) => { if (k[3] === b && k[4] === d) r.push(i); return r; }, []);
const drK = d => d[2] >= 0 ? [d[2]] : dersK(d[0], d[1]);
/* seçimin konuları; yoksa [] */
const secK = (s = R.s) => s.N.length ? s.N : !s.K.length && s.D.length && s.D.every(d => drK(d).length) ? [...new Set(s.D.reduce((r, d) => r.concat(drK(d)), []))] : [];
const sayfaD = (d, c) => { const e = kur(c.b).d.find(q => q[0] === d); return !!e && c.s >= e[1] && c.s <= e[2]; };
/* seçilen cümleler. Her birinin yanında öğrencinin yeri (v: [kitap, ders], null: hepsi sorulur) ve ilgili konular (ks) durur.
   Kitap seçilince bütün konular sorulur. Ders seçilince o derse kadar görülenler, yalnız konu seçilince konunun işlendiği yere kadar görülenler sorulur */
const SUZ = {}, suzA = s => anh(s) + (R.y || '') + sKit(s).filter(var_);
function suz(s = R.s) {
  const an = suzA(s); if (SUZ[an]) return SUZ[an];
  const B = sKit(s).filter(var_), N = s.N, nv = N.reduce((v, k) => enb(v, [T.konu[k][3] || 9, T.konu[k][4] || 9]), R.y || [0, 0]), L = [], G = new Map(), tek = new Set(), cok = B.length > 1;
  const uy = (c, v, ks) => { if (!v) return true; if (c.kn.some(k => !gor(k, v) && !T.konu[k][5])) return false; const y = c.w.map(w => yeniK(w, v)), n = y.filter(Boolean).length, f = ks.map(k => T.konu[k][5]);
    return !n || c.w.length > 2 && n <= c.w.length / 2 && (!ks.length || f.some(g => !g) || c.w.some((w, i) => !y[i] && w.some(p => f.some(g => g(p))))); };
  const al = sert => B.forEach(b => { const tum = s.K.includes(b), dr = s.D.filter(d => d[0] === b), hep = !s.K.length && !s.D.length; kur(b).c.forEach(c => {
    if (N.length && !N.some(k => c.kn.includes(k))) return; let v, ks = N, ok = false;
    if (tum || hep) { v = hep && N.length ? nv : null; ok = true; }
    else for (const d of dr) { const K = drK(d); if (K.length ? !K.some(k => c.kn.includes(k)) : !sayfaD(d[1], c)) continue; const u = K.length ? N.length ? enb(nv, [b, d[1]]) : [b, d[1]] : null; if (!N.length) ks = ok ? [...new Set(ks.concat(K))] : K; v = ok ? v && u && enb(v, u) : u; ok = true; }
    if (!ok || sert && !uy(c, v, ks) || cok && tek.has(c.c)) return; tek.add(c.c); L.push(c); G.set(c, {v: sert ? v : null, ks}); }); });
  al(true); if (!L.length) al(false); L.g = G; return SUZ[an] = L;
}
const gr_ = c => suz().g.get(c) || {v: null, ks: []}, sev = c => gr_(c).v;
const konuAd = k => T.konu[k][1], drAd = d => { const k = drK(d), e = kur(d[0]).d.find(q => q[0] === d[1]); return k.length ? k.map(konuAd).join(', ') : e ? e[3] : ''; };
const sirala = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' ve ' + L[L.length - 1] : L[0] + '', nkt = L => sirala(L.map(x => x + '.'));
/* seçimin yazılışı: uzun (ana ekran, seçim çubuğu) ve kısa (soru ekranındaki düğme) */
const kitAd = s => [s.K.length ? nkt(s.K) + ' kitap' : '', ...BK.map(b => { const d = [...new Set(s.D.filter(x => x[0] === b).map(x => x[1]))]; return d.length ? `${b}. kitabın ${nkt(d)} dersi` : ''; })].filter(Boolean).join(', ');
const secAd = (s = R.s) => bos(s) ? 'Karışık' : [kitAd(s), s.N.length > 3 ? s.N.length + ' konu' : s.N.map(konuAd).join(', ')].filter(Boolean).join(': ');
const secKs = (s = R.s) => { const n = s.K.length + s.D.length, L = []; if (bos(s)) return 'Karışık'; if (s.K.length + s.D.length + s.N.length === 1) return s.N.length ? konuAd(s.N[0]) : s.K.length ? s.K[0] + '. kitap' : `${s.D[0][0]}. kitap, ${s.D[0][1]}. ders`; if (s.K.length) L.push(s.K.length > 2 ? s.K.length + ' kitap' : nkt(s.K) + ' kitap'); if (s.D.length) L.push(s.D.length + ' ders'); if (s.N.length) L.push(s.N.length + ' konu'); return L.join(', '); };
const secN = (s = R.s) => bos(s) ? window.IRTOP : suz(s).length;
/* kısa cümleler öne gelir, görülen cümle hepsi bitmeden tekrar gelmez (hocanın sırası). Seçilen dersin sayfaları ve bütün kelimeleri sorulabilen cümleler önce */
function siradaki(haric) {
  const L = suz(); if (L.every(c => R.gr[c.id])) L.forEach(c => delete R.gr[c.id]); const dr = !R.s.K.length && R.s.D.length;
  const p = c => { const v = L.g.get(c).v; return c.w.length + Math.random() * 4 + (R.gr[c.id] ? 100 : 0) + (c === haric ? 1000 : 0) + (v ? c.w.filter(w => yeniK(w, v)).length * 2 : 0) + (dr && !R.s.D.some(d => d[0] === c.b && sayfaD(d[1], c)) ? 3 : 0); };
  let e = null, n = 1e9; L.forEach(c => { const q = p(c); if (q < n) { n = q; e = c; } }); R.gr[e.id] = 1; yaz(); return e;
}
const yerY = s => { if (s.D.length) R.y = s.D.reduce((v, d) => enb(v, [d[0], d[1]]), [0, 0]); };
function secKoy(s) { R.s = nrm(s); yerY(R.s); delete R.yar; AC = null; M = null; yaz(); }

/* ---------- ortak ekran parçaları */
let ac;
function beep(ok) {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime, nota = (f, f2, at, d, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t + at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + d * .8);
    g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(v, t + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + d + .05); };
    if (ok) { nota(1046.5, 0, 0, .5, .05); nota(1568, 0, .07, .5, .035); } else nota(330, 190, 0, .22, .07); } catch (e) {}
}
const KAPAT = '<button class="kpt" data-kapat aria-label="Kapat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
const DON = '<svg class="dns" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/></svg>';
/* sayfa cümlenin kitabının renginde */
const tema = b => { if (b) document.body.dataset.kitap = b; else delete document.body.dataset.kitap; };
/* as: sorunun aşaması, rengini belirler. sag: üst çubuğun sağındaki düğme */
function soruEkrani(ic, yuz, sayi, {yardim, sag = '', as = '', b} = {}) {
  document.body.classList.add('soru'); tema(b); $('#bas').innerHTML = ''; $('#ana').className = 'yw';
  $('#ana').innerHTML = `<div class="ust">${KAPAT}<div class="pbar"><i style="width:${yuz}%"></i></div><span class="pg">${sayi}</span>${sag}
    ${yardim ? '<button class="kpt" id="yrd" aria-expanded="false" aria-controls="yard" aria-label="Nasıl yapılır?">?</button>' : ''}</div>
    ${yardim ? `<div class="howto" id="yard" hidden><b>${esc(yardim[0])}: nasıl yapılır?</b><ol>${yardim[1].map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}<div class="box irb" data-as="${as}">${ic}</div>`;
}
const FB = '<div class="fb kisa" id="fb" role="status"></div>';
const fb = (cls, bas, ic = '') => { const f = $('#fb'); f.className = 'fb kisa dolu ' + cls; f.innerHTML = `<div class="fbk"><span class="bs">${bas}</span>${ic}</div>`; };
const alt = L => `<div class="brow alt son">${L.filter(Boolean).map(([a, t, c = '']) => `<button class="btn ${c}" data-is="${a}">${t}</button>`).join('')}</div>`;
const git = h => { if (location.hash === h) ac_(); else if (history.state && history.state.o === location.href.split('#')[0] + h) history.back(); else location.hash = h; };
const kaynak = c => c.b < 3 ? `${c.b}. kitap ${c.s}. ders` : `${c.b}. kitap s.${c.s}`   /* ilk iki kitabın sayfaları hocada eski baskıdan */, kit = c => `<p class="kck"><span class="kit k${c.b}">${kaynak(c)}</span></p>`;
const bump = b => { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); b.disabled = true; };
const buyuk = s => s[0].toLocaleUpperCase('tr') + s.slice(1), kucuk = s => s[0].toLocaleLowerCase('tr') + s.slice(1);

/* ---------- ana ekran (hocanın düzeni: cümle, cümlelerin yeri, kitaplar, alıştırma) */
let AC = null;   /* ana ekranda görünen cümle */
const TIK = '<svg class="tik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const raf = (ne, sc = () => '', ek = '') => `<div class="kpk raf ${ek}">${Object.entries(window.IRKPK).map(([b, h]) => KITAPLAR[b] ? `<button data-${ne}="${b}" data-kitap="${b}" ${sc(+b)}>${h}<span><b>${b}. kitap</b><em>${say(window.IRSAY[b])} cümle</em></span>${ek ? TIK : ''}</button>` : `<div class="yakin" data-kitap="${b}">${h}<span><b>${b}. kitap</b>Yakında</span></div>`).join('')}</div>`;
/* cümlelerin seçildiği yer: ana ekranda ve alıştırmada en üstte durur */
const secB = (s = R.s) => `<button class="csb" data-is="sec"><svg class="ks" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5l1.8 1.8L9 5M4 13l1.8 1.8L9 11.5M4 19.5l1.8 1.8L9 18M13 7h7M13 13.5h7M13 20h7"/></svg><span class="or"><small>Cümleleri buradan seç</small><b>${bos(s) ? 'Karışık: bütün kitaplar' : esc(secAd(s))}</b><em>${say(secN(s))} cümle</em></span><span class="sc">Seç</span></button>`;
function ana() {
  const L = suz(), yar = R.yar && bulC(R.yar.id), c = yar || (AC && L.includes(AC) ? AC : AC = siradaki()), bas = yar && (R.yar.sec !== null || R.yar.hal.some(h => h && h !== 'on')); tema(0);
  $('#bas').innerHTML = `<div class="ybas"><div class="bs1"><h1>İ’râbmatik</h1><p class="ar">الْإِعْرَابُ</p></div><p>Cümlenin i’râbını kendin yap.</p></div>`;
  $('#ana').className = 'yw iki'; $('#ana').innerHTML = `<div class="ikl">${secB()}<section class="icb ev" data-kitap="${c.b}"><div class="icl ar ${c.w.length > 7 ? 'uz' : ''}" lang="ar">${c.yz.map(w => `<span class="nk">${esc(w)}</span>`).join(' ')}</div>
      <div class="ik2"><button class="btn pri" data-is="tam">${bas ? 'Kaldığın yerden devam et' : 'Bu cümlenin i’râbını yap'}</button><button class="btn" data-is="baska">${DON}Başka cümle</button></div></section>
    <button class="str" data-is="alis"><span class="or"><b>Alıştırma</b><small>Kısa etkinliklerle çalış</small></span>${AR('التَّدْرِيبَاتُ')}</button></div>
    <div class="ikl"><h2 class="ara">Kitaptan çalış</h2>${raf('rf')}</div>`;
}

/* ---------- "Cümle nereden gelsin?": Kitaba göre (kitaplar, içinde dersler; ekran hep bununla açılır), Konuya göre (aşamalar, içinde konular). Seçim sepet gibidir: dokununca eklenir, yeniden dokununca çıkar */
let SD = '#irab', SG = null, SS = null, SEK = 'kitap', AAS = -1, AKT = 0;   /* seçimden önceki ekran; girişteki seçim; şimdiki seçim; açık kapı, aşama, kitap */
function secAc() { SG = anh(R.s); SS = nrm(R.s); SEK = 'kitap'; AAS = SS.N.length ? T.konu[SS.N[0]][0] : -1; AKT = SS.K[0] || (SS.D[0] || [0])[0]; }
const KNV = {}, kitKn = b => KNV[b] = KNV[b] || new Set(kur(b).c.reduce((r, c) => r.concat(c.kn), []));   /* kitapta geçen konular */
function sec() {
  if (!SS) secAc(); const s = SS, n = secN(s), B = sKit(s), g = SEK, git_ = {'#alis': 'Alıştırma', '#tam': 'Cümle'}[SD] || 'İ’râbmatik'; tema(0);
  const sat = (ne, v, sc, ad, ar = '', kap = false) => `<button class="sr" data-${ne}="${v}" aria-pressed="${sc}" ${kap && !sc ? 'disabled' : ''}>${TIK}<span>${ad}</span>${ar ? AR(ar) : ''}</button>`, kvar = k => B.some(b => kitKn(b).has(k)), hvar = k => BK.some(b => kitKn(b).has(k));
  $('#bas').innerHTML = `<a class="geri" href="${SD}">${git_}</a><div class="ybas"><h1>Cümle nereden gelsin?</h1><p>Sana sorulacak cümleleri buradan seç. Birden çok kitap ve konu seçebilirsin.</p></div>`;
  const rz = k => k ? `<i class="rz">${k}</i>` : '', kl = s.K.length + new Set(s.D.map(d => d[0])).size; let ic;
  if (g === 'konu') ic = `<div class="dft ise">${sat('sil', 1, bos(s), `Karışık: bütün cümleler (${say(window.IRTOP)})`)}</div><div class="akr">${T.asama.map((a, i) => { const l = T.konu.map((k, j) => j).filter(j => T.konu[j][0] === i && hvar(j)), q = l.filter(j => s.N.includes(j)).length; if (!l.length) return '';
      return `<section><h2><button data-as_="${i}" aria-expanded="${AAS === i}"><span>${esc(a)}</span><small class="${q ? 'sl' : ''}">${q ? q + ' seçili' : l.length + ' konu'}</small></button></h2>${AAS === i ? `<div class="dft ise">${l.length > 1 ? sat('hp', i, q === l.length, 'Hepsi') : ''}${l.map(j => sat('kn', j, s.N.includes(j), esc(konuAd(j)), T.konu[j][2], !kvar(j))).join('')}</div>` : ''}</section>`; }).join('')}</div>`;
  else { const b = AKT, x = b && kur(b);
    ic = `${raf('kb', k => { const q = s.K.includes(k), r = s.D.filter(d => d[0] === k).length; return `aria-pressed="${q || r > 0}" ${b === k ? 'aria-current="true"' : ''} aria-label="${k}. kitap${q ? ', bütün cümleleri seçili' : r ? `, ${r} ders seçili` : ''}"`; }, 'kck2')}`
      + (x ? `<div class="dft ise" data-kitap="${b}">${sat('kh', b, s.K.includes(b), `${b}. kitap: bütün cümleler (${say(window.IRSAY[b])})`)}${x.d.map(([d]) => { const K = dersK(b, d), v = (k, ad, ar) => sat('dr', [b, d, k].join(), s.D.some(q => q[0] === b && q[1] === d && q[2] === k), `${d}. ders: ${esc(ad)}`, ar); return K.length > 1 ? K.map(k => v(k, konuAd(k), T.konu[k][2])).join('') : v(-1, drAd([b, d, -1]), K.length ? T.konu[K[0]][2] : ''); }).join('')}</div>` : '<p class="kck">Kitaba dokun, bütün cümleleri seçilsin. Yalnız bazı derslerini istiyorsan açılan listeden seç.</p>'); }
  $('#ana').className = 'yw'; $('#ana').innerHTML = `<div class="gz"><button data-g="kitap" aria-pressed="${g === 'kitap'}">Kitaba göre${rz(kl)}</button><button data-g="konu" aria-pressed="${g === 'konu'}">Konuya göre${rz(s.N.length)}</button></div>${ic}
    <div class="sbr"><div class="or" role="status"><b>${esc(secAd(s).length > 30 ? secKs(s) : secAd(s))}</b><small>${n ? say(n) + ' cümle' : 'Bu kitaplarda bu konudan cümle yok.'}</small></div>${bos(s) ? '' : '<button class="btn" data-sil="1">Temizle</button>'}<button class="btn pri" data-is="sbas" ${n ? '' : 'disabled'}>${SD === '#alis' ? 'Tamam' : 'Başla'}</button></div>`;
}
/* cümlesi olan her seçim hemen saklanır; geri dönünce de geçerlidir */
function secOy(f) { const y = scrollY; f(SS); SS = nrm(SS); if (secN(SS)) { R.s = SS; yaz(); } sec(); scrollTo(0, y); }
function secCik() { if (SG !== null && anh(R.s) !== SG) { yerY(R.s); delete R.yar; AC = null; yaz(); } SG = SS = null; }
const cevir = (L, x) => { const i = L.findIndex(y => String(y) === String(x)); if (i < 0) L.push(x); else L.splice(i, 1); };
const SC = {
  sil: () => secOy(s => { s.K = []; s.D = []; s.N = []; }), kn: k => secOy(s => cevir(s.N, +k)), as_: i => { AAS = AAS === +i ? -1 : +i; const y = scrollY; sec(); scrollTo(0, y); },
  hp: i => secOy(s => { const l = T.konu.map((k, j) => j).filter(j => T.konu[j][0] === +i && BK.some(b => kitKn(b).has(j))), hep = l.every(j => s.N.includes(j)); s.N = s.N.filter(j => !l.includes(j)); if (!hep) s.N = s.N.concat(l); }),
  kh: b => secOy(s => { cevir(s.K, +b); s.D = s.D.filter(d => d[0] !== +b); }), dr: v => secOy(s => { const d = v.split(',').map(Number); s.K = s.K.filter(b => b !== d[0]); cevir(s.D, d); }),
  /* kapak: seçili değilse bütün kitap seçilir ve dersleri açılır; seçiliyse önce dersleri açılır, sonra seçim kalkar */
  kb: b => { b = +b; const sc = SS.K.includes(b) || SS.D.some(d => d[0] === b), ac = AKT === b; secOy(s => { if (!sc) s.K.push(b); else if (ac) { s.K = s.K.filter(k => k !== b); s.D = s.D.filter(d => d[0] !== b); } AKT = sc && ac ? 0 : b; }); }
};

/* ---------- alıştırma sayfası */
const alS = () => { const s = R.s; return !bos(s) && !Object.keys(ETK).some(e => e !== 'karisik' && havuz(e, s).length) ? nrm({K: [...new Set([...s.K, ...s.D.map(d => d[0])])]}) : s; };   /* seçimde alıştırma yoksa o kitaptan ya da karışık gelir */
function alis() {
  const s = alS(), e = R.tur && turAc(R.tur); tema(0);
  $('#bas').innerHTML = `<a class="geri" href="#irab">İ’râbmatik</a><div class="ybas"><div class="bs1"><h1>Alıştırma</h1><p class="ar">التَّدْرِيبَاتُ</p></div><p>${s !== R.s ? esc(secAd()) + ' için alıştırma yok. Sorular ' + (bos(s) ? 'karışık geliyor.' : 'şuradan geliyor: ' + esc(secAd(s))) : bos(s) ? 'Sorular bütün konulardan geliyor.' : 'Sorular seçtiğin cümlelerden geliyor.'}</p></div>`;
  $('#ana').className = 'yw'; $('#ana').innerHTML = `<div class="als">${secB()}${e ? `<button class="str" data-is="surdur"><span class="or"><b>${esc(e.ad)}</b><small>Kaldığın yerden devam et</small></span><span class="dr">${e.i + (e.bt ? 1 : 0)} / ${e.q.length}</span></button>` : ''}
    <button class="btn pri knr" data-et="karisik">Karışık çalış</button>
    <div class="etg">${Object.entries(ETK).filter(([k]) => k !== 'karisik' && havuz(k, s).length).map(([k, E]) => `<button data-et="${k}"><span class="ar ${k === 'yanlis' ? 'dlg' : ''}" lang="ar" aria-hidden="true">${esc(E.ar)}</span><b>${esc(E.ad)}</b><small>${esc(E.not)}</small></button>`).join('')}</div>
    <label class="ktu"><input type="checkbox" id="kisa" ${R.kisa ? 'checked' : ''}><span>Adım adım i’râbda doğrudan konumdan başla</span></label></div>`;
}

/* ---------- kelimenin soruları (hocanın sırası). q: {ad, bas, L: [[değer, Arapça, Türkçe]], d: doğru, st: sütun, i1, i2: ipuçları}. Değişmeyen şıkların yeri hep aynıdır, soldan sağa hocanın dizilişiyle durur */
function kisalt(M, an, L, d, once, n) {
  const l = M.l = M.l || {}; if (!l[an]) { let s = [d, ...once, ...kar(L.map(x => x[0]))]; s = s.filter((x, i) => s.indexOf(x) === i && L.some(y => y[0] === x)).slice(0, n); l[an] = L.filter(x => s.includes(x[0])); }
  return l[an];
}
const KONL = T.OBEK.reduce((r, o) => r.concat(o[2]), []).map(k => [k, T.konum[k][0], T.konum[k][2]]);
const fyapi = p => /النون/.test(p.a) ? 3 : p.a === 'حذف حرف العلة' ? /[\u064b-\u0652]$/.test(duz(p.w)) && duz(p.w).slice(-1) === '\u064e' ? 1 : 2 : /[ىا][\u064b-\u0652]?$/.test(duz(p.w)) ? 1 : /[وي][\u064b-\u0652]?$/.test(duz(p.w)) ? 2 : 0;
function sorular(M, wi, pi) {
  const c = M.c, p = c.w[wi][pi], tek = M.tek !== undefined, S = {}, C = Object.entries(T.cesit[p.t]).map(([k, x]) => [k, x[0], x[1]]), k = p.k && T.konum[p.k], bg = p.m && c.w[p.mi][p.mj], tb = p.m && T.tabi[p.k], a = [];
  const ekle = q => { [q.i1, q.i2] = IP[q.ad](c, wi, pi); a.push(q); S[q.ad] = q; };
  if (!p.gz) {
    ekle({ad: 't', bas: tek ? 'Renkli kelimenin türü nedir?' : 'Bu kelimenin türü ne?', L: T.tur.map((x, i) => [i, x[0], x[1]]), d: p.t, st: 3});
    ekle({ad: 'c', bas: (tek ? ['Bu nasıl bir isimdir?', 'Bu hangi fiildir?', 'Bu ne harfidir?'] : ['Nasıl bir isim?', 'Hangi fiil?', 'Hangi harf?'])[p.t], st: 2, d: p.c, L: tek && !p.t && T.ISTUR.includes(p.c) ? T.ISTUR.map(q => [q, ...T.cesit[0][q].slice(0, 2)]) : kisalt(M, wi + '-' + pi, C, p.c, [['اسم ظاهر', 'ضمير متصل', 'ضمير منفصل', 'اسم إشارة', 'اسم موصول'], [], ['حرف جر', 'حرف عطف', 'حرف مشبه بالفعل', 'حرف جزم', 'حرف نصب']][p.t], 6)});
  }
  if (p.t < 2 && !(p.t === 1 && p.b)) {
    if (p.t === 1) ekle({ad: 'g', bas: tek ? 'Bu muzâri fiilin i’râbı nedir?' : 'Muzârinin i’râbı ne?', L: [0, 1, 3].map(n => [n, T.grup[n][0], T.grup[n][3]]), d: p.g, st: 3});
    else {
      ekle({ad: 'k', bas: tek ? 'Bu kelimenin cümle içindeki konumu nedir?' : !p.gz ? 'Cümledeki konumu ne?' : /^\((و|ا|ي)\)$/.test(p.w) ? 'Fiilin sonunda bitişik bir zamir var. Konumu ne?' : 'Fiilin içinde gizli bir zamir var. Konumu ne?', L: KONL, d: p.k});
      if (p.m) ekle({ad: 'm', bas: k[5] + (tek ? ' Kelimeye dokun.' : ''), L: c.w.map((w, i) => [i, kelime(c, i), '']).filter(x => x[0] !== wi), d: p.mi});
      if (tek && p.m) ekle({ad: 'mk', bas: `${tb[1]} (${p.m}) cümledeki konumu nedir?`, L: KONL, d: bg.k});
      /* bağlı olduğu kelimenin i'râbı yapıldıysa grubu sorulmaz, ona uyar */
      if (tek || !p.m || !M.hal[p.mi]) ekle({ad: 'g', bas: tek ? p.m ? `${tb[0]} (${p.m}) ${T.konum[bg.k][2]} olduğuna göre hangi gruptadır?` : `${k[2]} hangi gruptadır?` : p.m ? `${tb[0]} olan ${p.m} hangi grupta?` : 'Bu konum hangi grupta?', L: [0, 1, 2].map(n => [n, T.grup[n][0], T.grup[n][3]]), d: p.g, st: 3});
      if (p.s && !p.b && !p.gz) ekle({ad: 's', bas: tek ? 'Kelime sayı bakımından nedir?' : 'Sayısı ne?', L: Object.entries(T.sayi).map(([q, x]) => [q, x[0], x[1], T.SIM[q]]), d: p.s, st: 2});
    }
    if (p.a && !p.gz) ekle({ad: 'a', bas: tek ? (p.t || !p.s ? 'Bu kelimenin ' : T.sayi[p.s][1] + ' kelimenin ') + ['ref’', 'nasb', 'cer', 'cezm'][p.g] + ' alâmeti nedir?' : 'Alâmeti ne?', L: (p.t ? T.FIAL : T.ISAL).map(q => [q, T.alamet[q][0], T.alamet[q][2]]), d: p.a, st: p.t ? 2 : 3});
  }
  if (p.b && !p.gz) ekle({ad: 'b', bas: tek ? 'Ne üzere mebnîdir?' : 'Ne üzere mebnî?', L: Object.entries(T.bina).slice(0, p.t === 1 ? 6 : 4).map(([q, x]) => [q, x[0], x[1]]), d: p.b, st: 2});
  if (!tek) return a;
  /* adım adım: hocanın adımları. Fazlası mu'reb mi mebnî mi, bağlı kelimenin konumu, fiilin sonu; en sonda sonucu öğrenci yazar */
  ekle({ad: 'd', bas: 'Mu’reb mi, mebnî mi?', L: T.durum.map((x, i) => [i, ...x]), d: p.b ? 1 : 0, st: 2});
  if (p.t === 1 && !p.b) ekle({ad: 'fy', bas: 'Fiilin sonu nasıldır?', L: T.fyap.map((x, i) => [i, x[0], x[1]]), d: fyapi(p), st: 2});
  return (p.t ? ['t', 'c', 'd', ...(p.b ? ['b'] : ['g', 'fy', 'a'])] : ['t', 'c', 'k', 'm', 'mk', 'g', ...(p.c !== 'اسم ظاهر' || p.b ? ['d'] : []), ...(p.b ? ['b'] : ['s', 'a'])]).map(q => S[q]).filter(Boolean).concat({ad: 'sonuc', bas: 'Şimdi sonucu sen söyle', d: 1});
}
/* M: çalışılan cümle. bas 0 anlam, 1 cümle türü, 2 kelimeler; hal: kelime bitti mi ('ok' kendin, 'gos' gösterildi, 'on' konusu görülmedi, önden yazıldı); v: parçada cevaplanan sorular; tk: parçada takıldığı sorular; tek, tj: adım adımda yalnız bu parça */
let M = null;
const yeniM = (c, tek, tj) => ({c, bas: 0, sec: null, pr: 0, y: 0, yd: 0, hal: c.w.map(w => tek === undefined && yeniK(w, sev(c)) ? 'on' : ''), v: c.w.map(w => w.map(() => [])), tk: c.w.map(w => w.map(() => [])), tek, tj, an: kar([c.a, ...c.y])});
const sakM = () => { if (M.tek !== undefined) return; if (M.hal.every(Boolean)) delete R.yar; else R.yar = {id: M.c.id, b: M.c.b, bas: M.bas, sec: M.sec, pr: M.pr, y: M.y, yd: M.yd, hal: M.hal, v: M.v, tk: M.tk}; yaz(); };
function acM() {   /* yarım kalan ya da ana ekrandaki cümle */
  const r = R.yar, c = r && bulC(r.id);
  if (c && r.tk && r.v.length === c.w.length && r.v.every((v, i) => v.length === c.w[i].length)) return Object.assign(yeniM(c), {bas: r.bas, sec: r.sec, pr: r.pr, y: r.y, yd: r.yd || 0, hal: r.hal, v: r.v, tk: r.tk});
  delete R.yar; return yeniM(AC || (AC = siradaki()));
}
function simdi() {
  if (M.bas === 0) return {ad: 'anlam', bas: M.tek === undefined ? 'Bu cümlenin anlamı ne?' : 'Cümlenin anlamı hangisidir?', L: M.an.map(x => [x, '', x]), d: M.c.a, st: 1, i1: 'Kelimelerin anlamına bir daha bak.', i2: 'Kişiye, zamana ve edatlara da dikkat et.'};
  if (M.bas === 1) return {ad: 'ct', bas: M.tek === undefined ? 'Bu nasıl bir cümle?' : 'Bu nasıl bir cümledir?', L: T.cumle.map((x, i) => [i, x[0], x[1]]), d: M.c.ct, st: 3, i1: IP.ct(M.c)[0], i2: IP.ct(M.c)[1]};
  if (M.sec === null || M.hal[M.sec]) return null;
  return sorular(M, M.sec, M.pr).find(q => !M.v[M.sec][M.pr].includes(q.ad)) || null;
}
const sikH = ([v, ar, tr, im], c) => `<button class="opt ${c ? 'rk' : ''}" ${c ? `style="--c:${c}"` : ''} data-o="${esc(v)}">${im && M && M.tek !== undefined ? `<i class="im" aria-hidden="true">${im}</i>` : ''}${ar ? AR(ar) : ''}${tr ? `<small>${esc(tr)}</small>` : ''}</button>`;
function siklar(q) {
  if (q.ad === 'k' || q.ad === 'mk') return `<div class="kgs">${T.OBEK.map(([ad, c, L]) => `<section style="--c:${c}"><h3>${esc(ad)}</h3><div class="sgr s${L.length % 3 || L.length === 6 ? 2 : 3}">${q.L.filter(x => L.includes(x[0])).map(x => sikH(x, c)).join('')}</div></section>`).join('')}</div>`;
  if (q.ad === 'm') return `<div class="dok">${q.L.map(x => sikH(x)).join('')}</div>`;
  return `<div class="sgr s${q.st}">${q.L.map(x => sikH(x)).join('')}</div>`;
}
const cumleH = (c, f) => `<div class="icl ar ${c.length > 7 ? 'uz' : ''}" lang="ar">${c.map((w, i) => f(w, i)).join(' ')}</div>`;
/* bitmiş kelimenin altında kısa adı: konumu, konumu yoksa çeşidi. Rengi grubundandır: merfû yeşil, mansûb mavi, mecrûr turuncu, meczûm mor */
const anaP = w => w.find(q => q.k && !q.gz && q.c !== 'ضمير متصل') || w.find(q => q.t === 1) || w[0], kisaAd = w => { const p = anaP(w); return p.k ? T.konum[p.k][0] : T.cesit[p.t][p.c][0]; }, renk = p => p.t === 2 || p.t === 1 && p.b ? '' : 'g' + p.g;
const renkW = w => { const p = w.find(q => q.k && !q.gz && q.c !== 'ضمير متصل') || w[w.length - 1]; return renk(p.k && !p.gz ? p : anaP(w)); };
const etb = L => L.length ? `<ul class="etb" aria-label="Biten aşamalar">${L.map(a => `<li data-as="${a}">${T.AS[a][0]} ✓</li>`).join('')}</ul>` : '';
const baslik = q => `<p class="ins as">${arMix(q.bas)}</p>`;
/* doğru şık yerinden kalkıp i'râb satırındaki yerine oturur */
function ucur(k, yazi, as, h) {
  const e0 = $('.ucan'); if (e0) e0.remove(); if (!h || !k.width || !h.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const r = h.getBoundingClientRect(), e = document.createElement('div'), x = r.left + r.width / 2 - k.left - k.width / 2, y = r.top + r.height / 2 - k.top - k.height / 2; e.className = 'ucan ar'; e.dataset.as = as; e.setAttribute('aria-hidden', 'true'); e.textContent = yazi;
  e.style.cssText = `left:${k.left}px;top:${k.top}px;width:${k.width}px;height:${k.height}px`; document.body.append(e); h.animate([{opacity: 0}, {opacity: 0, offset: .8}, {opacity: 1}], 480);
  e.animate([{transform: 'none', opacity: 1}, {transform: `translate(${x * .15}px,${y * .15 - 14}px) scale(1.06)`, opacity: 1, offset: .25}, {transform: `translate(${x}px,${y}px) scale(.5)`, opacity: .3}], {duration: 480, easing: 'ease-in-out'}).onfinish = () => e.remove();
}
const secD = () => `<button class="scd" data-is="sec" aria-label="Cümleler: ${esc(secAd())}. Değiştir"><span>${esc(secKs())}</span></button>`;
function mCiz() { if (M.tek !== undefined) adimCiz(); else tamCiz(); }
function tamCiz() {
  const c = M.c, son = M.hal.every(Boolean) && M.bas > 1, q = son ? null : simdi(), bit = M.hal.filter(h => h && h !== 'on').length, top = M.hal.filter(h => h !== 'on').length; if (son) return tamBitti(); let ic = '', dg;
  const cl = `<div class="icb ${q && q.ad === 'k' ? 'ypk' : ''}">${cumleH(c.yz, (w, i) => { const h = M.hal[i]; return `<button data-w="${i}" class="nk ${h ? 'bit ' + (h !== 'ok' ? 'gos ' : '') + renkW(c.w[i]) : ''}" ${M.sec === i ? 'aria-current="true"' : ''} ${M.bas < 2 ? 'disabled' : ''}><span>${esc(w)}</span><small>${h ? esc(kisaAd(c.w[i])) : ''}</small></button>`; })}</div><button class="bks" data-is="yeni">${DON}Başka cümle</button>`;
  if (M.bas < 2) { ic = (M.bas ? M.sonAd === 'anlam' ? etb(['anlam']) : '' : '') + baslik(q) + siklar(q) + FB; dg = [['gec', 'Doğrudan i’râba geç']]; }
  else if (M.sec === null) { ic = `<p class="ins as">Bir kelimeye dokun, i’râbını yap</p><p class="kck">İstediğin sırayla yapabilirsin. ${M.hal.includes('on') ? 'Konusunu henüz görmediğin kelimenin i’râbı yazıldı.' : 'Bütün kelimeler bitince cümlenin tam i’râbı çıkar.'}</p>`; dg = [['hepsi', 'Cümlenin i’râbını göster']]; }
  else if (M.hal[M.sec]) { ic = `<div class="isn">${c.w[M.sec].map(p => satir(p)).join('')}</div>`; dg = [['hepsi', 'Kalanların hepsini göster'], ['sonra', 'Sıradaki kelime', 'pri']]; }
  else {
    const w = c.w[M.sec], p = w[M.pr], v = M.v[M.sec][M.pr], bil = p.gz || v.includes('c');
    /* grubu bağlı kelimeden alan sıfatta grup kendiliğinden yazılır */
    const pr = bil ? parcalar(p).map(([t, a]) => !a || v.includes(a) || a === 'g' && p.m && v.includes('m') && M.hal[p.mi] ? `<span data-as="${a}" class="${a && a === M.sonAd ? 'yni' : ''}">${esc(t)}</span>` : `<i class="${a === q.ad ? 'smd' : ''}"></i>`).join('') : '<i></i><i></i>';
    ic = `${etb(v)}<div class="srt ar" lang="ar"><b>${esc(p.w)}</b>${pr}</div>${w.length > 1 ? `<p class="prc2">${w.length} parçadan ${M.pr + 1}. parça</p>` : ''}${baslik(q)}${siklar(q)}${FB}`;
    dg = [['ipucu', 'İpucu'], ['goster', 'Bu kelimenin i’râbını göster']];
  }
  soruEkrani(cl + ic + alt(dg), bit / top * 100, `${bit} / ${top}`, {sag: secD(), as: q ? q.ad : '', b: c.b});
}
/* i'râb satırı. not: altına küçük not (takıldığı sorular, gösterildi) */
const satir = (p, not = '', cls = '') => `<div class="ist ${cls}"><b class="ar ${renk(p)}" lang="ar">${esc(p.w)}</b><span class="isa">${AR(metin(p))}${not ? `<small>${not}</small>` : ''}</span></div>`;
let kilit = false;
const tkl = ad => { if (M.bas > 1 && M.sec !== null) { const t = M.tk[M.sec][M.pr]; if (!t.includes(ad)) t.push(ad); } };
function tamCevap(b) {
  const q = simdi(); if (!q || kilit) return;
  if (String(q.d) !== b.dataset.o) { M.y++; M.dn = (M.dn || 0) + 1; tkl(q.ad); bump(b); beep(false); fb('no', 'Bu değil.', SAT(M.dn > 1 && q.i2 ? q.i2 : q.i1)); sakM(); return; }
  const k = b.getBoundingClientRect(), y = (b.querySelector('.ar') || b).textContent, yer = M.sec + '-' + M.pr; ileriM(q); kilit = true; setTimeout(() => { kilit = false; }, 180);
  const ayni = yer === M.sec + '-' + M.pr && !M.hal[M.sec], e = $$('.etb li,.iz li'); ucur(k, y, q.ad, ayni && $('.srt .yni') || e[e.length - 1] || $('.icl [aria-current] small'));
}
function ileriM(q) {
  beep(true); M.dn = 0; M.sonAd = q.ad; const yb = M.bas;
  if (M.bas < 2) { M.bas++; if (M.bas === 1 && M.c.ct === null) M.bas = 2; if (M.bas === 2 && M.tek !== undefined) adimBas(); } else { M.v[M.sec][M.pr].push(q.ad); ilerle(); }
  sakM(); mCiz(); if (yb < 2 || q.ad === 'k' || q.ad === 'mk' || scrollY > 0) scrollTo(0, 0);
}
/* sorusu kalmayan parça geçilir, parçası kalmayan kelime biter */
function ilerle() { while (!simdi()) { const w = M.c.w[M.sec]; if (M.tek === undefined && M.pr < w.length - 1) M.pr++; else { M.hal[M.sec] = 'ok'; if (M.tek === undefined) parcaYaz(M.sec, true); break; } } }
const parcaYaz = (i, kendi) => M.c.w[i].forEach((p, j) => konuYaz(konular(p), kendi && !M.tk[i][j].length));
function kelimeAc(i) { M.sec = i; M.pr = 0; M.dn = 0; M.sonAd = ''; if (!M.hal[i]) ilerle(); sakM(); tamCiz(); }
function goster(hepsi) { M.yd++; M.dn = 0; M.hal = M.hal.map((h, i) => h || (hepsi || i === M.sec ? 'gos' : '')); if (!hepsi) parcaYaz(M.sec, false); sakM(); tamCiz(); scrollTo(0, 0); }
function tamBitti() {
  const c = M.c, ok = M.hal.filter(h => h === 'ok').length, n = M.hal.filter(h => h !== 'on').length, tk = (i, j) => M.hal[i] === 'ok' && M.tk[i][j].length, tw = c.w.map((w, i) => w.some((p, j) => tk(i, j))), tn = tw.filter(Boolean).length;
  if (!M.bitti) { M.bitti = true; delete R.yar; AC = null; if (ok === n) R.tam[c.id] = [Math.floor(Date.now() / 864e5), M.y]; yaz(); }
  const oz = ok === n ? (M.y ? `Hepsini sen yaptın, ${M.y} yanlış denemen oldu.` : M.yd ? 'Hepsini sen yaptın, ipucu da aldın.' : 'Hepsini sen yaptın, hiç yanılmadın.') : ok ? `${n} kelimeden ${ok} tanesini sen yaptın.` : 'İ’râbın hepsi gösterildi.';
  const not = (i, j) => tk(i, j) ? 'Takıldığın yer: ' + M.tk[i][j].map(a => T.AS[a][0]).join(', ') : j ? '' : M.hal[i] === 'gos' ? 'Gösterildi' : M.hal[i] === 'on' ? 'Konusunu henüz görmedin' : '';
  soruEkrani(`<div class="icb">${cumleH(c.yz, (w, i) => `<span class="nk bit ${renkW(c.w[i])} ${tw[i] ? 'tkw' : ''}"><span>${esc(w)}</span><small>${esc(kisaAd(c.w[i]))}</small></span>`)}</div><p class="ins as">Cümlenin tam i’râbı</p>
    <div class="isn">${c.w.map((w, i) => w.map((p, j) => satir(p, not(i, j), tk(i, j) ? 'tks' : '')).join('')).join('')}${c.n.map(([a, b]) => `<div class="ist nt"><b class="ar" lang="ar">${esc(a)}</b>${AR(b)}</div>`).join('')}</div>
    <p class="ct">${esc(c.a)}</p><p class="kck">${esc(oz)}${tn ? `<br>Takıldığın ${tn === 1 ? 'kelime' : tn + ' kelime'} işaretli.` : ''}</p>${kit(c)}` + alt([['bastan', 'Baştan yap'], ['yeni', 'Sonraki cümle', 'pri']]), 100, `${n} / ${n}`, {sag: secD(), b: c.b});
}

/* ---------- adım adım i'râb: bir kelimenin i'râbı anlamdan sonuca */
const adimBas = () => { M.sec = M.tek; M.pr = M.tj; };
const izAd = (p, a) => { const t = p.m && T.tabi[p.k]; return a === 'c' && !p.t ? 'İsim' : t && a === 'm' ? t[0] : t && a === 'mk' ? t[1] + ' konumu' : t && a === 'g' ? t[1] + ' grubu' : T.AS[a][1]; };
const izDeger = (c, p, a) => ({ct: () => T.cumle[c.ct][1], t: () => T.tur[p.t][1], c: () => T.cesit[p.t][p.c][1], k: () => T.konum[p.k][2], m: () => p.m, mk: () => T.konum[c.w[p.mi][p.mj].k][2], g: () => T.grup[p.g][3], s: () => T.sayi[p.s][1], a: () => T.alamet[p.a][2], b: () => T.bina[p.b][1], d: () => T.durum[p.b ? 1 : 0][1], fy: () => T.fyap[fyapi(p)][1]})[a]();
const parcaS = () => M.c.w[M.tek].filter(q => !q.gz).length > 1;
function adimCiz() {
  const c = M.c, p = c.w[M.tek][M.tj]; if (M.hal[M.tek]) return adimBitti(); const q = simdi(), A = [...(R.kisa ? [] : c.ct === null ? ['anlam'] : ['anlam', 'ct']), ...sorular(M, M.tek, M.tj).map(x => x.ad).filter(a => !M.atla || !M.atla.includes(a))], yer = A.indexOf(q.ad), bt = A.slice(0, yer).filter(a => a !== 'anlam');
  const cl = `<div class="icb">${cumleH(c.yz, (w, i) => `<span class="${i === M.tek ? 'rnk' : ''}">${esc(w)}</span>`)}${parcaS() ? `<p class="prc2">Sorulan parça: ${AR(p.w)}</p>` : ''}${yer > 0 || R.kisa ? `<p class="ct">${esc(c.a)}</p>` : ''}</div><div class="yol" role="img" aria-label="Adım ${yer + 1} / ${A.length}">${A.map((a, i) => `<i class="${i < yer ? 'd' : i === yer ? 'o' : ''}"></i>`).join('')}</div>${bt.length ? `<ul class="iz">${bt.map(a => `<li>${izAd(p, a)}: <b>${arMix(izDeger(c, p, a))}</b></li>`).join('')}</ul>` : ''}`;
  const t = p.m && T.tabi[p.k], bil = t && M.sonAd === 'g' ? `<p class="blg">${t[0]} ${kucuk(T.grup[p.g][3])}dur. Öyleyse ${t[3]} da ${kucuk(T.grup[p.g][3])}dur.</p>` : ''; let ic, dg = [q.ad !== 'anlam' && ['ipucu', 'İpucu'], ['cevap1', 'Cevabı göster']];
  if (q.ad === 'sonuc') { ic = `<p class="kck">${p.k ? p.b ? 'Ne üzere mebnî olduğunu, mahallini ve konumunu' : 'Konumu, grubu ve alâmeti' : p.b ? 'Çeşidini, mebnî olduğunu ve ne üzere mebnî olduğunu' : 'Fiilin çeşidini, i’râbını ve alâmetini'} birleştir. Türkçe okunuşuyla da yazabilirsin.</p><input id="sonuc" type="text" dir="auto" maxlength="200" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Sonuç" placeholder="Arapça ya da Türkçe">`; dg = [['cevap1', 'Sonucu göster'], ['kontrol', 'Kontrol et', 'pri']]; }
  else ic = siklar(q);
  soruEkrani(cl + bil + baslik(q) + ic + FB + alt(dg), TR.i / TR.q.length * 100, `${TR.i + 1} / ${TR.q.length}`, {yardim: ['Adım adım i’râb', ETK.adim.nasil], as: q.ad, b: c.b});
}
const sAr = t => t.replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A]/g, ''), sTr = t => t.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z]/g, '');
/* yazılan sonuçta eksik kalanlar (hocanın denetimi) */
function eksik(p, yz) {
  const a = sAr(yz), t = sTr(yz), g = ['مرفوع', 'منصوب', 'مجرور', 'مجزوم'], var_ = (ar, es) => a.includes(sAr(ar)) || (es || []).some(e => t.includes(e)), L = [], E = T.ES;
  if (p.k) L.push(['konum', var_(p.k, E[p.k]) || p.k === 'اسم مجرور' && a.includes('بحرفالجر') || p.k === 'صفة' && a.includes('نعت')]); else L.push(['çeşit', var_(p.c, E[p.c])]);
  if (p.b) L.push(['mebnî', var_('مبني', E['مبني'])], ['ne üzere mebnî olduğu', var_(p.b, E['bina ' + p.b])]);
  if (p.k && p.b) L.push(['mahalli', var_('محل ' + ['رفع', 'نصب', 'جر'][p.g], E[g[p.g]])]); else if (!p.b) L.push([p.k ? 'grup' : 'i’râbı', var_(g[p.g], E[g[p.g]])], ['alâmet', var_(p.a, E[p.a])]);
  return L.filter(x => !x[1]).map(x => x[0]);
}
/* sonucun Türkçe okunuşu ve uzun söyleyişi */
function okunus(p) { const u = p.b && kucuk(T.bina[p.b][1]) + ' üzere mebnî'; if (!p.k) return p.b ? `${T.cesit[1][p.c][1]}, ${u}. İ’râbda mahalli yoktur.` : `${T.cesit[1][p.c][1]} fiil, ${T.OG[p.g]} ${T.OA[p.a]}`; const k = T.konum[p.k][2]; return p.b ? `${p.c === 'اسم ظاهر' ? k : T.cesit[0][p.c][1]}, ${u}. Mahallen ${kucuk(T.grup[p.g][3])}${p.c === 'اسم ظاهر' ? '' : ', ' + k}` : `${k}, ${p.k === 'اسم مجرور' ? '' : T.OG[p.g] + ' '}${T.OA[p.a]}`; }
const uzun = p => p.b || !p.a ? '' : metin(p).replace(T.alamet[p.a][1], 'وَعَلَامَةُ ' + T.OH[p.g] + (p.k === 'صفة' || p.k === 'حال' ? 'هَا' : 'هِ') + ' ' + T.alamet[p.a][0]);
function adimBitti() {
  const c = M.c, p = c.w[M.tek][M.tj], t = p.m && T.tabi[p.k]; if (!TR.bt) { Q.y += M.y; Q.yd += M.yd; bitti(); } const u = uzun(p);
  soruEkrani(`<div class="icb">${cumleH(c.yz, (w, i) => `<span class="${i === M.tek ? 'rnk' : ''}">${esc(w)}</span>`)}</div><div class="snk"><p class="dgr">${M.kendi ? 'Doğru söyledin!' : 'Sonuç'}</p><p class="snb ar" lang="ar"><b>${esc(p.w)}</b> ${esc(metin(p))}</p><p>${esc(okunus(p))}</p>
    ${t ? `<p>${arMix(`${T.konum[c.w[p.mi][p.mj].k][2]} olan ${p.m} ${t[2]}. Bu yüzden ${p.b ? 'mahallen ' : ''}${kucuk(T.grup[p.g][3])}dur.`)}</p>` : ''}${u ? `<p class="yum">Uzun söyleyişi: ${AR(u)}</p>` : ''}${p.c === 'اسم موصول' ? `<p class="yum">İsm-i mevsûlden sonraki cümle sıla cümlesidir. İ’râbda mahalli yoktur.</p>` : ''}<p class="yum">Anlamı: ${esc(c.a)}</p><p class="yum">${M.y ? 'Yanlış deneme: ' + M.y : 'Hiç yanlış yapmadın.'}</p></div>${kit(c)}` + alt([['ileri', TR.i + 1 < TR.q.length ? 'Devam' : 'Bitir', 'pri']]), TR.i / TR.q.length * 100, `${TR.i + 1} / ${TR.q.length}`, {b: c.b});
}

/* ---------- kısa etkinlikler */
/* kelimenin sonunun alabileceği biçimler: {g: gövde, l: biçimler, d: doğrusu}; güvenle üretilemiyorsa null */
function bicim(w, j) {
  const p = w[j]; if (!p.a || p.gz || /المقدرة/.test(p.a)) return null;
  const k = duz(p.w), sn = w[j + 1] && !w[j + 1].gz ? w[j + 1] : null, L = (g, l, d) => l[d] === k ? {g, l, d} : null; let m;
  if (sn && /^ـه[ُِ]/.test(sn.w)) return null;   /* zamirin harekesi cevabı söyler: كِتَابِهِ */
  if (p.t === 1) {
    if (/النون/.test(p.a)) { m = /^(.*)(ُونَ|ُوا|َانِ|َا|ِينَ|ِي)$/.exec(k); if (!m) return null; const c = {'ُ': ['ُونَ', 'ُوا'], 'َ': ['َانِ', 'َا'], 'ِ': ['ِينَ', 'ِي']}[m[2][0]]; return L(m[1], c.map(x => m[1] + x), p.a === 'ثبوت النون' ? 0 : 1); }
    m = /^(.*)[َُْ]$/.exec(k); if (!m || /[ّويىءئؤأ]$/.test(m[1]) || sesiz(k).length < 4) return null;
    if (p.a === 'السكون' && /[^\u064b-\u0652][\u064b-\u0652]?$/.test(m[1]) === false) return null;
    return L(m[1], ['ُ', 'َ', 'ْ'].map(x => m[1] + x), ['الضمة', 'الفتحة', 'السكون'].indexOf(p.a));
  }
  if (/^(الواو|الألف|الياء)$/.test(p.a)) {
    if (p.s === 'مثنى') { m = /^(.*َ)(انِ?|يْنِ?)$/.exec(k); const n = /نِ$/.test(k) ? 'نِ' : ''; return m && L(m[1], [m[1] + 'ا' + n, m[1] + 'يْ' + n], p.a === 'الألف' ? 0 : 1); }
    if (p.s === 'مفرد') { m = /^(.*)(ُو|َا|ِي)$/.exec(k); return m && L(m[1], ['ُو', 'َا', 'ِي'].map(x => m[1] + x), ['الواو', 'الألف', 'الياء'].indexOf(p.a)); }
    m = /^(.*)(ُونَ?|ِينَ?)$/.exec(k); const n = /نَ$/.test(k) ? 'نَ' : ''; return m && L(m[1], [m[1] + 'ُو' + n, m[1] + 'ِي' + n], p.a === 'الواو' ? 0 : 1);
  }
  const i = {'ُ': 0, 'َ': 1, 'ِ': 2, 'ٌ': 0, 'ً': 1, 'ٍ': 2}, y = k.replace(/ًا$/, 'ً'), h = y.slice(-1), g = y.slice(0, -1); if (i[h] === undefined) return null;
  if (/[يى]$/.test(g) || /[ئؤأ]$/.test(g) || /ء$/.test(g) && (sn || !/اء$/.test(g))) return null;
  const tn = 'ًٌٍ'.includes(h), elif = tn && !/(ة|اء)$/.test(g) && p.s !== 'جمع مؤنث سالم';
  return L(g, tn ? [g + 'ٌ', g + (elif ? 'ًا' : 'ً'), g + 'ٍ'] : [g + 'ُ', g + 'َ', g + 'ِ'], i[h]);
}
const yerine = (w, j, t) => w.filter(p => !p.gz).map(p => p === w[j] ? t : duz(p.w)).join('');
/* bilerek yanlış yazılan biçimler; başka bir okuyuşla doğru olabilecekler elenir */
function yanlislar(c, i, j) {
  const p = c.w[i][j], b = bicim(c.w[i], j); if (!b) return [];
  const on = i ? c.w[i - 1] : [], olumsuz = on.length && sesiz(on[on.length - 1].w) === 'لا', cumleHaber = c.n.some(n => /خَبَر/.test(n[1]));
  return b.l.map((t, n) => n).filter(n => n !== b.d && !(p.t === 1 && olumsuz && n === 0) && !(p.c === 'اسم استفهام' && n === 0) && !(p.k === 'معطوف' && n === 1) && !(p.k === 'مبتدأ' && cumleHaber && n === 1) && !(/^ظرف/.test(p.k || '') && n === 0 && i === 0) && !(p.k === 'صفة' || p.k === 'بدل' ? n === 1 && p.g !== 1 && c.w[p.mi][p.mj].t === 0 && /المقدرة/.test(c.w[p.mi][p.mj].a || '') : false));
}
const KON = { /* i'râbını seç: aynı gruptan yakın konumlar */ 0: ['مبتدأ', 'خبر', 'فاعل'], 1: ['مفعول به', 'ظرف زمان', 'حال', 'ظرف مكان'], 2: ['اسم مجرور', 'مضاف إليه']};
const HAB = ['جُمْلَةٌ فِعْلِيَّةٌ فِي مَحَلِّ رَفْعِ خَبَرٍ', 'جُمْلَةٌ اسْمِيَّةٌ فِي مَحَلِّ رَفْعِ خَبَرٍ', 'شِبْهُ جُمْلَةٍ فِي مَحَلِّ رَفْعِ خَبَرٍ', 'جُمْلَةُ الصِّلَةِ لَا مَحَلَّ لَهَا مِنَ الْإِعْرَابِ'];
/* i'râbını seç: j -1 bölüm (haber çeşitleri, sıla), -2 cümlenin türü, -3 gizli fâil, değilse kelimenin i'râbı. İlki doğru */
function secenek(c, i, j) {
  if (j === -1) return [c.n[i][1], ...kar(HAB.filter(x => x !== c.n[i][1])).slice(0, 2)];
  if (j === -2) return [T.CS[c.ct], T.CS[1 - c.ct]];
  if (j === -3) { const g = c.w[i].find(p => p.gz && p.k === 'فاعل'), z = ['(هُوَ)', '(هِيَ)', '(أَنَا)', '(أَنْتَ)', '(نَحْنُ)'], b = kar(z.filter(x => x !== g.w))[0], a = c.w.map((w, n) => w.find(p => p.c === 'اسم ظاهر' && !p.gz) && n !== i ? 'الْفَاعِلُ: ' + temiz(kelime(c, n)) : '').filter(Boolean); return [T.MS + g.w, a.length ? a[0] : T.MS + kar(z.filter(x => x !== g.w && x !== b))[0], T.MS + b]; }
  const p = c.w[i][j], D = metin(p), V = q => metin(Object.assign({}, p, q)); let y = [];
  if (p.t === 1) y = p.b ? ['الفتح', 'السكون', 'الضم'].map(b => V({b})) : [V({g: 0, a: 'الضمة'}), V({g: 1, a: 'الفتحة'}), V({g: 3, a: 'السكون'})];
  else if (p.k) { const u = k => ({k, m: undefined, g: T.konum[k][3]}), a = (p.b || p.gz) ? {} : {a: p.a}; y = kar(KON[p.g].filter(k => k !== p.k && !(p.k === 'بدل' && k === 'خبر'))).map(k => V({...u(k), ...a}));
    if (y.length < 2) y.push(V(p.b || p.gz ? u('مفعول به') : {...u('مفعول به'), a: p.s === 'جمع مؤنث سالم' ? 'الكسرة' : p.a === 'الياء' ? 'الياء' : 'الفتحة'})); }
  y = y.filter((x, n) => x !== D && y.indexOf(x) === n).slice(0, 2); return y.length === 2 ? [D, ...y] : null;
}
const temiz = z => z.replace(/[.؟!،]$/, '');
/* alıştırmalar hocanın sırası, adları ve açıklamalarıyla */
const ETK = {
  adim: {ad: 'Adım adım i’râb', ar: 'فَاعِلٌ مَرْفُوعٌ', not: 'Anlamdan sonuca bütün i’râb', nasil: ['Renkli kelimenin sorularını sırayla cevapla.', 'En sonda i’râbını kendin yaz. Arapça ya da Türkçe okunuşuyla yazabilirsin.', 'Takılırsan İpucu düğmesine bas ya da cevabı göster.']},
  koy: {ad: 'Harekesini koy', ar: 'كِتَابـُـَـِ', not: 'Kelimenin sonunu sen seç', nasil: ['Renkli kelimenin sonu yazılmadı.', 'Kelimenin cümledeki konumunu düşün, doğru yazılışını seç.', 'Cümlede birden çok kelime sorulabilir. Sırayla gelirler.']},
  yanlis: {ad: 'Yanlışı bul', ar: 'إِنَّ الْمُهِمَّةُ', not: 'Hatalı kelimeye dokun', nasil: ['Bir kelimenin sonu bilerek yanlış yazıldı.', 'Kelimelerin konumlarını düşün, yanlış yazılan kelimeye dokun.']},
  avla: {ad: 'Kelimeyi avla', ar: 'أَيْنَ الْفَاعِلُ؟', not: 'İstenen konumu bul', nasil: ['Yukarıda bir konum istenir, örneğin fâil.', 'Cümlede o konumdaki kelimeye dokun. Birden çok olabilir.']},
  donustur: {ad: 'Cümleyi dönüştür', ar: 'إِنَّ + مُبْتَدَأٌ', not: 'İnne, kâne ya da çoğulla değiştir', nasil: ['Cümlede istenen değişikliği yap.', 'Değişiklikten sonra renkli kelimenin sonu ne olur, onu seç.']},
  kur: {ad: 'Cümleyi kur', ar: 'الْبَابَ طَرَقَ', not: 'Dağınık kelimeleri diz', nasil: ['Cümle kitaptan alındı, kelimeleri karışık.', 'Türkçesine bakarak kelimelere sırayla dokun. Cümle sağdan sola kurulur.', 'Arapçada başka bir sıra da doğru olabilir. Burada kitaptaki sıra istenir.']},
  sec: {ad: 'İ’râbını seç', ar: 'جُمْلَةٌ أَمْ خَبَرٌ؟', not: 'Haber çeşitleri, ma’rife ve nekre …', nasil: ['Renkli kelimenin ya da bölümün i’râbını seç.', 'Şıklar birbirine yakındır. Kelimenin cümledeki işini düşün.']},
  karisik: {ad: 'Karışık', nasil: ['Sorular kısa etkinliklerden karışık gelir.', 'İlk denemede ve yardımsız yaptıkların sayılır.', 'Çıkarsan kaldığın yerden sürer.']}
};
/* soru: [etkinlik, cümle, kelime, parça, ek]. Hocanın hazır cümleleri: cümle yerine 'x<n>' (T.don), 'y<n>' (T.sec). Sorulan kelimenin konuları görülmüştür. Konu ya da ders seçiliyse sorulan kelime o konudandır */
const HVZ = {}, gd = (p, v, a) => konular(p).every(k => a ? gor(k, v) : isl(k, v)), ORN = {};
/* çok cümlede her tur için rastgele 600 cümleye bakılır (denemede hepsine) */
const orn = s => { const L = suz(s), a = suzA(s); if (L.length <= 600 || window.IRTEST.tum) return L; return ORN[a] = ORN[a] || kar(L).slice(0, 600); };
const ornSil = s => { const a = suzA(s); if (ORN[a]) { delete ORN[a]; Object.keys(HVZ).forEach(k => { if (k.indexOf(a) === 0) delete HVZ[k]; }); } };
function havuz(e, s = R.s) {
  const an = suzA(s) + '|' + e; if (HVZ[an]) return HVZ[an];
  const L = orn(s), g = suz(s).g, K = secK(s), B = s.K.length || s.N.length ? sKit(s) : BK, tekK = K.length === 1 ? K[0] : -1; let h = [];
  const her = (kos, ek = () => 0) => L.forEach(c => { const {v, ks} = g.get(c), f = ks.map(k => T.konu[k][5]), F = ks.length && f.every(Boolean) ? p => f.some(z => z(p)) : null; c.w.forEach((w, i) => w.forEach((p, j) => { if ((!F || F(p)) && gd(p, v, e === 'adim') && kos(c, p, i, j, w, v)) h.push([e, c.id, i, j, ek(c, i, j)]); })); });
  const hazir = (D, x, ki, bi) => { if (!K.length && s.D.length && !s.K.length) return; D.forEach((d, n) => { if (B.includes(d[bi]) && (!K.length || K.includes(d[ki]))) h.push([e, x + n, 0, 0, 0]); }); }, al = (c, k) => { const q = g.get(c); return (!q.ks.length || q.ks.includes(k)) && isl(k, q.v); };
  if (e === 'adim') her((c, p, i, j) => c.w.length > 1 && !p.gz && (p.t === 1 || !!p.k && (!p.m || (b => b.k && !b.m && !b.gz)(c.w[p.mi][p.mj]))));
  else if (e === 'koy') her((c, p, i, j, w) => c.w.length > 1 && !!bicim(w, j));
  else if (e === 'yanlis') her((c, p, i, j) => c.w.length > 2 && yanlislar(c, i, j).length > 0);
  else if (e === 'avla') her((c, p) => c.w.length > 2 && p.k && !p.gz && p.c !== 'ضمير متصل' && !c.w.some(w => w.some(q => q.k === p.k && (q.gz || q.c === 'ضمير متصل')) || w.filter(q => q.k === p.k).length > 1));
  else if (e === 'donustur') { ['لَنْ', 'لَمْ'].forEach((ek, n) => her((c, p, i, j, w, v) => { if (!isl(28, v) || p.t !== 1 || p.a !== 'الضمة' || j || w.some(q => !q.gz && q !== p && q.k !== 'مفعول به') || !bicim(w, j)) return false; const on = i ? c.w[i - 1] : null;
      return !(on && on.some(q => q.t !== 0 || /موصول|استفهام/.test(q.c))) && !(n && /[اوي][^\u064b-\u0652]$/.test(duz(p.w).slice(0, -1))) && nokta(c) !== '؟' && !(n && w[w.length - 1] === p && /^ا[^\u064b-\u0650]/.test(c.yz[i + 1] || '')) && !c.yz.some(z => /^(سَوْفَ|قَدْ|غَدًا|أَمْسِ)/.test(z)); }, () => n)); hazir(T.don, 'x', 0, 5); }
  else if (e === 'kur') h = L.filter(c => c.w.length > 2 && c.w.length < 7 && new Set(c.yz).size === c.yz.length).map(c => [e, c.id, 0, 0, 0]);
  else if (e === 'sec') { her((c, p, i, j) => p.t < 2 && !(p.t === 0 && !p.k) && !!secenek(c, i, j));
    L.forEach(c => c.n.forEach((n, i) => { const k = /صِّلَةِ/.test(n[1]) ? 43 : 7; if (HAB.includes(n[1]) && al(c, k)) h.push([e, c.id, i, -1, 0]); }));
    L.forEach(c => { if (c.ct !== null && c.ct < 2 && al(c, 1)) h.push([e, c.id, 0, -2, 0]); });
    L.forEach(c => c.w.forEach((w, i) => { if (al(c, 13) && w.some(p => p.gz && p.k === 'فاعل' && /^\((هُوَ|هِيَ|أَنَا|أَنْتَ|نَحْنُ)\)$/.test(p.w))) h.push([e, c.id, i, -3, 0]); }));
    hazir(T.sec, 'y', 0, 5); if ([1, 2, 7, 13].includes(tekK)) h = h.filter(q => q[3] < 0 || q[1][0] === 'y'); }
  return HVZ[an] = h;
}
/* turda soru çeşitleri dengeli gelsin: hazır cümleler, bölümler, türler ve kelimeler sırayla */
const denge = h => { const g = {}; kar(h).forEach(q => { const a = /^[xy]\d+$/.test(q[1]) ? q[1][0] : q[3] < 0 ? q[3] : q[0] === 'donustur' ? 'd' + q[4] : 0; (g[a] = g[a] || []).push(q); }); const G = kar(Object.values(g)), r = []; while (r.length < h.length) G.forEach(l => { if (l.length) r.push(l.pop()); }); return r; };
/* n soru: karışıkta etkinlikler sırayla gelir, adım adım en çok bir kez; cümle turda bir kez */
function turKur(e, n = 10) {
  const s = alS(); ornSil(s); const K = (e === 'karisik' ? kar(['koy', 'yanlis', 'avla', 'donustur', 'kur', 'sec', 'adim']) : [e]).map(x => { const h = denge(havuz(x, s)); return x === 'adim' && e === 'karisik' ? h.slice(0, 1) : h; }), q = [], g = new Set(), yed = []; let al = true;
  while (q.length < n && al) { al = false; for (const h of K) { while (h.length && q.length < n) { const z = h.shift(); al = true; if (g.has(z[1])) { if (yed.length < n) yed.push(z); continue; } g.add(z[1]); q.push(z); break; } } }
  return {e, ad: ETK[e].ad, q: kar(q.concat(yed.slice(0, n - q.length))), i: 0, ok: 0, yan: []};
}
/* TR: {e, ad, q, i, ok, yan: yapılamayan sorular, bt: bu soru bitti} */
let TR = null, Q = null;
const hzr = id => { const m = /^([xy])(\d+)$/.exec(id); return m && (m[1] === 'x' ? T.don : T.sec)[m[2]]; };
const sakT = () => { R.tur = {e: TR.e, q: TR.q, i: TR.i, ok: TR.ok, yan: TR.yan, bt: TR.bt ? 1 : 0, ks: Q && Q.y && !TR.bt ? 1 : 0}; yaz(); };
function turAc(r) { if (!ETK[r.e] || !Array.isArray(r.q) || !r.q.length || r.q.some(s => !ETK[s[0]] || !hzr(s[1]) && !bulC(s[1]))) { if (R.tur === r) delete R.tur; return null; } return {e: r.e, ad: ETK[r.e].ad, q: r.q, i: r.i, ok: r.ok, yan: r.yan || [], bt: r.bt, ks: r.ks}; }
/* hazır cümledeki kelimenin sonunun alabileceği biçimler */
function bicimH(w, fiil) { const y = (g, L) => ({g, l: L.map(x => g + x)}); let m, r;
  if ((m = /^(.*َ)(انِ|يْنِ)$/.exec(w))) r = y(m[1], ['انِ', 'يْنِ']); else if ((m = /^(.*)(ُونَ|ُوا)$/.exec(w)) && fiil) r = y(m[1], ['ُونَ', 'ُوا']); else if ((m = /^(.*)(ُونَ|ِينَ)$/.exec(w))) r = y(m[1], ['ُونَ', 'ِينَ']);
  else if ((m = /^(.*)(ٌ|ًا|ً|ٍ)$/.exec(w))) r = y(m[1], ['ٌ', /ة$/.test(m[1]) ? 'ً' : 'ًا', 'ٍ']); else { m = /^(.*)[َُِْ](\u0651?)$/.exec(w); r = {g: m[1] + m[2], l: (fiil ? ['ُ', 'َ', 'ْ'] : ['ُ', 'َ', 'ِ']).map(x => m[1] + x + m[2])}; }   /* şeddeli sonda hareke şeddeden önce yazılıdır */
  r.d = r.l.indexOf(w); if (r.l.length === 2) r.g += '…'; return r; }
const DIP = {32: ['Yeni cümlede bu kelimenin konumu ne oldu?', 'كَانَ ve benzerleri ismini ref’, haberini nasb eder.'], 33: ['Yeni cümlede bu kelimenin konumu ne oldu?', 'إِنَّ ve benzerleri ismini nasb, haberini ref’ eder.'], 18: ['Kelime mübtedâ ya da haberdir, yani merfûdur. Sayısı değişince ref’ alâmeti ne olur?', 'Müsennânın ref’ alâmeti eliftir. Cemi müzekker sâlimin ref’ alâmeti vâvdır.'], 15: ['Yeni cümlede bu kelimenin konumu ne oldu?', 'Fâil kalkınca mef’ûl onun yerine geçer. Nâib-i fâil olur, merfûdur.'], 28: ['Fiilin önündeki edat ne yapar: nasb mı eder, cezm mi?', 'لَنْ muzâriyi nasb eder. Beş fiilde nasb alâmeti nûnun düşmesidir, öbürlerinde fethadır.'], 29: ['Fiilin önündeki edat ne yapar: nasb mı eder, cezm mi?', 'لَمْ muzâriyi cezm eder. Alâmeti sükûndur.']};
function soruKur() {
  const [e, id, i, j, ek] = TR.q[TR.i], H = hzr(id), c = H ? null : bulC(id), w = c && c.w[i]; TR.bt = false; M = null;
  Q = {e, c, i, j, y: TR.ks || 0, yd: 0, n: 0, s: [], H, yz: c && c.yz}; TR.ks = 0;
  if (e === 'adim') { M = yeniM(c, i, j); if (R.kisa) { M.bas = 2; adimBas(); M.atla = c.w[i][j].t ? ['t'] : ['t', 'c']; M.v[i][j] = M.atla.slice(); } adimCiz(); return; }
  const yv = (i, j, no = i) => { const b = bicim(c.w[i], j), t = x => yerine(c.w[i], j, x), p = c.w[i][j]; return {no, l: b.l.map(t), d: b.d, g: t(b.g + (b.l.length === 2 ? '…' : '')), ir: [p.w, metin(p)], ip: n => ipucuK(c, i, j, n)}; };
  if (e === 'koy') { const f = [], v = sev(c); c.w.forEach((z, a) => { const b = z.findIndex((p, n) => bicim(z, n) && gd(p, v)); if (a !== i && b >= 0) f.push([a, b]); }); Q.yv = [[i, j], ...kar(f).slice(0, 2)].sort((a, b) => a[0] - b[0]).map(([a, b]) => yv(a, b)); }
  if (e === 'yanlis') Q.t = yerine(w, j, bicim(w, j).l[kar(yanlislar(c, i, j))[0]]);
  if (e === 'avla') Q.ar = c.w.reduce((r, z, a) => { if (z.some(p => p.k === w[j].k)) r.push(a); return r; }, []);
  if (e === 'donustur') { if (H) { Q.yz = H[3].split(' ').map(z => z.replace(/[[\]]/g, '')); Q.gorev = H[2]; Q.ilk = H[1]; Q.kn = [H[0]]; let n = 0; Q.yv = H[3].split(' ').reduce((r, z, no) => { const m = /^\[(.+)\]$/.exec(z); if (m) { const t = H[4][n++], ge = /مُضَافٌ إِلَيْهِ/.test(t); r.push({no, ...bicimH(m[1], /^فِعْل/.test(t)), ir: [m[1], t], ip: k => ge ? ['Bu kelime yeni cümlede de aynı işi yapıyor mu?', 'Muzâfun ileyh yine mecrûrdur. Başa gelen harf onu değiştirmez.'][k < 2 ? 0 : 1] : DIP[H[0]][k < 2 ? 0 : 1]}); } return r; }, []); }
    else { const E = ['لَنْ', 'لَمْ'][ek], y = yv(i, j, i + 1), t = y.l[y.d = ek ? 2 : 1]; Q.yz = [...c.yz.slice(0, i), E, ...c.yz.slice(i)]; Q.gorev = (i ? 'Fiilin önüne ' : 'Başına ') + E + ' getir.'; Q.ilk = c.c; Q.kn = [ek ? 29 : 28]; y.ir = [t, metin(Object.assign({}, w[j], ek ? {g: 3, a: 'السكون'} : {g: 1, a: 'الفتحة'}))]; y.ip = n => n < 2 ? DIP[28][0] : ek ? 'لَمْ muzâriyi cezm eder. Alâmeti sükûndur.' : 'لَنْ muzâriyi nasb eder. Alâmeti fethadır.'; Q.yv = [y]; } }
  if (e === 'kur') { do Q.sr = kar(c.yz.map((z, a) => a)); while (Q.sr.every((x, a) => x === a)); }
  if (e === 'sec') { const S = H ? H[3] : secenek(c, i, j); Q.d = S[0]; Q.L = kar(S); if (H) { Q.yz = H[1].split(' '); Q.kn = [H[0]]; } const bl = H ? H[2] : j === -1 ? c.n[i][0] : j === -2 ? c.c : null, L = bl && bl.split(' '), s = bl ? Q.yz.findIndex((z, a) => L.every((q, k) => temiz(Q.yz[a + k] || '') === temiz(q))) : i; Q.al = [s, bl ? s + L.length - 1 : i]; Q.bl = bl; }
  ciz();
}
/* hazır cümlelerin kaynağı */
const KYN = () => Q.H ? Q.e === 'donustur' ? {b: Q.H[5], s: Q.H[6]} : {b: Q.H[5], s: Q.H[6]} : Q.c;
function secIns() {
  const k = Q.H ? Q.H[0] : Q.j === -2 ? 1 : Q.j === -3 ? 13 : 0, p = Q.H || Q.j < 0 ? null : Q.c.w[Q.i][Q.j];
  if (k === 2) return 'Renkli kelime ma’rife mi, nekre mi?'; if (k === 1) return 'Bu nasıl bir cümledir?'; if (k === 13) return 'Renkli fiilin fâili nedir?';
  return !p ? 'Renkli kısmın i’râbı hangisidir?' : p.gz ? `Bu fiildeki zamirin i’râbı hangisidir: ${p.w.slice(1, -1)}` : Q.c.w[Q.i].filter(q => !q.gz).length > 1 ? `Renkli kelimedeki şu parçanın i’râbı hangisidir: ${p.w}` : 'Renkli kelimenin i’râbı hangisidir?';
}
function ciz() {
  const c = Q.c, e = Q.e, n = Q.s.length, son = TR.bt, p = c && c.w[Q.i] && c.w[Q.i][Q.j], ks = z => z.slice(temiz(z).length); let ins, ic = '', sk = '', dg = [['ipucu', 'İpucu'], ['cevap', 'Cevabı göster']];
  if (Q.yv) {
    ins = e === 'donustur' ? Q.gorev : Q.yv.length > 1 ? 'Renkli kelimelerin sonunu sırayla seç.' : 'Renkli kelimenin sonunu seç.';
    if (e === 'donustur') ic = `<p class="ilk ar" lang="ar">${esc(Q.ilk)}</p>`;
    ic += `<div class="icb">${cumleH(Q.yz, (z, i) => { const a = Q.yv.findIndex(y => y.no === i), y = Q.yv[a]; return !y ? `<span>${esc(z)}</span>` : a < n ? `<span class="tmm">${esc(y.l[y.d] + ks(z))}</span>` : `<span class="${a === n ? 'rnk' : 'bkl'}">${esc(y.g + ks(z))}</span>`; })}</div>`;
    if (!son) { const y = Q.yv[n]; sk = `<div class="dok">${y.l.map((t, i) => `<button class="opt" data-o="${i}">${AR(t)}</button>`).join('')}</div>`; }
  } else if (e === 'yanlis' || e === 'avla') {
    ins = e === 'yanlis' ? 'Bir kelimenin sonu bilerek yanlış yazıldı. O kelimeye dokun.' : `${Q.ar.length > 1 ? `Bu cümlede ${Q.ar.length} tane var, hepsini bul:` : 'Şu kelimeyi bul:'} <b>${esc(T.konum[p.k][2])}</b>`;
    ic = `<div class="icb">${cumleH(Q.yz, (z, i) => { const t = e === 'yanlis' && i === Q.i ? (son ? temiz(z) : Q.t) + ks(z) : z, bl = e === 'avla' ? (son ? Q.ar.includes(i) : Q.s.includes(i)) : son && i === Q.i; return `<button data-o="${i}" class="nk sch ${bl ? 'tmm' : ''}" ${son || bl ? 'disabled' : ''}><span>${esc(t)}</span></button>`; })}</div>`;
  } else if (e === 'kur') {
    ins = `Şu cümleyi kur: <b>${esc(c.a)}</b>`; ic = `<div class="kur sirala ${son ? 'tamam' : ''}">${AR(son ? c.c : Q.s.map(i => temiz(c.yz[i])).join(' ') || '…')}</div>`;
    if (!son) { sk = `<div class="prc sirala">${Q.sr.map(i => `<button class="pr ${Q.s.includes(i) ? 'kul' : ''}" data-o="${i}">${AR(temiz(c.yz[i]))}</button>`).join('')}</div>`; if (n) dg = [['geri', 'Son kelimeyi geri al'], ['ipucu', 'İpucu'], ['cevap', 'Cevabı göster']]; }
  } else {
    ins = secIns(); ic = `<div class="icb">${cumleH(Q.yz, (z, i) => `<span class="${i >= Q.al[0] && i <= Q.al[1] && !(Q.al[0] === 0 && Q.al[1] === Q.yz.length - 1) ? 'rnk' : ''}">${esc(z)}</span>`)}</div>`;
    if (!son) sk = `<div class="isl">${Q.L.map((t, i) => `<button class="opt" data-o="${i}">${AR(t)}</button>`).join('')}</div>`;
  }
  if (son) { const y = KYN(), a = c ? c.a : e === 'sec' ? Q.H[4] : ''; sk = `<p class="mso ${Q.ok ? 'ok' : ''}">${arMix(Q.ms)}</p>${irabS()}${Q.H && Q.H[7] && e === 'sec' ? `<p class="blg">${esc(Q.H[7])}</p>` : ''}${a && e !== 'kur' ? `<p class="kck">${e === 'donustur' ? 'Cümlenin ilk hâlinin anlamı' : 'Anlamı'}: ${esc(a)}</p>` : ''}<p class="kck"><span class="kit k${y.b}">${kaynak(y)}</span>${e === 'donustur' ? ' (cümle uyarlandı)' : ''}</p>`; }
  soruEkrani(`<h2 class="etb2">${esc(ETK[e].ad)}</h2><p class="ins ${son ? 'sk' : ''}">${/<b>/.test(ins) ? ins : arMix(ins)}</p>${ic}${sk}${son ? '' : FB}${alt(son ? [['ileri', TR.i + 1 < TR.q.length ? 'Devam' : 'Bitir', 'pri']] : dg)}`, TR.i / TR.q.length * 100, `${TR.i + 1} / ${TR.q.length}`, {yardim: [ETK[e].ad, ETK[e].nasil], b: KYN().b});
}
/* kademeli ipucu: 1 düşündüren soru, 2 kelimenin konumu, 3 grubu ve alâmet kuralı. n: bu kelimede kaçıncı ipucu */
function ipucuK(c, i, j, n) {
  const p = c.w[i][j]; if (p.t === 1) return n < 2 ? IP.g(c, i, j)[0] : n < 3 ? IP.g(c, i, j)[1] : IP.a(c, i, j)[1];
  if (n < 2) return 'Önce konumunu düşün: Bu kelime cümlede ne yapıyor?';
  if (n < 3) return p.m ? `Konumu ${T.konum[p.k][2]}. Sonu şu kelimeye uyar: ${p.m}` : `Konumu ${T.konum[p.k][2]}. ${IP.k(c, i, j)[1]}`;
  return IP.g(c, i, j)[1] + ' ' + IP.a(c, i, j)[1];
}
const SIP = {1: ['Cümlenin ilk kelimesine bak: isim mi, fiil mi?', 'İsimle başlayan cümle isim cümlesidir. Tam bir fiille başlayan cümle fiil cümlesidir.'], 2: ['Bu kelime belirli bir şeyi mi gösteriyor, herhangi bir şeyi mi?', 'Ma’rife belirlidir: ال almıştır ya da belirli bir isme muzâftır. Nekre belirsizdir.'], 7: ['Haber isimle başlayan bir cümle mi, fiille başlayan bir cümle mi, yoksa zarf ya da harf-i cerle mi kurulmuş?', 'İsimle başlıyorsa isim cümlesi, fiille başlıyorsa fiil cümlesi, zarf ya da harf-i cerle başlıyorsa şibh-i cümledir.'], 13: ['Fâil fiilden önce gelmez. Fiilden sonra açık bir fâil var mı?', 'Açık fâil yoksa fâil fiilin içindeki gizli zamirdir. Fiilin şahsına bak.']};
function ipucuS() {
  const c = Q.c, p = !c || Q.e === 'kur' || Q.j < 0 ? null : c.w[Q.i][Q.j], n = Q.n;
  if (Q.yv) return Q.yv[Q.s.length].ip(n);
  if (Q.e === 'yanlis') return n < 2 ? 'Kelimelerin konumlarını tek tek düşün. Sonu konumuna uymayan hangisi?' : p.t === 1 ? 'Yanlış yazılan kelime bir fiil.' + (n > 2 ? ' ' + IP.g(c, Q.i, Q.j)[1] : '') : `Yanlış yazılan kelimenin konumu ${T.konum[p.k][2]}.` + (n > 2 ? ' ' + IP.k(c, Q.i, Q.j)[1] : '');
  if (Q.e === 'avla') { const [i, k] = Q.ar.filter(x => !Q.s.includes(x)).map(x => [x, c.w[x].findIndex(z => z.k === p.k)])[0]; return n < 2 ? T.konum[p.k][4] : IP.k(c, i, k)[1]; }
  if (Q.e === 'kur') return Q.s.every((x, i) => x === i) ? Q.s.length ? `Sıradaki kelime: ${temiz(c.yz[Q.s.length])}` : `Cümle şu kelimeyle başlıyor: ${temiz(c.yz[0])}` : `Dizdiğin sıra kitaptakinden farklı. Son kelimeyi geri al. Cümle şu kelimeyle başlıyor: ${temiz(c.yz[0])}`;
  if (Q.H) return SIP[Q.H[0]][n < 2 ? 0 : 1]; if (Q.j === -2) return IP.ct(c)[n < 2 ? 0 : 1]; if (Q.j === -3) return SIP[13][n < 2 ? 0 : 1];
  if (!p) { const d = Q.d; return /صِّلَةِ/.test(d) ? n < 2 ? 'Bu bölümden hemen önce ne var?' : 'Önünde ism-i mevsûl var. Mevsûlün anlamını tamamlayan cümle sıla cümlesidir.' : n < 2 ? 'Bu bölüm isimle mi başlıyor, fiille mi, yoksa zarfla ya da harf-i cerle mi?' : /فِعْلِيَّةٌ/.test(d) ? 'Bölüm fiille başlıyor. Mübtedâ hakkında bilgi veriyor.' : /اسْمِيَّةٌ/.test(d) ? 'Bölüm isimle başlıyor, kendi içinde mübtedâsı ve haberi var. Baştaki mübtedâ hakkında bilgi veriyor.' : 'Bölüm zarfla ya da harf-i cerle başlıyor. Mübtedâ hakkında bilgi veriyor.'; }
  return IP[p.t === 1 ? p.b ? 'b' : 'g' : 'k'](c, Q.i, Q.j)[n < 2 ? 0 : 1];
}
/* cevaptan sonra sorulan kelimenin i'râbı yazılır; cümle kurmada cümlenin bütün i'râbı */
function irabS() {
  const c = Q.c, sr = (a, b, r = '') => `<div class="ist"><b class="ar ${r}" lang="ar">${esc(a)}</b>${AR(b)}</div>`, pr = p => sr(p.w, metin(p), renk(p));
  return `<div class="isn">${Q.yv ? Q.yv.map(y => sr(...y.ir)).join('') : Q.e === 'avla' ? Q.ar.map(i => pr(c.w[i].find(p => p.k === c.w[Q.i][Q.j].k))).join('') : Q.e === 'yanlis' ? pr(c.w[Q.i][Q.j]) : Q.e === 'kur' ? c.w.map(w => w.map(pr).join('')).join('') : sr(Q.bl ? temiz(Q.bl) : Q.j === -3 ? kelime(c, Q.i) : c.w[Q.i][Q.j].w, Q.d)}</div>`;
}
function bitti(ms) {
  const ok = !Q.y && !Q.yd; TR.bt = true; if (ok) TR.ok++; else TR.yan.push(TR.i);
  const p = !Q.c || Q.e === 'kur' || Q.j < 0 ? null : Q.c.w[Q.i][Q.j]; Q.kn = Q.kn || (p ? konular(p) : Q.e === 'sec' ? [Q.j === -2 ? 1 : Q.j === -3 ? 13 : /صِّلَةِ/.test(Q.d) ? 43 : 7] : []); konuYaz(Q.kn, ok);
  if (!ok && Q.kn.length) { TR.kt = TR.kt || []; const k = Q.kn.find(x => !SRB.includes(x)); TR.kt.push(k === undefined ? Q.kn[0] : k); }
  sakT(); if (Q.e === 'adim') return; Q.ok = Q.ok !== false; Q.ms = ms || (ok ? 'Doğru.' : 'Tamamdır.'); ciz(); scrollTo(0, 0); $('[data-is=ileri]').focus({preventScroll: true});
}
function yanildi(b, on = '') { Q.y++; Q.n++; beep(false); if (b) bump(b); sakT(); fb('no', 'Olmadı.', SAT(on + ipucuS())); }
function kisaCevap(b) {
  if (!Q || TR.bt) return; const o = +b.dataset.o;
  if (Q.yv) { const y = Q.yv[Q.s.length]; if (o !== y.d) return yanildi(b); beep(true); Q.n = 0; Q.s.push(o); if (Q.s.length === Q.yv.length) bitti(); else ciz(); }
  else if (Q.e === 'yanlis') { if (o !== Q.i) return yanildi(b, 'Bu kelime doğru yazılmış. '); beep(true); bitti(`Buldun. Doğrusu: ${temiz(Q.c.yz[Q.i])}`); }
  else if (Q.e === 'avla') { if (!Q.ar.includes(o)) return yanildi(b); beep(true); Q.n = 0; Q.s.push(o); if (Q.s.length === Q.ar.length) bitti(Q.y ? 'Buldun.' : ''); else { ciz(); fb('ok', 'Biri tamam.', `<span>${Q.ar.length - Q.s.length} tane daha var.</span>`); } }
  else if (Q.e === 'kur') { Q.s.push(o); if (Q.s.length < Q.c.yz.length) return ciz(); if (Q.s.every((x, i) => x === i)) { beep(true); bitti(); } else { Q.s = []; Q.yk = (Q.yk || 0) + 1; if (Q.yk > 1) Q.y++; ciz(); beep(false); fb('no', 'Örnekteki diziliş bu değil.', SAT(`Bazen birden çok diziliş doğru olabilir. Aradığımız cümle şu kelimeyle başlıyor: ${temiz(Q.c.yz[0])}`)); } }
  else if (Q.L[o] === Q.d) { beep(true); bitti(); } else yanildi(b);
}
function turSonu() {
  const n = TR.q.length, y = TR.ok / n, kal = TR.yan.map(i => TR.q[i]), kt = [...new Set(TR.kt || [])].slice(0, 4); M = Q = null; R.et[TR.e] = [((R.et[TR.e] || [0])[0]) + 1, TR.ok, n]; delete R.tur; yaz();
  soruEkrani(`<div class="end"><div class="snc ${y < .5 ? 'az' : ''}" style="--p:${Math.round(y * 100)}"><b>${TR.ok}<small> / ${n}</small></b></div><div><h1>Bitti</h1><p>Bu kadar soruyu ilk denemede ve yardımsız çözdün.</p></div></div>
    ${kt.length ? `<div class="bdb"><h2 class="ara">Tekrar etmen iyi olur</h2><div class="dft ise">${kt.map(k => `<button class="sr" data-tk="${k}"><span>${esc(konuAd(k))}</span>${AR(T.konu[k][2])}</button>`).join('')}</div></div>` : ''}`
    + alt([['bitir', 'Bitir'], kal.length ? ['tekrar', kal.length === 1 ? 'Bu soruyu tekrar çöz' : `Bu ${kal.length} soruyu tekrar çöz`, 'pri'] : ['yenitur', 'Yeni 10 soru', 'pri']]), 100, '');
  TR.kal = kal;
}
const turBas = t => { if (!t.q.length) return; TR = t; R.tur = null; sakT(); if (location.hash === '#calis') soruKur(); else location.hash = '#calis'; };
const kontrol = () => { const p = M.c.w[M.tek][M.tj], e = eksik(p, $('#sonuc').value); if (!$('#sonuc').value.trim()) return fb('no', 'Önce i’râbını yaz.'); if (!e.length) { M.kendi = true; ileriM(simdi()); scrollTo(0, 0); } else { M.y++; beep(false); fb('no', 'Eksik ya da yanlış:', `<span>${e.join(', ')}</span>`); } };

/* ---------- düğmeler */
const IS = {
  tam: () => git('#tam'), alis: () => { location.hash = '#alis'; }, sec: () => { SD = location.hash || '#irab'; SS = null; location.hash = '#sec'; }, sbas: () => { if (SD === '#alis' || SD === '#tam') git(SD); else location.replace('#tam'); },
  baska: () => { delete R.yar; AC = siradaki(AC); yaz(); ana(); }, surdur: () => { TR = null; location.hash = '#calis'; },
  gec: () => { M.bas = 2; M.dn = 0; M.sonAd = ''; sakM(); tamCiz(); }, yeni: () => { delete R.yar; AC = siradaki(M.c); M = yeniM(AC); yaz(); tamCiz(); scrollTo(0, 0); },
  bastan: () => { AC = M.c; M = yeniM(M.c); tamCiz(); scrollTo(0, 0); }, hepsi: () => goster(true), goster: () => goster(false),
  sonra: () => { const n = M.hal.findIndex((h, i) => !h && i > M.sec); kelimeAc(n >= 0 ? n : M.hal.indexOf('')); },
  ipucu: () => { if (M) { const q = simdi(); M.yd++; M.dn = (M.dn || 0) + 1; tkl(q.ad); sakM(); fb('', 'İpucu', SAT(M.dn > 1 && q.i2 ? q.i2 : q.i1)); } else { Q.yd++; Q.n++; const t = ipucuS(); fb('', 'İpucu', SAT(t)); sakT(); } },
  cevap1: () => { M.yd++; ileriM(simdi()); scrollTo(0, 0); }, kontrol,
  cevap: () => { Q.yd++; Q.ok = false; if (Q.yv) Q.s = Q.yv.map(y => y.d); bitti(Q.e === 'yanlis' ? `Yanlış yazılan kelimenin doğrusu: ${temiz(Q.c.yz[Q.i])}` : 'Cevap aşağıda.'); }, geri: () => { Q.s.pop(); ciz(); },
  ileri: () => { TR.i++; TR.bt = false; if (TR.i < TR.q.length) { Q = null; sakT(); soruKur(); scrollTo(0, 0); } else { turSonu(); scrollTo(0, 0); } }, bitir: () => git('#alis'),
  tekrar: () => turBas({e: TR.e, ad: TR.ad, q: TR.kal, i: 0, ok: 0, yan: []}), yenitur: () => turBas(turKur(TR.e))
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !b.closest('#ana,#bas')) return; const d = b.dataset;
  if (d.is) IS[d.is](); else if (d.kapat !== undefined) git(location.hash === '#calis' ? '#alis' : '#irab');
  else if (b.id === 'yrd') { const y = $('#yard'), a = y.hidden; y.hidden = !a; b.setAttribute('aria-expanded', a); }
  else if (d.et) turBas(turKur(d.et)); else if (d.w !== undefined) { if (!kilit && !b.disabled) kelimeAc(+d.w); }
  else if (d.o !== undefined) { if (M) tamCevap(b); else kisaCevap(b); }
  else if (d.g) { SEK = d.g; sec(); scrollTo(0, 0); }
  else if (d.rf) { secKoy({K: [+d.rf]}); location.hash = '#tam'; }
  else if (d.tk) { const s = nrm({K: R.s.K, N: [+d.tk]}); secKoy(suz(s).length ? s : {N: [+d.tk]}); location.hash = '#tam'; }
  else Object.keys(SC).some(k => d[k] !== undefined && (SC[k](d[k]), true));
});
document.addEventListener('change', e => { if (e.target.id === 'kisa') { R.kisa = e.target.checked ? 1 : 0; yaz(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'sonuc') { e.preventDefault(); kontrol(); } });

/* ---------- adres */
/* ekranın istediği kitaplar. Karışıkta ekran tek kitapla açılır, öbürleri arkadan iner */
let ILK = 0;
function gerek(h) {
  const r = h === '#calis' && !TR && R.tur && Array.isArray(R.tur.q) ? R.tur.q.map(q => parseInt(q[1], 10)).filter(b => KITAPLAR[b]) : [];
  if (h === '#sec') return BK; if (h === '#calis') return r; if (h === '#tam' && R.yar && KITAPLAR[parseInt(R.yar.id, 10)] && !SS) r.push(parseInt(R.yar.id, 10));
  if (!bos()) return [...new Set([...r, ...sKit()])]; if (!BK.some(var_)) { if (!ILK) { let n = Math.random() * window.IRTOP; ILK = BK.find(b => (n -= window.IRSAY[b]) <= 0) || BK[0]; } r.push(ILK); } if (R.yar && KITAPLAR[parseInt(R.yar.id, 10)]) r.push(parseInt(R.yar.id, 10)); return [...new Set(r)];
}
function ac_() {
  const h = location.hash || '#irab', soru = h === '#tam' || h === '#calis', G = gerek(h); kilit = false; const u = $('.ucan'); if (u) u.remove();
  if (G.some(b => !var_(b))) { if (!$('#ana').innerHTML.trim() || h === '#sec') { if (h === '#sec') document.body.classList.remove('soru'); $('#ana').innerHTML = '<p class="bekle">Cümleler açılıyor…</p>'; } yukle(G, () => { if ((location.hash || '#irab') === h) ac_(); }); return; }
  if (h !== '#sec') secCik();
  if (!soru) { document.body.classList.remove('soru'); M = TR = Q = null; }
  if (h === '#sec') sec(); else if (h === '#alis') alis();
  else if (h === '#tam') { Q = TR = null; M = acM(); sakM(); tamCiz(); }
  else if (h === '#calis') { if (!TR) { TR = R.tur && turAc(R.tur); if (TR && TR.bt) { TR.i++; TR.bt = false; } } if (!TR) { location.replace('#alis'); return; } if (TR.i >= TR.q.length) turSonu(); else soruKur(); }
  else ana();
  YER.git(soru); if (bos()) arka();
}
/* kitabın dosyası bir kez iner */
const INEN = {};
function yukle(L, son) {
  const k = L.filter(b => !var_(b)); let n = k.length; if (!n) { son(); return; }
  k.forEach(b => { (INEN[b] = INEN[b] || []).push(() => { if (!--n) son(); }); if (INEN[b].length > 1) return;
    const s = document.createElement('script'), bit = () => { const f = INEN[b]; delete INEN[b]; return f; }; s.src = `k${b}.js?v=${KITAPLAR[b]}`; s.onload = () => bit().forEach(f => f()); s.onerror = () => { bit(); s.remove(); if ($('.bekle') || !$('#ana').innerHTML.trim()) $('#ana').innerHTML = '<p class="kck">Cümleler açılamadı. İnternetini kontrol edip sayfayı yenile.</p>'; }; document.head.append(s); });
}
let ARK = false;
function arka() { if (ARK) return; ARK = true; const sr = () => { const b = BK.find(x => !var_(x)); if (b) yukle([b], () => setTimeout(() => { kur(b); setTimeout(sr, 60); }, 60)); }; setTimeout(sr, 700); }
/* denetim: irab/dene.py, dene_tur.py, dene_tam.py */
window.IRTEST = {dog: () => Q && Q.e !== 'adim' ? (TR.bt ? null : Q.yv ? Q.yv[Q.s.length].d : Q.e === 'yanlis' ? Q.i : Q.e === 'avla' ? Q.ar.find(i => !Q.s.includes(i)) : Q.e === 'kur' ? Q.s.length : Q.L.indexOf(Q.d)) : M && simdi() ? simdi().d : null, ad: () => M && simdi() ? simdi().ad : '', yerine, kelime, kur, metin, havuz, bicim, bicimH, yanlislar, secenek, turKur, suz, sev, bos, secAd, secKs, bulC, nrm, BK, hepsi: f => yukle(BK, f), yeniK, secK, konular, simdi, sorular, yeniM, eksik, okunus, uzun, fyapi, renkW, ip: IP, X, M: () => M, ac: c => { delete R.yar; AC = c; M = yeniM(c); tamCiz(); }, sec: s => { R.s = nrm(s); R.y = null; }};
if (!location.hash) location.replace('#irab'); ac_(); addEventListener('hashchange', ac_);
addEventListener('pageshow', e => { if (e.persisted) { R = oku(); ac_(); } });
})();
