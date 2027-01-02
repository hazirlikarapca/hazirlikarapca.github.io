/* Ders yolu (Ö, 2026-12-31, KURAL §4.7): öğrenci 1. kitap 1. dersten başlar; kelimeler → etkinlikler → konu anlatımı → ders testi, sonra sonraki ders.
   Adımlar kilitli değildir. Yol ile serbest çalışma aynı kaydı kullanır.
   YOLD (yol-veri.js, kur.py üretir) = [{b: kitap, d: ders, t: ad, ar, m: ortalama dakika (yalnız kur.py SUREACIK iken), a: [[adım, ad, sağdaki sayı], …]}, …]
   Adım: kelimeler | ders.js'teki etkinlik adı | konu-<video kimliği>
   Kayıt kt-<kitap>-<ders> içinde: bak = kelime listesine bakıldığı an; yl = {adım: sırası geçtiği an}; yb = dersin yolda bittiği an.
   "Yapıldı" (✓) işin kendisidir, "geçti" yoldaki sıradır: sırası gelmeden yapılmış adım ✓ görünür, sıra ona gelince atla / tekrar et diye sorulur. */
window.YOL = (() => {
  /* dersin metinleri (Ö, 2027-01-02, KURAL §5.8): x.mt = metin sayısı. ADIM DEĞİLDİR: x.a içinde yoktur, sayıya, yüzdeye, sıraya ve öğrencinin kaydına girmez.
     Yalnız ders başlarken "Devam et" bir kez önce metinlere götürür; öğrenci dinler, yarıda bırakır ya da atlar. Dersin herhangi bir adımı yoldan açılınca metin geçilmiş sayılır.
     ha-metin = {no: cihazdaki öğrenci, g: {ders: 1 geçildi}, y: {ders: [metin, cümle] kaldığı yer}} yalnız bu cihazda durur, hesaba gitmez; silinirse metin yalnız bir kez daha önerilir. */
  const MA = UYE.ogretmen ? 'og-ha-metin' : 'ha-metin', MAD = 'Dersin metinleri (isteğe bağlı)', nes = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, dn = x => `${x.b}-${x.d}`;
  const mal = () => { const v = nes(HA.al(MA)), no = HA.al('ha-sahip'); return v.no === no ? {no, g: nes(v.g), y: nes(v.y)} : {no, g: {}, y: {}}; };
  const metin = {gecildi: x => !x.mt || !!mal().g[dn(x)], gec: x => { if (metin.gecildi(x)) return; const v = mal(); v.g[dn(x)] = 1; HA.koy(MA, v); },
    yer: x => { const y = mal().y[dn(x)]; return Array.isArray(y) ? y : [0, -1]; }, sakla: (x, y) => { const v = mal(); v.y[dn(x)] = y; HA.koy(MA, v); }};
  const an = x => `kt-${x.b}-${x.d}`, bul = (b, d) => YOLD.find(x => x.b === +b && x.d === +d), kayit = x => HA.ders(an(x));
  const IZL = 90, vid = k => k.startsWith('konu-') ? HA.al('kv-' + k.slice(5)) || {} : null;
  let BAKAN = false; const hepsi = () => UYE.hepsi && !BAKAN;   /* öğretmen hesabı: her şey bitmiş. Takip sayfası öğrencinin kaydına bakarken kendi kaydını saymaz */
  const yapildi = (x, k, P = kayit(x)) => hepsi() ? true : k === 'kelimeler' ? !!P.bak : vid(k) ? vid(k).y >= IZL : HA.gecti(P, k);
  const bitti = (x, P = kayit(x)) => hepsi() || !!P.yb || x.a.every(a => (P.yl || {})[a[0]]);
  const url = (x, k) => `${UYE.KOK}kelime/kitap${x.b}/ders${String(x.d).padStart(2, '0')}/?yol#${k}`;
  /* adımın açılacağı yer (url) ve düğmede yazacak ad (gad). Dersin ilk adımıysa ve metinler geçilmediyse kapı metinlerdir; sıra (k, ad) değişmez */
  const kapi = (s, once = s.i === 0 && !metin.gecildi(s.x)) => ({...s, m: once, url: url(s.x, once ? 'metin' : s.k), gad: once ? MAD : s.ad});
  /* sıradaki adım: bitmemiş ilk dersin sırası geçmemiş ilk adımı; yol bittiyse null */
  function sira() {
    for (const x of YOLD) { const P = kayit(x); if (bitti(x, P)) continue; const i = x.a.findIndex(a => !(P.yl || {})[a[0]]); return kapi({x, i, k: x.a[i][0], ad: x.a[i][1], P}); }
    return null;
  }
  /* öğretmen her şey bitmişken sırayla gezsin: bu adımdan sonraki */
  const sonraki = (x, k) => { const i = x.a.findIndex(a => a[0] === k) + 1, y = i < x.a.length ? x : YOLD[YOLD.indexOf(x) + 1], j = i < x.a.length ? i : 0; return y ? kapi({x: y, i: j, k: y.a[j][0], ad: y.a[j][1], P: kayit(y)}, j === 0 && y !== x && !!y.mt) : null; };
  const sayi = (x, P = kayit(x)) => x.a.filter(a => yapildi(x, a[0], P)).length;
  /* bd: biten ders, be: biten etkinlik, bk: izlenen konu */
  function ozet() { let bd = 0, be = 0, bk = 0; YOLD.forEach(x => { const P = kayit(x); if (tamam(x, P)) bd++; isler(x).forEach(k => { if (yapildi(x, k, P)) vid(k) ? bk++ : be++; }); }); return {bd, be, bk}; }
  /* öğretmenin tablosu için: öğrencinin yoldaki yeri (s: yer ilerledikçe büyür) */
  function yer() { if (UYE.hepsi) return; const s = sira(); const z = YOLD[YOLD.length - 1], O = ozet();   /* yeni kitap eklenince yol sürer: bitişin s'i sonraki dersinkinden küçüktür */
    HA.koy('ha-yol', s ? {s: (s.x.b * 100 + s.x.d) * 100 + s.i, y: `${s.x.b}. kitap ${s.x.d}. ders: ${s.ad}`, ...O} : {s: (z.b * 100 + z.d) * 100 + 99, y: `${z.b}. kitap ${z.d}. ders bitti, yeni ders bekliyor`, ...O}); }
  /* sıra bu adımdaysa geçer. P: dersin sayfada açık olan kaydı. Ders bununla bittiyse 'ders', yalnız adım geçtiyse 'adim' döner. */
  function gec(x, k, P) {
    const s = sira(); if (!s || s.x !== x || s.k !== k) return ''; P = P || s.P;
    P.yl = {...P.yl, [k]: Date.now()}; const son = x.a.every(a => P.yl[a[0]] || (s.P.yl || {})[a[0]]); if (son) P.yb = Date.now();
    HA.yaz(an(x), P); yer(); return son ? 'ders' : 'adim';
  }
  const esc = t => String(t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  /* adım adındaki Arapça kendi yazısıyla, bölünmeden */
  const adi = t => esc(t).replace(/[\u0600-\u06ff](?:[\u0600-\u06ff ]*[\u0600-\u06ff])?/g, '<bdi>$&</bdi>');
  /* adımın yapılan payı, 0-1: yarıda kalan etkinlik ve izlenen video da sayılır */
  const pay = (x, k, P = kayit(x)) => { const y = P.sur[k]; return yapildi(x, k, P) || y && y.tur ? 1 : y ? (y.s ? y.s[0] / y.s[1] : y.i / y.q.length) : vid(k) ? (vid(k).y || 0) / 100 : HA.eksik(P, k); };
  /* dersin ilerlemesi (Ö, 2026-12-31): kelime etkinlikleri, konu anlatımı, konu etkinliği ve ders testi. Kelime listesine bakmak sayılmaz.
     Yoldan ya da serbest yapılmış olması fark etmez; yolda bitmiş derse sonradan etkinlik eklenirse ders bitmiş kalır. */
  const isler = x => x.a.map(a => a[0]).filter(k => k !== 'kelimeler'), konumu = k => /^(konu|pk)-/.test(k);
  const tamam = (x, P = kayit(x)) => bitti(x, P) || isler(x).every(k => yapildi(x, k, P));
  const oran = (x, P = kayit(x)) => { if (tamam(x, P)) return 100; const L = isler(x); return Math.min(99, Math.floor(L.reduce((t, k) => t + pay(x, k, P), 0) / L.length * 100 + 1e-9)); };
  /* kitabın dersleri: n ders, b biten, y yüzde */
  const kitap = b => { const L = YOLD.filter(x => x.b === +b), y = L.map(x => oran(x)), bt = y.filter(p => p === 100).length; return {n: L.length, b: bt, y: bt === L.length ? 100 : Math.floor(y.reduce((t, p) => t + p, 0) / (L.length || 1))}; };
  /* adımların çubuğu: yapılan yeşil */
  const cubuk = (x, P = kayit(x)) => `<span class="ycz" role="img" aria-label="${x.a.length} adımdan ${sayi(x, P)} tanesi yapıldı">${x.a.map(a => { const p = Math.round(pay(x, a[0], P) * 100); return `<i style="--p:${p}%"></i>`; }).join('')}</span>`;
  /* dersin baştan sona ortalama süresi (Ö, 2026-12-31): 45 → 45 dakika, 85 → 1 saat 25 dakika */
  const dk = x => [x.m >= 60 && `${Math.floor(x.m / 60)} saat`, x.m % 60 && `${x.m % 60} dakika`].filter(Boolean).join(' ');
  const sure = (x, ad = 'Bu ders') => !x.m ? '' : `<span class="ysu"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/></svg><span>${ad} ortalama <b>${dk(x)}</b> sürer.</span></span>`;
  const dugme = (u, ust, alt) => `<a class="ydv" href="${esc(u)}"><b>${adi(ust)}</b>${alt ? `<small>${adi(alt)}</small>` : ''}</a>`;
  return {metin, MAD, ozet, sonraki, pay, bak: I => { BAKAN = !!I; HA.kaynak(I); }, bul, kayit, yapildi, bitti, url, sira, sayi, yer, gec, isler, konumu, tamam, oran, kitap, cubuk, dk, sure, dugme, esc, adi, vid};
})();
