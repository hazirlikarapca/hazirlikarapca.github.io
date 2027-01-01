/* İlerlemeler (Ö, 2026-12-31, KURAL §4.6): öğretmenin takip sayfası. Bölümler: #ogrenciler, #ders-<kitap>-<ders>, #uyelik, #o-<no> öğrenci.
   Ders, adım ve konu listesi yol-veri.js'ten gelir: yeni ders ya da kitap eklenince burada kendiliğinden görünür.
   Öğrencinin kaydı YOL.bak(kayıt) ile sitenin kendi ölçüleriyle okunur; öğretmenin gördüğü ile öğrencinin gördüğü aynıdır. */
(() => {
  const E = YOL.esc, $ = s => document.querySelector(s), ana = $('#ana'), GUN = 864e5; let V = null, T = {}, OGR = {}, sira = 0;
  const al = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, u = UYE.ben();
  if (!UYE.acik) { ana.innerHTML = '<p>Üyelik henüz açılmadı.</p>'; return; } if (!UYE.ogretmen) { location.replace('../'); return; }
  const iste = async o => { const r = await UYE.iste({jeton: u.jeton, takip: al('ha-takip'), ...o}); if (r.kod === 'oturum') { alert(r.hata); await UYE.cik(); } if (r.kod === 'yetki') { localStorage.removeItem('ha-takip'); sifre(r.hata); } return r; };
  const gunBas = z => new Date(z).setHours(0, 0, 0, 0), once = z => Math.round((gunBas(Date.now()) - gunBas(z)) / GUN);
  const zaman = z => !z ? '' : once(z) <= 0 ? 'bugün ' + new Date(z).toLocaleTimeString('tr', {hour: '2-digit', minute: '2-digit'}) : once(z) === 1 ? 'dün' : once(z) < 7 ? once(z) + ' gün önce' : tarih(z);
  const tarih = z => new Date(z).toLocaleDateString('tr', {day: 'numeric', month: 'long', ...(new Date(z).getFullYear() !== new Date().getFullYear() ? {year: 'numeric'} : {})}), sure = d => !d ? '' : d < 60 ? d + ' dk' : `${Math.floor(d / 60)} sa${d % 60 ? ` ${d % 60} dk` : ''}`;
  const ad = o => `${o.ad} ${o.soyad}`, duz = s => s.replace(/[İI]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i'), abc = (a, b) => ad(a).localeCompare(ad(b), 'tr'), acikU = () => V.U.filter(o => !o.kapali);
  const bekle = () => { ana.insertAdjacentHTML('afterbegin', '<p class="tbk" role="status">Yükleniyor…</p>'); }, hata = r => { ana.innerHTML = `<p class="hta" role="alert">${E(r.hata)}</p><p><button class="tdg" id="yn">Yeniden dene</button></p>`; $('#yn').onclick = () => ciz(true); };
  const baslik = (a, g) => { $('header h1').textContent = a; const k = $('header .geri'); k.href = g ? '#ogrenciler' : '../hesabim/'; k.textContent = g ? 'Öğrenciler' : 'Hesabım'; };
  const son = () => { const x = String(YER.al('takip-ders') || ''); return /^\d+-\d+$/.test(x) && YOL.bul(...x.split('-')) ? x : `${YOLD[0].b}-${YOLD[0].d}`; };
  const sekme = s => `<nav class="tsk" aria-label="İlerlemeler">${[['ogrenciler', 'Öğrenciler'], ['ders-' + son(), 'Dersler'], ['uyelik', 'Üyelik']].map(([h, a]) => `<a href="#${h}"${a === s ? ' aria-current="page"' : ''}>${a}</a>`).join('')}</nav>`;

  /* ---------- takip şifresi: cihazda bir kez */
  function sifre(uyari) {
    baslik('İlerlemeler'); ana.innerHTML = `<form class="tfr"><label>Takip şifresi<input type="password" name="s" autocomplete="current-password" maxlength="60"></label><p class="ysy">Öğrencilerin bilgileri bu şifreyle açılır. Bu cihazda bir kez yazman yeterli.</p><p class="hta" role="alert">${E(uyari || '')}</p><button class="tdg pri">Aç</button></form>`;
    $('form').onsubmit = async e => { e.preventDefault(); const b = $('form button'); b.disabled = true; const r = await UYE.iste({is: 'takip', jeton: u.jeton, sifre: $('form input').value}); b.disabled = false; if (r.hata) { if (r.kod === 'oturum') { await UYE.cik(); return; } $('.hta').textContent = r.hata; return; } localStorage.setItem('ha-takip', JSON.stringify(r.takip)); ciz(true); };
  }

  /* ---------- öğrenciler */
  let F = {suz: 'hepsi', ara: '', dz: 'ad', ...(YER.al('takip-suz') || {})};
  const SUZ = {hepsi: ['Hepsi', () => true], bugun: ['Bugün çalışan', o => o.son && once(o.son) <= 0], hafta: ['Son 7 günde çalışan', o => o.son && once(o.son) < 7], yok: ['7 gündür girmeyen', o => o.son && once(o.son) >= 7], hic: ['Hiç başlamayan', o => !o.son]};
  /* yoldaki yer: "2. kitap 3. ders: Anlamını seç" */
  const yerS = o => { const m = /^(\d+)\. kitap (\d+)\. ders/.exec(o.yol); return m ? +m[1] * 1000 + +m[2] : 0; };
  const DZ = {ad: ['Ada göre', abc], son: ['Son çalışana göre', (a, b) => b.son - a.son || abc(a, b)], ileri: ['En ileride olan', (a, b) => yerS(b) - yerS(a) || b.etk - a.etk || abc(a, b)], geri: ['En geride olan', (a, b) => yerS(a) - yerS(b) || a.etk - b.etk || abc(a, b)], dk: ['En çok çalışan', (a, b) => b.dk - a.dk || abc(a, b)]};
  const liste = () => acikU().filter(SUZ[F.suz][1]).filter(o => duz(ad(o)).includes(duz(F.ara.trim()))).sort(DZ[F.dz][1]);
  function ogrenciler() {
    baslik('İlerlemeler'); const L = acikU(), C = V.U.filter(o => o.kapali);
    ana.innerHTML = `${sekme('Öğrenciler')}${L.length ? `<div class="tcp">${Object.entries(SUZ).map(([k, [a, f]]) => `<button data-suz="${k}" aria-pressed="${F.suz === k}">${a}<b>${L.filter(f).length}</b></button>`).join('')}</div>
      <div class="tar"><input type="search" placeholder="Öğrenci ara" aria-label="Öğrenci ara" value="${E(F.ara)}"><select aria-label="Sıralama">${Object.entries(DZ).map(([k, [a]]) => `<option value="${k}"${F.dz === k ? ' selected' : ''}>${a}</option>`).join('')}</select><button class="tdg" id="xl">Excel’e aktar</button><button class="tdg" id="yn">Yenile</button></div><div id="tl"></div>`
      : `<p class="tbos">Henüz üye olan öğrenci yok. ${V.kod && V.acik ? `Öğrencilere üyelik kodunu ver: <b>${E(V.kod)}</b>` : 'Önce <a href="#uyelik">Üyelik</a> bölümünde kodu belirle.'}</p><p><button class="tdg" id="yn">Yenile</button></p>`}
      ${C.length ? `<details class="tck"><summary>Çıkarılanlar (${C.length})</summary>${C.map(o => `<a href="#o-${o.no}">${E(ad(o))}</a>`).join('')}</details>` : ''}`;
    $('#yn').onclick = () => ciz(true); if (!L.length) return;
    const yaz = () => { const S = liste(); YER.koy('takip-suz', F); $('#tl').innerHTML = S.length ? `<table class="tt"><thead><tr><th>Öğrenci</th><th>Yoldaki yeri</th><th class="s">Biten ders</th><th class="s">Etkinlik</th><th class="s">Konu</th><th class="s">Çalışma</th><th class="s">Son çalışma</th></tr></thead><tbody>${S.map(o => `<tr${o.son && once(o.son) < 7 ? '' : ' class="uz"'}><td><a href="#o-${o.no}">${E(ad(o))}</a></td><td>${o.yol ? YOL.adi(o.yol) : 'başlamadı'}</td><td class="s" data-a="ders">${o.ders}</td><td class="s" data-a="etkinlik">${o.etk}</td><td class="s" data-a="konu">${o.konu}</td><td class="s">${sure(o.dk)}</td><td class="s">${zaman(o.son)}</td></tr>`).join('')}</tbody></table>` : '<p class="tbos">Böyle bir öğrenci yok.</p>'; };
    yaz(); document.querySelectorAll('[data-suz]').forEach(b => { b.onclick = () => { F.suz = b.dataset.suz; document.querySelectorAll('[data-suz]').forEach(x => x.setAttribute('aria-pressed', x === b)); yaz(); }; });
    $('[type=search]').oninput = e => { F.ara = e.target.value; yaz(); }; $('.tar select').onchange = e => { F.dz = e.target.value; yaz(); };
    $('#xl').onclick = () => excel('Öğrenciler', [['Ad', 'Soyad', 'E-posta', 'Yoldaki yeri', 'Biten ders', 'Biten etkinlik', 'İzlenen konu', 'Çalışma (dk)', 'Son çalışma', 'Üyelik'], ...liste().map(o => [o.ad, o.soyad, o.eposta, o.yol, o.ders, o.etk, o.konu, o.dk, gz(o.son), gz(o.kayit)])]);
  }
  /* Excel'in doğrudan açtığı dosya; Türkçe Excel sütunları noktalı virgülle ayırır */
  const gz = z => z ? new Date(z).toLocaleString('tr', {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'}) : '';
  function excel(adi, S) { const h = x => { let t = String(x == null ? '' : x); if (typeof x === 'string' && /^[=+\-@]/.test(t)) t = "'" + t; return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }, a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + S.map(r => r.map(h).join(';')).join('\r\n')], {type: 'text/csv;charset=utf-8'})); a.download = `${adi} ${new Date().toLocaleDateString('sv')}.csv`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

  /* ---------- derse göre: satırda öğrenci, sütunda dersin adımları */
  const anZ = (x, k, P) => k === 'kelimeler' ? P.bak || 0 : YOL.vid(k) ? YOL.vid(k).z || 0 : (P.bt || {})[k] || 0;
  let bas0 = YER.al('takip-gun') || '';
  function durumlar(x) { const g = bas0 ? new Date(bas0 + 'T00:00').getTime() : 0;
    const R = acikU().sort(abc).map(o => { YOL.bak((T[x.b + '-' + x.d] || {})[o.no] || {}); const P = YOL.kayit(x), A = x.a.map(([k]) => { const y = YOL.yapildi(x, k, P), z = anZ(x, k, P), s = P.best[k]; return {y, eski: y && g > 0 && z < g, z, s: s ? s.replace('/', ' / ') : '', p: Math.round(YOL.pay(x, k, P) * 100)}; }), S = A.filter((a, i) => x.a[i][0] !== 'kelimeler'); return {o, A, n: A.filter(a => a.y && !a.eski).length, tam: S.every(a => a.y && !a.eski)}; }); YOL.bak(null); return R; }
  async function ders(b, d) {
    const x = YOL.bul(b, d) || YOLD[0], an = x.b + '-' + x.d, s = ++sira; YER.koy('takip-ders', an); baslik('İlerlemeler'); const KT = [...new Set(YOLD.map(y => y.b))];
    ana.innerHTML = `${sekme('Dersler')}<div class="tar"><select id="kt" aria-label="Kitap">${KT.map(k => `<option value="${k}"${k === x.b ? ' selected' : ''}>${k}. kitap</option>`).join('')}</select><select id="dr" aria-label="Ders">${YOLD.filter(y => y.b === x.b).map(y => `<option value="${y.d}"${y === x ? ' selected' : ''}>${y.d}. ders: ${E(y.t)}</option>`).join('')}</select><label class="tgn">Şu günden beri<input type="date" value="${E(bas0)}"></label><button class="tdg" id="xl" disabled>Excel’e aktar</button><button class="tdg" id="yn">Yenile</button></div><div id="tl"><p class="tbk" role="status">Yükleniyor…</p></div>`;
    $('#kt').onchange = e => { location.hash = `ders-${e.target.value}-${YOLD.find(y => y.b === +e.target.value).d}`; }; $('#dr').onchange = e => { location.hash = `ders-${x.b}-${e.target.value}`; }; $('#yn').onclick = () => { T = {}; ciz(true); };
    if (!T[an]) { const r = await iste({is: 't-ders', K: [`kt-${an}`, ...x.a.filter(a => a[0].startsWith('konu-')).map(a => 'kv-' + a[0].slice(5))]}); if (r.hata) { if (s === sira && al('ha-takip')) hata(r); return; } T[an] = r.T; } if (s !== sira) return;
    const kisa = a => a.replace(/^Etkinlik: .*/, 'Etkinlik');
    const yaz = () => { const R = durumlar(x), n = R.length, bt = R.filter(r => r.tam).length;
      $('#tl').innerHTML = `<p class="toz"><b>${n} öğrenciden ${bt} tanesi bu dersi bitirdi.</b> ${bas0 ? `Soluk ✓ işaretleri ${tarih(new Date(bas0 + 'T00:00').getTime())} gününden önce yapılmış.` : ''}</p>
      <div class="tkap" tabindex="0" role="region" aria-label="Dersin tablosu"><table class="tm"><thead><tr><th>Öğrenci</th>${x.a.map(a => `<th>${YOL.adi(kisa(a[1]))}<small>${R.filter(r => r.A[x.a.indexOf(a)].y && !r.A[x.a.indexOf(a)].eski).length} / ${n}</small></th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr${r.tam ? ' class="tam"' : ''}><th scope="row"><a href="#o-${r.o.no}">${E(ad(r.o))}</a></th>${r.A.map((a, i) => `<td class="${a.y ? a.eski ? 'es' : 'ok' : a.p ? 'yr' : ''}"${a.z ? ` title="${E(x.a[i][1])}: ${gz(a.z)}"` : ''}>${a.y ? `<i role="img" aria-label="Yapıldı">✓</i>${a.s ? `<small>${a.s}</small>` : ''}` : a.s ? `<i role="img" aria-label="Geçemedi">↻</i><small>${a.s}</small>` : a.p ? `<small>%${a.p}</small>` : '<i role="img" aria-label="Yapılmadı">·</i>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="ysy">✓ yaptı · % yarıda · ↻ testi geçemedi · nokta: başlamadı. Sayılar ilk denemede doğru yaptıklarıdır.</p>`;
      $('#xl').disabled = false; $('#xl').onclick = () => excel(`${x.b}. kitap ${x.d}. ders`, [['Öğrenci', ...x.a.map(a => a[1]), 'Ders bitti'], ...R.map(r => [ad(r.o), ...r.A.map(a => a.y ? (a.s || 'yaptı') + (a.z ? ` (${gz(a.z).split(' ')[0]})` : '') : a.s ? a.s + ' geçemedi' : a.p ? `%${a.p}` : ''), r.tam ? 'evet' : 'hayır'])]); };
    $('[type=date]').onchange = e => { if (e.target.value && isNaN(new Date(e.target.value + 'T00:00'))) return; bas0 = e.target.value; YER.koy('takip-gun', bas0); yaz(); }; if (acikU().length) yaz(); else $('#tl').innerHTML = '<p class="tbos">Henüz üye olan öğrenci yok.</p>';
  }

  /* ---------- İ'râbmatik (KURAL §5.7): serbest etkinlik, ders yüzdesine ve biten etkinliklere katılmaz. Konu adları irab/tanim.js'ten */
  const IRET = {karisik: 'Karışık çalış', adim: 'Adım adım i’râb', koy: 'Harekesini koy', yanlis: 'Yanlışı bul', avla: 'Kelimeyi avla', donustur: 'Cümleyi dönüştür', kur: 'Cümleyi kur', sec: 'İ’râbını seç'};
  const irabAd = () => window.IRTAN ? null : new Promise(t => { const s = document.createElement('script'); s.src = '../irab/tanim.js'; s.onload = s.onerror = t; document.head.append(s); });
  function irabB(R) {
    const T = Object.values(R.tam || {}), n = T.length, tz = T.filter(v => !v[1]).length, et = Object.entries(R.et || {}).filter(([k]) => IRET[k]), K = (window.IRTAN || {}).konu || [], zr = Object.entries(R.ko || {}).filter(([k, v]) => K[k] && v[1] >= 3 && v[1] / (v[0] + v[1]) >= .4).sort((a, b) => b[1][1] - a[1][1]).slice(0, 6);
    if (!n && !et.length) return ''; return `<h2 class="ara">İ’râbmatik <small>serbest etkinlik</small></h2><p class="toz"><b>${n}</b> cümlenin i’râbını yaptı${n ? `, <b>${tz}</b> tanesini yanlışsız` : ''}.</p>${et.length ? `<table class="tt kc"><tbody>${et.map(([k, v]) => `<tr><td>${IRET[k]}</td><td class="s">${v[0]} kez</td><td class="s">son: ${v[1]} / ${v[2]}</td></tr>`).join('')}</tbody></table>` : ''}${zr.length ? `<p class="toz" style="margin-top:10px"><b>Zorlandığı konular:</b> ${zr.map(([k]) => E(K[k][1])).join(', ')}</p>` : ''}`;
  }
  /* ---------- bir öğrenci */
  async function ogrenci(no) {
    const o = V.U.find(o => o.no === no), s = ++sira; if (!o) { location.replace('#ogrenciler'); return; } baslik(ad(o), true); ana.innerHTML = '<p class="tbk" role="status">Yükleniyor…</p>';
    if (!OGR[no]) { const r = await iste({is: 't-ogr', no}); if (r.hata) { if (s === sira && al('ha-takip')) hata(r); return; } OGR[no] = r; } if (OGR[no].I['ha-irab']) await irabAd(); if (s !== sira) return; const r = OGR[no];
    YOL.bak(r.I); const kitap = [...new Set(YOLD.map(y => y.b))].map(b => { const L = YOLD.filter(x => x.b === b).map(x => { const P = YOL.kayit(x), p = YOL.oran(x, P), bir = YOL.sayi(x, P) > 0 || p > 0; return {x, p, bir, A: x.a.map(([k, a]) => ({a, y: YOL.yapildi(x, k, P), s: P.best[k], p: Math.round(YOL.pay(x, k, P) * 100), z: anZ(x, k, P)}))}; }), k = YOL.kitap(b); return {b, L, k}; }).filter(g => g.L.some(l => l.bir)); const Z = HA.dersler().flatMap(d => HA.zorlar(d.P).filter(k => typeof k === 'string').map(k => [k, d.kitap, d.ders])); YOL.bak(null);
    const say = r.P.filter(p => p.e !== 'video').length;
    ana.innerHTML = `<p class="tkm">${E(r.u.eposta)}<br>${o.kapali ? '<b>Siteden çıkarıldı.</b> ' : ''}Üyelik: ${tarih(r.u.kayit)}. Son çalışma: ${zaman(r.u.son) || 'yok'}.${r.u.yenile ? ` Şifresini en son yenilediği gün: ${tarih(r.u.yenile)}.` : ''}</p>
      <div class="yoz"><span><b>${r.u.ders}</b>biten ders</span><span><b>${say}</b>etkinlik denemesi</span><span><b>${r.u.konu}</b>izlenen konu</span><span><b>${sure(r.u.dk) || '0'}</b>çalışma</span></div>${r.u.yol ? `<p class="toz"><b>Yoldaki yeri:</b> ${YOL.adi(r.u.yol)}</p>` : ''}
      ${kitap.length ? kitap.map(g => `<h2 class="ara">${g.b}. kitap <small>${g.k.b} / ${g.k.n} ders</small></h2><div class="tds">${g.L.filter(l => l.bir).map(l => `<details><summary><span class="hal" style="--p:${l.p}"><i>%${l.p}</i></span><span>${l.x.d}. ders: ${E(l.x.t)}</span></summary><ul>${l.A.map(a => `<li class="${a.y ? 'ok' : ''}"><span>${a.y ? '✓' : a.p ? '%' + a.p : '·'}</span><span>${YOL.adi(a.a)}</span><small>${a.s ? a.s.replace('/', ' / ') : ''}</small><small>${a.z ? tarih(a.z) : ''}</small></li>`).join('')}</ul></details>`).join('')}</div>`).join('') : '<p class="tbos">Henüz bir çalışması yok.</p>'}
      ${Z.length ? `<h2 class="ara">Zorlandığı kelimeler <small>${Z.length}</small></h2><div class="tzr">${Z.map(([k, b, d]) => `<span title="${b}. kitap ${d}. ders" class="ar">${E(k)}</span>`).join('')}</div>` : ''}
      ${r.I['ha-irab'] ? irabB(r.I['ha-irab']) : ''}
      ${r.P.length ? `<h2 class="ara">Son yaptıkları</h2><table class="tt kc"><tbody>${r.P.slice(-20).reverse().map(p => `<tr><td>${YOL.adi(p.a)}</td><td>${p.d == null ? '' : `${p.b}. kitap ${p.d}. ders`}${p.e === 'video' ? ': ' + YOL.adi(p.m) : ''}</td><td class="s">${p.e === 'video' ? 'izledi' : `${p.o} / ${p.n}`}</td><td class="s">${zaman(p.z)}</td></tr>`).join('')}</tbody></table>` : ''}
      ${r.O.length ? `<h2 class="ara">Siteye girişleri</h2><table class="tt kc"><tbody>${r.O.slice(0, 20).map(q => `<tr><td>${tarih(q.z)}</td><td>${new Date(q.z).toLocaleTimeString('tr', {hour: '2-digit', minute: '2-digit'})}</td><td class="s">${sure(Math.max(1, Math.round(q.dk)))}</td><td class="s">${/iPhone|Android/.test(q.c) ? 'telefon' : /iPad/.test(q.c) ? 'tablet' : 'bilgisayar'}</td></tr>`).join('')}</tbody></table>` : ''}
      <h2 class="ara">Hesabı</h2><div class="thp">${o.kapali ? '<button class="tdg" data-yap="al">Siteye geri al</button>' : '<button class="tdg" data-yap="sifre">Yeni şifre ver</button><button class="tdg" data-yap="ad">Bilgilerini düzelt</button><button class="tdg teh" data-yap="cikar">Siteden çıkar</button>'}</div><form class="tfr" id="hf" hidden></form>`;
    const yolla = async x => { const q = await iste({is: 't-uye', no, ...x}); if (q.hata) { const h = $('#hf .hta'); if (h && !$('#hf').hidden) h.textContent = q.hata; else alert(q.hata); return false; } Object.assign(o, q.u); delete OGR[no]; return true; };
    document.querySelectorAll('[data-yap]').forEach(b => { b.onclick = async () => { const y = b.dataset.yap, f = $('#hf');
      if (y === 'cikar') { if (confirm(`${ad(o)} siteden çıkarılsın mı? Giriş yapamaz. Kayıtları silinmez, sonra geri alabilirsin.`) && await yolla({yap: 'cikar'})) location.hash = 'ogrenciler'; return; } if (y === 'al') { if (await yolla({yap: 'al'})) ciz(); return; }
      f.hidden = false; f.innerHTML = (y === 'sifre' ? '<label>Yeni şifre<input name="sifre" autocomplete="off" maxlength="60"></label><p class="ysy">Öğrenciye bu şifreyi söyle. Eski şifresi geçmez.</p>' : `<label>Ad<input name="ad" maxlength="40" value="${E(o.ad)}"></label><label>Soyad<input name="soyad" maxlength="40" value="${E(o.soyad)}"></label><label>E-posta<input name="eposta" type="email" maxlength="120" value="${E(o.eposta)}"></label>`) + '<p class="hta" role="alert"></p><button class="tdg pri">Kaydet</button>'; f.querySelector('input').focus();
      f.onsubmit = async e => { e.preventDefault(); const d = f.querySelector('button'); d.disabled = true; const ok = await yolla({yap: y, ...Object.fromEntries([...f.querySelectorAll('input')].map(i => [i.name, i.value.trim()]))}); d.disabled = false; if (ok) { if (y === 'sifre') alert('Yeni şifre kaydedildi.'); ciz(); } }; }; });
  }

  /* ---------- üyelik kodu */
  function uyelik() {
    baslik('İlerlemeler'); ana.innerHTML = `${sekme('Üyelik')}<form class="tfr"><label>Üyelik kodu<input name="kod" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="30" value="${E(V.kod)}"></label><p class="ysy">Öğrenci üye olurken bu kodu yazar. Kodu değiştirince eski üyeler etkilenmez.</p><p class="hta" role="alert"></p><button class="tdg pri">Kodu kaydet</button></form>
      <div class="ayr"><label>Yeni üyelik açık<input type="checkbox" class="anh"${V.acik ? ' checked' : ''}></label></div><p class="ysy">${V.acik ? 'Kodu bilen öğrenci üye olabilir.' : 'Şu an kimse üye olamaz. Eski üyeler girmeye devam eder.'}</p>`;
    const yolla = async x => { const r = await iste({is: 't-ayar', ...x}); if (r.hata) { const h = $('.hta'); if (h) h.textContent = r.hata; return false; } V.kod = r.kod; V.acik = r.acik; return true; };
    $('form').onsubmit = async e => { e.preventDefault(); const b = $('form button'); b.disabled = true; $('.hta').textContent = ''; const ok = await yolla({kod: $('[name=kod]').value}); b.disabled = false; if (ok) { b.textContent = 'Kaydedildi'; setTimeout(() => { b.textContent = 'Kodu kaydet'; }, 2000); } };
    $('.anh').onchange = async e => { const a = e.target.checked; e.target.disabled = true; if (await yolla({acik: a})) uyelik(); else { e.target.checked = !a; e.target.disabled = false; } };
  }

  async function ciz(yeni) {
    if (!al('ha-takip')) { sifre(); return; } if (yeni) { T = {}; OGR = {}; }
    if (!V || yeni) { bekle(); const r = await iste({is: 't-liste'}); if (r.hata) { if (al('ha-takip')) hata(r); return; } V = r; }
    const h = location.hash.slice(1), m = /^ders-(\d+)-(\d+)$/.exec(h), n = /^o-(\d+)$/.exec(h); if (m) await ders(m[1], m[2]); else { if (n) await ogrenci(+n[1]); else { sira++; if (h === 'uyelik') uyelik(); else ogrenciler(); } } YER.git();
  }
  addEventListener('hashchange', () => ciz()); ciz();
})();
