/* Kitaptaki metinler (KURAL §5.8): dersin #metin sayfası. Kitap ve ders zaten seçilidir; metin sekmeleriyle başlar.
   kur(kutu, {yol: k1-03, v: sürüm, yer: [metin, cümle], sakla: [metin, cümle] => …, alt: oynatıcının altına konacak html})
   Verisi metin/k1-03.json. Ders yolunun adımı DEĞİLDİR: burada hiçbir ilerleme yazılmaz, yalnız kalınan yer cihazda hatırlanır. */
window.METIN = (() => {
  const KOK = new URL('./', document.currentScript.src).href;
  const svg = y => `<svg viewBox="0 0 24 24" aria-hidden="true">${y}</svg>`, OY = svg('<path d="M8 5.5v13l10.5-6.5z"/>'), DUR = svg('<path d="M8 6v12M16 6v12" stroke-width="4"/>'), GE = svg('<path d="M18 5.5v13L8.5 12zM6 5.5v13" fill="currentColor"/>'), IL = svg('<path d="M6 5.5v13l9.5-6.5zM18 5.5v13" fill="currentColor"/>');
  const KUL = svg('<path d="M4 15v-2a8 8 0 0116 0v2M4 15h3v5H5.5A1.5 1.5 0 014 18.5zM20 15h-3v5h1.5a1.5 1.5 0 001.5-1.5z"/>');
  const rak = s => s.replace(/\d/g, c => '٠١٢٣٤٥٦٧٨٩'[c]), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ses = new Audio(); ses.preload = 'auto';
  let V = null, o = {}, n = 0, C = [], su = -1, caliyor = false, tek = false, ara = 0, istek = 0;
  const ayar = () => AYAR.al(), mod = () => ({gizli: 1, hepsi: 1})[ayar().mtr] ? ayar().mtr : 'okunan', hiz = () => ayar().mhz === .8 ? .8 : 1;
  const calar = b => { caliyor = b; UYE.video(b); };   /* dinlerken geçen süre de oturum süresidir */
  function dur() { clearTimeout(ara); ses.pause(); if (caliyor) calar(false); }
  function kapat() { istek++; dur(); V = null; C = []; su = -1; }
  const sakla = () => { if (o.sakla) o.sakla([n, su]); };
  const secenek = (k, L, sec) => { k.innerHTML = L.map(([d, h]) => `<button data-d="${d}" aria-pressed="${String(d) === String(sec)}">${h}</button>`).join(''); };
  async function kur(k, a) {
    kapat(); o = a; const b = istek;
    k.innerHTML = `<div class="mtn"><div class="mt-sek" role="group" aria-label="Metinler"></div><div class="mt-trk"><b id="mt-trb">Türkçesi</b><div class="mt-sec" role="group" aria-labelledby="mt-trb"></div></div><article class="mt-kut"><p class="mt-bek">Metin geliyor…</p></article><div class="mt-sn"></div>
      <div class="mt-alt${a.alt ? ' mt-yol' : ''}"><div class="mt-ilr"><i></i></div><div class="mt-dug"><span class="mt-say"></span><button data-mt="ge" aria-label="Önceki cümle">${GE}</button><button class="mt-oy" data-mt="oy"></button><button data-mt="il" aria-label="Sonraki cümle">${IL}</button><button class="mt-hz" data-mt="hz"></button></div>${a.alt || ''}</div></div>`;
    k.firstElementChild.onclick = tik; k.firstElementChild.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('mt-cm')) { e.preventDefault(); e.target.click(); } };
    secenek($('.mt-sec'), [['gizli', 'Gizli'], ['okunan', 'Okunan cümle'], ['hepsi', 'Hepsi']], mod()); isaret();
    let r; try { const y = await fetch(`${KOK}${a.yol}.json?v=${a.v}`); if (!y.ok) throw y.status; r = await y.json(); } catch (e) { r = null; }
    if (b !== istek) return; if (!r || !r.length) { $('.mt-kut').innerHTML = '<p class="mt-bek">Metin gelmedi. İnternet bağlantını kontrol et.<br><button data-mt="yn">Yeniden dene</button></p>'; return; }
    V = r; const y = a.yer || [0, -1]; n = V[y[0]] ? y[0] : 0; ciz(y[1]); YER.git(); if (su > 0) requestAnimationFrame(() => { if (b === istek) isaret(true); });
  }
  function ciz(bas = -1) {
    const m = V[n]; dur(); C = m.satir.flatMap(s => s.c); su = C[bas] ? bas : -1; secenek($('.mt-sek'), V.length > 1 ? V.map((q, i) => [i, 'Metin ' + (i + 1)]) : [], n);
    let k = 0, once = ''; const satir = s => { const b = k, ayni = s.kim && s.kim === once; k += s.c.length; once = s.kim;   /* aynı kişi sürdürüyorsa adı yeniden yazılmaz */
      return `<div class="mt-st ar${s.resim ? ' mt-rs' : ''}${ayni ? ' mt-ay' : ''}">${s.kim && !ayni ? `<b class="mt-${s.renk}">${s.kim}:<small lang="tr">${s.kimtr}</small></b>` : ''}${s.resim ? `<img src="${KOK}${s.resim}" alt="">` : ''}<span>${s.c.map((c, j) => `<span class="mt-bi" data-b="${b + j}"><span class="mt-cm" data-i="${b + j}" role="button" tabindex="0">${c.ar}</span><span class="mt-tr" lang="tr">${c.tr}</span></span>`).join(' ')}</span></div>`; };
    const K = $('.mt-kut'); K.className = 'mt-kut' + (m.resim ? ' mt-rl' : '');
    K.innerHTML = (m.resim ? `<figure><img src="${KOK}${m.resim}" alt="Kitabın ${m.sayfa}. sayfasındaki resim" style="--yer:${m.yer}%"></figure>` : '') +
      `<div><div class="mt-etk"><span class="ar" lang="ar">${KUL}اِسْتَمِعْ، وَاقْرَأْ <span>${rak(m.no)}</span></span><span dir="ltr">${m.tur} · s.${m.sayfa}</span></div><p class="mt-ipu"></p><div class="mt-met" lang="ar">${m.satir.map(satir).join('')}</div></div>`;
    $('.mt-sn').innerHTML = V[n + 1] ? '<button class="mt-snr" data-mt="sn">Sonraki metin</button>' : ''; tercume();
  }
  function tercume() { const m = mod(); $$('.mt-sec button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === m)); const k = $('.mt-met'); if (k) { k.className = 'mt-met ' + m; $('.mt-ipu').textContent = m === 'okunan' ? 'Bir cümleye dokun: okunur, Türkçesi altında açılır.' : 'Bir cümleye dokun: okunur.'; } isaret(); }
  function isaret(kay) {
    $$('.mtn .on').forEach(e => e.classList.remove('on')); const c = C[su]; if (c) $$(`.mtn [data-i="${su}"],.mtn [data-b="${su}"]`).forEach(e => e.classList.add('on'));
    $('.mt-ilr i').style.width = C.length ? (su + 1) / C.length * 100 + '%' : 0; $('.mt-say').textContent = C.length ? `${su + 1} / ${C.length}` : '';
    const h = $('.mt-hz'), y = $('.mt-oy'); h.textContent = String(hiz()).replace('.', ',') + '×'; h.setAttribute('aria-label', 'Okuma hızı ' + String(hiz()).replace('.', ',')); y.innerHTML = caliyor ? DUR : OY; y.setAttribute('aria-label', caliyor ? 'Durdur' : 'Oynat');
    if (kay && c) { const r = $(`.mtn [data-b="${su}"]`).getBoundingClientRect(), a = $('.mt-alt').getBoundingClientRect().top; if (r.top < 62 || r.bottom > a - 12) scrollBy({top: r.top - Math.max(74, a * .35), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); }
  }
  function cal(i, yalniz) {
    clearTimeout(ara); su = i; tek = !!yalniz; calar(true); const b = istek; ses.src = KOK + C[i].ses; ses.defaultPlaybackRate = ses.playbackRate = hiz(); sakla(); isaret(true);
    ses.play().catch(e => { if (e.name !== 'AbortError' && b === istek) { calar(false); isaret(); } });
  }
  ses.onended = () => {
    if (!caliyor || !V) return; if (!tek && su + 1 < C.length) { const i = su + 1; ara = setTimeout(() => cal(i), C[i].ara / hiz()); return; }
    calar(false); if (!tek) { su = -1; sakla(); } tek = false; isaret();
  };
  function metin(i, basa) { n = i; ciz(); sakla(); if (basa) { const y = $('.mt-sek').getBoundingClientRect().top; scrollBy(0, y - 62); } }
  function tik(e) {
    const c = e.target.closest('.mt-cm'); if (c) { cal(+c.dataset.i, true); return; }
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset.d, m = b.dataset.mt;
    if (b.parentElement.classList.contains('mt-sec')) { AYAR.koy('mtr', d); tercume(); } else if (m === 'yn') kur($('.mtn').parentElement, o);
    else if (m === 'hz') { AYAR.koy('mhz', hiz() === 1 ? .8 : 1); ses.defaultPlaybackRate = ses.playbackRate = hiz(); isaret(); }
    else if (!V) return; else if (b.parentElement.classList.contains('mt-sek')) metin(+d); else if (m === 'sn') metin(n + 1, true);
    else if (m === 'oy') { if (caliyor) { dur(); isaret(); } else cal(Math.max(0, su)); }
    else if (m === 'ge') cal(Math.max(0, su - 1), !caliyor || tek); else if (m === 'il') cal(Math.min(C.length - 1, su + 1), !caliyor || tek);
  }
  addEventListener('pagehide', () => { if (V) { dur(); isaret(); } });
  return {kur, kapat};
})();
