/* Öğrencinin ilerlemesi: cihazında (localStorage) durur, giriş yaptıysa uye.js hesabına da yazar.
   ha-puan = [{i: kimlik, z: zaman, b: kitap, d: ders, m: ders ya da konu adı, e: etkinlik, a: etkinlik adı, y: yolu, o: doğru, n: toplam, s: saniye}] her deneme
   kt-<kitap>-<ders> = {best, bt, sur, w, kl, n, og, et, z}
     w: {kelime: {d: ilk denemede doğru sayısı, b: tekrar basamağı, t: yeniden sorulacağı gün, g: son çalışıldığı an (sn), z: 1 zorlandığı kelime}}
     bt: etkinliğin en son bittiği an; sur: yarıda kalanlar; kl: kayıt yazılırken dersin kelime listesi (sıra numaraları buna göredir); z: son yazım anı
     zor: 2026-12-30 öncesinin sıra numaralı listesi, ders açılınca w.z'ye taşınır
   kt- içinde bak, yl, yb: ders yolu (yol.js). ha-yol = {s, y}: yoldaki yeri, öğretmenin tablosu için
   ha-son = {yol, ad} en son açılan ders
   ha-irab = İ'râbmatik'in kaydı (irab/irab.js). Hesaba yazılır ama ders yoluna, yüzdeye ve ha-puan'a girmez
   Öğretmen hesabında (UYE.ogretmen) kayıtlar og- önekiyle durur, tabloya gitmez. UYE.hepsi: her şey bitmiş görünür, yarım kalanlar yalnız sekme açıkken hatırlanır. */
