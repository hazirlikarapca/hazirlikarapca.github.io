/* İlerlemem sayfası (Ö, 2026-12-30): her deneme ha-puan içinde. Düşük sonuçlular başta, sonra kitap ve ders sırasıyla.
   Dersin çemberi yapılan alıştırmaların payıdır (Ö, 2026-12-30: ders bitmeden bitmiş görünmesin); etkinliğin sonucu kendi satırında yazar. */
(() => {
  const esc = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), $ = i => document.getElementById(i);
  const yz = p => Math.round(p.o / p.n * 100), sf = y => y >= 80 ? 'iyi' : y >= 50 ? 'orta' : 'dusuk', son = L => L[L.length - 1], ort = A => Math.round(A.reduce((a, b) => a + b, 0) / A.length);
  const gun = z => new Date(z).toLocaleDateString('tr', {day: 'numeric', month: 'long'}), gvn = y => /^(kelime|konular)\/[\w\/-]+(#[\w-]+)?$/.test(y) ? '../' + y : '#', hal = y => `<span class="hal ${sf(y)}" style="--p:${y}"><i>%${y}</i></span>`;
  function ciz() {
    /* siteden kalkan kısa kontrol ve eski konu sayfaları gösterilmez */
    const P = [].concat(HA.al('ha-puan') || []).filter(p => p && p.n > 0 && p.o <= p.n && !['gk', 'cemi', 'muennes'].includes(p.e) && !/^konular\//.test(p.y)), Y = HA.dersler().filter(x => HA.yapilan(x.P) > 0 || Object.keys(x.P.sur).length); if (!P.length && !Y.length) { $('liste').innerHTML = '<p>Henüz yaptığın bir etkinlik yok.</p><p>Yaptıkların burada görünür.</p><p><a class="bg" href="../">Kitaplara git</a></p>'; return; }
    const G = new Map(); P.forEach(p => { const k = [p.b, p.d ?? '', p.m === undefined || p.e === 'video' ? '' : p.d == null ? p.m : ''].join('|'); if (!G.has(k)) G.set(k, {b: +p.b, d: p.d, E: new Map(), ad: ''}); const g = G.get(k); if (p.e !== 'video') g.ad = p.m; const e = p.e === 'video' ? 'video:' + p.m : p.e; if (!g.E.has(e)) g.E.set(e, []); g.E.get(e).push(p); });
    /* hiç etkinlik bitirilmemiş ama başlanmış dersler */
    Y.forEach(x => { const k = `${x.kitap}|${x.ders}|`; if (!G.has(k)) G.set(k, {b: x.kitap, d: x.ders, E: new Map(), ad: ''}); });
    const D = [...G.values()].map(g => { if (g.d != null) { g.P = HA.ders(`kt-${g.b}-${g.d}`); g.Y = HA.yapilan(g.P); } g.L = [...g.E.values()]; g.S = g.L.filter(L => L[0].e !== 'video'); g.y = g.S.length ? ort(g.S.map(L => yz(son(L)))) : null; g.ad = g.ad || (window.DERSAD[g.b + '-' + g.d] || ''); return g; }).sort((a, b) => (a.b || 9) - (b.b || 9) || (a.d ?? 99) - (b.d ?? 99));
    const dus = D.flatMap(g => g.S.filter(L => g.b && L[0].e !== 'zor' && yz(son(L)) < 70).map(L => ({g, p: son(L)}))).sort((a, b) => yz(a.p) - yz(b.p)).slice(0, 5), yer = g => g.d != null ? `${g.b}. kitap ${g.d}. ders: ${g.ad}` : g.ad;
    const sat = L => { const p = son(L), y = yz(p); if (p.e === 'video') return `<a class="pe" href="${esc(gvn(p.y))}"><b>${esc(p.m)}</b><em>✓ izlendi</em><small>Konu anlatımı · ${L.length} kez · ${gun(p.z)}</small></a>`;
      return `<a class="pe ${sf(y)}" href="${esc(gvn(p.y))}"><b>${esc(p.a)}</b><em>${p.o} / ${p.n}</em>${L.length > 1 ? `<span class="sut" role="img" aria-label="Denemeler: ${L.slice(-14).map(x => '%' + yz(x)).join(', ')}">${L.slice(-14).map(x => `<i class="${sf(yz(x))}" style="height:${yz(x)}%"></i>`).join('')}</span>` : ''}<small>${L.length > 1 ? `${L.length} deneme · en iyi %${Math.max(...L.map(yz))} · ` : ''}son: ${gun(p.z)}</small></a>`; };
    const AD = {kart: 'Kelime kartları', anlam: 'Anlamını seç', harf: 'Harflerden kur', esles: 'Eşleştir', bosluk: 'Boşluk doldur', sirala: 'Cümle sırala', test: 'Ders testi', zor: 'Zorlandığım kelimeler', karma: 'Karışık sorular'};
    const yarim = g => !g.P ? '' : Object.entries(g.P.sur).filter(([k]) => k !== 'cemi' && k !== 'muennes').map(([k, y]) => { const [a, b] = y.s || [y.i, y.q.length]; return !a && !y.tur ? '' : `<a class="pe" href="../kelime/kitap${g.b}/ders${String(g.d).padStart(2, '0')}/#${esc(k)}"><b>${AD[k] || 'Kitaptaki eşleştirme'}</b><em>${y.tur ? 'tekrar turu' : `${a} / ${b}`}</em><small>yarıda kaldı, devam et</small></a>`; }).join('');
    const alt = g => { if (!g.P) return `${g.L.length} etkinlik`; const E = HA.alistirma(g.P); return `${g.d}. ders · ${E.length} alıştırmanın ${E.filter(k => g.P.best[k] != null).length} tanesi bitti`; };
    const cember = g => g.P ? `<span class="hal iyi" style="--p:${g.Y}"><i>${g.Y === 100 ? '✓' : '%' + g.Y}</i></span>` : hal(g.y ?? 100);
    const kart = g => `<details class="pd" ${g.b ? `data-kitap="${g.b}"` : ''}><summary>${cember(g)}<span class="or"><b>${esc(g.ad)}</b><small>${alt(g)}</small></span></summary>${yarim(g)}${g.L.map(sat).join('')}</details>`;
    const kb = [...new Set(D.map(g => g.b))]; $('liste').innerHTML = (dus.length ? `<h2 class="ara">Tekrar etsen iyi olur</h2><div class="lst">${dus.map(({g, p}) => `<a class="str" data-kitap="${g.b}" href="${esc(gvn(p.y))}">${hal(yz(p))}<span class="or"><b>${esc(p.a)}</b><small>${esc(yer(g))}</small></span><span class="dr">tekrar et</span></a>`).join('')}</div>` : '')
      + kb.map(b => `<h2 class="ara">${b ? b + '. kitap' : 'Karışık tekrar'}</h2><div class="lst">${D.filter(g => g.b === b).map(kart).join('')}</div>`).join('');
  }
  ciz(); addEventListener('ha-geldi', ciz);
})();
