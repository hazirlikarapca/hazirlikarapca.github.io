/* Öğrencinin ilerlemesi: cihazında (localStorage) durur, giriş yaptıysa uye.js hesabına da yazar.
   ha-puan = [{i: kimlik, z: zaman, b: kitap, d: ders, m: ders ya da konu adı, e: etkinlik, a: etkinlik adı, y: yolu, o: doğru, n: toplam, s: saniye}] her deneme
   kt-<kitap>-<ders> = {best, zor, sur, w, n, og}
     w: {kelime: {d: ilk denemede doğru sayısı, b: tekrar basamağı, t: yeniden sorulacağı gün}}
   ha-son = {yol, ad} en son açılan ders */
window.HA = (() => {
  const ARA = [1, 1, 3, 7, 14, 30];   /* basamağa göre kaç gün sonra yeniden sorulur */
  const bugun = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
  const al = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const koy = (k, v) => { const y = JSON.stringify(v); try { if (localStorage.getItem(k) === y) return; localStorage.setItem(k, y); } catch (e) {} if (window.UYE && /^(kt-|kv-|ha-son)/.test(k)) UYE.kirli(k); };
  const ders = an => Object.assign({st: {}, best: {}, zor: [], sur: {}, w: {}}, al(an));
  /* ok: true ilk denemede doğru · false yanlış · 'kart' öğrencinin "biliyorum" demesi (öğrenildi sayılmaz, tekrara girer) */
  function kelime(P, k, ok) {
    const g = bugun(), w = P.w[k] || (P.w[k] = {d: 0, b: 0, t: g});
    if (!ok) { w.d = 0; w.b = 0; w.t = g + 1; return; }
    if (ok === true) w.d++;
    if (g >= w.t) { w.b = Math.min(w.b + 1, 5); w.t = g + ARA[w.b]; }
  }
  const ogrenilen = P => Object.values(P.w).filter(w => w.d >= 2).length;
  function dersler() {
    const L = []; try { for (let i = 0; i < localStorage.length; i++) { const m = /^kt-(\d+)-(\d+)$/.exec(localStorage.key(i)); if (m) L.push({an: m[0], kitap: +m[1], ders: +m[2], P: ders(m[0])}); } } catch (e) {}
    return L.sort((a, b) => a.kitap - b.kitap || a.ders - b.ders);
  }
  /* çalışılmış bütün kelimeler; vakti gelenler gun <= bugün */
  const kelimeler = () => dersler().flatMap(x => Object.entries(x.P.w).map(([k, w]) => ({an: x.an, kitap: x.kitap, ders: x.ders, k, w})));
  const vakti = () => { const g = bugun(); return kelimeler().filter(x => x.w.t <= g); };
  /* biten her etkinlik ayrı bir deneme olarak saklanır */
  let bas = Date.now(); addEventListener('hashchange', () => { bas = Date.now(); });
  function deneme(p) {
    if (!(p.n > 0)) return; const z = Date.now(), k = {i: z.toString(36) + Math.random().toString(36).slice(2, 7), z, ...p, s: p.s != null ? p.s : Math.min(7200, Math.round((z - bas) / 1000))}; bas = z;
    if (window.UYE) UYE.deneme(k);
  }
  return {deneme, al, koy, ders, kelime, ogrenilen, dersler, kelimeler, vakti, bugun};
})();
