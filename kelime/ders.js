/* Kelime ve konu sayfasının ortak kodu (Ö, 2026-12-25, KURAL §4.5 ve §8.3). Her ders sayfası veri.js'ten sonra bunu yükler.
   window.VERI: dersin verisi. window.DERS: {ek: {yazılış: ses}, once, sonra} ders sayfasından. window.OZEL: derse özel dil bilgisi (4/D2). */
{
const V = window.VERI, DR = window.DERS || {}, TKR = !!V.tekrar, KH = V.kel, K = V.kel.filter(e => !e.tk), G = V.gr;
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
const TUR = e => `<span class="tur ${e.t}">${TURAD[e.t]}</span>`;
/* parantezli ek bilgi küçük yazılır */
const KW = k => { const m = String(k).match(/^(.*?)\s*\(([^)]*)\)$/); return m ? `<span class="ar">${esc(m[1])} <small class="pn">(${esc(m[2])})</small></span>` : AR(esc(k)); };
/* Türkçe cümledeki Arapça: yalnız tek kelime/ifade. Arapça virgül (،) ve formül işaretleri yazıya karışmaz;
   formüller ayrı veridir, kendi sağdan sola kutusunda gösterilir (KURAL §3 "Karışık yazı"). */
const arMix = s => esc(s).replace(/([؀-؋؍-ۿ](?:[؀-؋؍-ۿ]| (?=[؀-؋؍-ۿ]))*)/g, '<span class="ar">$1</span>');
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
const P = TKR ? {st: {}, best: {}, zor: [], sur: {}, w: {}} : HA.ders(AN);
/* n: dersin kelime sayısı, og: öğrenilen; kitap sayfası bunları gösterir. Listeden çıkan kelime sayılmaz. */
const KSET = new Set(K.map(e => e.k));
const ogrenilen = () => Object.entries(P.w).filter(([k, w]) => w.d >= 2 && KSET.has(k)).length;
const kaydet = () => { if (TKR) return; P.n = K.length; P.og = ogrenilen(); HA.koy(AN, P); };
/* kelimenin sonucu: tekrar turunda kelimenin kendi dersine yazılır */
function sonuc(e, ok) {
  if (!e) return;
  if (TKR) { const Q = HA.ders(e.an); HA.kelime(Q, e.ok, ok); HA.koy(e.an, Q); return; }
  HA.kelime(P, e.k, ok); kaydet();
}
const zorEkle = i => { if (!TKR && !P.zor.includes(i)) { P.zor.push(i); kaydet(); } };
const zorSil = i => { P.zor = P.zor.filter(x => x !== i); kaydet(); };

/* ---------- ses */
const au = new Audio(); let auTok = 0;
function play(src) {
  return new Promise(res => {
    if (!src) return res(false);
    const t = ++auTok; au.pause(); au.src = src;
    au.onended = () => { if (t === auTok) res(true); };
    au.onerror = () => { if (t === auTok) res(false); };
    au.play().catch(() => { if (t === auTok) res(false); });
  });
}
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

