/* Ders yolu sayfası (yol/): #<kitap>-<ders> dersin adımları, #bitti-<kitap>-<ders> ders bitiş ekranı; adres boşsa sıradaki ders. */
(() => {
  const E = YOL.esc, $ = i => document.getElementById(i), yuz = s => { const [o, n] = s.split('/'); return o / n; };
  const bas = (geri, x, ek) => { document.body.dataset.kitap = x.b; $('bas').innerHTML = `<a class="geri" href="${geri[0]}">${geri[1]}</a><div class="ybas"><div class="bs1"><h1>${E(x.t)}</h1><p class="ar">${E(x.ar)}</p></div><p class="yalt1">${ek}</p></div>`; };
  function ders(x) {
    const P = YOL.kayit(x), s = YOL.sira(), i = YOLD.indexOf(x), o = YOLD[i - 1], n = YOLD[i + 1], bitti = YOL.bitti(x, P);
    bas(['../', 'Ana sayfa'], x, `${x.b}. kitap, ${x.d}. ders · ${YOL.sayi(x, P)} / ${x.a.length} adım${YOL.sure(x)}`);
    let bolum = '';
    const sat = x.a.map(([k, ad, d]) => {
      const y = YOL.yapildi(x, k, P), su = s && s.x === x && s.k === k, z = P.sur[k], v = YOL.vid(k), b = k === 'kelimeler' ? 'Kelimeler' : v ? 'Konu' : k === 'test' ? 'Ders sonu' : bolum;
      const sag = z && (z.tur || (z.s || [z.i])[0]) ? (z.tur ? 'tekrar turu' : `${(z.s || [z.i])[0]} / ${(z.s || [0, z.q.length])[1]}`) : y ? (v ? 'izlendi' : P.best[k] ? P.best[k].replace('/', ' / ') : d) : v && v.y ? `%${v.y}` : P.best[k] ? P.best[k].replace('/', ' / ') : bitti && !(P.yl || {})[k] ? 'yeni' : d;
      const h = b !== bolum ? `<h2>${b}</h2>` : ''; bolum = b;
      return `${h}<a class="yad${su ? ' su' : ''}" href="${E(YOL.url(x, k))}"${su ? ' aria-current="step"' : ''}><i class="ynk${y ? ' tam' : ''}" role="img" aria-label="${y ? 'Yapıldı' : su ? 'Sıradaki adım' : 'Yapılmadı'}"></i><span>${YOL.adi(ad)}</span><small>${E(sag)}</small></a>`;
    }).join('');
    const yan = (y, c, a) => y ? `<a class="${c}" data-kitap="${y.b}" href="#${y.b}-${y.d}"><small>${a}</small>${y.b !== x.b ? y.b + '. kitap, ' : ''}${y.d}. ders: ${E(y.t)}</a>` : '';
    $('ana').innerHTML = `<div class="yls">${x.mt ? `<h2>Metin</h2><a class="yad mtr" href="${E(YOL.url(x, 'metin'))}"><i class="ymk" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 15v-2a8 8 0 0116 0v2M4 15h3v5H5.5A1.5 1.5 0 014 18.5zM20 15h-3v5h1.5a1.5 1.5 0 001.5-1.5z"/></svg></i><span>Dersin metinleri</span><small>${x.mt} metin · isteğe bağlı</small></a>` : ''}${sat}</div>${s && s.x !== x ? `<p class="ysr"><a href="${E(s.url)}">Sıradaki adımın: ${s.x.b}. kitap ${s.x.d}. ders, ${YOL.adi(s.gad)}</a></p>` : ''}<nav class="yan" aria-label="Öbür dersler">${yan(o, '', 'Önceki ders')}${yan(n, 'sg', 'Sonraki ders')}</nav>`;
  }
  function bitis(x) {
    const P = YOL.kayit(x), s = YOL.sira(), v = x.a.filter(a => YOL.vid(a[0])).length, dus = x.a.filter(([k]) => P.best[k] && yuz(P.best[k]) < .7).sort((a, b) => yuz(P.best[a[0]]) - yuz(P.best[b[0]]))[0];
    document.body.dataset.kitap = x.b; $('bas').innerHTML = '';
    $('ana').innerHTML = `<div class="ybt"><i class="ynk tam"></i><h1>${x.d}. ders bitti</h1><p>${x.b}. kitap: ${E(x.t)}</p>${YOL.cubuk(x, P)}
      <div class="yoz"><span><b>${P.n || 0}</b>kelime çalıştın</span>${v ? `<span><b>${v}</b>konu izledin</span>` : ''}${P.best.test ? `<span><b>${P.best.test.replace('/', ' / ')}</b>ders testi</span>` : ''}</div>
      ${dus ? `<a class="ynt" href="${E(YOL.url(x, dus[0]))}">“${YOL.adi(dus[1])}” ${P.best[dus[0]].replace('/', ' / ')} oldu. İstersen bir kez daha yap.</a>` : ''}</div>
      <div class="yalti">${s ? YOL.dugme(s.url, `${s.x.b !== x.b ? s.x.b + '. kitap ' : ''}${s.x.d}. derse geç`, s.x.t) + `<div class="ysm">${YOL.sure(s.x, s.x.d + '. ders')}</div>` : '<p class="ysy">Şimdilik son ders buydu. Yeni dersler eklenince buradan devam edeceksin.</p>'}<div class="yik"><a href="#${x.b}-${x.d}">Yolculuğum</a><a href="../">Ana sayfa</a></div></div>`;
  }
  function ciz() {
    const m = /^#(bitti-)?(\d)-(\d+)$/.exec(location.hash), s = YOL.sira(), x = m && YOL.bul(m[2], m[3]) || (s ? s.x : UYE.hepsi ? (z => z && YOL.bul(z[1], z[2]))(/kitap(\d+)\/ders(\d+)/.exec((HA.al('ha-son') || {}).yol)) || YOLD[0] : YOLD[YOLD.length - 1]);
    if (m && m[1] && YOL.bitti(x)) bitis(x); else ders(x);
  }
  ciz(); addEventListener('hashchange', () => { ciz(); scrollTo(0, 0); }); addEventListener('ha-geldi', ciz); addEventListener('pageshow', e => { if (e.persisted) ciz(); });
})();
