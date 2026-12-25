/* Ana sayfa: dersini hemen bul (Ö, 2026-12-25, KURAL §4.5). window.BUL kur.py'den gelir:
   d: [kitap, ders, ad, Arapça ad, sayfa, konu], k: konu anlatım sayfaları [kitap, sayfa, ad, yol]. */
(() => {
  const $ = i => document.getElementById(i), {d, k} = window.BUL;
  const esc = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const yol = x => `kelime/kitap${x[0]}/ders${String(x[1]).padStart(2, '0')}/`;
  /* arama: büyük küçük harf, şapka, Türkçe harf ve hareke farkı aranmaz */
  const duz = s => String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652\u0670ـ’']/g, '').replace(/ı/g, 'i').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  function dugme() {
    const x = d.find(y => y[0] === +$('bk').value && $('bd').value !== '' && y[1] === +$('bd').value);
    [['bgk', '#alistirma', x], ['bgn', '#dilbilgisi', x && x[5]]].forEach(([i, h, var_]) => { const a = $(i);
      if (var_) { a.href = yol(x) + h; a.removeAttribute('aria-disabled'); } else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); } });
    $('bgn').textContent = x && !x[5] ? 'Ayrı konu yok' : 'Konu';
  }
  $('bk').onchange = () => { const b = +$('bk').value;
    $('bd').disabled = !b; $('bd').innerHTML = b ? '<option value="">Seç</option>' + d.filter(x => x[0] === b).map(x => `<option value="${x[1]}">${x[1]}. ders: ${esc(x[2])}</option>`).join('') : '<option value="">Önce kitabı seç</option>';
    dugme(); };
  $('bd').onchange = dugme;
  const D = d.map(x => ({x, m: duz(`${x[0]}. kitap ${x[1]}. ders ${x[2]} ${x[3]} ${x[5]}`)})), K = k.map(x => ({x, m: duz(`${x[0]}. kitap ${x[2]}`)}));
  const EN = 20;
  function ara() {
    const q = duz($('ba').value).trim(); if (q.length < 2) { $('bs').innerHTML = ''; return; }
    /* "3. kitap 5", "3/5", "3 5" → kitap ve ders numarası */
    const n = q.match(/^(\d)\s*[.\/]?\s*(?:kitap)?\s*[\/,]?\s*(\d{1,2})\s*\.?\s*(?:ders)?$/), p = q.split(/\s+/).filter(t => t !== 'kitap' && t !== 'ders');
    const kt = q.match(/^(\d)\s*\.?\s*kitap$/);   /* yalnız "2. kitap": o kitabın hepsi */
    const uy = o => kt ? o.x[0] === +kt[1] : n ? o.x[0] === +n[1] && o.x[1] === +n[2] : p.every(t => (' ' + o.m).includes(' ' + t) || t.length > 3 && o.m.includes(t));
    const L = [...(n ? [] : K.filter(uy).map(({x}) => ({y: x[3], b: x[2], s: `Konu anlatımı · ${x[0]}. kitap s.${x[1]}`, k: x[0]}))),
      ...D.filter(uy).map(({x}) => ({y: yol(x), b: x[2], s: `${x[0]}. kitap ${x[1]}. ders${x[5] ? ' · ' + x[5] : ''}`, k: x[0], a: x[3]}))];
    $('bs').innerHTML = L.length ? L.slice(0, EN).map(o => `<a class="str" data-kitap="${o.k}" href="${esc(o.y)}"><span class="or"><b>${esc(o.b)}</b><small>${esc(o.s)}</small></span>${o.a ? `<span class="ar">${esc(o.a)}</span>` : ''}</a>`).join('')
      + (L.length > EN ? `<p class="bnot">${L.length - EN} sonuç daha var. Biraz daha yaz.</p>` : '') : '<p class="bnot">Bu adla bir ders ya da konu bulunamadı.</p>';
  }
  $('ba').oninput = ara;
  $('bk').onchange(); if ($('ba').value) ara();   /* geri dönünce tarayıcının hatırladığı seçim */
})();