/* ========== 0. DERSİN GİRİŞİ: Kelime ve Konu */
const IKON = {
  kelime: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="12" width="20" height="26" rx="4" fill="#fff3b0" stroke="#23324a" stroke-width="2.2" transform="rotate(-16 17 25)"/><g transform="rotate(6 28 24)"><rect x="16" y="9" width="24" height="30" rx="4.5" fill="var(--kr)" stroke="#23324a" stroke-width="2.2"/><text x="28" y="29" text-anchor="middle" font-family="Noto Naskh Arabic,serif" font-weight="700" font-size="22" fill="#fff">ض</text></g></svg>',
  konu: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="8" width="36" height="26" rx="4" fill="#fff" stroke="#23324a" stroke-width="2.4"/><path d="M14 17h20M14 24h12" stroke="var(--kr)" stroke-width="3.4" stroke-linecap="round"/><path d="M24 34v5M15 42l9-4 9 4" fill="none" stroke="#23324a" stroke-width="2.4" stroke-linecap="round"/></svg>'
};
function giris() {
  bas('../', V.kitap + '. kitap', V.baslik, V.ar);
  const og = ogrenilen(), n = K.length;
  $('#ana').innerHTML = `<p class="nrd"><b>${DNO}</b> <span class="kit k${V.kitap}">${KT}${esc(V.sayfa)}</span></p>
    <div class="kpl">
      <a class="kp" href="#alistirma">${IKON.kelime}<b>Kelime</b><span class="ar">الْمُفْرَدَاتُ</span>
        <span class="ic"><span>${n} yeni kelime ve alıştırmalar.</span><span>${og ? `${og} kelimeyi öğrendin.` : ''}</span><span class="cbk"><i style="width:${og / n * 100}%"></i></span></span></a>
      ${G ? `<a class="kp" href="#dilbilgisi">${IKON.konu}<b>Konu</b><span class="ar">الْقَوَاعِدُ</span>
        <span class="ic">${KONU.split(' · ').map(x => `<span>${esc(x.replace(/^./, c => c.toLocaleUpperCase('tr')))}</span>`).join('')}${DR.vid ? `<span class="kvid">Konu anlatımı: ${DR.vid.length > 1 ? DR.vid.length + ' video' : 'video'}</span>` : ''}</span></a>`
        : `<div class="kp yok">${IKON.konu}<b>Konu</b><span class="ar">الْقَوَاعِدُ</span><span class="ic">Bu derste ayrı bir konu yok.</span></div>`}
    </div>
    ${DR.once || DR.sonra ? `<nav class="yan" aria-label="Öbür dersler">${DR.once ? `<a href="${DR.once.yol}"><small>Önceki ders</small>${esc(DR.once.ad)}</a>` : ''}${DR.sonra ? `<a class="sg" href="${DR.sonra.yol}"><small>Sonraki ders</small>${esc(DR.sonra.ad)}</a>` : ''}</nav>` : ''}`;
}
const KONU = G ? G.kisa || (window.OZEL && OZEL.kisa) || '' : '';
/* Kelime bölümünün iki sekmesi */
const sekme = c => `<div class="skm">${[['alistirma', 'Alıştırmalar'], ['kelimeler', 'Kelime listesi']].map(([k, t]) => `<a href="#${k}" ${k === c ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</div>`;

/* ========== 1. KELİMELER */
let FLT = 'hepsi';
function kelimeler() {
  bas('#ders', DNO, 'Kelime', V.ar);
  const fl = [['hepsi', 'Hepsi'], ['i', 'İsim'], ['f', 'Fiil'], ['ht', 'Edat / ifade']].filter(([k]) => k === 'hepsi' || K.some(e => k.includes(e.t)));   /* derste olmayan tür düğmesi çıkmaz */
  const list = K.filter(e => FLT === 'hepsi' || FLT.includes(e.t));
  $('#ana').innerHTML = `${sekme('kelimeler')}
    <p class="ac"><span class="sat">Bu derste ilk kez geçen ${K.length} kelime.</span><span class="sat">🔊 ile dinle, ${K.some(e => e.c) ? 'cümlesi' : 'sayfası'} için satıra dokun.</span><span class="sat">Varsa müennesi ve cemi’si altında yazar.</span></p>
    <div class="tools"><div class="flt">${fl.map(([k, t]) => `<button data-flt="${k}" aria-pressed="${k === FLT}">${t}</button>`).join('')}</div></div>
    <div class="liste">${list.map(e => `<div class="kr" data-kr="${e.i}">
      <div class="kh" role="button" tabindex="0" aria-expanded="false">${spk(e.au, 'sm')}<span class="wm"><span class="w">${KW(e.k)}</span><span class="m">${esc(e.a)}</span>${DIGER(e)}</span><span class="ok" aria-hidden="true">▾</span></div>
      <div class="kd"><span>${TUR(e)} ${KITW(e)}</span>
        ${e.h && e.h !== e.k.replace(/\s*\([^)]*\)/, '') ? `<span class="dg">Kitapta: ${AR(esc(e.h))}${e.ka ? ` "${esc(e.ka)}"` : ''}</span>` : ''}
        ${e.c ? `<div class="cm">${spk(e.cau, 'sm')}<div class="cmi"><span class="ar">${cumleHl(e)}</span>${ceviri(e)}</div></div>` : ''}
      </div></div>`).join('')}</div>`;
}

/* ========== 2. ALIŞTIRMALAR */
const TUR_BOY = 10;
/* cemi’ ve müennes soruları: yalnız tek kelimelik hâller */
const halAl = (e, t) => { const x = (e.d || []).find(y => y[0] === t && y[1] && !/[؟?.]/.test(y[1]) && !y[1].replace(/\s*\([^)]*\)/, '').includes(' ')); return x ? x[1] : null; };
const KHAL = {cemi: K.filter(e => halAl(e, 'cemi’')), muennes: K.filter(e => halAl(e, 'müennes'))};
/* harflerden kur: tek kelime; fiilde mâzi hâli. Harf, üstündeki hareke ve şeddeyle birlikte bir parçadır. */
const yalin = e => String(e.k).split(' – ')[0].replace(/\s*\([^)]*\)/, '').trim();
const harfler = s => s.match(/[ء-يٱ][ً-ْٰ]*/g) || [];
const KHARF = K.filter(e => { const s = yalin(e), h = harfler(s); return !/\s/.test(s) && h.join('') === s && h.length >= 3 && h.length <= 8; });
/* cümleyi sırala: kitaptaki 3-7 kelimelik, tek cümlelik ve çevirili cümleler; aynı cümle bir kez */
const KSIRA = (() => { const g = new Set(); return K.filter(e => {
  if (!e.c || !e.ct || /[()"«»:؛،\-–…]|\.\./.test(e.c)) return false;
  const b = e.c.trim().replace(/[.؟!]+$/, ''); if (/[.؟!]/.test(b) || g.has(b)) return false;
  const n = b.split(/\s+/).length; if (n < 3 || n > 7) return false; g.add(b); return true; }); })();
const ETK = {
  kart: {t: 'Kelime kartları', d: `${K.length} kelime. Anlamını hatırla, kartı çevir.`},
  anlam: {t: 'Anlamını seç', d: `${K.length} kelime, 5 şık.`},
  cemi: {t: 'Cemi’sini bul', d: `Cemi’si verilen ${KHAL.cemi.length} kelimeden sorulur.`},
  muennes: {t: 'Müennesini bul', d: `Müennesi verilen ${KHAL.muennes.length} kelimeden sorulur.`},
  harf: {t: 'Harflerden kur', d: 'Anlamı verilen kelimeyi harf harf kur.'},
  esles: {t: 'İfade ve edatları eşleştir', d: `${KE.length} ifade ve edat.`},
  bosluk: {t: 'Boşluğu doldur', d: `Kitaptaki cümleler. ${Math.min(12, KC.length)} soru, 5 şık.`},
  sirala: {t: 'Cümleyi sırala', d: 'Kitaptaki cümleyi kelime kelime kur.'},
  ...Object.fromEntries(ESL.map((z, i) => [ESN[i], {t: z.t, d: `Kitaptaki etkinlik, ${ESS(z)}.`}])),
  test: {t: 'Ders testi', d: '15 karışık soru.'},
  zor: {t: 'Zorlandığım kelimeler', d: 'Yanlış yaptığın kelimeler.'}
};
const GRUP = [
  ['Öğren', ['kart', 'anlam']],
  ['Pekiştir', [KHAL.cemi.length >= 4 && 'cemi', KHAL.muennes.length >= 4 && 'muennes', KHARF.length >= 4 && 'harf', KE.length >= 3 && 'esles', ...ESN]],
  ['Cümlede kullan', [KC.length && 'bosluk', KSIRA.length >= 3 && 'sirala']],
  ['Kendini dene', ['test']]
].map(([t, l]) => [t, l.filter(Boolean)]).filter(([, l]) => l.length);
const SIRA = GRUP.flatMap(g => g[1]);
const siradaki = haric => SIRA.find(k => k !== haric && (P.sur[k] || P.best[k] == null));
function satir(k, vur) {
  const b = P.best[k], y = P.sur[k];
  const dr = y ? `<span class="dr">${y.tur ? 'tekrar turu' : `${y.i} / ${y.q.length}`}<br>devam et</span>` : b != null ? `<span class="dr var">✓ ${b}</span>` : vur ? '<span class="dr">başla</span>' : '';
  return `<button class="str ${vur ? 'vurgu' : ''}" data-go="${k}"><span class="or"><b>${esc(ETK[k].t)}${k === 'zor' ? ` (${P.zor.length})` : ''}</b><small>${esc(ETK[k].d)}</small></span>${dr}</button>`;
}
function alistirma() {
  bas('#ders', DNO, 'Kelime', V.ar);
  const og = ogrenilen(), s = siradaki();
  $('#ana').innerHTML = `${sekme('alistirma')}
    <p class="ogr">${og ? `${K.length} kelimenin ${og} tanesini öğrendin.` : 'Bir kelimeyi ilk denemede iki kez bilince öğrenmiş sayılırsın.'}<span class="cbk"><i style="width:${og / K.length * 100}%"></i></span></p>
    ${GRUP.map(([t, l]) => `<h2 class="ara">${t}</h2><div class="lst">${l.map(k => satir(k, k === s)).join('')}${t === 'Kendini dene' && P.zor.length ? satir('zor') : ''}</div>`).join('')}`;
}

/* ---------- etkinlik çatısı */
const HOWTO = {
  kart: [`Kartta Arapça kelime var. Önce anlamını kendin hatırlamaya çalış.`, `Karta dokun: anlamı ve kitaptaki cümlesi görünür.`, `${B('Biliyorum')} ya da ${B('Tekrar et')} de.`, `Önce bütün kelimeler bir kez gelir. Bilemediklerin sayaçta ${B('+')} olarak görünür.`, `Kelimeler bitince bilemediklerin ayrı bir turda tekrar edilir.`, `10 kelimede bir ara verilir. Çıkarsan kaldığın yerden sürer.`],
  cemi: [`Arapça kelimenin cemi’sini seç.`, `Şıklara dokununca okunur.`, `Yanlış şıklar bu dersteki başka kelimelerin hâlleridir.`],
  muennes: [`Arapça kelimenin müennesini seç.`, `Şıklara dokununca okunur.`, `Yanlış şıklar bu dersteki başka kelimelerin hâlleridir.`],
  harf: [`Türkçe anlamı verilen kelimeyi harflerinden kur.`, `Harflere baştan sona, sırayla dokun. Kelime sağdan sola yazılır.`, V.kitap && V.kitap < 3 ? `Fiilin listede ilk yazılan hâli kurulur.` : `Fiilin mâzi hâli kurulur.`, `Bazı harfler fazladır, onlar kullanılmaz.`],
  sirala: [`Cümle kitaptan alındı, kelimeleri karışık.`, `Türkçesine bakarak kelimelere sırayla dokun. Cümle sağdan sola kurulur.`, `Kitaptaki sıra istenir. Arapçada başka bir sıra da doğru olabilir.`],
  anlam: [`Arapça kelime gelirse anlamını, Türkçe anlam gelirse kelimeyi seç.`, `Her kelime bir kez sorulur. Şıklarda önceki derslerin kelimeleri de olabilir.`, `10 kelimede bir ara verilir. Çıkarsan kaldığın yerden sürer.`, `Arapça şıkka dokununca kelime okunur.`],
  esles: [`Dersteki ifade ve edatlar.`, `Bir sütundan bir kutuya, sonra öbür sütundan ona uyan kutuya dokun.`, `Arapça kutuya dokununca okunur.`],
  bosluk: [`Cümle kitaptan alındı, bir kelimesi eksik.`, `Boşluğa uyan kelimeyi seç. Her soruda 5 şık var.`, `Yanlış seçersen boşluğa ne tür bir kelime geldiğini söyleyen bir ipucu çıkar.`],
  ...Object.fromEntries(ESL.map((z, i) => [ESN[i], [`Kitaptaki etkinlik (${ESS(z)}).`, `${z.ha} sütunundan bir kelimeye, sonra ${z.hb} sütunundan ona uyana dokun.`]])),
  test: [KC.length ? `Anlam ve boşluk soruları karışık gelir.` : `Anlam soruları karışık gelir: Arapçadan Türkçeye ve Türkçeden Arapçaya.`, `İlk denemede doğru yaptıkların puanını oluşturur.`, `Yanlış yaptığın kelimeler "Zorlandığım kelimeler"e eklenir.`],
  zor: [`Daha önce yanlış yaptığın kelimeler.`, `İlk denemede doğru bilirsen listeden çıkar.`],
  tekrar: [`Önceki derslerde çalıştığın kelimeler karışık gelir.`, `Doğru bildiğin kelime daha uzun bir aradan sonra yeniden sorulur.`, `Yanlış yaptığın kelime yarın yeniden gelir.`],
  gk: [`Dil bilgisi kuralına göre doğru şıkkı seç.`, `Arapça şıkka dokununca okunur.`]
};
let A = {};
const OZ = {};   /* derse özel dil bilgisi işlevleri */
const TITLE = k => k === 'gk' ? 'Kısa kontrol' : k === 'tekrar' ? 'Tekrar zamanı' : ETK[k].t;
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
/* yarıda kalan etkinlik cihazda saklanır (yalnız kart ve anlam) */
const SURER = n => !TKR && (n === 'kart' || n === 'anlam');
function sakla() {
  if (!SURER(A.name)) return;
  P.sur[A.name] = {q: A.list.map(x => A.name === 'kart' ? x.i : x.e.i), i: A.i, ok: A.ok, n: K.length, ...(A.name === 'kart' ? {tur: A.tur, ogr: A.ogr, N: A.N, eksik: A.eksik.map(x => x.i)} : {})};
  kaydet();
}
function surdur(n) {
  const s = P.sur[n]; if (!s) return null;
  const iyi = s.n === K.length && s.i < s.q.length && [...s.q, ...(s.eksik || [])].every(i => K.some(e => e.i === i));
  if (!iyi) { delete P.sur[n]; kaydet(); return null; }
  return s;
}
/* 10 kelimede bir ara */
function ara() {
  A.done = true;
  shell(`<div class="gecis"><span class="bitti">${A.i} kelime bitti!</span><p class="ins">Kalan kelime: ${A.list.length - A.i}</p>
    <div class="cbk genc"><i style="width:${A.i / A.list.length * 100}%"></i></div>
    <div class="brow"><button class="btn pri" id="dvm">Devam et</button><button class="btn" data-home>Ara ver</button></div>
    <p class="kck">Ara verirsen kaldığın yerden sürer.</p></div>`, false);
}
const araVakti = () => !TKR && !A.tur && SURER(A.name) && A.i % TUR_BOY === 0 && A.list.length - A.i >= 4;
function endScreen() {
  A.done = true;
  if (A.name === 'gk') { P.st.dilbilgisi = true; }
  if (P.sur[A.name]) delete P.sur[A.name];
  const n = A.total || A.list.length;
  const once = P.best[A.name] ? +String(P.best[A.name]).split('/')[0] : -1;
  if (!TKR && A.ok >= once) P.best[A.name] = A.ok + '/' + n;
  HA.deneme(TKR ? {b: 0, m: 'Tekrar zamanı', e: 'tekrar', a: 'Karışık tekrar', y: 'kelime/tekrar/', o: A.ok, n} : {b: V.kitap, d: V.ders, m: V.baslik, e: A.name, a: TITLE(A.name), y: `kelime/kitap${V.kitap}/ders${String(V.ders).padStart(2, '0')}/#${A.name}`, o: A.ok, n});
  kaydet();
  const s = !TKR && A.name !== 'gk' && siradaki(A.name);
  shell(`<div class="end"><svg viewBox="0 0 110 90" fill="none" stroke="#2f9e44" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M10 50 L40 78 L100 12"/></svg><b>${A.ok}/${n}</b>
    <p>${A.name === 'kart' ? `${n} kelimenin ${A.ok} tanesini ilk seferde bildin.${A.ogr ? `<br>${A.ogr} kelimeyi tekrar ederek öğrendin.` : ''}` : `${n} sorunun ${A.ok} tanesini ilk denemede doğru yaptın.`}</p>
    <div class="brow">${TKR ? '<button class="btn pri" data-yeni>Yeni tur</button><button class="btn" data-home>Ana sayfa</button>'
      : s ? `<button class="btn pri" data-go="${s}">Sıradaki: ${esc(ETK[s].t)}</button><button class="btn" data-again>Yeniden</button><button class="btn" data-home>Alıştırmalar</button>`
      : `<button class="btn pri" data-again>Yeniden</button><button class="btn" data-home>${A.name === 'gk' ? 'Konu' : 'Alıştırmalar'}</button>`}</div></div>`, false);
}
const cur = () => A.list[A.i];
function render() { A.first = true; A.tries = 0; const q = cur(); (KARMA() ? R[q.tip] : R[A.name])(q); }
const KARMA = () => A.name === 'test' || A.name === 'zor' || A.name === 'tekrar';
function nextQ() { A.i++; if (A.i >= A.list.length) { endScreen(); return; } sakla(); if (araVakti()) ara(); else render(); }
function showNext() { const n = $('#nx'); if (n) { n.hidden = false; n.focus({preventScroll: true}); } }
function done(okFirst, src, delay = 300, e) {
  if (okFirst) { A.ok++; if (e && A.name === 'zor') zorSil(e.i); } else if (e) zorEkle(e.i);
  sonuc(e, okFirst);
  beep(true); if (src) setTimeout(() => play(src), delay); showNext(); sigdir();
}
/* cevap küçük ekrana sığmazsa yanlış şıklar kapanır, bildirim yukarı gelir (yalnız taşınca) */
function sigdir() { const d = document.documentElement; if ($('#ana .opt.good') && d.scrollHeight > d.clientHeight) $('#ana .box').classList.add('dar'); }
function miss() { A.first = false; A.tries++; beep(false); }
const nxBtn = () => `<div class="brow alt"><button class="btn pri" id="nx" hidden>${A.i + 1 < A.list.length ? (A.round ? 'Sonraki tur' : 'Sonraki soru') : 'Sonucu gör'}</button></div>`;
const fb = (cls, html) => { const f = $('#fb'); f.className = 'fb ' + (f.classList.contains('kisa') ? 'kisa ' : '') + cls; if (!html) { f.innerHTML = ''; return; } f.innerHTML = `<div class="fbk">${html}</div>`; };
/* bildirim parçaları (KURAL §3): başlık, kelime–anlam çifti, her cümle ayrı satırda, ipucu kutusu */
const BS = t => `<span class="bs">${t}</span>`;
const CF = (ar, tr) => `<span class="cf">${ar}<span>“${esc(tr)}”</span></span>`;
const SAT = s => String(s).replace(/([.!?]”?)\s+/g, '$1\n').split('\n').map(x => `<span>${arMix(x)}</span>`).join('');
const IPC = (bas, ic) => `<span class="ipc"><span class="ib">${bas}</span>${ic}</span>`;
const bump = el => { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); };
function optBtns(ops, ar = true) {
  const n = ops.length, long = ar && ops.some(o => o.t.length > 16);
  return `<div class="opts n${n} ${ar ? '' : 'tr'} ${long ? 'long' : ''}">${shuffle(ops).map(o => `<button class="opt" data-o="${esc(o.id)}">${o.html || (ar ? AR(esc(o.t)) : esc(o.t))}</button>`).join('')}</div>`;
}
const nOpt = (i, uz = 12) => i < uz / 3 ? 3 : i < uz * 2 / 3 ? 4 : 5;
function yanlislar(e, n) {
  const ayni = shuffle(K.filter(o => o.i !== e.i && o.v === e.v)), diger = shuffle(K.filter(o => o.i !== e.i && o.v !== e.v));
  return [...ayni, ...diger].slice(0, n);
}
const R = {};

