/* Öğrencinin ilerlemesi: yalnız kendi cihazında (localStorage), hesap ve isim yok.
   kt-<kitap>-<ders> = {best, zor, sur, w, n, og}
     w: {kelime: {d: ilk denemede doğru sayısı, b: tekrar basamağı, t: yeniden sorulacağı gün}}
   ha-son = {yol, ad} en son açılan ders */
window.HA = (() => {
  const ARA = [1, 1, 3, 7, 14, 30];   /* basamağa göre kaç gün sonra yeniden sorulur */
  const bugun = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
  const al = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const koy = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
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
  return {al, koy, ders, kelime, ogrenilen, dersler, kelimeler, vakti, bugun};
})();
