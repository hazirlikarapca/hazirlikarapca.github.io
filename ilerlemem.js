/* İlerlemem sayfası (Ö, 2026-12-30): her deneme ha-puan içinde. Düşük puanlılar başta, sonra kitap ve ders sırasıyla. */
(() => {
  const esc = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), $ = i => document.getElementById(i);
  const yz = p => Math.round(p.o / p.n * 100), sf = y => y >= 80 ? 'iyi' : y >= 50 ? 'orta' : 'dusuk', son = L => L[L.length - 1], ort = A => Math.round(A.reduce((a, b) => a + b, 0) / A.length);
  const gun = z => new Date(z).toLocaleDateString('tr', {day: 'numeric', month: 'long'}), gvn = y => /^(kelime|konular)\/[\w\/-]+(#[\w-]+)?$/.test(y) ? '../' + y : '#', hal = y => `<span class="hal ${sf(y)}" style="--p:${y}"><i>%${y}</i></span>`;
  function ciz() {
    const u = window.UYE && UYE.ben(); $('kim').innerHTML = u ? `<span>${esc(u.kadi)}</span><button class="csk" id="cik">Çıkış yap</button>` : ''; if (u) $('cik').onclick = () => UYE.cik();
    /* siteden kalkan kısa kontrol ve eski konu sayfaları gösterilmez */
    const P = (HA.al('ha-puan') || []).filter(p => p && p.n > 0 && p.o <= p.n && p.e !== 'gk' && !/^konular\//.test(p.y)); if (!P.length) { $('liste').innerHTML = '<p>Henüz bitirdiğin bir etkinlik yok.</p><p>Bitirdiklerin burada görünür.</p><p><a class="bg" href="../kitaplar/">Kitaplara git</a></p>'; return; }
    const G = new Map(); P.forEach(p => { const k = [p.b, p.d ?? '', p.m === undefined || p.e === 'video' ? '' : p.d == null ? p.m : ''].join('|'); if (!G.has(k)) G.set(k, {b: +p.b, d: p.d, E: new Map(), ad: ''}); const g = G.get(k); if (p.e !== 'video') g.ad = p.m; const e = p.e === 'video' ? 'video:' + p.m : p.e; if (!g.E.has(e)) g.E.set(e, []); g.E.get(e).push(p); });
    const D = [...G.values()].map(g => { g.L = [...g.E.values()]; g.S = g.L.filter(L => L[0].e !== 'video'); g.y = g.S.length ? ort(g.S.map(L => yz(son(L)))) : null; g.ad = g.ad || (window.DERSAD[g.b + '-' + g.d] || ''); return g; }).sort((a, b) => (a.b || 9) - (b.b || 9) || (a.d ?? 99) - (b.d ?? 99));
    const dus = D.flatMap(g => g.S.filter(L => g.b && L[0].e !== 'zor' && yz(son(L)) < 70).map(L => ({g, p: son(L)}))).sort((a, b) => yz(a.p) - yz(b.p)).slice(0, 5), yer = g => g.d != null ? `${g.b}. kitap ${g.d}. ders: ${g.ad}` : g.ad;
    const sat = L => { const p = son(L), y = yz(p); if (p.e === 'video') return `<a class="pe" href="${esc(gvn(p.y))}"><b>${esc(p.m)}</b><em>✓ izlendi</em><small>Konu anlatımı · ${L.length} kez · ${gun(p.z)}</small></a>`;
      return `<a class="pe ${sf(y)}" href="${esc(gvn(p.y))}"><b>${esc(p.a)}</b><em>${p.o} / ${p.n}</em>${L.length > 1 ? `<span class="sut" role="img" aria-label="Denemeler: ${L.slice(-14).map(x => '%' + yz(x)).join(', ')}">${L.slice(-14).map(x => `<i class="${sf(yz(x))}" style="height:${yz(x)}%"></i>`).join('')}</span>` : ''}<small>${L.length > 1 ? `${L.length} deneme · en iyi %${Math.max(...L.map(yz))} · ` : ''}son: ${gun(p.z)}</small></a>`; };
    const kart = g => `<details class="pd" ${g.b ? `data-kitap="${g.b}"` : ''}><summary>${g.y == null ? '<span class="hal iyi" style="--p:100"><i>✓</i></span>' : hal(g.y)}<span class="or"><b>${esc(g.ad)}</b><small>${g.d != null ? g.d + '. ders · ' : ''}${g.L.length} etkinlik</small></span></summary>${g.L.map(sat).join('')}</details>`;
    const kb = [...new Set(D.map(g => g.b))]; $('liste').innerHTML = (dus.length ? `<h2 class="ara">Tekrar etsen iyi olur</h2><div class="lst">${dus.map(({g, p}) => `<a class="str" data-kitap="${g.b}" href="${esc(gvn(p.y))}">${hal(yz(p))}<span class="or"><b>${esc(p.a)}</b><small>${esc(yer(g))}</small></span><span class="dr">tekrar et</span></a>`).join('')}</div>` : '')
      + kb.map(b => `<h2 class="ara">${b ? b + '. kitap' : 'Karışık tekrar'}</h2><div class="lst">${D.filter(g => g.b === b).map(kart).join('')}</div>`).join('');
  }
  ciz(); addEventListener('ha-geldi', ciz);
})();
