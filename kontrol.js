/* Kontrol ve düzeltme (Ö, 2027-01-02, KURAL §4.10): yalnız öğretmen hesabında. Hocalar konu anlatımlarına karar verir, not ve yanlış okunan kelime bırakır.
   Kayıt Google tablosunun Kontrol sayfasındadır (Kod.gs k-*), bütün hocalar aynı listeyi görür. Öğrenci kaydına ve ilerlemeye dokunmaz.
   Adres: boş = videolar, #notlar = bütün kayıtlar, #ogrenci = öğrencilerin bildirimleri, #k1-s031 = video. Gönderilemeyen kayıt kontrol-kuyruk'ta bekler. KVID, KMOT kur.py'den gelir. */
(() => {
  const ana = document.getElementById('ana'), u = UYE.ben(); if (!UYE.acik) { ana.innerHTML = '<p>Üyelik henüz açılmadı.</p>'; return; } if (!UYE.ogretmen) { location.replace('../'); return; }
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
  const dug = (x, f, c = '') => { const b = mk('button', 'tdg ' + c, x); b.onclick = f; return b; };
  const al = (k, d = localStorage) => { try { return JSON.parse(d.getItem(k)); } catch (e) { return null; } }, koy = (k, v, d = localStorage) => { try { d.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const KN = {guzel: 'Güzel', revizyon: 'Revizyon', kotu: 'Kötü'}, sr = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, V = id => KVID.find(v => v.id === id), kod = () => 'y' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const arli = (e, t) => { t.split(/([\u0600-\u06ff][\u0600-\u06ff\s]*[\u0600-\u06ff]|[\u0600-\u06ff])/).forEach((p, i) => { if (!p) return; if (i % 2) { const b = mk('bdi', '', p); b.lang = 'ar'; e.append(b); } else e.append(p); }); return e; };
  let B = new Map(), K = new Map(), O = null, acik = null, yerAd = '', an = null, rec = null, kitap = +al('kontrol-kitap', sessionStorage) || 1, geldi = false, sayac = 0;
  const durum = mk('p', 'kdr'); durum.setAttribute('role', 'status'); const de = t => { durum.textContent = t; };

  /* ---------- gönderme: önce ekranda görünür, sırayla tabloya gider; bağlantı yoksa cihazda bekler */
  const kuyruk = () => { const x = al('kontrol-kuyruk'); return Array.isArray(x) ? x : []; }, iste = o => UYE.iste({jeton: u.jeton, ...o});
  const uygula = o => { if (o.is === 'k-isle') { if (o.yap === 'sil') B.delete(o.i); else if (B.has(o.i)) B.set(o.i, {...B.get(o.i), d: o.yap === 'duzeldi' ? 1 : 0}); } else if (o.is === 'k-sil') K.delete(o.i); else { const e = K.get(o.i); K.set(o.i, {...e, ...o, z: e && o.t !== 'karar' ? e.z : o.z, d: o.d}); } };
  let isde = null;
  const akit = () => isde || (isde = (async () => {
    for (let Q; (Q = kuyruk()).length;) {
      de('Kaydediliyor…'); const {is, ...g} = Q[0], r = await iste({is, ...g}); 
      if (r.hata) { if (r.kod === 'oturum') { alert(r.hata); await UYE.cik(); return; } if (r.kod === 'ag' || r.kod === 'dolu') { de('Bağlantı kurulamadı. Kayıt bu cihazda bekliyor, kendiliğinden gönderilecek.'); setTimeout(akit, 30000); return; } koy('kontrol-kuyruk', kuyruk().slice(1)); de('Kaydedilemedi: ' + r.hata); await cek(); return; }
      koy('kontrol-kuyruk', kuyruk().slice(1)); de('Kaydedildi ✓');
    }
  })().finally(() => { isde = null; }));
  function gonder(o) { o = {z: Date.now(), ...o}; uygula(o); koy('kontrol-kuyruk', [...kuyruk(), o]); akit(); }
  addEventListener('online', () => akit());
  async function cek() { const r = await iste({is: 'k-liste'}); if (r.kod === 'oturum') { alert(r.hata); UYE.cik(); return; } if (r.hata) { de(r.kod === 'ag' ? r.hata : 'Liste alınamadı. Sayfayı yenileyin.'); return; } K = new Map(r.K.map(o => [o.i, o])); B = new Map((r.B || []).map(o => [o.i, o])); kuyruk().forEach(uygula); geldi = true; sayac = Date.now(); tazele(); }
  const karar = v => { const o = K.get('karar-' + v.id); return !o ? null : o.v && o.v !== v.v ? 'yeni' : o.m; }, kayit = id => [...K.values()].filter(o => o.t !== 'karar' && (id == null || o.k === id)).sort((a, b) => !!a.d - !!b.d || b.z - a.z);

  /* ---------- yanlış okunan kelime kutusu */
  function kelimeKutu() {
    const k = mk('div', 'kyz'), l = mk('label', '', 'Yanlış okunan kelime'), g = mk('div', 'kgr'), i = mk('input'); i.id = 'kel'; l.htmlFor = 'kel'; i.dir = 'auto'; i.maxLength = 300; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocapitalize', 'off'); i.enterKeyHint = 'done'; i.placeholder = 'Kelimeyi yazın';
    i.onfocus = () => { if (!O) { an = null; return; } const s = O.simdi(), a = document.querySelector('#koyn .ka-alt'); an = {y: `${yerAd} · ${sr(s)}`, s: a ? a.textContent : ''}; O.durdur(); };
    const ek = () => { const m = i.value.trim(); if (!m) { i.focus(); return; } i.value = ''; gonder({is: 'k-yaz', i: kod(), t: 'kelime', k: acik || '', m, ...(an || {})}); tazele(); };
    i.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); ek(); } }; g.append(i, dug('Ekle', ek, 'pri')); k.append(l, g); if (!acik) k.append(mk('small', '', 'Nerede duyduğunuzu da yazabilirsiniz. Videoda yazarsanız yeri kendiliğinden eklenir.')); return k;
  }

  const bil = () => [...B.values()].sort((a, b) => !!a.d - !!b.d || b.z - a.z), BAD = {okunus: 'Hatalı okunuş', bildiri: 'Bildirim'};
  /* ---------- kayıt satırı */
  function satir(o) {
    const v = V(o.k), d = mk('div', `kkt ${o.t === 'okunus' ? 'kelime' : o.t}${o.d ? ' tm' : ''}`), p = mk('p', '', o.t === 'ses' ? 'Sesli not' : o.m); p.dir = 'auto'; p.style.textAlign = 'left'; d.append(p);
    arli(d.appendChild(mk('small')), [BAD[o.t] ? BAD[o.t] : acik ? '' : v ? `${v.k}. kitap s.${v.s} · ${v.ad}` : 'Genel', o.y, new Date(o.z).toLocaleDateString('tr', {day: 'numeric', month: 'long'}), o.d ? 'Düzeldi ✓' : ''].filter(Boolean).join(' · '));
    const g = mk('div', 'kdg'); if (o.t === 'ses') { const c = dug('▶ Dinle', async () => { c.disabled = true; c.textContent = 'Açılıyor…'; const r = await iste({is: 'k-ses', i: o.i}); if (r.hata) { c.disabled = false; c.textContent = '▶ Dinle'; de(r.hata); return; } const b = atob(r.ses), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); const s = mk('audio'); s.controls = true; s.src = URL.createObjectURL(new Blob([a], {type: r.tur})); g.before(s); c.remove(); s.play().catch(() => {}); }); g.append(c); }
    if (!acik && v) { const a = mk('a', 'tdg', 'Videoyu aç'); a.href = '#' + v.id; g.append(a); }
    g.append(dug(o.d ? 'Geri al' : 'Düzeldi', () => { if (BAD[o.t]) { gonder({is: 'k-isle', i: o.i, yap: o.d ? 'geri' : 'duzeldi'}); tazele(); return; } const {is, ...x} = K.get(o.i); gonder({...x, is: 'k-yaz', d: o.d ? 0 : 1}); tazele(); }));
    let emin = 0; const s = dug('Sil', () => { if (!emin) { emin = 1; s.textContent = 'Silinsin mi?'; setTimeout(() => { emin = 0; s.textContent = 'Sil'; }, 4000); return; } gonder(BAD[o.t] ? {is: 'k-isle', i: o.i, yap: 'sil'} : {is: 'k-sil', i: o.i}); tazele(); }); g.append(s); d.append(g); return d;
  }
  const rozet = v => { const r = karar(v); return mk('span', 'krz ' + (r || 'yok'), r === 'yeni' ? 'Yenilendi' : r ? KN[r] : 'Bakılmadı'); };
  const sekme = s => { const n = mk('nav', 'tsk'), L = kayit().filter(o => !o.d).length, b = bil().filter(o => !o.d).length; [['', 'Videolar'], ['notlar', `Notlar${L ? ` (${L})` : ''}`], ['ogrenci', `Öğrenciler${b ? ` (${b})` : ''}`]].forEach(([h, t]) => { const a = mk('a', '', t); a.href = '#' + h; if (h === s) a.setAttribute('aria-current', 'page'); n.append(a); }); return n; };

  /* ---------- ekranlar. tazele: yalnız liste bölümü yenilenir, yazılan yazı ve video bozulmaz */
  let tazele = () => {};
  function videolar() {
    const sk = mk('div'), c = mk('div', 'tcp'), l = mk('div'); ana.replaceChildren(sk, kelimeKutu(), durum, c, l);
    tazele = () => {
      sk.replaceChildren(sekme('')); c.replaceChildren(...[...new Set(KVID.map(v => v.k))].map(k => { const b = mk('button', '', k + '. kitap'), L = KVID.filter(v => v.k === k); b.setAttribute('aria-pressed', k === kitap); b.append(mk('b', '', `${L.filter(v => KN[karar(v)]).length}/${L.length}`)); b.onclick = () => { kitap = k; koy('kontrol-kitap', k, sessionStorage); tazele(); }; return b; })); const sc = c.querySelector('[aria-pressed=true]'); if (sc) c.scrollLeft = sc.offsetLeft - (c.clientWidth - sc.offsetWidth) / 2;
      l.replaceChildren(); let ds = null; KVID.filter(v => v.k === kitap).forEach(v => { if (v.d !== ds) { ds = v.d; l.append(mk('h2', 'kds', `${ds}. ders ${DERSAD[v.k + '-' + ds] || ''}`)); } const a = mk('a', 'ksr'), t = mk('span'), n = kayit(v.id).filter(o => !o.d).length; a.href = '#' + v.id; arli(t, v.ad); t.append(mk('small', '', `s.${v.s} · ${Math.max(1, Math.round(v.sn / 60))} dk${n ? ` · ${n} not` : ''}`)); a.append(t, rozet(v)); l.append(a); });
    }; tazele();
  }
  function notlar() {
    const sk = mk('div'), g = mk('div', 'kdg'), l = mk('div'); g.style.margin = '0 0 12px'; ana.replaceChildren(sk, kelimeKutu(), durum, g, l);
    tazele = () => { sk.replaceChildren(sekme('notlar')); const L = kayit(); g.replaceChildren(); if (L.length || [...K.values()].length) g.append(dug('Düzeltilecekleri kopyala', kopyala)); l.replaceChildren(...L.map(satir)); if (!L.length) l.append(mk('p', 'bekle', geldi ? 'Henüz not yok.' : 'Açılıyor…')); }; tazele();
  }
  function ogrenciler() {
    const sk = mk('div'), g = mk('div', 'kdg'), l = mk('div'); g.style.margin = '0 0 12px'; ana.replaceChildren(sk, durum, g, l);
    tazele = () => { sk.replaceChildren(sekme('ogrenci')); const L = bil(); g.replaceChildren(); if (L.length) g.append(dug('Düzeltilecekleri kopyala', kopyala)); l.replaceChildren(...L.map(satir)); if (!L.length) l.append(mk('p', 'bekle', geldi ? 'Öğrencilerden bildirim yok.' : 'Açılıyor…')); }; tazele();
  }
  /* Claude'a verilecek düz metin: düzelmemiş bütün kayıtlar, videoya göre */
  async function kopyala() {
    const Y = [], yaz = (b, v) => { const L = kayit(v ? v.id : '').filter(o => !o.d && (v || !o.k)), r = v && karar(v); if (!L.length && !(r === 'revizyon' || r === 'kotu')) return; Y.push(b + (KN[r] ? ` [${KN[r]}]` : '')); L.forEach(o => Y.push(`- ${o.t === 'kelime' ? 'Yanlış okunan' : o.t === 'ses' ? 'Sesli not' : 'Not'}: ${o.t === 'ses' ? 'Drive, Hazırlık Arapça sesli notlar, ' + o.i : o.m}${o.y ? ` (${o.y})` : ''}${o.s ? ` | söz: ${o.s}` : ''}`)); Y.push(''); };
    yaz('Genel'); KVID.forEach(v => yaz(`${v.id} ${v.ad}`, v)); const OB = bil().filter(o => !o.d); if (OB.length) { Y.push('Öğrenci bildirimleri'); OB.forEach(o => Y.push(`- ${BAD[o.t]}: ${o.m}${o.y ? ` (${o.y})` : ''}`)); } const t = Y.join('\n').trim(); if (!t) { de('Düzeltilecek bir şey yok.'); return; }
    try { await navigator.clipboard.writeText(t); de('Kopyalandı ✓'); } catch (e) { const a = mk('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'width:100%;height:200px'; durum.after(a); a.select(); de('Aşağıdaki yazıyı kopyalayın.'); }
  }

  const motor = (() => { let m = null; return () => m || (m = new Promise((c, h) => { const s = mk('script'); s.src = '../konular/video/motor.js?v=' + KMOT; s.onload = c; s.onerror = () => { m = null; h(new Error('motor')); }; document.head.append(s); })); })();
  async function video(v) {
    acik = v.id; scrollTo(0, 0); const ge = mk('a', 'tdg', '‹ Videolar'), b = mk('h2', 'kds'), oyn = mk('div'), yk = mk('p', 'kdr', 'Video yükleniyor…'), cb = mk('div', 'kcb'), im = mk('input'), su = mk('span'), dg = mk('div', 'kdg'), ad = mk('div', 'kad'), kr = mk('div', 'kkr'), l = mk('div'); oyn.id = 'koyn';
    ge.href = '#'; ge.style.cssText = 'display:inline-grid;place-items:center;text-decoration:none'; arli(b, `${v.k}. kitap ${v.d}. ders · ${v.ad}`); b.style.color = 'var(--ink)'; im.type = 'range'; im.min = 0; im.max = v.sn; im.value = 0; im.setAttribute('aria-label', 'Videoda ilerle'); cb.append(im, su); dg.style.margin = '0 0 10px';
    const oy = dug('▶ Oynat', () => O && O.oynat(), 'pri'); dg.append(dug('5 sn geri', () => O && O.gitSn(O.simdi() - 5)), oy, dug('5 sn ileri', () => O && O.gitSn(O.simdi() + 5))); im.oninput = () => O && O.gitSn(+im.value);
    [['guzel', '👍 Video güzel'], ['revizyon', '✏️ Güzel ama düzeltme gerek'], ['kotu', '👎 Video kötü']].forEach(([k, t]) => { const d = dug(t, () => { const e = karar(v) === k; gonder(e ? {is: 'k-sil', i: 'karar-' + v.id} : {is: 'k-yaz', i: 'karar-' + v.id, t: 'karar', k: v.id, m: k, v: v.v}); tazele(); }); d.dataset.k = k; kr.append(d); });
    const nk = mk('div', 'kyz'), nl = mk('label', '', 'Notunuz'), na = mk('textarea'), ng = mk('div', 'kdg'), kd = dug('🎙 Sesli not kaydet', () => ses(v, kd)), TS = 'kontrol-not-' + v.id; na.id = 'not'; nl.htmlFor = 'not'; na.maxLength = 3000; na.placeholder = 'Neresi değişsin?'; na.value = al(TS, sessionStorage) || ''; na.oninput = () => koy(TS, na.value, sessionStorage);
    ng.append(dug('Notu ekle', () => { const m = na.value.trim(); if (!m) { na.focus(); return; } gonder({is: 'k-yaz', i: kod(), t: 'not', k: v.id, m}); na.value = ''; koy(TS, '', sessionStorage); tazele(); }, 'pri'), kd); nk.append(nl, na, ng);
    ana.replaceChildren(ge, b, oyn, yk, cb, dg, kelimeKutu(), ad, kr, nk, durum, l);
    tazele = () => { const r = karar(v); kr.querySelectorAll('button').forEach(d => d.setAttribute('aria-pressed', d.dataset.k === r)); l.replaceChildren(...kayit(v.id).map(satir)); }; tazele();
    try {
      const [k] = await Promise.all([fetch(`../konular/video/${v.id}.json?v=${v.v}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }), motor()]); if (acik !== v.id || !oyn.isConnected) return; yk.textContent = '';
      O = KonuOynatici(oyn, k, {durum: s => { yerAd = k.adimlar[Math.min(s.adim, k.adimlar.length - 1)].ad; oy.textContent = s.oynuyor ? '⏸ Durdur' : s.bitti ? '⟲ Baştan' : '▶ Oynat'; [...ad.children].forEach((x, i) => x.classList.toggle('su', i === s.adim)); }});
      im.max = Math.floor(O.sure); k.adimlar.forEach((a, i) => ad.append(dug('', () => O.git(i)))); [...ad.children].forEach((x, i) => arli(x, `${i + 1}. ${k.adimlar[i].ad}`)); const o = O, t = setInterval(() => { if (O !== o) { clearInterval(t); return; } const s = o.simdi(); if (document.activeElement !== im || oy.textContent[0] === '⏸') im.value = s; su.textContent = `${sr(s)} / ${sr(o.sure)}`; }, 250);
    } catch (e) { if (acik === v.id) yk.textContent = 'Video açılamadı. Listeye dönüp yeniden deneyin.'; }
  }

  /* ---------- sesli not: en çok 5 dakika; tabloya değil Drive'a yazılır */
  async function ses(v, d) {
    if (rec) { rec.stop(); return; } if (O) O.durdur(); let ak; try { ak = await navigator.mediaDevices.getUserMedia({audio: true}); } catch (e) { de('Mikrofon açılmadı. Tarayıcıda bu site için mikrofona izin verin.'); return; }
    if (acik !== v.id) { ak.getTracks().forEach(t => t.stop()); return; } const y = O ? `${yerAd} · ${sr(O.simdi())}` : '', tur = ['audio/webm;codecs=opus', 'audio/mp4', ''].find(t => !t || window.MediaRecorder && MediaRecorder.isTypeSupported(t)), P = [], bas = Date.now();
    try { rec = new MediaRecorder(ak, {...(tur ? {mimeType: tur} : {}), audioBitsPerSecond: 32000}); } catch (e) { ak.getTracks().forEach(t => t.stop()); de('Bu tarayıcı ses kaydedemiyor.'); return; }
    const say = () => { const s = Math.round((Date.now() - bas) / 1000); d.textContent = `⏹ Bitir ve kaydet (${sr(s)})`; if (s >= 300 && rec) rec.stop(); }, t = setInterval(say, 500); d.classList.add('cal'); say(); rec.ondataavailable = e => e.data.size && P.push(e.data);
    rec.onstop = async () => { clearInterval(t); ak.getTracks().forEach(x => x.stop()); const m = (rec.mimeType || 'audio/mp4').split(';')[0]; rec = null; d.classList.remove('cal'); d.textContent = '🎙 Sesli not kaydet';
      const b = new Blob(P, {type: m}), s = await new Promise((c, h) => { const f = new FileReader(); f.onload = () => c(f.result.slice(f.result.indexOf(',') + 1)); f.onerror = h; f.readAsDataURL(b); }); sesYolla({is: 'k-yaz', i: kod(), t: 'ses', k: v.id, m: '', y, ses: s, tur: m}); };
    rec.start(1000);
  }
  let yolda = 0;
  async function sesYolla(o) { de('Sesli not gönderiliyor, sayfayı kapatmayın…'); yolda++; const r = await iste(o); if (!r.hata) { yolda--; K.set(r.o.i, r.o); de('Sesli not kaydedildi ✓'); tazele(); return; } de('Sesli not gönderilemedi. ' + r.hata); const b = dug('Sesi yeniden gönder', () => { b.remove(); yolda--; sesYolla(o); }); durum.after(b); }
  addEventListener('beforeunload', e => { if (yolda || rec) e.preventDefault(); });

  function yon() { if (rec) rec.stop(); if (O) O.kapat(); O = null; acik = null; an = null; de(''); const h = location.hash.slice(1), v = V(h); if (v) video(v); else { h === 'notlar' ? notlar() : h === 'ogrenci' ? ogrenciler() : videolar(); scrollTo(0, 0); if (geldi && Date.now() - sayac > 60000) cek(); } }
  addEventListener('hashchange', yon); yon(); de('Kayıtlar açılıyor…'); cek().then(() => { if (geldi) { de(''); akit(); } });
})();
