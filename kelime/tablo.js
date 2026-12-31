/* Öğretmenin Google E-Tablosu → ders sayfası (Ö, 2026-12-15). veri.js'ten sonra, sayfa kodundan önce yüklenir.
   Tablodaki satır kelimenin yazılışıyla eşleşir (Ders + Kelime). Tablo okunamazsa sayfa veri.js ile olduğu gibi çalışır.
   Adresler: Dosya > Paylaş > Web'de yayınla > her kitabın sayfası, CSV. Boşsa bağlantı kapalıdır. */
window.TABLO = {1: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQLaEVhl0lqj2yPHoO-z0o-Lso7T5-Dp-84UOydx4Hm09UDz2QPqD3Wnea02aWrpqwcuoAFa6THVOEn/pub?gid=1861074509&single=true&output=csv',
  2: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQLaEVhl0lqj2yPHoO-z0o-Lso7T5-Dp-84UOydx4Hm09UDz2QPqD3Wnea02aWrpqwcuoAFa6THVOEn/pub?gid=1530323353&single=true&output=csv',
  3: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQLaEVhl0lqj2yPHoO-z0o-Lso7T5-Dp-84UOydx4Hm09UDz2QPqD3Wnea02aWrpqwcuoAFa6THVOEn/pub?gid=1303610057&single=true&output=csv',
  4: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQLaEVhl0lqj2yPHoO-z0o-Lso7T5-Dp-84UOydx4Hm09UDz2QPqD3Wnea02aWrpqwcuoAFa6THVOEn/pub?gid=316179666&single=true&output=csv'};
(() => {
  const V = window.VERI, url = window.TABLO[V.kitap]; if (!url) return;
  const AN = 'tablo-' + V.kitap + '-' + V.ders, HAM = JSON.stringify(V);
  const SUT = {ders: 'ders', kelime: 'kelime', anlam: 'a', muennes: 'm', muzekker: 'z', mufred: 't', cemi: 'c', sitede: 'g', cumleninturkcesi: 'ct'};
  const duz = s => s.replace(/İ/g, 'i').toLowerCase().normalize('NFD').replace(/[^a-zı]/g, '').replace(/ı/g, 'i');
  const an = s => String(s).normalize('NFC').replace(/\s+/g, ' ').trim();
  function csv(m) {
    const L = [[]]; let h = '', q = false;
    for (let i = 0; i < m.length; i++) { const c = m[i];
      if (q) { if (c !== '"') h += c; else if (m[i + 1] === '"') { h += c; i++; } else q = false; }
      else if (c === '"') q = true; else if (c === ',') { L[L.length - 1].push(h); h = ''; }
      else if (c === '\n') { L[L.length - 1].push(h); h = ''; L.push([]); } else if (c !== '\r') h += c; }
    L[L.length - 1].push(h); return L;
  }
  function satirlar(m) {
    const L = csv(m.replace(/^﻿/, '')), bas = L.shift().map(b => { const d = duz(b); return SUT[Object.keys(SUT).find(k => d.startsWith(k))]; });
    if (!['ders', 'kelime', 'a'].every(k => bas.includes(k))) return null;
    const S = {};
    L.forEach(r => { const o = {}; bas.forEach((b, i) => { if (b) o[b] = an(r[i] || ''); }); if (o.kelime && parseInt(o.ders, 10) === V.ders) S[o.kelime] = o; });
    const K = V.kel.filter(e => !e.tk);   /* yanlış dosya bağlanırsa uygulanmaz */
    return Object.keys(S).length && K.filter(e => S[an(e.k)]).length * 2 >= K.length ? S : null;
  }
  const soz = a => a.toLocaleLowerCase('tr').replace(/\([^)]*\)/g, ' ').split(/[^a-zçğıöşüâîû]+/).filter(x => x.length > 2 && !/^(bir|ile|için|olmak|etmek|yapmak|vermek)$/.test(x));
  const yakin = (a, b) => { const B = soz(b); return soz(a).some(x => B.some(y => x === y || (x.length > 4 && y.length > 4 && x.slice(0, 5) === y.slice(0, 5)))); };
  function uygula(v, S) {
    const D = new Set();
    v.kel.forEach(e => {
      const r = S[an(e.k)]; if (!r || e.tk) return;
      if (r.a && r.a !== an(e.a)) { e.a = r.a; D.add(e.i); }   /* anlam boş bırakılırsa eskisi kalır */
      if (['m', 'z', 't', 'c'].every(k => k in r)) {
        const ar = /[ء-ي]/, d = [];
        if (r.m) d.push(ar.test(r.m) ? ['müennes', r.m] : ['müennes isim', '']);
        if (r.z) d.push(['müzekker', r.z]); if (r.t) d.push(['müfred', r.t]); if (r.c) d.push(['cemi’', r.c]);
        const y = d.concat((e.d || []).filter(x => x[0] === 'sıfatı'));
        if (an(JSON.stringify(y)) !== an(JSON.stringify(e.d || []))) e.d = y;   /* yalnız hareke sırası farklıysa değişiklik sayılmaz */
      }
      if ('ct' in r && e.c) { if (!r.ct) delete e.ct; else if (r.ct !== an(e.ct || '') && r.ct !== e.ce) e.ct = r.ct; }   /* ce: cümle bütünlenirken tabloda yazan eski çeviri; tabloda hâlâ o duruyorsa yenisi kalır */
      if (r.g && /^(h|yok)/i.test(r.g)) e.tk = 1;
    });
    /* anlamı değişen kelimeyle aynı ya da yakın anlamlı yanlış şık elenir */
    if (D.size) v.kel.forEach(e => { if (!e.ys) return;
      const k = e.ys.filter(c => { const o = c.i != null ? v.kel[c.i] : c; return !((D.has(e.i) || D.has(c.i)) && yakin(e.a, o.a)); });
      if (k.length >= 4) e.ys = k; });
    return v;
  }
  let eski = null; try { eski = JSON.parse(localStorage.getItem(AN)); } catch (e) {}
  if (eski) { try { window.VERI = uygula(JSON.parse(HAM), eski); } catch (e) { window.VERI = V; } }
  const simdi = JSON.stringify(window.VERI);
  fetch(url, {cache: 'no-store'}).then(r => { if (!r.ok) throw 0; return r.text(); }).then(m => {
    const S = satirlar(m); if (!S) return;
    const j = JSON.stringify(S); localStorage.setItem(AN, j);
    if (localStorage.getItem(AN) !== j || JSON.stringify(uygula(JSON.parse(HAM), S)) === simdi) return;
    /* öğrenci alıştırmadaysa bölünmez, değişiklik bir sonraki açılışta görünür */
    if (/^#?(kelimeler|dilbilgisi|alistirma)?$/.test(location.hash)) location.reload();
  }).catch(() => {});
})();
