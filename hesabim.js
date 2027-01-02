/* Hesabım (Ö, 2026-12-30): çalışma dışında kalan her şey. Üyelik kapalıyken hesap satırları yalnız yerel ön izlemede, soluk görünür. */
(() => {
  const $ = i => document.getElementById(i), YEREL = /^(localhost|127\.)/.test(location.hostname), u = UYE.ben();
  const ik = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const git = (d, t, y, ek = '') => `<a class="ys" href="${y}">${ik(d)}${t}${ek}</a>`;
  const sec = (d, t, k, L) => `<div role="group" aria-label="${t}">${ik(d)}${t}<span class="sg">${L.map(([v, a]) => `<button data-k="${k}" data-v="${v}">${a}</button>`).join('')}</span></div>`;
  const hsp = (d, t, id) => u && id !== 'hata' ? `<button class="ys" id="${id}">${ik(d)}${t}</button>` : YEREL ? `<div class="sl">${ik(d)}${t}<small>${id === 'hata' ? 'yapılacak' : 'üyelik açılınca'}</small></div>` : '';
  const zor = HA.dersler().reduce((t, x) => t + HA.zorlar(x.P).length, 0);
  const OG = UYE.ogretmen; $('kim').textContent = u ? OG ? 'Öğretmen hesabı' : `${u.ad} ${u.soyad}` : '';
  $('ana').innerHTML = `${OG ? `<div class="ayr">${git('M5 20v-7M12 20V5M19 20v-10', 'İlerlemeler', '../takip/')}${window.KONTROL ? git('M9 5H5v15h14v-8M9 12.5l3 3L20.5 6', 'Kontrol ve düzeltme', '../kontrol/') : ''}<label>${ik('M12 21a9 9 0 100-18 9 9 0 000 18zM10 8.5v7l5.5-3.5z')}Öğrenci gibi baştan dene<input type="checkbox" class="anh" id="dene"${UYE.denemede ? ' checked' : ''}></label><p class="ysy">${UYE.denemede ? 'Site yeni bir öğrencinin gördüğü gibi. Videoyu yine ileri sarabilirsin. Kapatınca denemen silinir.' : 'Şu an bütün dersler bitmiş görünür.'}</p>${UYE.denemede ? git('M4 6h16M4 12h16M4 18h9', 'Denememin ilerlemesi', '../ilerlemem/') : ''}</div>` : `<div class="ayr">${git('M5 20v-7M12 20V5M19 20v-10', 'İlerlemem', '../ilerlemem/')}${git('M12 4l2.4 5 5.5.7-4 3.8 1 5.5-4.9-2.7L7.1 19l1-5.5-4-3.8 5.5-.7z', 'Zorlandığım kelimeler', '../zorlandigim/', zor ? `<small>${zor}</small>` : '')}</div>`}
    <div class="ayr">${sec('M12 8a4 4 0 100 8 4 4 0 000-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4', 'Görünüm', 'tema', [['acik', 'Aydınlık'], ['koyu', 'Karanlık']])}
    ${sec('M4 19l5.5-14L15 19M6 14.5h7M17 19v-7M14.5 12h5', 'Arapça yazı', 'yazi', [['normal', 'Normal'], ['buyuk', 'Büyük']])}
    <label>${ik('M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7')}Kelimeyi kendiliğinden oku<input type="checkbox" class="anh" id="oku"></label></div>
    <div class="ayr ekl" id="ekl" hidden></div>
    <div class="ayr"><details><summary class="ys">${ik('M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.3M12 16.8v.1')}Nasıl kullanılır?</summary>
      <video class="nkv" controls playsinline preload="none" poster="../kullanim/uye.jpg?v=1" src="../kullanim/uye.mp4?v=1" aria-label="Uygulama nasıl kullanılır: 3 dakika 30 saniyelik anlatım"></video>
      <ol><li>Ana sayfada “Başla” ya da “Devam et”e bas. Ders adım adım ilerler.</li><li>Dersin sırası: kelimeler, kelime etkinlikleri, konu anlatımı, konu etkinliği, ders testi. Sonra yeni ders gelir.</li><li>İstersen kitabı, dersi ya da konuyu kendin seç. Yaptıkların Yolculuğum’da da işaretlenir.</li><li>Sırası gelen adımı daha önce yaptıysan “Atla” ya da “Tekrar et” de.</li><li>Kelime listesinde Türkçeyi ya da Arapçayı gizle, kendini yokla. Satıra dokun, kelimenin cümlesini gör.</li><li>Neyi ne kadar yaptığını İlerlemem’de gör.</li></ol></details>
    ${hsp('M4 5h16v11H11l-4 4v-4H4zM12 8v3.5M12 13.5v.1', 'Hata bildir', 'hata')}${OG ? '' : hsp('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3', 'Şifremi değiştir', 'sifre')}${hsp('M14 4H5v16h9M10 12h10M17 8.5l3.5 3.5-3.5 3.5', 'Çıkış yap', 'cik')}</div>`;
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
