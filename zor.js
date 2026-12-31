/* Zorlandığım kelimeler (Ö, 2026-12-30, Hesabım): bütün derslerde yanlış yapılan kelimeler, ders ders. İlk denemede doğru bilinen listeden çıkar (ders.js). */
(async () => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), $ = i => document.getElementById(i);
  const L = HA.dersler().filter(x => HA.zorlar(x.P).length), ses = new Audio();
  const bol = await Promise.all(L.map(async x => { try {
    const yol = `../kelime/kitap${x.kitap}/ders${String(x.ders).padStart(2, '0')}/`, m = await (await fetch(yol + 'veri.js')).text(), V = JSON.parse(m.slice(m.indexOf('{'), m.lastIndexOf('}') + 1)), T = HA.al(`tablo-${x.kitap}-${x.ders}`) || {};
    HA.tasi(x.P, V.kel.map(e => e.k)); const K = V.kel.filter(e => !e.tk && !/^(h|yok)/i.test((T[e.k.normalize('NFC').replace(/\s+/g, ' ').trim()] || {}).g || '') && x.P.w[e.k] && x.P.w[e.k].z).map(e => ({...e, a: (T[e.k.normalize('NFC').replace(/\s+/g, ' ').trim()] || {}).a || e.a}));
    return !K.length ? '' : `<section data-kitap="${x.kitap}"><h2 class="ara">${esc(V.baslik)}</h2><p class="yr">${x.kitap}. kitap, ${x.ders}. ders</p><div class="dft">${K.map(e => `<button class="sr" data-ses="${esc(yol + e.au)}"><span>${esc(FIIL.anlam(e.k, e.a, x.kitap))}</span><span class="ar">${esc(e.k)}</span></button>`).join('')}</div><a class="dg" href="${yol}#zor">Bunlarla soru çöz</a></section>`;
  } catch (e) { return '<p>Bir dersin kelimeleri yüklenemedi. Bağlantını kontrol edip sayfayı yenile.</p>'; } }));
  $('ana').innerHTML = bol.join('') || '<p>Şimdilik zorlandığın kelime yok.</p><p>Sorularda yanlış yaptığın kelimeler burada toplanır.</p>';
  YER.git();
  $('ana').onclick = e => { const b = e.target.closest('[data-ses]'); if (b) { ses.src = b.dataset.ses; ses.play().catch(() => {}); } };
})();
