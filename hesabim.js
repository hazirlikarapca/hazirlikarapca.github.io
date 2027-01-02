/* Hesabım (Ö, 2026-12-30): çalışma dışında kalan her şey. Üyelik kapalıyken hesap satırları yalnız yerel ön izlemede, soluk görünür. */
(() => {
  const $ = i => document.getElementById(i), YEREL = /^(localhost|127\.)/.test(location.hostname), u = UYE.ben();
  const ik = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const git = (d, t, y, ek = '') => `<a class="ys" href="${y}">${ik(d)}${t}${ek}</a>`;
  const sec = (d, t, k, L) => `<div role="group" aria-label="${t}">${ik(d)}${t}<span class="sg">${L.map(([v, a]) => `<button data-k="${k}" data-v="${v}">${a}</button>`).join('')}</span></div>`;
  const hsp = (d, t, id) => u ? `<button class="ys" id="${id}">${ik(d)}${t}</button>` : YEREL ? `<div class="sl">${ik(d)}${t}<small>üyelik açılınca</small></div>` : '';
  const zor = HA.dersler().reduce((t, x) => t + HA.zorlar(x.P).length, 0);
  const OG = UYE.ogretmen; $('kim').textContent = u ? OG ? 'Öğretmen hesabı' : `${u.ad} ${u.soyad}` : '';
  /* öğrencinin bildirimi (KURAL §4.10): iki ayrı kutu. Gelinen ders kendiliğinden eklenir; yazı gönderilene kadar sekmede durur */
  const BLD = window.BILDIR && u && !OG, bil = (t, d, ad, ic) => `<details data-t="${t}"><summary class="ys">${ik(d)}${ad}</summary><form novalidate>${ic}<p role="status"></p><button>Gönder</button></form></details>`;
  const yer = () => { let o = ''; try { o = (history.state || {}).o || ''; } catch (e) {} const m = /\/kelime\/kitap(\d+)\/ders(\d+)\//.exec(o); return m ? `${m[1]}. kitap ${+m[2] ? +m[2] + '. ders' : 'ilk adım'}` : /\/irab\//.test(o) ? 'İ’râbmatik' : ''; };
  $('ana').innerHTML = `${OG ? `<div class="ayr">${git('M5 20v-7M12 20V5M19 20v-10', 'İlerlemeler', '../takip/')}${window.KONTROL ? git('M9 5H5v15h14v-8M9 12.5l3 3L20.5 6', 'Kontrol ve düzeltme', '../kontrol/') : ''}<label>${ik('M12 21a9 9 0 100-18 9 9 0 000 18zM10 8.5v7l5.5-3.5z')}Öğrenci gibi baştan dene<input type="checkbox" class="anh" id="dene"${UYE.denemede ? ' checked' : ''}></label><p class="ysy">${UYE.denemede ? 'Site yeni bir öğrencinin gördüğü gibi. Videoyu yine ileri sarabilirsin. Kapatınca denemen silinir.' : 'Şu an bütün dersler bitmiş görünür.'}</p>${UYE.denemede ? git('M4 6h16M4 12h16M4 18h9', 'Denememin ilerlemesi', '../ilerlemem/') : ''}</div>` : `<div class="ayr">${git('M5 20v-7M12 20V5M19 20v-10', 'İlerlemem', '../ilerlemem/')}${git('M12 4l2.4 5 5.5.7-4 3.8 1 5.5-4.9-2.7L7.1 19l1-5.5-4-3.8 5.5-.7z', 'Zorlandığım kelimeler', '../zorlandigim/', zor ? `<small>${zor}</small>` : '')}</div>`}
    <div class="ayr">${sec('M12 8a4 4 0 100 8 4 4 0 000-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4', 'Görünüm', 'tema', [['acik', 'Aydınlık'], ['koyu', 'Karanlık']])}
    ${sec('M4 19l5.5-14L15 19M6 14.5h7M17 19v-7M14.5 12h5', 'Arapça yazı', 'yazi', [['normal', 'Normal'], ['buyuk', 'Büyük']])}
    <label>${ik('M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7')}Kelimeyi kendiliğinden oku<input type="checkbox" class="anh" id="oku"></label></div>
    ${BLD ? `<div class="ayr bld">${bil('okunus', 'M4 9v6h4l5 4V5L8 9zM16.5 9.5l4 5M20.5 9.5l-4 5', 'Hatalı okunan kelime', '<input dir="auto" maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" placeholder="Kelimeyi yaz" aria-label="Hatalı okunan kelime">')}${bil('bildiri', 'M4 5h16v11H11l-4 4v-4H4zM12 8v3.5M12 13.5v.1', 'Hata bildir, görüşünü yaz', '<textarea maxlength="2000" placeholder="Ne oldu, nerede gördün?" aria-label="Hata ya da görüş"></textarea>')}</div>` : ''}
    <div class="ayr ekl" id="ekl" hidden></div>
    <div class="ayr"><details><summary class="ys">${ik('M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.3M12 16.8v.1')}Nasıl kullanılır?</summary>
      <video class="nkv" controls playsinline preload="none" poster="../kullanim/uye.jpg?v=1" src="../kullanim/uye.mp4?v=1" aria-label="Uygulama nasıl kullanılır: 3 dakika 30 saniyelik anlatım"></video>
      <ol><li>Ana sayfada “Başla” ya da “Devam et”e bas. Ders adım adım ilerler.</li><li>Dersin sırası: kelimeler, kelime etkinlikleri, konu anlatımı, konu etkinliği, ders testi. Sonra yeni ders gelir.</li><li>İstersen kitabı, dersi ya da konuyu kendin seç. Yaptıkların Yolculuğum’da da işaretlenir.</li><li>Sırası gelen adımı daha önce yaptıysan “Atla” ya da “Tekrar et” de.</li><li>Kelime listesinde Türkçeyi ya da Arapçayı gizle, kendini yokla. Satıra dokun, kelimenin cümlesini gör.</li><li>Neyi ne kadar yaptığını İlerlemem’de gör.</li></ol></details>
    ${OG ? '' : hsp('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3', 'Şifremi değiştir', 'sifre')}${hsp('M14 4H5v16h9M10 12h10M17 8.5l3.5 3.5-3.5 3.5', 'Çıkış yap', 'cik')}</div>`;
  document.querySelectorAll('.bld details').forEach(k => {
    const t = k.dataset.t, a = k.querySelector('input,textarea'), p = k.querySelector('p'), b = k.querySelector('button'), AN = 'bil-' + t, Y = yer(), sakla = o => { try { o ? sessionStorage.setItem(AN, JSON.stringify(o)) : sessionStorage.removeItem(AN); } catch (e) {} }; let T = YER.al(AN);
    const bos = () => { p.textContent = Y ? `Yeri: ${Y}` : ''; }; bos(); if (T && T.m) { a.value = T.m; k.open = true; }
    a.oninput = () => { if (!T || T.g) T = {i: 'y' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), y: Y}; T.m = a.value; sakla(a.value.trim() ? T : null); if (p.dataset.s) { delete p.dataset.s; bos(); } };
    k.addEventListener('toggle', () => { if (k.open && !a.value) a.focus({preventScroll: true}); });
    k.querySelector('form').onsubmit = async e => { e.preventDefault(); if (b.disabled) return; const m = a.value.trim(); p.dataset.s = 1; if (!m) { p.textContent = 'Önce yaz.'; a.focus(); return; } b.disabled = a.readOnly = true; p.textContent = 'Gönderiliyor…'; T.g = 1; sakla(T);
      const r = await UYE.iste({is: 'bildir', jeton: u.jeton, i: T.i, t, m, y: T.y}); b.disabled = a.readOnly = false; if (r.hata) { p.textContent = r.hata; return; } a.value = ''; T = null; sakla(null); p.textContent = 'Gönderildi, teşekkürler ✓'; };
  });
  const nk = document.querySelector('.nkv'); nk.closest('details').addEventListener('toggle', e => { if (!e.target.open) nk.pause(); });
  /* ana ekrana ekle: Android'de tarayıcının kendi sorusu, iPhone'da yolu anlatılır; uygulama olarak açıldıysa görünmez */
  const ekle = () => { const k = $('ekl'), d = 'M8 3h8a2 2 0 012 2v14a2 2 0 01-2 2H8a2 2 0 01-2-2V5a2 2 0 012-2zM12 8v6M9 11h6'; k.hidden = EKLE.acikMi() || !EKLE.hazir() && !EKLE.ios(); if (k.hidden) return;
    if (EKLE.hazir()) { k.innerHTML = `<button class="ys">${ik(d)}Ana ekrana ekle</button>`; k.firstChild.onclick = () => EKLE.sor(); }
    else k.innerHTML = `<details><summary class="ys">${ik(d)}Ana ekrana ekle</summary><p>Safari’de Paylaş düğmesine bas, “Ana Ekrana Ekle”yi seç. Site uygulama gibi açılır. ${u ? 'Orada bir kez giriş yap, ilerlemen gelir.' : 'İlerlemen orada baştan başlar.'}</p></details>`; };
  ekle(); addEventListener('ha-ekle', ekle);
  const goster = () => { const a = {tema: 'acik', yazi: 'normal', ...AYAR.al()}; document.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', a[b.dataset.k] === b.dataset.v)); $('oku').checked = a.oku !== false; };
  document.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { AYAR.koy(b.dataset.k, b.dataset.v); goster(); }; });
  $('oku').onchange = e => AYAR.koy('oku', e.target.checked);
  if (u) { $('cik').onclick = () => UYE.cik(); if (OG) $('dene').onchange = e => { if (e.target.checked || confirm('Denemen silinecek. Kapatılsın mı?')) UYE.dene(e.target.checked); else e.target.checked = true; }; else $('sifre').onclick = () => { location.href = '../giris/?k=sifre&d=hesabim/'; }; }
  goster();
})();
