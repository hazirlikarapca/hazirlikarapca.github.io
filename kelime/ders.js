/* Kelime ve konu sayfasının ortak kodu (Ö, 2026-12-25, KURAL §4.5 ve §8.3). Her ders sayfası veri.js'ten sonra bunu yükler.
   window.VERI: dersin verisi. window.DERS: {ek: {yazılış: ses}, once, sonra} ders sayfasından. */
/* Kod işlev içindedir, düz { … } içinde değil: iOS 16 Safari'de düz bloktaki function'lar bloğun const'larını bulamıyor (Can't find variable: TKR, 2026-12-31). */
(() => {
const V = window.VERI, DR = window.DERS || {}, TKR = !!V.tekrar, KH = V.kel, K = V.kel.filter(e => !e.tk);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const IC = {
  spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>'
};
const AR = t => `<span class="ar">${t}</span>`;
const spk = (au, cls = '') => au ? `<button class="spk ${cls}" data-say="${esc(au)}" aria-label="Dinle">${IC.spk}</button>` : '';
const B = t => `<b>${t}</b>`;
const KIT = s => `<span class="kit k${V.kitap}">${esc(s)}</span>`;
const KT = V.kitap + '. kitap s.';
/* kitaptaki eş / zıt anlam etkinlikleri: esanlam, esanlam2, … (bir derste birden çok olabilir) */
/* 4/D2'de es yalnız çift listesidir (s.22), öbür derslerde etkinlik listesi */
const ESL = !V.es ? [] : Array.isArray(V.es) && V.es[0] && !V.es[0].cift ? [{t: 'Eş anlamlısını bul', s: 22, ins: 'Kelimeyi eş anlamlısıyla eşleştir.', ha: '(أ)', hb: '(ب)', cift: V.es}] : [].concat(V.es);
ESL.forEach(z => z.cift.forEach(c => { c.at = FIIL.es(c.a, c.at, z.kb || V.kitap); c.bt = FIIL.es(c.b, c.bt, z.kb || V.kitap); }));
const ESN = ESL.map((z, i) => 'esanlam' + (i ? i + 1 : ''));
const ESO = n => ESL[ESN.indexOf(n)];
const ESS = z => `${z.kb || V.kitap}. kitap s.${z.s}`;
/* kelimenin geçtiği kitap (genel alıştırmadan katılan kelimeler önceki kitaptan olabilir) */
const KITW = e => `<span class="kit k${e.kb || V.kitap}">${e.kb || V.kitap}. kitap s.${esc(e.p)}</span>`;
const TURAD = {f: 'fiil', i: 'isim', h: 'edat', t: 'ifade'};
/* türü: Arapçanın hemen solunda, soluk (Ö, 2026-12-30) */
const TUR = e => `<small class="ttr">(${TURAD[e.t]})</small>`;
/* parantezli ek bilgi küçük yazılır */
const KW = k => { const m = String(k).match(/^(.*?)\s*\(([^)]*)\)$/); return m ? `<span class="ar">${esc(m[1])} <small class="pn">(${esc(m[2])})</small></span>` : AR(esc(k)); };
/* Türkçe cümledeki Arapça: yalnız tek kelime/ifade. Arapça virgül (،) ve formül işaretleri yazıya karışmaz;
   formüller ayrı veridir, kendi sağdan sola kutusunda gösterilir (KURAL §3 "Karışık yazı"). */
const arMix = s => esc(s).replace(/([؀-؋؍-ۿ](?:[؀-؋؍-ۿ]| (?=[؀-؋؍-ۿ]))*)/g, '<span class="ar">$1</span>').replace(/([A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]+-i)(?= )/g, '<span class="nw">$1</span>');
/* d = [[etiket, Arapça], …]; Arapçası boş olan yalnız etikettir (müennes isim) */
const DIGER = e => e.d && e.d.length ? `<span class="dh">${e.d.map(([t, a]) => `<span><small>${t}</small>${a ? (HS(a) ? `<button class="hsb" data-say="${esc(HS(a))}">${KW(a)}</button>` : KW(a)) : ''}</span>`).join('')}</span>` : '';
const ceviri = e => e.ct ? `<span class="ct">${esc(e.ct).replace(/\[([^\]]*)\]/g, '<b>$1</b>')}</span>` : '';
const cumleHl = e => e.h ? esc(e.c).replace(esc(e.h), `<span class="hl">${esc(e.h)}</span>`) : esc(e.c);
/* KH: sondaki tekrar kelimeleri de içerir (önceki derste verilmiş, tk); onlar yalnız boşlukta şık olur */
KH.forEach(e => { e.v = e.t === 'f'; e.x = e.x || [];
  /* fiil anlamı kitaba göre (fiil.js); m: tablodaki mastar. Bir sorunun bütün şıkları sorulan kelimenin kitabına uyar. */
  const kt = TKR ? +String(e.an).split('-')[1] : V.kitap; e.kt = kt; e.m = FIIL.mastar(e.a);
  e.a = FIIL.anlam(e.k, e.a, kt);
  (e.ys || []).forEach(c => { if (c.a) c.a = FIIL.anlam(c.k, c.a, kt); }); });
const KC = K.filter(e => e.y);
const KE = K.filter(e => e.t === 'h' || e.t === 't');   /* eşleştir: yalnız ifade ve edatlar */

/* ---------- ilerleme (yalnız bu cihazda, ilerleme.js) */
const AN = 'kt-' + V.kitap + '-' + V.ders;
const P = TKR ? {best: {}, bt: {}, zor: [], sur: {}, w: {}} : HA.ders(AN);
/* kelime listesini tutmayan eski kayıtta, yarıda kalan etkinlik yalnız kelime sayısı aynıysa sürer */
if (!TKR) { if (!P.kl) Object.keys(P.sur).forEach(k => { if (P.sur[k].n !== K.length) delete P.sur[k]; }); HA.tasi(P, KH.map(e => e.k)); }
/* n: dersin kelime sayısı, og: öğrenilen; kitap sayfası bunları gösterir. Listeden çıkan kelime sayılmaz. */
const KSET = new Set(K.map(e => e.k));
const ogrenilen = () => Object.entries(P.w).filter(([k, w]) => w.d >= 2 && KSET.has(k)).length;
const kaydet = () => { if (TKR) return; P.n = K.length; P.og = ogrenilen(); P.et = SIRA; HA.yaz(AN, P); };
/* kelimenin sonucu: tekrar turunda kelimenin kendi dersine yazılır */
function sonuc(e, ok) {
  if (!e) return;
  if (TKR) { const Q = HA.ders(e.an); HA.kelime(Q, e.ok, ok); HA.yaz(e.an, Q); return; }
  HA.kelime(P, e.k, ok); kaydet();
}
const zorEkle = i => { if (!TKR && KH[i]) { HA.zor(P, KH[i].k, true); kaydet(); } };
const zorSil = i => { HA.zor(P, KH[i].k, false); kaydet(); };
const ZOR = () => K.filter(e => P.w[e.k] && P.w[e.k].z);
/* biten ya da düşen etkinlik: anı da yazılır, öbür sekmedeki eski yarım kayıt geri gelmez */
const surSil = n => { if (!P.sur[n]) return; delete P.sur[n]; P.bt[n] = Date.now(); };

/* ---------- ses */
const au = new Audio(); let auTok = 0;
function play(src) {
  return new Promise(res => {
    if (!src) return res(false);
    UYE.say('ses'); const t = ++auTok; au.pause(); au.src = src;
    au.onended = () => { if (t === auTok) res(true); };
    au.onerror = () => { if (t === auTok) res(false); };
    au.play().catch(() => { if (t === auTok) res(false); });
  });
}
/* kendiliğinden okuma (Hesabım'daki ayar); dokununca okuma her zaman çalışır */
const oto = src => { if (!window.AYAR || AYAR.al().oku !== false) play(src); };
function stopAudio() { auTok++; au.pause(); }
let ac;
function beep(ok) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime;
    const nota = (f, at, dur, vol) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t + at);
      g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(vol, t + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t + at + dur);
      o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + dur + .05); };
    if (ok) { nota(1046.5, 0, .9, .07); nota(1568, .09, .9, .05); }
    else { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(190, t + .18);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .25); }
  } catch (e) {}
}

/* müennes, cemi’… hâlinin sesi */
const HS = a => DR.ek && DR.ek[a] ? '../../ek/ses/' + DR.ek[a] : null;
/* ---------- sayfa başlığı: dersin girişinde ders adı, içeride bölüm adı */
function bas(geriYol, geriAd, ad, ar) {
  $('#bas').innerHTML = `<a class="geri" href="${geriYol}">${esc(geriAd)}</a><div class="ybas"><div class="bs1"><h1>${esc(ad)}</h1>${ar ? `<p class="ar">${esc(ar)}</p>` : ''}</div></div>`;
}
const DNO = V.ders + '. ders';

/* ---------- ders yolu (yol.js, Ö 2026-12-31): adreste ?yol varsa öğrenci yoldan gelmiştir; bitişte sıradaki adım çıkar */
const YX = !TKR && window.YOL ? YOL.bul(V.kitap, V.ders) : null, YOLDA = !!YX && new URLSearchParams(location.search).has('yol'), YOLA = YX && `../../../yol/#${V.kitap}-${V.ders}`;
let ADM = '';   /* açık olan adım */
const yolSira = () => UYE.hepsi && YX ? YOL.sonraki(YX, ADM) : YOL.sira();
const yolGec = k => YX ? YOL.gec(YX, k, P) : '';
/* adım bitince: r = yolGec sonucu */
function yolDevam(r) {
  if (r === 'ders') return YOL.dugme(`../../../yol/#bitti-${V.kitap}-${V.ders}`, 'Dersi bitir', '');
  const s = yolSira(); return s ? YOL.dugme(s.url, 'Devam et', (s.x === YX ? 'Sıradaki: ' : `${s.x.b}. kitap ${s.x.d}. ders: `) + s.gad) : '';
}
/* sıradaki adımdan başlayarak art arda kaç adım zaten yapılmış (yarıda bırakılan tekrar sayılmaz) */
const yolHazir = s => { let i = s.i; while (i < YX.a.length && YOL.yapildi(YX, YX.a[i][0], P) && !P.sur[YX.a[i][0]]) i++; return i - s.i; };
/* sıra bu adımda ama öğrenci onu daha önce yapmış: atla ya da tekrar et (Ö); art arda birkaç adım yapılmışsa birden geç (Ö, 2026-12-31) */
let TEKRAR = '';
function yolSor(k) {
  const s = YOL.sira(); if (!YOLDA || TEKRAR === k || !s || s.x !== YX || s.k !== k || P.sur[k] || !YOL.yapildi(YX, k, P)) return false;
  const n = YX.a[s.i + 1], b = P.best[k], H = yolHazir(s), nh = YX.a[s.i + H]; A = {name: k, done: true}; document.body.classList.add('soru');
  $('#bas').innerHTML = ''; $('#ana').innerHTML = `<div class="ust"><a class="kpt" href="${YOLA}" aria-label="Kapat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></a></div><div class="box"><div class="ybt"><i class="ynk tam"></i><h1>${YOL.adi(s.ad)}</h1><p>${k.startsWith('konu-') ? 'Bu anlatımı daha önce izledin.' : k === 'kelimeler' ? 'Bu kelimelere daha önce baktın.' : 'Bunu daha önce yaptın.'}${b ? `<br>En iyi sonucun: <span class="nw">${b.replace('/', ' / ')}</span>` : ''}</p></div>
    <div class="alt yalti"><button class="ydv" data-atla="${k}"><b>Atla</b><small>${n ? 'Sıradaki: ' + YOL.adi(n[1]) : 'Dersi bitir'}</small></button><div class="yik" style="grid-template-columns:1fr"><button data-tekrarla="${k}">Tekrar et</button>${H > 1 ? `<button data-hepatla="${k}">Yaptığın ${H} adımı birden geç<small>${nh ? 'Sıradaki: ' + YOL.adi(nh[1]) : 'Dersi bitir'}</small></button>` : ''}</div></div></div>`;
  return true;
}
function yolAtla(k, hep) {
  if (hep) { const s = YOL.sira(), H = s && s.x === YX && s.k === k ? yolHazir(s) : 0; for (let j = 0; j < H - 1; j++) yolGec(YX.a[s.i + j][0]); if (H) k = YX.a[s.i + H - 1][0]; }
  const r = yolGec(k), s = YOL.sira(); location.href = r === 'ders' || !s ? `../../../yol/#bitti-${V.kitap}-${V.ders}` : s.url; }
