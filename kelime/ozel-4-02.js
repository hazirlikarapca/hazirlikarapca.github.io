/* 4. kitap 2. dersin kendi dil bilgisi sayfası (eski düzenden aynen). ders.js'ten önce yüklenir. */
window.OZEL = ({G, R, A, $, $$, esc, AR, KIT, KT, arMix, spk, shuffle, shell, optBtns, nxBtn, fb, BS, IPC, done, miss, bump, play, cur, bas, DNO, V, P, yerel, koy}) => {
/* ========== 3. DİL BİLGİSİ */
function dilbilgisi() {
  bas('#ders', DNO, 'Konu', V.ar);
  const S = G.imla;
  $('#ana').innerHTML = `<p class="ac"><span class="sat">Bu derste geçen kurallar, kısaca.</span></p>
  <section class="gk"><h3>${esc(G.baslik)}<span class="ar">${esc(G.ar)}</span></h3>
    <p style="margin:4px 0 0">${KIT('4. kitap s.' + G.s)}</p>
    <div class="kural">${G.kural.map(k => `<p>${arMix(k)}</p>`).join('')}<p>Haber mübtedâya müfred, müsennâ, cemi’ olmada ve müzekker, müennes olmada uyar.</p></div>
    <p style="margin:0">Kitaptaki iki sütunu karşılaştır. Aynı haber, iki ayrı mübtedâ. Cümleye dokun, dinle.</p>
    <div class="ctab"><div class="hd">(أ) zamir + haber</div><div class="hd">(ب) isim + haber</div>
      ${G.cift.map(c => `<button data-say="${esc(c.aau)}">${renkle(c.a)}</button><button data-say="${esc(c.bau)}">${renkle(c.b)}</button>`).join('')}</div>
    <p style="margin:12px 0 0">İ'râbı:</p>
    <div class="irab"><div class="sat">${spk(G.irab.au, 'sm')}<span class="ar">${renkle(G.irab.c)}</span></div>
      ${G.irab.s.map(([a, b], j) => `<div class="sat"><span class="ar ${j ? 'hb' : 'mb'}">${esc(a)}:</span><span class="ar">${esc(b)}</span></div>`).join('')}</div>
    <div class="brow" style="margin-top:14px"><button class="btn pri" data-go="gk">Kısa kontrol (${G.soru.length} soru)${P.best.gk ? ' · ✓' : ''}</button></div>
    <a class="genis" href="../../../konular/munfasil-zamirler/">Munfasıl zamirlerin geniş anlatımı →</a>
  </section>
  <section class="gk"><h3>İmlâ notu: ${esc(S.baslik.replace(/^İmlâ: /, ''))}<span class="ar">${esc(S.ar)}</span></h3>
    <p style="margin:4px 0 0">${KIT('4. kitap s.' + S.s)}</p>
    <div class="kural">${S.kural.map(k => `<p>${arMix(k)}</p>`).join('')}</div>
    <div class="sedde">${S.ornek.map(o => `<button data-say="${esc(o.au)}" dir="rtl" aria-label="${esc(o.a)}">
      <span class="sk"><span class="ar">${esc(o.a)}</span><i>=</i><span class="ar">${esc(o.b)}</span></span>
      <span class="sh"><span class="ar">${esc(o.h[0])}</span><i>=</i><span class="ar">${esc(o.h[1])}</span><small>sâkin</small><i>+</i><span class="ar">${esc(o.h[2])}</span><small>harekeli</small></span></button>`).join('')}</div>
    <p class="sinot">Dokununca kelime okunur.</p>
  </section>`;
}
/* cümlede mübtedâ turuncu, haber mor (ilk kelime mübtedâ, ikinci haber) */
function renkle(c) { const p = c.split(' '); return `<span class="ar"><span class="mb">${esc(p[0])}</span> <span class="hb">${esc(p[1])}</span> ${esc(p.slice(2).join(' '))}</span>`; }
/* kısa kontrol: mübtedânın yerine zamir (s.19) */
const ZS = ['هُوَ', 'هِيَ', 'هُمَا', 'هُمْ', 'هُنَّ'];
function gkList() { return G.soru.map((s, i) => { const n = i < 2 ? 3 : i < 4 ? 4 : 5; return {s, ans: s.z, ops: [s.z, ...shuffle(ZS.filter(z => z !== s.z)).slice(0, n - 1)].map(z => ({id: z, t: z}))}; }); }
R.gk = q => {
  shell(`<p class="ins">Mübtedânın yerine hangi munfasıl zamir gelir?</p><p style="margin:0">${KIT('4. kitap s.19')}</p>
    <p class="snt">${spk(q.s.au, 'sm')} <span class="ar"><span class="mb">${esc(q.s.m)}</span> ${esc(q.s.hb)}</span></p>${optBtns(q.ops)}<div class="fb" id="fb"></div>${nxBtn()}`);
};
function gkCevap(b) {
  const q = cur(), z = b.dataset.o;
  if (z === q.ans) { b.classList.add('good'); $$('#ana .opt').forEach(x => x.disabled = true);
    fb('ok', BS('Doğru!') + `<span>${AR(esc(q.s.m))} ${esc(q.s.g)} içindir.</span><span>Yerine ${AR(esc(q.s.z))} gelir.</span>` + IPC('Zamirle söylenişi', AR(esc(q.s.y)))); done(A().first, q.s.yau, 250);
  } else { miss(); bump(b); b.disabled = true; play(G.zau[z]);
    fb('no', `<span>${AR(esc(z))} ${esc(G.zamir[z])} için gelir.</span>` + (A().tries >= 2 ? IPC('İpucu', `<span>${AR(esc(q.s.m))} ${esc(q.s.g)} kelimedir.</span>`) : '<span>Mübtedâ kaç kişi?</span><span>Müzekker mi, müennes mi?</span><span>Tekrar dene.</span>')); }
}


koy({dilbilgisi, gkList, gkCevap});
};
OZEL.kisa = 'munfasıl zamirin mübtedâ olması · şedde';
