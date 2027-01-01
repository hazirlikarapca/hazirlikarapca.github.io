/* Giriş, üyelik ve şifre (Ö, 2026-12-31). Kipler: gir, uye, unut (e-posta ile ad soyad doğrulanır), yeni (yeni şifre), degis (Hesabım'dan) */
(() => {
  const $ = s => document.querySelector(s), f = $('form'), q = new URLSearchParams(location.search), DGS = q.get('k') === 'sifre';
  const M = {gir: ['Giriş yap', 'Giriş yap'], uye: ['Üye ol. Yalnız bir kez doldurursun.', 'Üye ol'], unut: ['E-postanı, adını ve soyadını yaz. Doğruysa yeni şifre belirlersin.', 'Devam et'], yeni: ['', 'Şifremi kaydet'], degis: ['Şifreni değiştir', 'Şifremi kaydet']}; let kip = 'gir', izin = '';
  const git = () => { const d = q.get('d') || '', u = new URL(d, UYE.KOK); location.replace(u.href.startsWith(UYE.KOK) && !u.href.startsWith(UYE.KOK + 'giris') ? u.href : UYE.KOK); };
  if (!UYE.acik || UYE.ben() && (!DGS || UYE.ogretmen)) { git(); return; }
  function sec(k, yazi) { kip = k; $('#ack').textContent = yazi || M[k][0]; $('.ana').textContent = M[k][1]; $('.hta').textContent = '';
    document.querySelectorAll('[data-kip]').forEach(e => { const g = e.dataset.kip.split(' ').includes(k); e.hidden = !g; e.querySelectorAll('input').forEach(i => { i.disabled = !g; }); });
    $('#sy').textContent = k === 'yeni' || k === 'degis' ? 'Yeni şifre' : 'Şifre'; f.sifre.autocomplete = k === 'gir' ? 'current-password' : 'new-password'; if (k !== 'gir') { f.sifre2.value = ''; } if (k === 'yeni' || k === 'degis') f.sifre.value = '';
    if (k === 'uye') f.ad.value = f.soyad.value = '';   /* yeni üye hatırlanan adla başlamasın */
    document.querySelectorAll('nav button').forEach(b => { b.hidden = k === 'degis' ? b.dataset.git !== 'geri' : b.dataset.git === 'geri' || b.dataset.git === k || k === 'yeni' && b.dataset.git !== 'gir'; }); scrollTo(0, 0); }
  document.querySelectorAll('nav button').forEach(b => { b.onclick = () => { if (b.dataset.git === 'geri') { git(); return; } sec(b.dataset.git); [...f.elements].find(i => i.tagName === 'INPUT' && !i.disabled).focus(); }; });
  document.querySelectorAll('.sfr button').forEach(b => { b.onclick = () => { const i = b.parentElement.querySelector('input'), a = i.type === 'password'; i.type = a ? 'text' : 'password'; b.textContent = a ? 'Gizle' : 'Göster'; }; });
  const v = n => f[n].value.trim();
  /* ad ve soyad bu cihazda hatırlanır, çıkıştan sonra hazır gelir. Şifreyi site saklamaz, telefonun ya da tarayıcının şifre kaydı doldurur. */
  const kimYaz = () => { f.kim.value = `${v('ad')} ${v('soyad')}`.trim(); }; [f.ad, f.soyad].forEach(i => i.addEventListener('input', kimYaz));
  ['input', 'change'].forEach(o => f.kim.addEventListener(o, () => { const L = v('kim').split(/\s+/); if (L.length > 1) { f.soyad.value = L.pop(); f.ad.value = L.join(' '); } }));
  const hatirla = (r, sifre) => { if (r.ogretmen) return; try { localStorage.setItem('ha-ad', JSON.stringify([r.ad, r.soyad])); } catch (e) {} kimYaz(); if (window.PasswordCredential) try { const a = `${r.ad} ${r.soyad}`; navigator.credentials.store(new PasswordCredential({id: a, name: a, password: sifre})).catch(() => {}); } catch (e) {} };
  /* eksik ya da yanlış ilk kutu: [kutu, uyarı] */
  function eksik() {
    const L = [['eposta', () => !/^\S+@\S+\.[A-Za-z]{2,}$/.test(v('eposta')), 'E-posta adresini kontrol et.'], ['eposta2', () => v('eposta').toLowerCase() !== v('eposta2').toLowerCase(), 'İki e-posta aynı değil.'], ['ad', () => v('ad').length < 2, 'Adını yaz.'], ['soyad', () => v('soyad').length < 2, 'Soyadını yaz.'], ['kod', () => !v('kod'), 'Öğretmenin verdiği kodu yaz.'],
      ['eski', () => !f.eski.value, 'Şimdiki şifreni yaz.'], ['sifre', () => f.sifre.value.length < 4 && !(kip === 'gir' && /^\d+$/.test(v('ad'))), kip === 'gir' && !f.sifre.value ? 'Şifreni yaz.' : 'Şifre en az 4 harf ya da rakam olsun.'], ['sifre2', () => f.sifre.value !== f.sifre2.value, 'İki şifre aynı değil.']];
    return L.find(([n, y]) => !f[n].disabled && y());
  }
  f.onsubmit = async e => { e.preventDefault(); const h = $('.hta'), d = $('.ana'), x = eksik(); h.textContent = ''; document.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'));
    if (x) { h.textContent = x[2]; f[x[0]].setAttribute('aria-invalid', 'true'); f[x[0]].focus(); return; }
    d.disabled = true; d.textContent = 'Bekle…'; const kim = {ad: v('ad'), soyad: v('soyad')}, sifre = f.sifre.value, k = kip;
    const r = k === 'gir' ? await UYE.gir('gir', {...kim, sifre}, true) : k === 'uye' ? await UYE.gir('uye', {...kim, eposta: v('eposta'), kod: v('kod'), sifre}, true)
      : k === 'unut' ? await UYE.iste({is: 'dogrula', ...kim, eposta: v('eposta')}) : k === 'yeni' ? await UYE.gir('sifre', {izin, sifre}, true) : await UYE.degis(f.eski.value, sifre);
    d.disabled = false; d.textContent = M[kip][1]; if (r.hata) { if (r.kod === 'sure') sec('unut'); h.textContent = r.hata; return; }
    if (k === 'unut') { izin = r.izin; sec('yeni', `Merhaba ${r.ad}. Yeni şifreni belirle.`); f.sifre.focus(); return; } if (k !== 'degis') hatirla(r, sifre); git(); };
  try { const a = JSON.parse(localStorage.getItem('ha-ad')); if (a && !UYE.ben()) { f.ad.value = a[0]; f.soyad.value = a[1]; kimYaz(); } } catch (e) {}
  const nk = $('.nkg'); nk.hidden = DGS; nk.addEventListener('toggle', () => { if (!nk.open) nk.querySelector('video').pause(); else nk.scrollIntoView({block: 'end', behavior: 'smooth'}); });
  sec(DGS && UYE.ben() ? 'degis' : 'gir');
})();