/* kart çalışması */
R.kart = q => {
  shell(`<p class="ins">Anlamını hatırla, sonra karta dokun.</p>
    <div class="fc" id="fc" role="button" tabindex="0"><div class="w">${KW(q.k)}</div>${spk(q.au)}
      <div class="arka" hidden><span class="tr">${esc(q.a)}</span>${DIGER(q)}${q.ka ? `<span class="dg">Kitapta: ${AR(esc(q.h))} "${esc(q.ka)}"</span>` : ''}${q.c ? `<span class="ar">${cumleHl(q)}</span>${ceviri(q)}` : ''}</div>
      <span class="ipucu">çevirmek için dokun</span></div>
    <div class="brow alt" id="kb"><button class="btn rep" data-kart="0" disabled>Tekrar et</button><button class="btn yes" data-kart="1" disabled>Biliyorum</button></div>`);
  setTimeout(() => play(q.au), 300);
};
function kartCevir() { const f = $('#fc'); if (!f || !f.querySelector('.arka').hidden) return; f.querySelector('.arka').hidden = false; f.querySelector('.ipucu').hidden = true; $$('#kb .btn').forEach(x => x.disabled = false); }
/* ana turda bütün kelimeler bir kez; bilinemeyenler biriktirilir (sayaçta +n), tur bitince geçiş ekranı, sonra tekrar turu */
function kartKarar(bil) {
  const q = cur();
  if (bil) { if (!A.tur) A.ok++; else A.ogr++; }
  else { A.eksik.push(q); zorEkle(q.i); }
  if (!A.tur) sonuc(q, bil ? 'kart' : false);
  A.i++;
  if (A.i < A.list.length) { sakla(); if (araVakti()) ara(); else render(); return; }
  if (A.eksik.length) gecis(); else endScreen();
}
function gecis() {
  const n = A.eksik.length, ilk = !A.tur;
  if (!TKR) { P.sur.kart = {q: A.eksik.map(x => x.i), i: 0, ok: A.ok, n: K.length, tur: A.tur + 1, ogr: A.ogr, N: A.N, eksik: []}; kaydet(); }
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
  shell(`${top}${optBtns(q.ops, q.dir === 'tr')}<div class="fb" id="fb"></div>${nxBtn()}`);
  if (q.dir === 'ar') setTimeout(() => play(q.e.au), 300);
};
function anlamCevap(b) {
  const q = cur(), s = al(b.dataset.o);
  if (b.dataset.o === q.ans) { b.classList.add('good'); $$('#ana .opt').forEach(x => x.disabled = true);
    fb('ok', BS('Doğru!') + CF(KW(q.e.k), q.e.a) + (q.e.c ? IPC('Kitaptaki cümle', AR(cumleHl(q.e))) : '')); done(A.first, q.e.au, 300, q.e);
  } else { miss(); bump(b); b.disabled = true; if (q.dir === 'tr') play(s.au);
    const bu = BS(q.dir === 'ar' ? 'Seçtiğin anlam başka bir kelimenin.' : 'Seçtiğin kelimenin anlamı başka.') + CF(KW(s.k), s.a);
    fb('no', bu + (A.tries >= 2 && q.e.c ? IPC('İpucu, kitaptaki cümle', AR(cumleHl(q.e))) : '<span>Tekrar dene.</span>')); }
}
/* cemi’sini / müennesini bul: 4 şık. Yanlışlar: kelimenin kendi öbür hâli + başka kelimelerin aynı hâli; uydurma biçim yok (Ö, 2026-12-25) */
const HAD = {cemi: ['cemi’', 'cemi’si', 'cemi’sidir'], muennes: ['müennes', 'müennesi', 'müennesidir']};
const sade = s => String(s).replace(/\s*\([^)]*\)/g, '').replace(/[ً-ْٰ]/g, '');
const kokH = s => new Set(sade(s).replace(/[اويةىأإآءئؤ]/g, ''));
const akraba = (a, b) => { const x = kokH(yalin(a)), y = kokH(yalin(b)); let n = 0; x.forEach(c => { if (y.has(c)) n++; }); return n >= Math.min(3, x.size, y.size); };
function halQ(e, tip) {
  const t = HAD[tip][0], d = halAl(e, t), oz = halAl(e, tip === 'cemi' ? 'müennes' : 'cemi’'), son = s => sade(s).slice(-2);
  const gor = new Set([sade(d), sade(yalin(e))]), ops = [{id: 'd', t: d}];
  const ekle = o => { const s = sade(o.t); if (gor.has(s) || ops.length >= 4) return; gor.add(s); ops.push(o); };
  if (oz) ekle({id: 'oz', t: oz});
  const aday = KHAL[tip].filter(o => o.i !== e.i && !akraba(o, e)).map(o => ({o, f: halAl(o, t)}))
    .map(x => ({...x, p: Math.abs(sade(x.f).length - sade(d).length) + (son(x.f) === son(d) ? 0 : 2) + Math.random() * 3})).sort((a, b) => a.p - b.p);
  aday.forEach(x => ekle({id: String(x.o.i), t: x.f}));
  return {tip, e, d, ops};
}
function halCiz(q) {
  shell(`<p class="ins">Bu kelimenin ${HAD[q.tip][1]} hangisi?</p><div class="word">${spk(q.e.au)}${KW(q.e.k)}</div><p class="kck">${esc(q.e.a)}</p>
    ${optBtns(q.ops.map(o => ({id: o.id, t: o.t, html: KW(o.t)})))}<div class="fb" id="fb"></div>${nxBtn()}`);
  setTimeout(() => play(q.e.au), 300);
}
R.cemi = R.muennes = halCiz;
function halCevap(b) {
  const q = cur(), id = b.dataset.o, o = q.ops.find(x => x.id === id);
  if (id === 'd') { b.classList.add('good'); $$('#ana .opt').forEach(x => x.disabled = true);
    fb('ok', BS('Doğru!') + CF(KW(q.d), HAD[q.tip][0] + ': ' + q.e.a)); done(A.first, HS(q.d), 250, q.e); return; }
  miss(); bump(b); b.disabled = true; play(HS(o.t));
  const s = id === 'oz' ? null : KH[+id];
  fb('no', (s ? BS(`Bu, başka bir kelimenin ${HAD[q.tip][1]}.`) + CF(KW(s.k), s.a) : BS(`Bu, aynı kelimenin ${HAD[q.tip === 'cemi' ? 'muennes' : 'cemi'][1]}.`))
    + (A.tries >= 2 ? IPC('İpucu', `<span>Aranan kelime ${AR(esc(harfler(q.d)[0]))} ile başlıyor.</span>`) : '<span>Tekrar dene.</span>'));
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
  miss(); bump(b); setTimeout(() => b.classList.remove('bad'), 600); A.py++;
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
  const L = shuffle(q.el), Rr = shuffle(q.el); A.sel = {}; A.mOk = 0; A.mBad = new Set();
  shell(`<p class="ins">İfade ve edatları anlamlarıyla eşleştir.</p><div class="match"><div class="mcol"><div class="mhd">İfade / edat</div>${L.map(e => `<button class="mi" data-side="L" data-id="${e.i}">${KW(e.k)}</button>`).join('')}</div>
    <div class="mcol"><div class="mhd">Anlamı</div>${Rr.map(e => `<button class="mi" data-side="R" data-id="${e.i}">${esc(e.a)}</button>`).join('')}</div></div><div class="fb" id="fb"></div>${nxBtn()}`);
};
const esanlamCiz = () => {
  const E = ESO(A.name), Z = E.cift, L = shuffle(Z.map((z, i) => ({...z, i}))), Rr = shuffle(Z.map((z, i) => ({...z, i}))); A.sel = {}; A.mOk = 0; A.mBad = new Set();
  shell(`<p class="ins">${esc(E.ins)}</p><p style="margin:0"><span class="kit k${E.kb || V.kitap}">${ESS(E)}</span></p>
    <div class="match"><div class="mcol"><div class="mhd">${esc(E.ha)}</div>${L.map(z => `<button class="mi" data-side="L" data-id="${z.i}" data-au="${esc(z.aau)}">${AR(esc(z.a))}</button>`).join('')}</div>
    <div class="mcol"><div class="mhd">${esc(E.hb)}</div>${Rr.map(z => `<button class="mi" data-side="R" data-id="${z.i}" data-au="${esc(z.bau)}">${AR(esc(z.b))}</button>`).join('')}</div></div>
    <div class="fb" id="fb"></div><div class="brow alt"><button class="btn pri" id="nx" hidden>Sonucu gör</button></div>`);
};
ESN.forEach(n => { R[n] = esanlamCiz; });
function eslesTik(b) {
  const E = ESO(A.name), es = !!E, ES = es ? E.cift : [];
  play(es ? b.dataset.au : b.dataset.side === 'L' ? KH[+b.dataset.id].au : null);
  const side = b.dataset.side; if (A.sel[side]) A.sel[side].classList.remove('sel'); A.sel[side] = b; b.classList.add('sel');
  if (!A.sel.L || !A.sel.R) return;
  const l = A.sel.L, r = A.sel.R; A.sel = {}; l.classList.remove('sel'); r.classList.remove('sel');
  const n = es ? ES.length : cur().el.length;
  if (l.dataset.id === r.dataset.id) {
    [l, r].forEach(x => { x.classList.remove('bad'); x.classList.add('good'); x.disabled = true; });
    if (!A.mBad.has(l.dataset.id)) A.ok++; else if (!es) zorEkle(+l.dataset.id);
    if (!es) sonuc(KH[+l.dataset.id], !A.mBad.has(l.dataset.id));
    A.mOk++; beep(true);
    const z = es ? ES[+l.dataset.id] : KH[+l.dataset.id];
    const cift = es ? CF(AR(esc(z.a)), z.at) + CF(AR(esc(z.b)), z.bt) : CF(KW(z.k), z.a);
    if (A.mOk === n) { fb('ok', BS('Hepsi eşleşti!') + cift); showNext(); } else fb('ok', BS('Doğru!') + cift);
  } else {
    miss(); bump(l); bump(r); A.mBad.add(l.dataset.id); A.mBad.add(r.dataset.id);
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
  shell(`<p class="ins">Boşluğa hangi kelime gelir?</p><p style="margin:0">${KITW(q.e)}</p><p class="snt ar">${s}</p>${optBtns(q.ops)}<div class="fb" id="fb"></div>${nxBtn()}`);
};
function boslukCevap(b) {
  const q = cur(), s = KH[+b.dataset.o];
  if (s.i === q.ans) { b.classList.add('good'); $$('#ana .opt').forEach(x => x.disabled = true); const bl = $('#bl'); bl.textContent = q.e.h; bl.classList.add('fill');
    fb('ok', BS('Doğru!') + CF(AR(esc(q.e.h)), q.e.a)); done(A.first, q.e.cau, 250, q.e); }
  else { miss(); bump(b); b.disabled = true; play(s.hau || s.au);
    fb('no', BS('Seçtiğin kelime boşluğa uymuyor.') + CF(AR(esc(s.h)), s.a) + (q.e.n ? IPC('İpucu', SAT(q.e.n)) : '') + (A.tries >= 2 ? IPC('Aranan kelimenin anlamı', `<span>“${esc(q.e.a)}”</span>`) : '')); }
}

/* ========== 3. DİL BİLGİSİ (genel; veri: V.gr, ders.py üretir — KURAL §8.6) */
/* «…» işaretli kısım vurgulanır. Türkçe metinde Arapça yalnız tek kelime/ifade olarak geçer; formül yok (KURAL §3). */
const vurgu = s => esc(s).replace(/«([^»]*)»/g, '<span class="vz">$1</span>');
const hucre = s => /[؀-ۿ]/.test(s) && !/[a-zçğıöşü]/i.test(s) ? `<span class="ar">${vurgu(s)}</span>` : arMix(s);
const yerel = u => u.replace('https://hazirlikarapca.github.io/', '../../../');
function bolumCiz(b) {
  return `<section class="gk"><h3>${esc(b.baslik)}<span class="ar">${esc(b.ar)}</span></h3>
    <p style="margin:4px 0 0">${KIT(KT + b.s)}</p>
    ${b.kural && b.kural.length ? `<div class="kural">${b.kural.map(k => `<p>${arMix(k)}</p>`).join('')}</div>` : ''}
    ${b.giris ? `<p style="margin:0">${arMix(b.giris)}</p>` : ''}
    ${b.ornek && b.ornek.length ? `<div class="orn">${b.ornek.map(o => `<button data-say="${esc(o.au)}"><span class="ar">${vurgu(o.a)}</span>${o.t ? `<span class="ct">${esc(o.t)}</span>` : ''}</button>`).join('')}</div>` : ''}
    ${b.tablo ? `<div class="kaydir"><table class="gt" dir="rtl"><thead><tr>${b.tablo.bas.map(h => `<th>${hucre(h)}</th>`).join('')}</tr></thead>
      <tbody>${b.tablo.satir.map(r => `<tr>${r.map(c => `<td>${hucre(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
    ${b.not && b.not.length ? `<div class="gnot">${b.not.map(k => `<p>${arMix(k)}</p>`).join('')}</div>` : ''}
    ${b.ornek && b.ornek.length ? '<p class="sinot">Örneğe dokununca okunur.</p>' : ''}
    ${b.genis ? `<a class="genis" href="${esc(yerel(b.genis.url))}">${esc(b.genis.t.replace(/\s*\(Konu tekrarı\)/, ''))} →</a>` : ''}
  </section>`;
}
function dilbilgisi() {
  bas('#ders', DNO, 'Konu', V.ar);
  const S = G.soru;
  $('#ana').innerHTML = `<p class="ac"><span class="sat">Bu derste geçen kurallar, kısaca.</span></p>
  ${G.bolum.map(bolumCiz).join('')}
  ${S && S.liste.length ? `<div class="brow" style="margin:0 0 18px"><button class="btn pri" data-go="gk">Kısa kontrol (${S.liste.length} soru)${P.best.gk ? ' · ✓' : ''}</button></div>` : ''}`;
}
/* kısa kontrol: kitaptaki dil bilgisi etkinliğinden; şıklar Arapça, açıklama Türkçe */
function gkList() { return G.soru.liste.map((s, i) => { const n = Math.min(s.ops.length, i < 2 ? 3 : i < 4 ? 4 : 5); const yan = shuffle(s.ops.filter(o => o.t !== s.d)).slice(0, n - 1);
  return {s, ans: s.d, ops: [s.ops.find(o => o.t === s.d), ...yan].map(o => ({id: o.t, t: o.t}))}; }); }
R.gk = q => {
  shell(`<p class="ins">${arMix(q.s.q || G.soru.ins)}</p><p style="margin:0">${KIT(KT + (q.s.p || G.soru.s))}</p>
    <p class="snt">${spk(q.s.cau, 'sm')} <span class="ar">${vurgu(q.s.c)}</span></p>${q.s.t ? `<p class="ct" style="margin:0 0 8px">${esc(q.s.t)}</p>` : ''}${optBtns(q.ops)}<div class="fb" id="fb"></div>${nxBtn()}`);
};
function gkCevap(b) {
  const q = cur(), z = b.dataset.o, o = q.s.ops.find(x => x.t === z);
  if (z === q.ans) { b.classList.add('good'); $$('#ana .opt').forEach(x => x.disabled = true);
    fb('ok', BS('Doğru!') + (q.s.acik ? SAT(q.s.acik) : '')); done(A.first, o && o.au, 250);
  } else { miss(); bump(b); b.disabled = true; if (o) play(o.au);
    fb('no', (o && o.n ? SAT(o.n) : BS('Bu uymuyor.')) + (A.tries >= 2 && q.s.ipucu ? IPC('İpucu', SAT(q.s.ipucu)) : '<span>Tekrar dene.</span>')); }
}

/* ---------- başlatıcılar ve yönlendirme */
/* önce daha az bilinen kelimeler sorulur */
const azBilinen = (L, n) => shuffle(L).sort((a, b) => ((P.w[a.k] || {}).d || 0) - ((P.w[b.k] || {}).d || 0)).slice(0, n);
const START = {
  kart: () => { const s = surdur('kart'), al = L => L.map(i => KH[i]);
    A = s ? {name: 'kart', list: al(s.q), i: s.i, ok: s.ok, ogr: s.ogr, tur: s.tur, eksik: al(s.eksik), N: s.N} : {name: 'kart', list: K.slice(), i: 0, ok: 0, ogr: 0, tur: 0, eksik: [], N: K.length};
    A.total = A.N; render(); },
  anlam: () => { const s = surdur('anlam'); A = s ? {name: 'anlam', list: s.q.map(i => anlamQ(KH[i])), i: s.i, ok: s.ok} : {name: 'anlam', list: shuffle(K).map(anlamQ), i: 0, ok: 0}; render(); },
  cemi: () => { A = {name: 'cemi', list: azBilinen(KHAL.cemi, TUR_BOY).map(e => halQ(e, 'cemi')).filter(q => q.ops.length >= 3), i: 0, ok: 0}; render(); },
  muennes: () => { A = {name: 'muennes', list: azBilinen(KHAL.muennes, TUR_BOY).map(e => halQ(e, 'muennes')).filter(q => q.ops.length >= 3), i: 0, ok: 0}; render(); },
  harf: () => { A = {name: 'harf', list: azBilinen(KHARF, TUR_BOY).map(harfQ), i: 0, ok: 0}; render(); },
  sirala: () => { A = {name: 'sirala', list: pick(KSIRA, 8).map(siraQ), i: 0, ok: 0}; render(); },
  esles: () => { A = {name: 'esles', round: true, list: eslesList(), i: 0, ok: 0}; A.total = A.list.reduce((s, r) => s + r.el.length, 0); render(); },
  bosluk: () => { if (!KC.length) { location.hash = 'alistirma'; return; } A = {name: 'bosluk', list: pick(KC, 12).map(boslukQ), i: 0, ok: 0}; render(); },
  ...Object.fromEntries(ESL.map((z, i) => [ESN[i], () => { A = {name: ESN[i], list: [0], i: 0, ok: 0, total: z.cift.length}; render(); }])),
  test: () => { const b = pick(KC, 7).map(boslukQ), a = pick(K, 15 - b.length).map(anlamQ), d = [];
    A = {name: 'test', list: shuffle([...a, ...d, ...b]), i: 0, ok: 0}; render(); },
  zor: () => { const z = P.zor.map(i => KH[i]).filter(e => e && !e.tk); if (!z.length) { location.hash = 'alistirma'; return; }
    A = {name: 'zor', list: shuffle(z).map(anlamQ), i: 0, ok: 0}; render(); },
  tekrar: () => { A = {name: 'tekrar', list: K.map(e => e.b >= 2 && KHARF.includes(e) ? harfQ(e) : anlamQ(e)), i: 0, ok: 0}; render(); },
  gk: () => { if (!G || !G.soru) { location.hash = 'dilbilgisi'; return; } A = {name: 'gk', list: (OZ.gkList || gkList)(), i: 0, ok: 0}; render(); }
};
if (window.OZEL && !TKR) OZEL({G, R, A: () => A, $, $$, esc, AR, KIT, KT, arMix, spk, shuffle, shell, optBtns, nxBtn, fb, BS, IPC, done, miss, bump, play, cur, bas, DNO, V, P, yerel, koy: o => Object.assign(OZ, o)});
const STEP = {ders: giris, kelimeler, alistirma, ...(G ? {dilbilgisi: OZ.dilbilgisi || dilbilgisi} : {})};
function route() {
  if (TKR) { document.body.classList.add('soru'); START.tekrar(); return; }
  let h = location.hash.slice(1) || 'ders'; const vs = DR.vid && /^konu-/.test(h) ? h.slice(5) : ''; if (vs) h = 'dilbilgisi';   /* #konu-<id>: konu anlatımı açık gelir */
  if (window.KonuVideo) KonuVideo.kapat();
  const soru = !STEP[h] && !!START[h];
  stopAudio(); document.body.classList.toggle('soru', soru);
  if (soru && /^(cemi|muennes|harf|sirala|bosluk|esles|esanlam\d*)$/.test(h) && !SIRA.includes(h)) { location.replace('#alistirma'); return; }
  if (STEP[h]) STEP[h](); else if (START[h]) START[h](); else { location.replace('#ders'); return; }
  if (h === 'dilbilgisi' && DR.vid && window.KonuVideo) KonuVideo.kur($('#ana'), DR.vid, vs);
  window.scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const st = e.target.closest('[data-step]'); if (st) { location.hash = st.dataset.step; return; }
  const g = e.target.closest('[data-go]'); if (g) { if (location.hash === '#' + g.dataset.go) route(); else location.hash = g.dataset.go; return; }
  if (e.target.closest('[data-home]')) { if (TKR) location.href = '../../'; else location.hash = A.name === 'gk' ? 'dilbilgisi' : 'alistirma'; return; }
  if (e.target.closest('[data-yeni]')) { location.reload(); return; }
  if (e.target.closest('#dvm')) { A.done = false; render(); window.scrollTo(0, 0); return; }
  const yr = e.target.closest('#yrd'); if (yr) { const y = $('#yard'); y.hidden = !y.hidden; yr.setAttribute('aria-expanded', !y.hidden); return; }
  const pr = e.target.closest('.pr'); if (pr) { if (!pr.disabled) parcaTik(pr); return; }
  if (e.target.closest('[data-again]')) { START[A.name](); window.scrollTo(0, 0); return; }
  const say = e.target.closest('[data-say]'); if (say) { e.stopPropagation(); play(say.dataset.say); return; }
  const f = e.target.closest('[data-flt]'); if (f) { FLT = f.dataset.flt; kelimeler(); return; }
  const kh = e.target.closest('.kh'); if (kh) { const r = kh.parentElement, o = r.classList.toggle('open'); kh.setAttribute('aria-expanded', o); if (o) play(KH[+r.dataset.kr].au); return; }
  if (e.target.closest('#fc')) { kartCevir(); return; }
  const kb = e.target.closest('[data-kart]'); if (kb) { kartKarar(kb.dataset.kart === '1'); return; }
  if (e.target.closest('[data-tekrar]')) { tekrarBasla(); return; }
  if (e.target.closest('#nx')) { const y0 = $('#ana .box')?.getBoundingClientRect().top; nextQ(); const b1 = $('#ana .box'); if (b1 && y0 != null) window.scrollBy(0, b1.getBoundingClientRect().top - Math.max(y0, 8)); return; }
  const mi = e.target.closest('.mi'); if (mi && !mi.disabled) { eslesTik(mi); return; }
  const b = e.target.closest('.opt'); if (!b || b.disabled) return;
  const tip = KARMA() ? cur().tip : A.name;
  ({anlam: anlamCevap, bosluk: boslukCevap, cemi: halCevap, muennes: halCevap, gk: OZ.gkCevap || gkCevap})[tip]?.(b);
});
document.addEventListener('keydown', e => { const k = e.target.closest?.('.kh,#fc'); if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); k.click(); } });
window.addEventListener('hashchange', route);
if (!TKR) { kaydet(); HA.koy('ha-son', {yol: `kelime/kitap${V.kitap}/ders${String(V.ders).padStart(2, '0')}/`, ad: `${V.kitap}. kitap, ${DNO}`, bas: V.baslik, kitap: V.kitap}); }
route();
}