/* konu anlatımının altı: izlenince devam düğmesi */
function yolVideo(id) {
  if (!YOLDA) { if ((HA.al('kv-' + id) || {}).y >= 90) yolGec('konu-' + id); return; }
  const y = $('#yvd'); if (!y) return; const r = (HA.al('kv-' + id) || {}).y >= 90 ? yolGec('konu-' + id) || y.dataset.r || 'adim' : ''; y.dataset.r = r;
  y.className = r ? 'alt srb' : ''; y.innerHTML = r ? yolDevam(r) : '<p class="ysy">Anlatımı sonuna kadar izle. Bitince sonraki adım burada çıkar.</p>';
}
addEventListener('ha-video', e => { if (YX) { yolVideo(e.detail); if ((HA.al('kv-' + e.detail) || {}).y >= 90) YOL.yer(); } });
/* anlatım bitince tahtanın üstünde çıkan düğme: yolda sıradaki adım, serbest çalışmada konunun etkinliği */
const vidSon = id => { const y = $('#yvd'); return YOLDA && y ? yolDevam(y.dataset.r || 'adim') : PKN['pk-' + id] ? `<button class="ydv" data-go="pk-${id}"><b>Devam et</b><small>Konu etkinliği</small></button>` : ''; };

/* ========== 0. DERSİN GİRİŞİ: Kelime ve Konu */
const IKON = {
  kelime: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="12" width="20" height="26" rx="4" fill="var(--ybg,#fff3b0)" stroke="var(--ink)" stroke-width="2.2" transform="rotate(-16 17 25)"/><g transform="rotate(6 28 24)"><rect x="16" y="9" width="24" height="30" rx="4.5" fill="var(--kr)" stroke="var(--ink)" stroke-width="2.2"/><text x="28" y="29" text-anchor="middle" font-family="Noto Naskh Arabic,serif" font-weight="700" font-size="22" fill="var(--krust)">ض</text></g></svg>',
  metin: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="5" width="30" height="38" rx="4" fill="var(--kagit)" stroke="var(--ink)" stroke-width="2.4"/><path d="M16 13h16M21 20h11" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/><path d="M15 27.5v6h4.5l6 4.5V23l-6 4.5z" fill="var(--kr)" stroke="var(--kr)" stroke-width="1.6" stroke-linejoin="round"/><path d="M29.5 26.5a5.5 5.5 0 010 8" fill="none" stroke="var(--kr)" stroke-width="2.6" stroke-linecap="round"/></svg>',
  konu: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="8" width="36" height="26" rx="4" fill="var(--kagit)" stroke="var(--ink)" stroke-width="2.4"/><path d="M14 17h20M14 24h12" stroke="var(--kr)" stroke-width="3.4" stroke-linecap="round"/><path d="M24 34v5M15 42l9-4 9 4" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/></svg>'
};
function giris() {
  bas(...nereden('ders').slice(0, 2), V.baslik, V.ar);
  const og = ogrenilen(), n = K.length;
  $('#ana').innerHTML = `<p class="nrd"><b>${DNO}</b> <span class="kit k${V.kitap}">${KT}${esc(V.sayfa)}</span></p>
    <div class="kpl${DR.met ? ' uc' : ''}">
      ${DR.met ? `<a class="kp" href="#metin">${IKON.metin}<b>Metin</b><span class="ar">النُّصُوصُ</span>
        <span class="ic"><span>${esc(DR.met.a)}.</span><span>Dinle, oku, Türkçesine bak.</span></span></a>` : ''}
      <a class="kp" href="#kelimeler">${IKON.kelime}<b>Kelime</b><span class="ar">الْمُفْرَدَاتُ</span>
        <span class="ic"><span>${n} yeni kelime ve alıştırmalar.</span><span>${og ? `${og} kelimeyi öğrendin.` : ''}</span><span class="cbk"><i style="width:${og / n * 100}%"></i></span></span></a>
      ${DR.vid ? `<a class="kp" href="#dilbilgisi">${IKON.konu}<b>Konu</b><span class="ar">الْقَوَاعِدُ</span>
        <span class="ic">${DR.vid.map(v => `<span>${esc(v.ad)}</span>`).join('')}<span class="kvid">Konu anlatımı: ${DR.vid.length > 1 ? DR.vid.length + ' video' : 'video'}</span></span></a>`
        : `<div class="kp yok">${IKON.konu}<b>Konu</b><span class="ar">الْقَوَاعِدُ</span><span class="ic">Bu derste konu anlatımı yok.</span></div>`}
    </div>
    ${DR.once || DR.sonra ? `<nav class="yan" aria-label="Öbür dersler">${DR.once ? `<a href="${DR.once.yol}"><small>Önceki ders</small>${esc(DR.once.ad)}</a>` : ''}${DR.sonra ? `<a class="sg" href="${DR.sonra.yol}"><small>Sonraki ders</small>${esc(DR.sonra.ad)}</a>` : ''}</nav>` : ''}`;
}
/* ========== 1. KELİMELER: defter (Ö, 2026-12-30). Türkçesi solda, Arapçası sağda; bir taraf gizlenebilir. Satıra dokununca ayrıntısı açılır. */
let GIZLI = '';
/* Nereden gelindi (Ö, 2026-12-31): öğrenci hangi bölümden girdiyse geri düğmesi oraya çıkar, alt menüde de o bölüm açık durur.
   k: Konu, m: Kelimeler, d: dersin girişi. Değer: ders (dersin girişinden), konular, kelime (o bölümün listesinden), ilerlemem, zorlandigim. */
