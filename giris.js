/* Giriş, üyelik ve şifre yenileme (Ö, 2026-12-30). Kipler: gir, uye, sifre */
(() => {
  const $ = s => document.querySelector(s), f = $('form'), M = {gir: ['Devam etmek için giriş yap.', 'Giriş yap'], uye: ['Üye ol. Yalnız bir kez doldurursun.', 'Üye ol'], sifre: ['Kullanıcı adını ve e-postanı yaz, yeni şifreni belirle.', 'Şifremi yenile']}; let kip = 'gir';
  const git = () => { const d = new URLSearchParams(location.search).get('d') || '', u = new URL(d, UYE.KOK); location.replace(u.href.startsWith(UYE.KOK) && !u.href.startsWith(UYE.KOK + 'giris') ? u.href : UYE.KOK); };
  const SFR = new URLSearchParams(location.search).get('k') === 'sifre';   /* Hesabım'dan şifre değiştirme */
  if (!UYE.acik || UYE.ben() && !SFR) { git(); return; }
  function sec(k) { kip = k; $('#ack').textContent = M[k][0]; $('.ana').textContent = M[k][1]; $('.hta').textContent = '';
    document.querySelectorAll('[data-kip]').forEach(e => { const g = e.dataset.kip.split(' ').includes(k); e.hidden = !g; e.querySelectorAll('input').forEach(i => { i.disabled = !g; }); });
    $('#sy').textContent = k === 'sifre' ? 'Yeni şifre' : 'Şifre'; f.sifre.autocomplete = k === 'gir' ? 'current-password' : 'new-password'; document.querySelectorAll('nav button').forEach(b => { b.hidden = b.dataset.git === k; }); }
  document.querySelectorAll('nav button').forEach(b => { b.onclick = () => { sec(b.dataset.git); f.kadi.focus(); }; });
  $('.sfr button').onclick = e => { const a = f.sifre.type === 'password'; f.sifre.type = a ? 'text' : 'password'; e.target.textContent = a ? 'Gizle' : 'Göster'; };
  f.onsubmit = async e => { e.preventDefault(); const h = $('.hta'), d = $('.ana'), v = n => f[n].value.trim(); h.textContent = '';
    if (v('kadi').length < 3) { h.textContent = 'Kullanıcı adını yaz (en az 3 karakter).'; return; } if (f.sifre.value.length < 4) { h.textContent = 'Şifre en az 4 karakter olsun.'; return; }
    d.disabled = true; d.textContent = 'Bekle…'; const r = await UYE.gir(kip, {kadi: v('kadi'), sifre: f.sifre.value, ...(kip === 'gir' ? {} : {eposta: v('eposta')}), ...(kip === 'uye' ? {uni: 'Belirtilmedi'} : {})/* üniversite şimdilik sorulmuyor (Ö, 2026-12-30); tablo betiği boş kabul etmez */}, f.hatirla.checked);
    d.disabled = false; d.textContent = M[kip][1]; if (r.hata) { h.textContent = r.hata; return; } git(); };
  sec(SFR ? 'sifre' : 'gir'); if (SFR && UYE.ben()) f.kadi.value = UYE.ben().kadi;
})();