/* ORTAK-BAS: aynı blok uretim/kayit/Kod.gs içinde de durur, ikisi birlikte değişir (dene_saglam.py karşılaştırır) */
const KAYIT = (() => {
  const nes = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, say = x => Number.isFinite(x) ? x : 0, dz = x => Array.isArray(x) ? x : [];
  const kop = x => JSON.parse(JSON.stringify(x));
  /* bozuk ya da eksik kayıt sayfayı durdurmaz: tanınmayan parça atılır, kalanı kullanılır */
  function duz(x) {
    const P = {...nes(x)}; P.best = nes(P.best); P.bt = nes(P.bt); P.zor = dz(P.zor); P.sur = {...nes(P.sur)}; P.w = {...nes(P.w)};
    if (!dz(P.kl).length || P.kl.some(k => typeof k !== 'string')) delete P.kl; if (!Array.isArray(P.et)) delete P.et; if (P.yl !== undefined) P.yl = nes(P.yl);
    Object.keys(P.best).forEach(k => { if (!/^\d+\/\d+$/.test(P.best[k])) delete P.best[k]; });
    Object.keys(P.w).forEach(k => { const w = nes(P.w[k]); if (Number.isFinite(w.t)) P.w[k] = {...w, d: say(w.d), b: say(w.b)}; else delete P.w[k]; });
    Object.keys(P.sur).forEach(k => { const y = nes(P.sur[k]); if (!dz(y.q).length || !(y.i >= 0 && y.i <= y.q.length)) { delete P.sur[k]; return; } P.sur[k] = {...y, ok: say(y.ok)}; if (!(dz(y.s).length === 2 && y.s[1] > 0)) delete P.sur[k].s; });
    return P;
  }
  /* yarıda kalan etkinliğin sorularını f'ye göre çevirir (f: kelime sırası → yeni sıra ya da null). Düşen soru sayıdan da düşer. */
  function cevir(n, y, f) {
    if (/^(esanlam|pk-)/.test(n)) return y; const g = i => { const j = f(i); return j == null ? null : j; }, L = a => dz(a).map(i => g(+i)).filter(i => i != null);
    const q = y.q.map(c => { if (n === 'esles') { const e = L(c); return e.length ? e : null; } if (Array.isArray(c)) { const j = f(c[1], c[0]); return j == null ? null : [c[0], j]; } return g(c); });
    const i = y.i - q.slice(0, y.i).filter(c => c == null).length, Q = q.filter(c => c != null); if (!Q.length) return null;
    const o = {...y, q: Q, i, yan: L(y.yan)}; if (y.eksik) o.eksik = L(y.eksik);
    if (n === 'esles') { const s = new Set((q[y.i] || []).map(String)), top = a => a.reduce((t, e) => t + e.length, 0); o.m = L(y.m).map(String).filter(x => s.has(x)); o.b = L(y.b).map(String).filter(x => s.has(x)); if (o.m.length && o.m.length === s.size) { o.i++; o.m = []; o.b = []; } o.s = [top(Q.slice(0, o.i)) + o.m.length, top(Q)]; }
    else { o.ok = n === 'kart' ? y.ok : Math.min(y.ok, i); o.s = [i, Q.length]; if (n === 'kart' && !y.tur) o.N = Q.length; }
    return o;
  }
  const isk = s => String(s).normalize('NFC').replace(/[\u064b-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا');
  /* kaydı dersin bugünkü kelime listesine (kl) taşır: sıra değişse, kelime eklense, çıkarılsa ya da harekesi düzelse de her sonuç kendi kelimesinde kalır */
  function tasi(P, kl) {
    const e = P.kl || kl;
    P.zor.forEach(i => { const k = typeof i === 'number' ? e[i] : i; if (k) (P.w[k] = P.w[k] || {d: 0, b: 0, t: 0}).z = 1; }); P.zor = [];
    if (e.join('|') !== kl.join('|')) {
      const yer = new Map(kl.map((k, i) => [k, i])), eski = new Set(e), yeni = new Map(kl.filter(k => !eski.has(k)).map(k => [isk(k), yer.get(k)]));
      const m = e.map(k => yer.has(k) ? yer.get(k) : yeni.has(isk(k)) ? yeni.get(isk(k)) : null);
      e.forEach((k, i) => { if (!yer.has(k) && m[i] != null && P.w[k]) { P.w[kl[m[i]]] = P.w[kl[m[i]]] || P.w[k]; delete P.w[k]; } });
      Object.keys(P.sur).forEach(n => { const y = cevir(n, P.sur[n], i => m[i]); if (y) P.sur[n] = y; else delete P.sur[n]; });
    }
    P.kl = kl; return P;
  }
  /* aynı dersin iki kaydı (iki sekme, iki cihaz) birleşir: kelimede sonra yapılan, bitende iyi olan, yarıda kalanda yeni olan geçerli */
  function birlestir(a, b) {
    a = duz(kop(nes(a))); b = duz(kop(nes(b))); const ye = say(b.z) > say(a.z) ? [b, a] : [a, b], kl = ye[0].kl || ye[1].kl; if (kl) { tasi(a, kl); tasi(b, kl); }
    const P = {...ye[1], ...ye[0], best: {...ye[1].best}, bt: {...ye[1].bt}, w: {...ye[1].w}, sur: {}, zor: [...new Set([...a.zor, ...b.zor])]}, yuz = s => { const [o, n] = String(s).split('/'); return o / n; };
    Object.entries(ye[0].best).forEach(([k, s]) => { if (P.best[k] == null || yuz(s) >= yuz(P.best[k])) P.best[k] = s; });
    Object.entries(ye[0].bt).forEach(([k, t]) => { P.bt[k] = Math.max(say(P.bt[k]), say(t)); });
    Object.entries(ye[0].w).forEach(([k, w]) => { const v = P.w[k]; if (!v || (say(w.g) - say(v.g) || w.b - v.b || w.d - v.d) >= 0) P.w[k] = w; });
    if (ye[0].yl || ye[1].yl) P.yl = {...ye[1].yl, ...ye[0].yl};   /* ders yolu: iki cihazda geçilen adımlar birleşir */
    ye.forEach(x => Object.entries(x.sur).forEach(([k, y]) => { if (P.bt[k] && say(y.z) <= P.bt[k]) return; if (!P.sur[k] || say(y.z) > say(P.sur[k].z)) P.sur[k] = y; }));
    P.z = Math.max(say(a.z), say(b.z)); if (!P.z) delete P.z; return P;
  }
  /* konu anlatımı: izlenen saniyeler birleşir, kaldığı yer sonrakinden */
  function video(a, b) {
    a = nes(a); b = nes(b); const [x, y] = say(b.z) > say(a.z) ? [b, a] : [a, b], g = s => typeof s === 'string' ? s : ''; let G = say(x.n) >= say(y.n) ? g(x.g) : g(y.g);
    if (say(x.n) === say(y.n)) { const p = g(x.g), q = g(y.g); G = Array.from({length: Math.max(p.length, q.length)}, (_, i) => (parseInt(p[i] || '0', 16) | parseInt(q[i] || '0', 16)).toString(16)).join(''); }
    return {...y, ...x, y: Math.max(say(x.y), say(y.y)), n: Math.max(say(x.n), say(y.n)), g: G};
  }
  /* İ'râbmatik (KURAL §5.7; ders yoluna girmez): yapılan cümleler ve konu sayıları birleşir, yarıda kalan ve seçim sonrakinden. Hücreye sığsın diye çok büyürse önce görülenler listesi, sonra en eski cümleler düşer */
  function havuz(a, b) {
    a = nes(a); b = nes(b); const [x, y] = say(b.z) > say(a.z) ? [b, a] : [a, b], P = {...y, ...x, gr: {...nes(y.gr), ...nes(x.gr)}, tam: {...nes(y.tam)}, ko: {...nes(y.ko)}, et: {...nes(y.et)}}; ['yar', 'tur'].forEach(k => { if (x[k] === undefined) delete P[k]; });
    Object.entries(nes(x.tam)).forEach(([k, v]) => { if (!P.tam[k] || say(dz(v)[0]) >= say(dz(P.tam[k])[0])) P.tam[k] = v; });
    Object.entries(nes(x.ko)).forEach(([k, v]) => { const o = dz(P.ko[k]); P.ko[k] = [0, 1].map(i => Math.max(say(dz(v)[i]), say(o[i]))); });
    Object.entries(nes(x.et)).forEach(([k, v]) => { if (!(say(dz(P.et[k])[0]) > say(dz(v)[0]))) P.et[k] = v; });
    const uz = () => JSON.stringify(P).length; if (uz() > 44000) P.gr = {}; if (uz() > 44000) { const L = Object.entries(P.tam).sort((p, q) => say(dz(q[1])[0]) - say(dz(p[1])[0])); P.tam = {}; let n = uz(); for (const [k, v] of L) { n += k.length + 4 + JSON.stringify(v).length; if (n > 44000) break; P.tam[k] = v; } }
    return P;
  }
  /* yoldaki yer: ileride olan geçerli. Geride kalan cihazda sonradan yapılanlar da sayılsın diye sayılarda büyük olan kalır */
  const yol = (a, b) => { if (!(say(nes(b).s) > say(nes(a).s))) return a; const o = {...b}; ['bd', 'be', 'bk'].forEach(k => { if (say(nes(a)[k]) > say(o[k])) o[k] = a[k]; }); return o; };
  /* a: elimizdeki, b: gelen */
  const bir = (k, a, b) => a == null ? b : b == null ? a : /^kt-/.test(k) ? birlestir(a, b) : /^kv-/.test(k) ? video(a, b) : k === 'ha-irab' ? havuz(a, b) : k === 'ha-yol' ? yol(a, b) : a;
  const sirali = x => Array.isArray(x) ? x.map(sirali) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sirali(x[k])])) : x;
  const ayni = (a, b) => JSON.stringify(sirali(a)) === JSON.stringify(sirali(b));
  return {duz, cevir, tasi, birlestir, bir, ayni};
})();
/* ORTAK-SON */
window.HA = (() => {
  const ARA = [1, 1, 3, 7, 14, 30];   /* basamağa göre kaç gün sonra yeniden sorulur */
  const bugun = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
  const OG = !!(window.UYE && UYE.ogretmen), HEP = OG && UYE.hepsi, KAYITLI = /^(kt-|kv-|ha-son|ha-yol|ha-puan|ha-irab)/;
  let KAYNAK = null;   /* takip sayfası: okunan kayıt cihazın değil, bakılan öğrencinindir */
  const ogAl = k => { let v = null; try { v = JSON.parse((HEP ? sessionStorage : localStorage).getItem('og-' + k)); } catch (e) {} return HEP && /^kv-/.test(k) ? {...v, y: 100, n: Math.max(1, v && v.n || 0)} : v; };
  const al = k => { if (KAYNAK && KAYITLI.test(k)) return KAYNAK[k] == null ? null : KAYNAK[k]; if (OG && KAYITLI.test(k)) return ogAl(k); try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const koy = (k, v) => { if (KAYITLI.test(k) && (KAYNAK || OG)) { if (!KAYNAK) try { (HEP ? sessionStorage : localStorage).setItem('og-' + k, JSON.stringify(v)); } catch (e) {} return; } const y = JSON.stringify(v); try { if (localStorage.getItem(k) === y) return; localStorage.setItem(k, y); }
    /* cihazda yer kalmadıysa eski deneme kayıtları kısaltılır, dersteki ilerleme yazılır */
    catch (e) { try { const p = al('ha-puan'); if (Array.isArray(p) && p.length > 300) localStorage.setItem('ha-puan', JSON.stringify(p.slice(-300))); localStorage.setItem(k, y); } catch (e2) {} } if (window.UYE && /^(kt-|kv-|ha-son|ha-yol|ha-irab)/.test(k)) UYE.kirli(k); };
  const ders = an => KAYIT.duz(al(an));
  /* dersi yazar. Kayıt bu sayfa açıldıktan sonra başka yerde (öbür sekme, öbür cihaz) değiştiyse önce birleştirilir, kimse kimsenin çalışmasını silmez. */
  function yaz(an, P) {
    const d = al(an); if (d && d.z && d.z !== P.z) Object.assign(P, KAYIT.birlestir(P, d));
    if (d && JSON.stringify(d) === JSON.stringify(P)) return; P.z = Math.max(Date.now(), (d && d.z || 0) + 1); koy(an, P);
  }
  /* ok: true ilk denemede doğru · false yanlış · 'kart' öğrencinin "biliyorum" demesi (öğrenildi sayılmaz, tekrara girer) */
  function kelime(P, k, ok) {
    const g = bugun(), w = P.w[k] || (P.w[k] = {d: 0, b: 0, t: g}); w.g = Math.floor(Date.now() / 1000);
    if (!ok) { w.d = 0; w.b = 0; w.t = g + 1; return; }
    if (ok === true) w.d++;
    if (g >= w.t) { w.b = Math.min(w.b + 1, 5); w.t = g + ARA[w.b]; }
  }
  /* zorlandığı kelimeler */
  function zor(P, k, v) { const w = P.w[k]; if (v ? w && w.z : !w || !w.z) return; const x = w || (P.w[k] = {d: 0, b: 0, t: bugun()}); if (v) x.z = 1; else delete x.z; x.g = Math.floor(Date.now() / 1000); }
  const zorlar = P => [...new Set([...Object.keys(P.w).filter(k => P.w[k].z), ...P.zor])];
  /* dersin alıştırmaları: et ders.js'te yazılır; ders yeni düzende hiç açılmadıysa çoğu derste bulunanlar sayılır. Kaldırılanlar sayılmaz. */
  const alistirma = P => (P.et && P.et.length ? P.et : ['kart', 'anlam', 'harf', 'esles', 'bosluk', 'sirala', 'test']).filter(k => k !== 'cemi' && k !== 'muennes');
  /* yapıldı mı: ders testi, soruların yarısı doğruysa geçilir (Ö, 2026-12-31). Barajdan önce yolda geçilmiş test geçilmiş kalır. */
  const baraj = n => Math.ceil(n / 2), puan = s => { const [o, n] = String(s).split('/'); return [+o, +n]; };
  const gecti = (P, k) => { if (HEP && !KAYNAK) return true; const s = (P.best || {})[k]; if (s == null) return false; if (k !== 'test' || (P.yl || {}).test || P.yb) return true; const [o, n] = puan(s); return o >= baraj(n); };
  /* geçilemeyen testin çembere giren payı */
  const eksik = (P, k) => { const s = (P.best || {})[k]; if (s == null) return 0; const [o, n] = puan(s); return n ? o / n : 0; };
  /* yüzdesi: biten tam, yarıda kalan yapıldığı kadar sayılır. %100 yalnız hepsi bitince görünür. */
  const yapilan = P => { if (!P) return 0; const E = alistirma(P), t = E.reduce((t, k) => { const y = (P.sur || {})[k]; return t + (gecti(P, k) || y && y.tur ? 1 : y && y.s ? y.s[0] / y.s[1] : y && y.q.length ? y.i / y.q.length : eksik(P, k)); }, 0);
    return Math.floor(t / E.length * 100 + 1e-9); };
  const ogrenilen = P => Object.values(P.w).filter(w => w.d >= 2).length;
  function dersler() {
    const L = []; try { const D = HEP ? sessionStorage : localStorage, A = KAYNAK ? Object.keys(KAYNAK) : Object.keys(D).filter(k => !OG || k.startsWith('og-')).map(k => OG ? k.slice(3) : k); for (const k of A) { const m = /^kt-(\d+)-(\d+)$/.exec(k); if (m) L.push({an: m[0], kitap: +m[1], ders: +m[2], P: ders(m[0])}); } } catch (e) {}
    return L.sort((a, b) => a.kitap - b.kitap || a.ders - b.ders);
  }
  /* çalışılmış bütün kelimeler; vakti gelenler gun <= bugün */
  const kelimeler = () => dersler().flatMap(x => Object.entries(x.P.w).map(([k, w]) => ({an: x.an, kitap: x.kitap, ders: x.ders, k, w})));
  const vakti = () => { const g = bugun(); return kelimeler().filter(x => x.w.t <= g); };
  /* biten her etkinlik ayrı bir deneme olarak saklanır */
  let bas = Date.now(); addEventListener('hashchange', () => { bas = Date.now(); });
  function deneme(p) {
    if (!(p.n > 0)) return; const z = Date.now(), k = {i: z.toString(36) + Math.random().toString(36).slice(2, 7), z, ...p, s: p.s != null ? p.s : Math.min(7200, Math.round((z - bas) / 1000))}; bas = z;
    if (OG) koy('ha-puan', [...(al('ha-puan') || []), k].slice(-1000)); else if (window.UYE) UYE.deneme(k);
    /* tarayıcı yer açarken ilerlemeyi silmesin (Firefox soru sorduğu için orada istenmez) */
    try { if (!/Firefox/.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {}); } catch (e) {}
  }
  return {kaynak: x => { KAYNAK = x; }, gecti, eksik, baraj, deneme, al, koy, ders, yaz, zor, zorlar, tasi: KAYIT.tasi, cevir: KAYIT.cevir, bir: KAYIT.bir, ayni: KAYIT.ayni, kelime, ogrenilen, yapilan, alistirma, dersler, kelimeler, vakti, bugun};
})();