const GELAD = 'gel:' + location.pathname, GEL = YER.al(GELAD) || {}; let ONCE = null;
const YERI = {ders: ['#ders', DNO, 0], konular: ['../../../konular/', 'Konular', 2], kelime: ['../../', 'Kelimeler', 1], ilerlemem: ['../../../ilerlemem/', 'İlerlemem', 3], zorlandigim: ['../../../zorlandigim/', 'Zorlandığım kelimeler', 3], kitap: ['../', V.kitap + '. kitap', 0]};
const bolumu = h => h === 'ders' || h === 'metin' ? 'd' : h === 'dilbilgisi' || PKN[h] || /^konu-/.test(h) ? 'k' : 'm', liste = {k: 'konular', m: 'kelime', d: 'kitap'};
const nereden = h => h === 'metin' ? YERI.ders : YERI[GEL[bolumu(h)]] || YERI[liste[bolumu(h)]];
function gelis(h) {
  const b = bolumu(h), menu = YER.al('menu'); YER.koy('menu', 0);
  if (menu === 2) { GEL.d = 'kitap'; if (b !== 'd') GEL[b] = 'ders'; }
  else if (menu) GEL[b] = liste[b];
  else if (ONCE === null) { const r = (/\/(konular|kelime|ilerlemem|zorlandigim)\/$/.exec(document.referrer.split(/[?#]/)[0]) || /\/kelime\/(kitap)\d\/$/.exec(document.referrer.split(/[?#]/)[0]) || [])[1]; if (r) GEL[b] = r; }
  else if (ONCE === 'ders' && b !== 'd') GEL[b] = 'ders';
  else if (ONCE !== 'ders' && b === 'd' && GEL.d === undefined) GEL.d = 'kitap';
  ONCE = h; YER.koy(GELAD, GEL);
}
function kelimeler() {
  $('#bas').innerHTML = `<div class="lbas"><a class="geri" href="${YOLDA ? YOLA : nereden('kelimeler')[0]}">${esc(V.baslik)}</a></div>`;
  const cift = k => k.length > 22 ? 'cft' : '';
  $('#ana').innerHTML = `<div class="gz"><button data-gz="ar"></button><button data-gz="tr"></button></div><p class="ac" id="gza"></p>
    <div class="dft" id="dft">${K.map(e => `<div class="kr" data-kr="${e.i}">
      <div class="sr" role="button" tabindex="0" aria-expanded="false"><span class="m">${esc(e.a)}</span><span class="w">${TUR(e)}${KW(e.k).replace('class="ar"', `class="ar ${cift(e.k)}"`)}</span></div>
      <div class="kd"><div class="us">${spk(e.au, 'sm')}${KITW(e)}</div>${DIGER(e)}
        ${e.h && e.h !== e.k.replace(/\s*\([^)]*\)/, '') ? `<span class="dgr">Kitapta: ${AR(esc(e.h))}${e.ka ? ` "${esc(e.ka)}"` : ''}</span>` : ''}
        ${e.c ? `<div class="cm">${spk(e.cau, 'sm')}<div class="cmi"><span class="ar">${cumleHl(e)}</span>${ceviri(e)}</div></div>` : ''}
      </div></div>`).join('')}</div>
    <div class="alt srb">${YOLDA ? '<button class="ydv" data-bakti><b>Devam et</b><small>Kelimelere baktım</small></button>' : '<a class="dg" href="#alistirma" data-bakti>Bu kelimelerle soru çöz</a>'}</div>`;
  /* gizleme ve açık satır, sayfadan çıkıp dönünce olduğu gibi kalır */
  const s = YER.al('liste:' + AN) || {}, r = i => $(`.kr[data-kr="${i}"]`); gizle(s.g ?? 'tr');   /* Türkçesi gizli gelir (Ö, 2026-12-30) */
   (s.r || []).forEach(i => r(i)?.classList.add('gor')); if (r(s.o)) satirAc(r(s.o), true); lisSakla();
}
const lisSakla = () => YER.koy('liste:' + AN, {g: GIZLI, o: $('.kr.open')?.dataset.kr, r: $$('.kr.gor').map(x => x.dataset.kr)});
const satirAc = (r, o) => { r.classList.toggle('open', o); r.firstElementChild.setAttribute('aria-expanded', o); };
function gizle(y) {
  GIZLI = y; $('#dft').dataset.gizli = y;
  $$('.kr').forEach(r => { r.classList.remove('open', 'gor'); r.firstElementChild.setAttribute('aria-expanded', false); });
  $$('[data-gz]').forEach(b => { const g = b.dataset.gz === y; b.setAttribute('aria-pressed', g); b.textContent = (b.dataset.gz === 'ar' ? 'Arapçayı ' : 'Türkçeyi ') + (g ? 'göster' : 'gizle'); });
  $('#gza').textContent = y ? 'Gizli yazıyı görmek için satıra dokun.' : 'Kitaptaki cümlesi için satıra dokun.';
}
function satirTik(s) {
  const r = s.parentElement, e = KH[+r.dataset.kr];
  if (GIZLI && !r.classList.contains('gor')) { r.classList.add('gor'); lisSakla(); play(e.au); return; }
  /* aynı anda tek ayrıntı açık kalır; üstteki kapanınca dokunulan satır yerinden oynamaz (Ö, 2026-12-30) */
  const o = !r.classList.contains('open'), y = s.getBoundingClientRect().top; $$('.kr.open').forEach(x => satirAc(x, false)); satirAc(r, o); window.scrollBy(0, s.getBoundingClientRect().top - y); lisSakla(); if (o) { UYE.say('satir'); play(e.au); }
}

/* ========== 2. ALIŞTIRMALAR */
const TUR_BOY = 10;
/* harflerden kur: tek kelime; fiilde mâzi hâli. Harf, üstündeki hareke ve şeddeyle birlikte bir parçadır. */
const yalin = e => String(e.k).split(' – ')[0].replace(/\s*\([^)]*\)/, '').trim();
const harfler = s => s.match(/[ء-يٱ][ً-ْٰ]*/g) || [];
const KHARF = K.filter(e => { const s = yalin(e), h = harfler(s); return !/\s/.test(s) && h.join('') === s && h.length >= 3 && h.length <= 8; });
/* cümleyi sırala: kitaptaki 3-7 kelimelik, tek cümlelik ve çevirili cümleler; aynı cümle bir kez */
const KSIRA = (() => { const g = new Set(); return K.filter(e => {
  if (!e.c || !e.ct || /[()"«»:؛،\-–…]|\.\./.test(e.c)) return false;
  const b = e.c.trim().replace(/[.؟!]+$/, ''); if (/[.؟!]/.test(b) || g.has(b)) return false;
  const n = b.split(/\s+/).length; if (n < 3 || n > 7) return false; g.add(b); return true; }); })();
const ETK = {   /* t: ad, d: sağdaki sayı */
  kart: {t: 'Kelime kartları', d: `${K.length} kelime`},
  anlam: {t: 'Anlamını seç', d: `${K.length} soru`},
  harf: {t: 'Harflerden kur', d: `${Math.min(TUR_BOY, KHARF.length)} soru`},
  esles: {t: 'Eşleştir', d: `${KE.length} ifade`},
  bosluk: {t: 'Boşluk doldur', d: `${Math.min(12, KC.length)} soru`},
  sirala: {t: 'Cümle sırala', d: `${Math.min(8, KSIRA.length)} soru`},
  ...Object.fromEntries(ESL.map((z, i) => [ESN[i], {t: z.t, d: `${z.cift.length} çift`}])),
  test: {t: 'Ders testi', d: '15 soru'},
  zor: {t: 'Zorlandığım kelimeler', d: ''},
  karma: {t: 'Karışık sorular', d: ''}
};
const SIRA = ['kart', 'anlam', KHARF.length >= 4 && 'harf', KE.length >= 3 && 'esles', ...ESN, KC.length && 'bosluk', KSIRA.length >= 3 && 'sirala', 'test'].filter(Boolean);
window.DERSADIM = SIRA.map(k => [k, ETK[k].t, ETK[k].d]);   /* kur.py yol-veri.js'i bundan üretir */
/* konu etkinlikleri: pk-<video kimliği>. Kelime yüzdesine (P.et) girmez. */
const PKN = {}; (DR.vid || []).forEach(w => { if (w.n && window.PEK && PEK[w.id]) { PKN['pk-' + w.id] = PEK[w.id]; ETK['pk-' + w.id] = {t: 'Etkinlik: ' + w.ad.split(':')[0], d: w.n + ' soru'}; } });
const PK = () => PKN[A.name];
const siradaki = haric => SIRA.find(k => k !== haric && (P.sur[k] || !HA.gecti(P, k)));
/* defter (Ö, 2026-12-30, 1. örnek): çember alıştırmanın yapılan kısmı, altta karışık 10 soru */
function satir(k) {
  const y = P.sur[k], [a, b] = y ? y.s || [y.i, y.q.length] : [0, 1], p = HA.gecti(P, k) || y && y.tur ? 100 : Math.round((y ? a / b : HA.eksik(P, k)) * 100);
  return `<button class="sr e" data-go="${k}">${k === 'zor' ? '<span></span>' : `<span class="cmb ${p === 100 ? 'tam' : ''}" style="--p:${p}" role="img" aria-label="Yüzde ${p}’i yapıldı"></span>`}<span>${esc(ETK[k].t)}</span><small>${k === 'zor' && !a ? ZOR().length + ' kelime' : y && (a || y.tur) ? (y.tur ? 'tekrar turu' : `${a} / ${b}`) : k === 'test' && P.best[k] ? P.best[k].replace('/', ' / ') : esc(ETK[k].d)}</small></button>`;
}
function alistirma() {
  $('#bas').innerHTML = `<div class="lbas"><a class="geri" href="#kelimeler">${esc(V.baslik)}</a></div>`;
  $('#ana').innerHTML = `<div class="dft">${SIRA.map(satir).join('')}${ZOR().length || P.sur.zor ? satir('zor') : ''}</div>
    <div class="alt srb"><button class="dg" data-go="karma">${P.sur.karma && P.sur.karma.s[0] ? `Karışık sorulara devam et (${P.sur.karma.s.join(' / ')})` : `Karışık ${Math.min(TUR_BOY, K.length)} soru`}</button></div>`;
}

/* ---------- etkinlik çatısı */
const HOWTO = {
  kart: [`Kartta Arapça kelime var. Önce anlamını kendin hatırlamaya çalış.`, `Karta dokun: anlamı ve kitaptaki cümlesi görünür.`, `${B('Biliyorum')} ya da ${B('Tekrar et')} de.`, `Önce bütün kelimeler bir kez gelir. Bilemediklerin sayaçta ${B('+')} olarak görünür.`, `Kelimeler bitince bilemediklerin ayrı bir turda tekrar edilir.`, `Kelimelerin yarısında bir ara verilir. Çıkarsan kaldığın yerden sürer.`],
  harf: [`Türkçe anlamı verilen kelimeyi harflerinden kur.`, `Harflere baştan sona, sırayla dokun. Kelime sağdan sola yazılır.`, V.kitap && V.kitap < 3 ? `Fiilin listede ilk yazılan hâli kurulur.` : `Fiilin mâzi hâli kurulur.`, `Bazı harfler fazladır, onlar kullanılmaz.`],
  sirala: [`Cümle kitaptan alındı, kelimeleri karışık.`, `Türkçesine bakarak kelimelere sırayla dokun. Cümle sağdan sola kurulur.`, `Kitaptaki sıra istenir. Arapçada başka bir sıra da doğru olabilir.`],
  anlam: [`Arapça kelime gelirse anlamını, Türkçe anlam gelirse kelimeyi seç.`, `Her kelime bir kez sorulur. Şıklarda önceki derslerin kelimeleri de olabilir.`, `Kelimelerin yarısında bir ara verilir. Çıkarsan kaldığın yerden sürer.`, `Arapça şıkka dokununca kelime okunur.`],
  esles: [`Dersteki ifade ve edatlar.`, `Bir sütundan bir kutuya, sonra öbür sütundan ona uyan kutuya dokun.`, `Arapça kutuya dokununca okunur.`],
  bosluk: [`Cümle kitaptan alındı, bir kelimesi eksik.`, `Boşluğa uyan kelimeyi seç. Her soruda 5 şık var.`, `Yanlış seçersen boşluğa ne tür bir kelime geldiğini söyleyen bir ipucu çıkar.`],
  ...Object.fromEntries(ESL.map((z, i) => [ESN[i], [`Kitaptaki etkinlik (${ESS(z)}).`, `${z.ha} sütunundan bir kelimeye, sonra ${z.hb} sütunundan ona uyana dokun.`]])),
  karma: [`Anlam, harf, boşluk ve cümle soruları karışık gelir.`, `Önce az bildiğin kelimeler sorulur.`, `İlk denemede doğru yaptıkların sayılır.`],
  test: [KC.length ? `Anlam ve boşluk soruları karışık gelir.` : `Anlam soruları karışık gelir: Arapçadan Türkçeye ve Türkçeden Arapçaya.`, `İlk denemede doğru yaptıkların sayılır.`, `Yanlış yaptığın kelimeler "Zorlandığım kelimeler"e eklenir.`],
  zor: [`Daha önce yanlış yaptığın kelimeler.`, `İlk denemede doğru bilirsen listeden çıkar.`],
  tekrar: [`Önceki derslerde çalıştığın kelimeler karışık gelir.`, `Doğru bildiğin kelime daha uzun bir aradan sonra yeniden sorulur.`, `Yanlış yaptığın kelime yarın yeniden gelir.`]
};
let A = {};
const TITLE = k => k === 'tekrar' ? 'Tekrar zamanı' : ETK[k].t;
/* soru ekranı: üstte tek satır (kapat, ilerleme, sayı, yönerge düğmesi); site başlığı gizlenir (body.soru) */
function shell(inner, withProg = true) {
  let sayi = '', yuz = 0, tk = false, not = '';
  const g = withProg && A.list && !ESO(A.name);
  if (g) { yuz = A.i / A.list.length * 100; sayi = `${A.i + 1} / ${A.list.length}`; }
  if (g && A.name === 'kart' && A.eksik.length) sayi += `<span class="ek" title="bilemediğin, sonra tekrar edilecek">+${A.eksik.length}</span>`;
  if (g && A.tur) { tk = true; not = `<div class="tkb">${A.tur}. tekrar · bilemediğin kelimeler</div>`; }
  const h = !A.done && HOWTO[A.name];
  $('#bas').innerHTML = '';
  $('#ana').innerHTML = `<div class="ust"><button class="kpt" data-home aria-label="Kapat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <div class="pbar ${tk ? 'tk' : ''}" ${g ? '' : 'style="visibility:hidden"'}><i style="width:${yuz}%"></i></div><span class="pg">${sayi}</span>
      ${h ? '<button class="kpt" id="yrd" aria-expanded="false" aria-controls="yard" aria-label="Nasıl yapılır?">?</button>' : ''}</div>
    ${h ? `<div class="howto" id="yard" hidden><b>${esc(TITLE(A.name))}: nasıl yapılır?</b><ol>${h.map(x => `<li>${x}</li>`).join('')}</ol></div>` : ''}${not}<div class="box">${inner}</div>`;
}
/* Yarıda kalan etkinlik cihazda saklanır (Ö, 2026-12-30: bütün etkinlikler). Her cevapta yazılır; cevaplanan soru, "Sonraki soru"ya basılmasa da sayılır.
   P.sur[ad] = {q: sorular, i: sıra, ok, z: yazıldığı an, s: [yapılan, toplam], yn: sıradaki soruda yanlış yapıldı, yan: yanlış kelimeler, m/b: eşleşenler / yanlış eşleşenler, kartta tur…} */
const kod = x => A.name === 'kart' || PK() ? x.i : ESO(A.name) ? 0 : x.el ? x.el.map(e => e.i) : KARMA() ? [x.tip, x.e.i] : x.e.i;
function sakla(cevap) {
  if (TKR || !A.name) return;
  const i = A.i + (cevap ? 1 : 0), es = A.m;
  P.sur[A.name] = {q: A.list.map(kod), i, ok: A.ok, z: Date.now(), s: es ? [A.mTop, A.total] : [i, A.list.length], yan: [...(A.yan || [])].map(e => e.i),
    ...(PK() ? {v: PK().v} : {}), ...(!cevap && !es && A.first === false ? {yn: 1} : {}), ...(es ? {m: cevap ? [] : [...A.m], b: cevap ? [] : [...A.mBad]} : {}),
    ...(A.name === 'kart' ? {tur: A.tur, ogr: A.ogr, N: A.N, eksik: A.eksik.map(x => x.i)} : {})};
  kaydet();
}
/* saklanan soru yeniden kurulur; dersten çıkan ya da artık o etkinliğe uymayan kelimenin sorusu düşer, kalanı sürer */
const uyar = (n, i) => { const e = KH[i]; return !!e && !e.tk && (n === 'esles' ? KE : n === 'bosluk' ? KC : n === 'harf' ? KHARF : n === 'sirala' ? KSIRA : K).includes(e); };
function soruKur(n, c) {
  if (ESO(n)) return 0; if (PKN[n]) return pkSoru(n, c);
  if (n === 'esles') { const el = c.map(i => KH[i]); return el.length && el.every(e => KE.includes(e)) ? {el} : null; }
  const [tip, i] = Array.isArray(c) ? c : [n, c], e = KH[i]; if (!e || e.tk) return null;
  return tip === 'kart' ? e : tip === 'anlam' ? anlamQ(e) : tip === 'bosluk' ? (KC.includes(e) ? boslukQ(e) : null) : tip === 'harf' ? (KHARF.includes(e) ? harfQ(e) : null) : tip === 'sirala' ? (KSIRA.includes(e) ? siraQ(e) : null) : null;
}
function surdur(n) {
  const z = !TKR && P.sur[n]; if (!z) return null;
  if (PKN[n] && z.v !== PKN[n].v) { surSil(n); kaydet(); return null; }   /* sorular yenilenmiş */
  const s = HA.cevir(n, z, (i, tip) => uyar(tip || n, i) ? i : null), list = s ? s.q.map(c => soruKur(n, c)) : [null];
  if (list.includes(null) || n === 'kart' && s.i >= list.length && !s.eksik?.length) { surSil(n); kaydet(); return null; }
  return {...s, list, yan: new Set((s.yan || []).map(i => PKN[n] ? pkSoru(n, i) : KH[i]).filter(Boolean))};
}
/* etkinliği kaldığı yerden ya da baştan başlatır */
function basla(name, yeni, ek = {}) {
  const s = surdur(name);
  A = s ? {name, ...ek, list: s.list, i: s.i, ok: s.ok, yan: s.yan} : {name, ...ek, list: yeni(), i: 0, ok: 0};
  if (name === 'esles') A.total = A.list.reduce((t, r) => t + r.el.length, 0);
  if (name === 'esles' || ESO(name)) { A.mTop = s ? (s.s || [0])[0] : 0; A.geri = s; A.m = new Set(); }
  if (A.i >= A.list.length) { endScreen(); return; }
  render(); if (s && s.yn) A.first = false;
}
/* kelimelerin tam yarısında, turda yalnız bir kez ara (Ö, 2027-01-02): 34 kelimede 17, 25 kelimede 13. Yarısı 4 kelimeden azsa ara yok */
function ara() {
  A.done = true;
  shell(`<div class="gecis"><span class="bitti">${A.i} kelime bitti!</span><p class="ins">Kalan kelime: ${A.list.length - A.i}</p>
    <div class="cbk genc"><i style="width:${A.i / A.list.length * 100}%"></i></div>
    <div class="brow"><button class="btn pri" id="dvm">Devam et</button><button class="btn" data-home>Ara ver</button></div>
    <p class="kck">Ara verirsen kaldığın yerden sürer.</p></div>`, false);
}
const araVakti = () => !TKR && !A.tur && (A.name === 'kart' || A.name === 'anlam') && A.i === Math.ceil(A.list.length / 2) && A.list.length - A.i >= 4;
function endScreen() {
  A.done = true;
  surSil(A.name);
  const n = A.total || A.list.length;
  const once = P.best[A.name] ? +String(P.best[A.name]).split('/')[0] : -1;
  if (!TKR && A.name !== 'karma' && A.ok >= once) P.best[A.name] = A.ok + '/' + n;
  HA.deneme(TKR ? {b: 0, m: 'Tekrar zamanı', e: 'tekrar', a: 'Karışık tekrar', y: 'kelime/tekrar/', o: A.ok, n} : {b: V.kitap, d: V.ders, m: V.baslik, e: A.name, a: TITLE(A.name), y: `kelime/kitap${V.kitap}/ders${String(V.ders).padStart(2, '0')}/#${A.name}`, o: A.ok, n});
  kaydet();
  const s = !TKR && !PK() && siradaki(A.name), yr = TKR || A.name === 'karma' || A.name === 'zor' || !HA.gecti(P, A.name) ? '' : yolGec(A.name); TEKRAR = ''; if (YX) YOL.yer();
  const yan = [...(A.yan || [])].filter(e => e.k), bt = (c, a, t) => `<button class="btn ${c}" ${a}>${t}</button>`;
  const tst = A.name === 'test', yz = n ? A.ok / n : 0, kal = tst && A.ok < HA.baraj(n);
  shell(`<div class="end"><div class="snc ${kal || yz < .5 ? 'az' : ''}" style="--p:${Math.round(yz * 100)}"><b>${A.ok}<small> / ${n}</small></b></div>
      <div><h1>${tst ? (kal ? 'Biraz daha çalış' : 'Testi geçtin') : yz >= .8 ? 'Çok iyi' : yz >= .5 ? 'Güzel' : 'Biraz daha çalış'}</h1><p>${kal ? `Geçmek için en az ${HA.baraj(n)} doğru gerekir.` : A.name === 'kart' ? 'ilk seferde bildiğin kelimeler' : 'ilk denemede doğru'}</p></div></div>
    ${yan.length ? `<div class="bdb"><h2 class="ara">Bir daha bak</h2><div class="dft ${PK() ? 'pky' : ''}">${yan.map(e => `<button class="sr" data-say="${esc(e.au)}"><span>${esc(e.a)}</span>${KW(e.k)}</button>`).join('')}</div></div>` : ''}
    ${YOLDA && A.name !== 'karma' && A.name !== 'zor' ? `<div class="alt yalti"><small>${YOL.sayi(YX, P)} / ${YX.a.length} adım yapıldı</small>${YOL.cubuk(YX, P)}${kal ? '<button class="ydv" data-again><b>Yeniden dene</b></button>' + (UYE.ogretmen ? yolDevam('adim') : '') : yolDevam(yr)}<div class="yik"${kal ? ' style="grid-template-columns:1fr"' : ''}>${kal ? '' : '<button data-again>Yeniden</button>'}<a href="${YOLA}">Yolculuğum</a></div></div></div>` : `<div class="brow alt son">${TKR ? bt('pri', 'data-yeni', 'Yeni tur') + bt('', 'data-home', 'Ana sayfa')
      : A.name === 'karma' ? bt('pri', 'data-again', '10 soru daha') + bt('', 'data-home', 'Bitir')
      : kal ? bt('pri', 'data-again', 'Yeniden dene') + bt('', 'data-home', 'Bitir')
      : (s ? bt('pri', `data-go="${s}"`, 'Sıradaki: ' + esc(ETK[s].t)) : '') + bt(s ? '' : 'pri', 'data-again', 'Yeniden') + bt('', 'data-home', 'Bitir')}</div>`}`, false);
}
const cur = () => A.list[A.i];
/* her cevap kaydedilir (Ö, 2026-12-31): kelime ya da soru, ilk denemede doğru mu, saniye, yanlış seçtikleri */
function cevapYaz(k, ok, tip) { UYE.cevap(TKR ? 0 : V.kitap, TKR ? undefined : V.ders, A.name, [String(k).slice(0, 60), ok ? 1 : 0, Math.min(600, Math.round((Date.now() - (A.qz || Date.now())) / 1000)), A.sec || [], ...(tip && tip !== A.name ? [tip] : [])]); A.qz = Date.now(); A.sec = []; }
function render() { A.first = true; A.tries = 0; A.qz = Date.now(); A.sec = []; const q = cur(); (PK() ? R.pk : KARMA() ? R[q.tip] : R[A.name])(q); }
const KARMA = () => A.name === 'test' || A.name === 'zor' || A.name === 'tekrar' || A.name === 'karma';
function nextQ() { A.i++; A.first = true; if (A.i >= A.list.length) { endScreen(); return; } sakla(); if (araVakti()) ara(); else render(); }
function showNext() { const n = $('#nx'); if (n) { n.hidden = false; n.focus({preventScroll: true}); } }
const yanEkle = e => { if (e) (A.yan = A.yan || new Set()).add(e); };   /* bitişte 'Bir daha bak' */
function done(okFirst, src, delay = 300, e) {
  cevapYaz(e ? e.k : PK() ? cur().i : '', okFirst, cur() && cur().tip);
  if (!okFirst) yanEkle(e);
  if (okFirst) { A.ok++; if (e && A.name === 'zor') zorSil(e.i); } else if (e) zorEkle(e.i);
  sonuc(e, okFirst); sakla(true);
  beep(true); if (src) setTimeout(() => oto(src), delay); showNext(); sigdir();
}
/* cevap küçük ekrana sığmazsa yanlış şıklar kapanır, bildirim yukarı gelir (yalnız taşınca) */
function sigdir() { const d = document.documentElement; if ($('#ana .opts.sk:not(.ktu) .opt.good') && d.scrollHeight > d.clientHeight) $('#ana .box').classList.add('dar'); }
function miss(v) { if (v != null) (A.sec = A.sec || []).push(String(v).slice(0, 60)); A.first = false; A.tries++; sakla(); beep(false); }
const nxBtn = () => `<div class="brow alt"><button class="btn pri" id="nx" hidden>${A.i + 1 < A.list.length ? (A.round ? 'Sonraki tur' : 'Sonraki soru') : 'Sonucu gör'}</button></div>`;
/* bildirim büyüyünce şıklar yukarı sıçramaz, yumuşakça kayar */
const fb = (cls, html) => { const o = $('#ana .box > .opts, #ana .box > .prc, #ana .box > .match, #ana .box > .dok'), y = o && o.getBoundingClientRect().top; fbYaz(cls, html);
  const d = o ? y - o.getBoundingClientRect().top : 0; if (Math.abs(d) > 2 && o.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) o.animate([{transform: `translateY(${d}px)`}, {transform: 'none'}], {duration: 200, easing: 'ease-out'}); };
const fbYaz = (cls, html) => { const f = $('#fb'); f.className = 'fb ' + (f.classList.contains('kisa') ? 'kisa ' : '') + cls; if (!html) { f.innerHTML = ''; return; } f.innerHTML = `<div class="fbk">${html}</div>`; };
/* bildirim parçaları (KURAL §3): başlık, kelime–anlam çifti, her cümle ayrı satırda, ipucu kutusu */
const BS = t => `<span class="bs">${t}</span>`;
const CF = (ar, tr) => `<span class="cf">${ar}<span>“${esc(tr)}”</span></span>`;
const SAT = s => String(s).replace(/([.!?]”?)\s+/g, '$1\n').split('\n').map(x => `<span>${arMix(x)}</span>`).join('');
const IPC = (bas, ic) => `<span class="ipc"><span class="ib">${bas}</span>${ic}</span>`;
const bump = el => { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); };
function optBtns(ops, ar = true) {
  const n = ops.length, long = ar && ops.some(o => o.t.length > 16);
  return `<div class="opts sk n${n} ${ar ? '' : 'tr'} ${long ? 'long' : ''}">${shuffle(ops).map(o => `<button class="opt" data-o="${esc(o.id)}">${o.html || (ar ? AR(esc(o.t)) : esc(o.t))}</button>`).join('')}</div>`;
}
const nOpt = (i, uz = 12) => i < uz / 3 ? 3 : i < uz * 2 / 3 ? 4 : 5;
/* üç sütuna sığmayan uzun şıklarda ikişerli düzene geçilir */
const sikSigdir = () => { const o = $('.opts.sk'); if (o && [...o.children].some(b => b.scrollWidth > b.clientWidth + 1 || b.offsetHeight > 104)) o.classList.add('gen'); };
function yanlislar(e, n) {
  const ayni = shuffle(K.filter(o => o.i !== e.i && o.v === e.v)), diger = shuffle(K.filter(o => o.i !== e.i && o.v !== e.v));
  return [...ayni, ...diger].slice(0, n);
}
const R = {};

/* kart çalışması */
R.kart = q => {
  shell(`<p class="ins">Anlamını hatırla, sonra karta dokun.</p>
    <div class="fc" id="fc" role="button" tabindex="0"><div class="w">${KW(q.k)}</div>${spk(q.au)}
      <div class="arka" hidden><span class="tr">${esc(q.a)}</span>${DIGER(q)}${q.ka ? `<span class="ktb"><small>Kitapta:</small>${AR(esc(q.h))}<span>"${esc(q.ka)}"</span></span>` : ''}${q.c ? `<span class="ar">${cumleHl(q)}</span>${ceviri(q)}` : ''}</div>
      <span class="ipucu">çevirmek için dokun</span></div>
    <div class="brow alt" id="kb"><button class="btn rep" data-kart="0" disabled>Tekrar et</button><button class="btn yes" data-kart="1" disabled>Biliyorum</button></div>`);
  setTimeout(() => oto(q.au), 300);
};
function kartCevir() { const f = $('#fc'); if (!f || !f.querySelector('.arka').hidden) return; f.querySelector('.arka').hidden = false; f.querySelector('.ipucu').hidden = true; $$('#kb .btn').forEach(x => x.disabled = false); }
/* ana turda bütün kelimeler bir kez; bilinemeyenler biriktirilir (sayaçta +n), tur bitince geçiş ekranı, sonra tekrar turu */
function kartKarar(bil) {
  const q = cur();
  if (bil) { if (!A.tur) A.ok++; else A.ogr++; }
  else { A.eksik.push(q); yanEkle(q); zorEkle(q.i); }
  cevapYaz(q.k, bil, A.tur ? 'tekrar turu' : ''); if (!A.tur) sonuc(q, bil ? 'kart' : false);
  A.i++;
  if (A.i < A.list.length) { sakla(); if (araVakti()) ara(); else render(); return; }
  if (A.eksik.length) gecis(); else endScreen();
}
function gecis() {
  const n = A.eksik.length, ilk = !A.tur;
  if (!TKR) { P.sur.kart = {q: A.eksik.map(x => x.i), i: 0, ok: A.ok, z: Date.now(), tur: A.tur + 1, ogr: A.ogr, N: A.N, eksik: [], yan: [...(A.yan || [])].map(e => e.i)}; kaydet(); }
  A.done = true;   /* geçiş ekranında 'Nasıl yapılır?' görünmez */
  shell(`<div class="gecis"><span class="bitti">${ilk ? `${A.N} kelime bitti!` : `${A.tur}. tekrar bitti!`}</span>
    <div class="sayi">${ilk ? `<span class="b">Bildiğin: ${A.ok}</span>` : ''}<span class="t">Tekrar edilecek: ${n}</span></div>
    <p class="ins">${ilk ? 'Şimdi bilemediğin kelimeleri tekrar edelim.' : 'Hâlâ bilemediğin kelimeler var. Bir tur daha tekrar edelim.'}</p>
    <div class="kl">${A.eksik.map(e => `<span>${KW(e.k)}</span>`).join('')}</div>
    <div class="brow"><button class="btn pri" data-tekrar>Tekrar etmeye başla (${n})</button></div></div>`, false);
}
function tekrarBasla() { A.done = false; A.tur++; A.list = shuffle(A.eksik); A.eksik = []; A.i = 0; sakla(); render(); }

/* anlamını seç */
/* yanlış şıklar: bu dersten ve önceki derslerden, eş/yakın anlamlı ve aynı kökten olanlar elenmiş adaylar (e.ys); her soruda 4'ü */
const PO = [];
K.forEach(e => { e.ys = (e.ys || []).map(c => c.i != null ? String(c.i) : (PO.push(c), 'p' + (PO.length - 1))); });
const al = id => String(id)[0] === 'p' ? PO[+String(id).slice(1)] : KH[+id];
const anlamQ = e => { const dir = Math.random() < .5 ? 'ar' : 'tr', key = dir === 'ar' ? 'a' : 'k';
  return {tip: 'anlam', e, dir, ans: String(e.i), ops: [String(e.i), ...pick(e.ys, 4)].map(id => { const o = al(id); return {id, t: o[key], html: key === 'k' ? KW(o.k) : null}; })}; };
R.anlam = q => {
  const top = q.dir === 'ar' ? `<p class="ins">Bu kelimenin anlamı ne?</p><div class="word">${spk(q.e.au)}${KW(q.e.k)}</div>`
    : `<p class="ins">Bu anlamın kelimesi hangisi?</p><div class="mean">${esc(q.e.a)}</div>`;
  shell(`${top}${optBtns(q.ops, q.dir === 'tr')}<div class="fb" id="fb"></div>${nxBtn()}`); sikSigdir();
  if (q.dir === 'ar') setTimeout(() => oto(q.e.au), 300);
};
function anlamCevap(b) {
  const q = cur(), s = al(b.dataset.o);
  if (b.dataset.o === q.ans) { b.classList.add('good'); $$('#ana .opt').forEach(x => x.disabled = true);
    fb('ok', BS('Doğru!') + CF(KW(q.e.k), q.e.a) + (q.e.c ? IPC('Kitaptaki cümle', AR(cumleHl(q.e))) : '')); done(A.first, q.e.au, 300, q.e);
  } else { miss(q.dir === 'ar' ? s.a : s.k); bump(b); b.disabled = true; if (q.dir === 'tr') play(s.au);
    const bu = BS(q.dir === 'ar' ? 'Seçtiğin anlam başka bir kelimenin.' : 'Seçtiğin kelimenin anlamı başka.') + CF(KW(s.k), s.a);
    fb('no', bu + (A.tries >= 2 && q.e.c ? IPC('İpucu, kitaptaki cümle', AR(cumleHl(q.e))) : '<span>Tekrar dene.</span>')); }
}
/* harflerden kur ve cümleyi sırala: parçalara sırayla dokunulur (Ö, 2026-12-25) */
const BENZER = {'ت': 'ط', 'ط': 'ت', 'س': 'ص', 'ص': 'س', 'ث': 'س', 'ذ': 'ز', 'ز': 'ذ', 'ض': 'د', 'د': 'ض', 'ظ': 'ز', 'ح': 'ه', 'ه': 'ح', 'خ': 'ح', 'ك': 'ق', 'ق': 'ك', 'ج': 'ح', 'غ': 'ع', 'ع': 'غ'};
const harfQ = e => { const d = harfler(yalin(e));
  const fz = [...new Set(d.filter(h => BENZER[h[0]]).map(h => BENZER[h[0]] + h.slice(1)))].filter(h => !d.includes(h));
  return {tip: 'harf', e, d, p: karis(d, pick(fz, 2))}; };
const siraQ = e => { const d = e.c.trim().replace(/[.؟!]+$/, '').split(/\s+/); return {tip: 'sirala', e, d, p: karis(d, [])}; };
/* karışık dizilim doğru sırayla aynı çıkmasın */
function karis(d, fz) { for (let i = 0; i < 20; i++) { const p = shuffle([...d, ...fz]); if (p.slice(0, d.length).join('|') !== d.join('|')) return p; } return [...d, ...fz].reverse(); }
function parcaCiz(q, ust) {
  A.y = 0; A.py = 0;
  shell(`${ust}<div class="kur ${q.tip}" id="kur" aria-live="polite"><span class="ar" id="kurs"></span></div>
    <div class="prc ${q.tip}">${q.p.map((h, i) => `<button class="pr" data-pr="${i}">${AR(esc(h))}</button>`).join('')}</div><div class="fb kisa" id="fb"></div>${nxBtn()}`);
}
R.harf = q => parcaCiz(q, `<p class="ins">${!q.e.v || !q.e.k.includes(' – ') ? 'Kelimeyi harflerinden kur.' : q.e.kt < 3 ? 'Fiilin listede ilk yazılan hâlini kur.' : 'Fiilin mâzi hâlini harflerinden kur.'}</p><div class="mean">${esc(q.e.v && q.e.kt > 2 && q.e.k.includes(' – ') ? FIIL.gecmis(q.e.m) || q.e.a : q.e.a)}</div>`);
R.sirala = q => parcaCiz(q, `<p class="ins">Kitaptaki cümleyi kur.</p><p class="trc">${esc(q.e.ct.replace(/[[\]]/g, ''))}</p><p style="margin:0">${KITW(q.e)}</p>`);
/* sıralama ipucu: kur.py'nin ipucu.py ile hazırladığı, yalnız kesin bilgi. Bilgi yoksa sıradaki kelimenin ilk harfi. */
function siraIpucu(q, h) {
  const p = (DR.sira || {})[q.e.i], bek = q.d[A.y], harf = `<span>Sıradaki kelime ${AR(esc(harfler(bek)[0] || bek[0]))} ile başlıyor.</span>`;
  if (!p || p.ip.length !== q.d.length) return harf;
  const sf = p.sf.includes(A.y + 1) && h === q.d[A.y + 1];   /* sıfata, nitelediği isimden önce dokunuldu */
  const t = sf ? `${h} sıfattır. Bu cümlede nitelediği isimden sonra gelir.` : p.ip[A.y];
  return (t ? SAT(t) : '') + (!t || A.py >= 2 ? harf : '');
}
function parcaTik(b) {
  const q = cur(), h = q.p[+b.dataset.pr], bir = q.tip === 'harf' ? '' : ' ';
  if (h === q.d[A.y]) {
    A.y++; A.py = 0; b.disabled = true; b.classList.add('kul'); $$('.pr').forEach(x => x.classList.remove('goster'));
    $('#kurs').textContent = q.d.slice(0, A.y).join(bir); if ($('#fb').innerHTML) fb('', '');
    if (A.y < q.d.length) return;
    $$('.pr').forEach(x => x.disabled = true); $('#kur').classList.add('tamam');
    if (q.tip === 'sirala') $('#kurs').textContent = q.e.c;
    fb('ok', BS('Doğru!') + (q.tip === 'harf' ? CF(KW(q.e.k), q.e.a) : '')); done(A.first, q.tip === 'harf' ? q.e.au : q.e.cau, 250, q.e); return;
  }
  miss(h); bump(b); setTimeout(() => b.classList.remove('bad'), 600); A.py++;
  if (A.py >= 2) $$('.pr').find(x => !x.disabled && q.p[+x.dataset.pr] === q.d[A.y])?.classList.add('goster');
  fb('no', BS(q.tip === 'harf' ? 'Sıradaki harf bu değil.' : 'Kitaptaki sırada bu kelime değil.') + (q.tip === 'sirala' ? siraIpucu(q, h) : '') + (A.py >= 2 ? '<span>Sıradaki parça işaretlendi. Ona dokun.</span>' : '<span>Tekrar dene.</span>'));
}
/* eşleştir: yalnız dersin ifade ve edatları (öğretmen kararı 2026-12-14); 3'ten azsa etkinlik konmaz; 6'ya kadar tek tur, fazlası 5'erli turlar */
/* turlar: 6'ya kadar tek tur, sonra 5'erli; anlamı örtüşen ifadeler (e.x) mümkünse ayrı turlara düşer */
function eslesList() { const s = shuffle(KE), boy = [];
  if (s.length <= 6) boy.push(s.length); else { for (let t = 0; t < s.length; t += 5) boy.push(Math.min(5, s.length - t)); if (boy.length > 1 && boy[boy.length - 1] < 3) { const l = boy.pop(); boy[boy.length - 1] += l; } }
  const out = boy.map(() => ({el: []})), cat = (r, e) => r.el.some(o => e.x.includes(o.i) || o.x.includes(e.i));
  for (const e of s.slice().sort((a, b) => b.x.length - a.x.length)) {
    const r = out.find((r, k) => r.el.length < boy[k] && !cat(r, e)) || out.find((r, k) => r.el.length < boy[k]); r.el.push(e); }
  return out.map(r => ({el: shuffle(r.el)})); }
R.esles = q => {
  const L = shuffle(q.el), Rr = shuffle(q.el); A.sel = {}; A.mOk = 0; A.mBad = new Set(); A.m = new Set();
  shell(`<p class="ins">İfade ve edatları anlamlarıyla eşleştir.</p><div class="match"><div class="mcol"><div class="mhd">İfade / edat</div>${L.map(e => `<button class="mi" data-side="L" data-id="${e.i}">${KW(e.k)}</button>`).join('')}</div>
    <div class="mcol"><div class="mhd">Anlamı</div>${Rr.map(e => `<button class="mi" data-side="R" data-id="${e.i}">${esc(e.a)}</button>`).join('')}</div></div><div class="fb" id="fb"></div>${nxBtn()}`);
  esGeri();
};
const esanlamCiz = () => {
  const E = ESO(A.name), Z = E.cift, L = shuffle(Z.map((z, i) => ({...z, i}))), Rr = shuffle(Z.map((z, i) => ({...z, i}))); A.sel = {}; A.mOk = 0; A.mBad = new Set(); A.m = new Set();
  shell(`<p class="ins">${esc(E.ins)}</p><p style="margin:0"><span class="kit k${E.kb || V.kitap}">${ESS(E)}</span></p>
    <div class="match"><div class="mcol"><div class="mhd">${esc(E.ha)}</div>${L.map(z => `<button class="mi" data-side="L" data-id="${z.i}" data-au="${esc(z.aau)}">${AR(esc(z.a))}</button>`).join('')}</div>
    <div class="mcol"><div class="mhd">${esc(E.hb)}</div>${Rr.map(z => `<button class="mi" data-side="R" data-id="${z.i}" data-au="${esc(z.bau)}">${AR(esc(z.b))}</button>`).join('')}</div></div>
    <div class="fb" id="fb"></div><div class="brow alt"><button class="btn pri" id="nx" hidden>Sonucu gör</button></div>`);
  esGeri();
};
ESN.forEach(n => { R[n] = esanlamCiz; });
/* yarıda kalan eşleştirmede eşleşmiş kutular yerinde gelir */
function esGeri() { const g = A.geri; A.geri = null; if (!g || !g.m) return; A.mBad = new Set(g.b); A.m = new Set(g.m); A.mOk = A.m.size; $$('.mi').forEach(x => { if (A.m.has(x.dataset.id)) { x.classList.add('good'); x.disabled = true; } }); }
function eslesTik(b) {
  const E = ESO(A.name), es = !!E, ES = es ? E.cift : [];
  play(es ? b.dataset.au : b.dataset.side === 'L' ? KH[+b.dataset.id].au : null);
  const side = b.dataset.side; if (A.sel[side]) A.sel[side].classList.remove('sel'); A.sel[side] = b; b.classList.add('sel');
  if (!A.sel.L || !A.sel.R) return;
  const l = A.sel.L, r = A.sel.R; A.sel = {}; l.classList.remove('sel'); r.classList.remove('sel');
  const n = es ? ES.length : cur().el.length;
  if (l.dataset.id === r.dataset.id) {
    [l, r].forEach(x => { x.classList.remove('bad'); x.classList.add('good'); x.disabled = true; });
    if (!A.mBad.has(l.dataset.id)) A.ok++; else if (!es) { zorEkle(+l.dataset.id); yanEkle(KH[+l.dataset.id]); }
    if (!es) sonuc(KH[+l.dataset.id], !A.mBad.has(l.dataset.id));
    cevapYaz(es ? ES[+l.dataset.id].a : KH[+l.dataset.id].k, !A.mBad.has(l.dataset.id)); A.mOk++; A.mTop++; A.m.add(l.dataset.id); sakla(A.mOk === n); beep(true);
    const z = es ? ES[+l.dataset.id] : KH[+l.dataset.id];
    const cift = es ? CF(AR(esc(z.a)), z.at) + CF(AR(esc(z.b)), z.bt) : CF(KW(z.k), z.a);
    if (A.mOk === n) { fb('ok', BS('Hepsi eşleşti!') + cift); showNext(); } else fb('ok', BS('Doğru!') + cift);
  } else {
    A.mBad.add(l.dataset.id); A.mBad.add(r.dataset.id); miss(es ? ES[+l.dataset.id].a + ' = ' + ES[+r.dataset.id].b : KH[+l.dataset.id].k + ' = ' + KH[+r.dataset.id].a); bump(l); bump(r);
    setTimeout(() => [l, r].forEach(x => x.classList.remove('bad')), 900);
    if (es) { const z = ES[+l.dataset.id], y = ES[+r.dataset.id]; fb('no', BS('Eşleşmedi.') + CF(AR(esc(z.a)), z.at) + CF(AR(esc(y.b)), y.bt)); }
    else { const s = KH[+l.dataset.id], t = KH[+r.dataset.id]; fb('no', BS('Eşleşmedi.') + CF(KW(s.k), s.a) + `<span>“${esc(t.a)}” başka bir kelimenin anlamı.</span>`); }
  }
}
/* boşluk doldur: yanlış şıklar elle seçildi (KURAL §8.4) */
/* hep 5 şık; yanlış şıklar yalnız bu dersin kelimeleri, elle seçildi: ne anlamca ne dil bilgisiyle boşluğa uyar */
const boslukQ = e => ({tip: 'bosluk', e, ans: e.i, ops: [e, ...e.y.slice(0, 4).map(j => KH[j])].map(o => ({id: o.i, t: o.h}))});
R.bosluk = q => {
  const s = esc(q.e.c).replace(esc(q.e.h), '<span class="blank" id="bl">……</span>');
  shell(`<p class="ins">Boşluğa hangi kelime gelir?</p><p style="margin:0">${KITW(q.e)}</p><p class="snt ar">${s}</p>${optBtns(q.ops)}<div class="fb" id="fb"></div>${nxBtn()}`); sikSigdir();
};
function boslukCevap(b) {
  const q = cur(), s = KH[+b.dataset.o];
  if (s.i === q.ans) { b.classList.add('good'); $$('#ana .opt').forEach(x => x.disabled = true); const bl = $('#bl'); bl.textContent = q.e.h; bl.classList.add('fill');
    fb('ok', BS('Doğru!') + CF(AR(esc(q.e.h)), q.e.a)); done(A.first, q.e.cau, 250, q.e); }
  else { miss(s.h); bump(b); b.disabled = true; play(s.hau || s.au);
    fb('no', BS('Seçtiğin kelime boşluğa uymuyor.') + CF(AR(esc(s.h)), s.a) + (q.e.n ? IPC('İpucu', SAT(q.e.n)) : '') + (A.tries >= 2 ? IPC('Aranan kelimenin anlamı', `<span>“${esc(q.e.a)}”</span>`) : '')); }
}

/* ---------- konu etkinlikleri (Ö, 2026-12-31, KURAL §5.6): konu anlatımının pekiştirmesi, kitaptaki etkinlikler örnek alınır.
   Veri: konular/etkinlik/<video kimliği>.js, uretim/yeni-duzen/etkinlik/ üretir ve denetler. PEK[id] = {v: sürüm, b: [{t, y: yönerge, kr: 1 ise karışık sorulur, q: [soru, …]}]}
   soru: o: [[şık, seçilirse çıkan ipucu], …], doğrusu d'nci (yoksa ilk); c: boşluklu cümle (…), w: üstte büyük yazı, tw: üstte Türkçe, m: soruda görünen anlam, ot: şıklar Türkçe,
   ip: ikinci yanlışta ipucu, a: doğruda açıklama, k / an: sorunun tam Arapçası ve anlamı, au: sesi, s: kitap sayfası, sa: çizilecek saat, rk: gösterilecek renk; p: eşleştirme çiftleri [[a, b, ipucu, doğruda yazı], …], pa: onların sesleri; şıkkın üçüncü öğesi sesi; dn: 1 ise kelime baştan dinletilir */
const PKA = a => a ? '../../../konular/etkinlik/ses/' + a + '.mp3' : null;
const pkSoru = (n, id) => { const [i, j] = String(id).split('.'), b = PKN[n].b[i], q = b && b.q[j]; return q ? {t: b.t, y: b.y, kt: b.kt, ...q, au: PKA(q.au), i: id, bi: +i} : null; };
const pkList = n => PKN[n].b.flatMap((b, i) => { const L = b.q.map((q, j) => pkSoru(n, i + '.' + j)); return b.kr ? shuffle(L) : L; });
const saatCiz = s => { const [h, m] = s.split(':').map(Number), ibre = (a, r, w, c) => { const x = a * Math.PI / 180; return `<line x1="${60 - Math.sin(x) * 8}" y1="${60 + Math.cos(x) * 8}" x2="${60 + Math.sin(x) * r}" y2="${60 - Math.cos(x) * r}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  return `<svg class="pks" viewBox="0 0 120 120" role="img" aria-label="Saat ${s}"><circle cx="60" cy="60" r="56" fill="var(--kagit)" stroke="var(--kr)" stroke-width="6"/>${[...Array(60)].map((_, i) => { const x = i * Math.PI / 30, r = i % 5 ? 49.5 : 47; return `<line x1="${60 + Math.sin(x) * r}" y1="${60 - Math.cos(x) * r}" x2="${60 + Math.sin(x) * 52}" y2="${60 - Math.cos(x) * 52}" stroke="var(--ink)" stroke-width="${i % 5 ? .7 : 1.8}"/>`; }).join('')}${[...Array(12)].map((_, i) => { const x = (i + 1) * Math.PI / 6; return `<text x="${60 + Math.sin(x) * 39}" y="${64 - Math.cos(x) * 39}" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--ink)" font-family="Nunito,sans-serif">${i + 1}</text>`; }).join('')}${ibre((h % 12 + m / 60) * 30, 23, 5.5, 'var(--ink)')}${ibre(m * 6, 41, 3.2, 'var(--no)')}<circle cx="60" cy="60" r="4" fill="var(--ink)"/></svg>`; };
R.pk = q => {
  const n = q.kt ? q.kt.length : 0, ust = `<p class="ins">${arMix(q.y)}</p>${q.s ? `<p style="margin:0"><span class="kit k${q.s[0]}">${q.s[0]}. kitap s.${q.s[1]}</span></p>` : ''}${q.sa ? saatCiz(q.sa) : ''}${q.rk ? `<span class="pkr" style="background:${q.rk}" role="img" aria-label="renk"></span>` : ''}`
    + (q.dn ? spk(q.au, 'big') : '') + (q.w ? `<div class="word pkw ${q.w.length > 13 ? 'uz' : ''}">${AR(esc(q.w))}</div>` : '') + (q.tw ? `<div class="mean pkw">${esc(q.tw)}</div>` : '')
    + (q.c ? `<p class="snt ar">${esc(q.c).replace('…', '<span class="blank" id="bl">……</span>')}</p>` : '') + (q.m ? `<p class="pkm">${arMix(q.m)}</p>` : '');
  let orta;
  if (q.t === 'esles') { A.sel = {}; A.eOk = 0; const L = shuffle(q.p.map((p, i) => i)), S = shuffle(L), kt = (i, y) => `<button class="mi" data-side="${'LR'[y]}" data-id="${i}">${/[؀-ۿ]/.test(q.p[i][y]) ? AR(esc(q.p[i][y])) : esc(q.p[i][y])}</button>`;
    orta = `<div class="match pkes"><div class="mcol">${S.map(i => kt(i, 1)).join('')}</div><div class="mcol">${L.map(i => kt(i, 0)).join('')}</div></div>`; }
  else if (q.t === 'dok') orta = `<div class="dok">${q.o.map((o, i) => `<button class="opt" data-o="${i}">${AR(esc(o[0]))}</button>`).join('')}</div>`;
  else if (q.t === 'kutu') orta = `<div class="opts sk ktu n${n}">${q.kt.map((k, i) => `<button class="opt" data-o="${i}"><span class="ktb" dir="auto">${arMix(k)}</span><span class="kti ar">${A.list.slice(0, A.i).filter(x => x.bi === q.bi && x.d === i).map(x => `<span>${esc(x.w)}</span>`).join('')}</span></button>`).join('')}</div>`;
  else orta = optBtns(q.o.map((o, i) => ({id: i, t: o[0]})), !q.ot);
  shell(`${ust}${orta}<div class="fb" id="fb"></div>${nxBtn()}`); if (q.t === 'sec') sikSigdir(); if (q.dn) setTimeout(() => oto(q.au), 300);
};
const pkBitti = (q, bas) => { fb('ok', BS(bas) + (q.k ? CF(AR(esc(q.k)), q.an) : '') + (q.a ? SAT(q.a) : '')); if (!A.first) yanEkle(q); done(A.first, q.au, 250); };
const pkYanlis = (q, ipucu) => fb('no', SAT(ipucu) + (A.tries >= 2 && q.ip ? IPC('İpucu', SAT(q.ip)) : '<span>Tekrar dene.</span>'));
function pkCevap(b) {
  const q = cur(), i = +b.dataset.o;
  if (i !== (q.d || 0)) { miss(q.o[i][0]); bump(b); if (q.t !== 'dok') b.disabled = true; if (q.o[i][2]) play(PKA(q.o[i][2])); pkYanlis(q, q.o[i][1]); return; }
  $$('#ana .opt').forEach(x => { x.disabled = true; x.classList.remove('bad'); }); b.classList.add('good');
  const bl = $('#bl'); if (bl) { bl.textContent = q.o[i][0]; bl.classList.add('fill'); }
  if (q.t === 'kutu') b.querySelector('.kti').insertAdjacentHTML('beforeend', `<span class="yni">${esc(q.w)}</span>`);
  pkBitti(q, 'Doğru!');
}
function pkEsles(b) {
  const q = cur(), y = b.dataset.side, s = q.pa && q.pa[+b.dataset.id][y === 'L' ? 0 : 1]; if (s) play(PKA(s)); if (A.sel[y]) A.sel[y].classList.remove('sel'); A.sel[y] = b; b.classList.add('sel');
  if (!A.sel.L || !A.sel.R) return;
  const l = A.sel.L, r = A.sel.R, p = q.p[+l.dataset.id]; A.sel = {}; [l, r].forEach(x => x.classList.remove('sel'));
  if (l.dataset.id !== r.dataset.id) { miss(p[0] + ' = ' + q.p[+r.dataset.id][1]); [l, r].forEach(bump); setTimeout(() => [l, r].forEach(x => x.classList.remove('bad')), 900); fb('no', BS('Eşleşmedi.') + SAT(p[2]) + '<span>Tekrar dene.</span>'); return; }
  [l, r].forEach(x => { x.classList.remove('bad'); x.classList.add('good'); x.disabled = true; });
  if (++A.eOk < q.p.length) { beep(true); fb('ok', BS('Doğru!') + SAT(p[3] || p[2])); } else pkBitti(q, 'Hepsi eşleşti!');
}
Object.keys(PKN).forEach(n => { HOWTO[n] = PKN[n].n; });

/* ========== 3. KONU: yalnız konu anlatımı videoları (Ö, 2026-12-30). Yazılı anlatım ve kısa kontrol arsiv/yazili-anlatim içinde. */
/* videonun altında etkinliği */
const konuEtk = () => $$('.vsat').forEach((b, i) => { const k = 'pk-' + DR.vid[i].id; if (!PKN[k]) return; const y = P.sur[k], s = P.best[k];
  b.insertAdjacentHTML('afterend', `<button class="str vetk" data-go="${k}"><span class="cmb ${s ? 'tam' : ''}" style="--p:${s ? 100 : y && y.s ? Math.round(y.s[0] / y.s[1] * 100) : 0}"></span><span class="or"><b>Etkinlik</b><small>${y && y.s && y.s[0] ? `${y.s[0]} / ${y.s[1]} yapıldı` : s ? 'En iyi sonucun: ' + s.replace('/', ' / ') : ETK[k].d}</small></span></button>`); });
function konu(id) { const [y, a] = YOLDA ? [YOLA, 'Yolculuğum'] : nereden('dilbilgisi'); bas(y, a, 'Konu', V.ar); $('#ana').innerHTML = YOLDA && id ? '<div id="yvd"></div>' : ''; }

/* kitaptaki metinler (metin/metin.js, KURAL §5.8). Yoldan gelindiyse altında her an basılabilen geçiş düğmesi durur; hiçbir ilerleme yazılmaz */
function metin() {
  $('#bas').innerHTML = `<div class="lbas"><a class="geri" href="${YOLDA ? YOLA : '#ders'}">${YOLDA ? 'Yolculuğum' : esc(V.baslik)}</a><h1 class="mtbas">Metin</h1></div>`;
  const s = YOLDA && (UYE.hepsi ? {x: YX, k: YX.a[0][0], ad: YX.a[0][1]} : YOL.sira()), b = s && s.x === YX;
  METIN.kur($('#ana'), {yol: DR.met.yol, v: DR.met.v, yer: YX && YOL.metin.yer(YX), sakla: YX && (y => YOL.metin.sakla(YX, y)),
    alt: !YOLDA ? '' : `<a class="mt-gec" href="${esc(b ? YOL.url(YX, s.k) : YOLA)}"><b>${!b ? 'Yolculuğuma dön' : s.k === 'kelimeler' ? 'Kelimelere geç' : 'Devam et'}</b>${b ? `<small>${s.k !== 'kelimeler' ? 'Sıradaki: ' + YOL.adi(s.ad) : 'Metinleri istersen atlayabilirsin'}</small>` : ''}</a>`});
}

/* ---------- başlatıcılar ve yönlendirme */
/* önce daha az bilinen kelimeler sorulur */
const azBilinen = (L, n) => shuffle(L).sort((a, b) => ((P.w[a.k] || {}).d || 0) - ((P.w[b.k] || {}).d || 0)).slice(0, n);
/* karışık 10 soru: az bilinen kelimeler önce; bir kelime ya da cümle iki kez gelmez. Kolay anlam soruları başta, cümle kurma sonda. */
function karmaList() {
  const g = new Set(), c = new Set(), n = Math.min(TUR_BOY, K.length);
  const sec = (L, n, soru, cum) => { const o = []; for (const e of azBilinen(L, L.length)) { if (o.length >= n) break; if (g.has(e.i) || cum && c.has(e.c)) continue; g.add(e.i); if (cum) c.add(e.c); o.push(soru(e)); } return o; };
  const b = sec(KC, 3, boslukQ, true), s = sec(KSIRA, 2, siraQ, true), h = sec(KHARF, 2, harfQ), a = sec(K, n - b.length - s.length - h.length, anlamQ);
  return [...a.slice(0, 2), ...shuffle([...a.slice(2), ...h, ...b]), ...s].slice(0, n);
}
const START = {
  kart: () => { const s = surdur('kart');
    A = s ? {name: 'kart', list: s.list, i: s.i, ok: s.ok, ogr: s.ogr || 0, tur: s.tur || 0, eksik: (s.eksik || []).map(i => KH[i]), N: s.N || s.q.length, yan: s.yan} : {name: 'kart', list: K.slice(), i: 0, ok: 0, ogr: 0, tur: 0, eksik: [], N: K.length};
    A.total = A.N; if (A.i >= A.list.length) gecis(); else render(); },
  anlam: () => basla('anlam', () => shuffle(K).map(anlamQ)),
  harf: () => basla('harf', () => azBilinen(KHARF, TUR_BOY).map(harfQ)),
  sirala: () => basla('sirala', () => pick(KSIRA, 8).map(siraQ)),
  esles: () => basla('esles', eslesList, {round: true}),
  bosluk: () => basla('bosluk', () => pick(KC, 12).map(boslukQ)),
  ...Object.fromEntries(ESL.map((z, i) => [ESN[i], () => basla(ESN[i], () => [0], {total: z.cift.length})])),
  test: () => basla('test', () => { const b = pick(KC, 7).map(boslukQ); return shuffle([...pick(K, 15 - b.length).map(anlamQ), ...b]); }),
  karma: () => basla('karma', karmaList),
  zor: () => { const z = ZOR(); if (!z.length && !P.sur.zor) { location.hash = 'alistirma'; return; } basla('zor', () => shuffle(z).map(anlamQ)); },
  ...Object.fromEntries(Object.keys(PKN).map(n => [n, () => basla(n, () => pkList(n))])),
  tekrar: () => { A = {name: 'tekrar', list: K.map(e => e.b >= 2 && KHARF.includes(e) ? harfQ(e) : anlamQ(e)), i: 0, ok: 0}; render(); }
};
const STEP = {ders: giris, kelimeler, alistirma, ...(DR.met && window.METIN ? {metin} : {}), ...(DR.vid ? {dilbilgisi: konu} : {})};
/* alt menüde açık olan bölüm; menü bu dosyadan sonra geldiği için sayfa yüklenince bir kez daha */
const menuIsaret = h => $$('.altm a').forEach((a, i, L) => { (i === L.length - 1 ? 3 : i === 3 ? -1 : i) === (YOLDA || TKR ? 0 : (nereden(h) === YERI.ders ? nereden('ders') : nereden(h))[2]) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }) || YER.sekme();
/* bilgisayarda soldaki ders listesi (genis.css) bulunulan bölümü açar: kelimeden kelimeye, konudan konuya */
const drsYol = h => { const b = bolumu(h), kok = h === 'ders' ? '' : h === 'metin' ? 'metin' : b === 'k' ? 'dilbilgisi' : 'kelimeler'; $$('.drs a').forEach(a => { a.hash = kok === 'dilbilgisi' && a.dataset.v === undefined || kok === 'metin' && a.dataset.m === undefined ? '' : kok; });
  const n = $('.drs'), a = $('.drs [aria-current]'); if (n && a && n.scrollHeight > n.clientHeight) n.scrollTop = a.offsetTop - n.clientHeight / 2; };
document.addEventListener('DOMContentLoaded', () => { const h = location.hash.slice(1) || 'ders'; menuIsaret(/^konu-/.test(h) ? 'dilbilgisi' : h); });
function route() {
  if (TKR) { document.body.classList.add('soru'); START.tekrar(); return; }
  let h = location.hash.slice(1) || 'ders'; const vs = DR.vid && /^konu-/.test(h) ? h.slice(5) : ''; if (vs) h = 'dilbilgisi';   /* #konu-<id>: konu anlatımı açık gelir */
  if (window.KonuVideo) KonuVideo.kapat(); if (window.METIN) METIN.kapat();
  if (h === 'cemi' || h === 'muennes') { location.replace('#alistirma'); return; }   /* kaldırılan etkinliklerin eski adresi */
  const ya = ADM = vs ? 'konu-' + vs : h; if (YOLDA && h !== 'metin' && YX.a.some(a => a[0] === ya)) YOL.metin.gec(YX);
  /* kelimeler öğretmenin tablosundan değişip bir etkinlik düştüyse yol orada takılmaz */
  if (YOLDA && YX.a.some(a => a[0] === ya) && (vs ? !DR.vid.some(v => v.id === vs) : !STEP[h] && !SIRA.includes(h) && !PKN[h])) { yolAtla(ya); return; }
  if (yolSor(ya)) { stopAudio(); menuIsaret(h); YER.git(true); return; }
  if (!YOLDA) gelis(h); const soru = !STEP[h] && !!START[h];
  stopAudio(); document.body.classList.toggle('soru', soru);
  if (soru && /^(harf|sirala|bosluk|esles|esanlam\d*)$/.test(h) && !SIRA.includes(h)) { location.replace('#alistirma'); return; }
  menuIsaret(h); drsYol(h); document.body.classList.toggle('konuda', bolumu(h) === 'k'); document.body.classList.toggle('metinde', h === 'metin');
  if (STEP[h]) STEP[h](vs); else if (START[h]) START[h](); else { location.replace('#ders'); return; }
  if (h === 'dilbilgisi' && DR.vid && window.KonuVideo) { KonuVideo.kur($('#ana'), YOLDA && vs ? DR.vid.filter(v => v.id === vs) : DR.vid, vs, vidSon); if (!YOLDA) konuEtk(); if (vs) yolVideo(vs); }
  YER.git(soru || !!vs);
}
document.addEventListener('click', e => {
  const st = e.target.closest('[data-step]'); if (st) { location.hash = st.dataset.step; return; }
  const at = e.target.closest('[data-atla]'); if (at) { yolAtla(at.dataset.atla); return; }
  const ha = e.target.closest('[data-hepatla]'); if (ha) { yolAtla(ha.dataset.hepatla, true); return; }
  const te = e.target.closest('[data-tekrarla]'); if (te) { TEKRAR = te.dataset.tekrarla; route(); return; }
  if (e.target.closest('[data-bakti]')) { if (!P.bak) P.bak = Date.now(); kaydet(); yolGec('kelimeler'); if (YOLDA) { const s = yolSira(); location.href = s ? s.url : YOLA; } return; }
  const g = e.target.closest('[data-go]'); if (g) { if (location.hash === '#' + g.dataset.go) route(); else location.hash = g.dataset.go; return; }
  if (e.target.closest('[data-home]')) { if (TKR) location.href = '../../'; else if (YOLDA) location.href = YOLA; else location.hash = PK() ? 'dilbilgisi' : 'alistirma'; return; }
  if (e.target.closest('[data-yeni]')) { location.reload(); return; }
  if (e.target.closest('#dvm')) { A.done = false; render(); window.scrollTo(0, 0); return; }
  const yr = e.target.closest('#yrd'); if (yr) { const y = $('#yard'); y.hidden = !y.hidden; yr.setAttribute('aria-expanded', !y.hidden); return; }
  const pr = e.target.closest('.pr'); if (pr) { if (!pr.disabled) parcaTik(pr); return; }
  if (e.target.closest('[data-again]')) { START[A.name](); window.scrollTo(0, 0); return; }
  const say = e.target.closest('[data-say]'); if (say) { e.stopPropagation(); play(say.dataset.say); return; }
  const gz = e.target.closest('[data-gz]'); if (gz) { gizle(GIZLI === gz.dataset.gz ? '' : gz.dataset.gz); lisSakla(); return; }
  const sr = e.target.closest('.kr .sr'); if (sr) { satirTik(sr); return; }
  if (e.target.closest('#fc')) { kartCevir(); return; }
  const kb = e.target.closest('[data-kart]'); if (kb) { kartKarar(kb.dataset.kart === '1'); return; }
  if (e.target.closest('[data-tekrar]')) { tekrarBasla(); return; }
  if (e.target.closest('#nx')) { const y0 = $('#ana .box')?.getBoundingClientRect().top; nextQ(); const b1 = $('#ana .box'); if (b1 && y0 != null) window.scrollBy(0, b1.getBoundingClientRect().top - Math.max(y0, 8)); return; }
  const mi = e.target.closest('.mi'); if (mi && !mi.disabled) { (PK() ? pkEsles : eslesTik)(mi); return; }
  const b = e.target.closest('.opt'); if (!b || b.disabled) return;
  if (PK()) { pkCevap(b); return; }
  const tip = KARMA() ? cur().tip : A.name;
  ({anlam: anlamCevap, bosluk: boslukCevap})[tip]?.(b);
});
document.addEventListener('keydown', e => { const k = e.target.closest?.('.sr,#fc'); if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); k.click(); } });
window.addEventListener('hashchange', route);
if (!TKR) { kaydet(); HA.koy('ha-son', {yol: `kelime/kitap${V.kitap}/ders${String(V.ders).padStart(2, '0')}/`, ad: `${V.kitap}. kitap, ${DNO}`, bas: V.baslik, kitap: V.kitap}); }
route();
})();
