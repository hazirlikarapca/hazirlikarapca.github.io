/* Tekrar zamanı (Ö, 2026-12-25, KURAL §8.3): çalışılmış derslerden 10 kelime. Önce vakti gelenler (en çok bekleyen önde),
   yetmezse en az bilinen eski kelimeler. Sonuç kelimenin kendi dersine yazılır. Sorular ders.js ile gösterilir. */
(async () => {
  const BOY = 10, g = HA.bugun();
  const bos = t => { document.getElementById('bas').innerHTML = '<a class="geri" href="../../">Ana sayfa</a><div class="ybas"><h1>Tekrar zamanı</h1></div>'; document.getElementById('ana').innerHTML = `<p>${t}</p>`; };
  const kar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hep = kar(HA.kelimeler()).sort((a, b) => (a.w.t > g) - (b.w.t > g) || (a.w.t <= g ? a.w.t - b.w.t : a.w.b - b.w.b));
  if (!hep.length) { bos('Henüz çalıştığın kelime yok. Önce bir ders seç, kelimelerini çalış.'); return; }
  const ders = {}, KEL = [];
  const yukle = async x => {
    const yol = `../kitap${x.kitap}/ders${String(x.ders).padStart(2, '0')}/`, m = await (await fetch(yol + 'veri.js')).text();
    const V = JSON.parse(m.slice(m.indexOf('{'), m.lastIndexOf('}') + 1)), tablo = HA.al(`tablo-${x.kitap}-${x.ders}`) || {};
    V.kel.forEach(e => { const r = tablo[e.k.normalize('NFC').replace(/\s+/g, ' ').trim()]; if (!r) return; if (r.a) e.a = r.a; if (/^(h|yok)/i.test(r.g || '')) e.tk = 1; });
    return {yol, V, I: new Map(V.kel.filter(e => !e.tk).map(e => [e.k, e]))};
  };
  for (const x of hep) {
    if (KEL.length >= BOY) break;
    let q; try { q = await (ders[x.an] = ders[x.an] || yukle(x)); } catch (e) { continue; }
    const e = q.I.get(x.k); if (!e || KEL.some(o => o.k === e.k)) continue;
    const y = a => a && q.yol + a;
    KEL.push({...e, i: KEL.length, an: x.an, ok: x.k, kb: e.kb || x.kitap, au: y(e.au), cau: y(e.cau), hau: y(e.hau), y: undefined, b: x.w.b,
      d: [], ys: (e.ys || []).map(c => c.i != null ? {k: q.V.kel[c.i].k, a: q.V.kel[c.i].a, au: y(q.V.kel[c.i].au)} : {...c, au: y(c.au)})});
  }
  if (!KEL.length) { bos('Kelimeler yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'); return; }
  window.VERI = {tekrar: 1, kitap: 0, ders: 0, baslik: 'Tekrar zamanı', ar: '', sayfa: '', kel: kar(KEL).map((e, i) => ({...e, i})), es: null, gr: null};
  const s = document.createElement('script'); s.src = window.DERSJS; document.body.append(s);
})();
