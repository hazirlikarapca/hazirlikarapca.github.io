/* Konu anlatımı motoru: sahne verisini (JSON) kareli kâğıda çizer, sesle birlikte oynatır.
   Metinler DOM'a yalnız textContent ile girer. İşaretleme: [h|yazı] renk, [f_|yazı] renk + alt çizgi, [h#kimlik|yazı] ışık için kimlik. */
(function () {
"use strict";
const NS = "http://www.w3.org/2000/svg", W = 1920, H = 1080;
const RENK = { n: "#23324a", h: "#7048e8", f: "#1a73e8", i: "#e8590c", y: "#2f9e44", p: "#d6336c", t: "#0c8599", g: "#6b7890", s: "#b8860b" };
const KIT = { 1: "#2f9e44", 2: "#1a73e8", 3: "#e8590c", 4: "#7048e8", 5: "#0c8599" };
const CSS = `
.ka-cer{position:relative;overflow:hidden;aspect-ratio:16/9;width:100%;background:#fdfdfa;color:#23324a}
.ka-st{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;overflow:hidden;direction:ltr;text-align:left;
 background-color:#fdfdfa;background-image:linear-gradient(#e4ecf6 2px,transparent 2px),linear-gradient(90deg,#e4ecf6 2px,transparent 2px);background-size:36px 36px;color:#23324a}
.ka-st::before{content:"";position:absolute;left:120px;top:0;bottom:0;width:3px;background:#f3b7b7}
.ka-st *,.ka-alt *{box-sizing:border-box;min-width:0}
.ka-st .ar,.ka-alt .ar{font-family:"Noto Naskh Arabic",serif;direction:rtl;unicode-bidi:isolate;white-space:nowrap}
.ka-st .cv{font-family:Caveat,cursive;font-weight:700;line-height:1.08}
.ka-st .cv .ar{font-weight:700;font-size:.92em}
.ka-e{position:absolute;white-space:nowrap;border-radius:16px}
.ka-e.ar{line-height:1.62;font-weight:500}
.ka-e.kut{border:4px solid currentColor;border-radius:14px 8px 16px 9px;padding:2px 20px 6px;background:#fdfdfad9}
.ka-e.kit{font:800 28px Nunito,sans-serif;color:#fff;padding:5px 18px 7px;border-radius:12px 6px 14px 7px}
.ka-e.g{opacity:0;scale:.6;translate:0 30px;transition:opacity .35s,scale .6s cubic-bezier(.34,1.56,.64,1),translate .6s cubic-bezier(.34,1.56,.64,1),background .3s,box-shadow .3s}
.ka-e.g.on{opacity:1;scale:1;translate:0 0}
.ka-pg{position:absolute;inset:0;transition:transform .6s ease,opacity .45s}
.ka-pg:not(.on){transform:translateX(-6%);opacity:0;pointer-events:none}
.ka-st svg.k{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:visible;pointer-events:none}
.ka-st svg.k path{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;opacity:0;transition:stroke-dashoffset .8s ease-in-out,stroke-width .3s,opacity .1s}
.ka-st svg.k path.on{stroke-dashoffset:0;opacity:1}
.ka-hiz *{transition:none!important}
.ka-e.isik{background:rgba(242,201,76,.5);box-shadow:0 0 0 10px rgba(242,201,76,.5)}
.ka-e span.isik{background:rgba(242,201,76,.65);border-radius:8px;box-shadow:0 0 0 5px rgba(242,201,76,.65)}
.ka-st path.isik{stroke-width:9!important;filter:drop-shadow(0 0 5px #f2c94c) drop-shadow(0 0 5px #f2c94c)}
.ka-cap{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);background:rgba(255,255,255,.95);border:3px solid #23324a;
 border-radius:18px 10px 20px 12px;padding:8px 34px 10px;font:600 42px/1.35 Nunito,sans-serif;max-width:1720px;text-align:center;width:max-content}
.ka-cap:empty{display:none}
.ka-cap .ar{font-size:50px;line-height:1.1;display:inline-block;vertical-align:-6px}
.ka-cap.arc .ar{font-size:60px;line-height:1.35;white-space:normal}
.ka-perde{position:absolute;inset:0;display:grid;place-items:center;background:#fdfdfad0;z-index:5;cursor:pointer;border:0;width:100%;padding:0;color:#23324a}
.ka-perde b{font:700 clamp(22px,4vw,54px) Caveat,cursive;border:3px solid #23324a;border-radius:22px 12px 26px 14px;padding:.25em 1em .35em;background:#fff}
.ka-alt{display:none;min-height:4.6em;padding:10px 12px;text-align:center;font:600 17px/1.5 Nunito,sans-serif}
.ka-alt .ar{font-size:23px;line-height:1.7;white-space:normal;display:inline-block}
@media(max-width:700px) and (orientation:portrait){.ka-alt{display:block}.ka-cap{display:none}}
@media(prefers-reduced-motion:reduce){.ka-st *{transition:none!important}}
`;
let cssVar = false;
const AR_RE = /([؀-ۿ][؀-ۿـ\s]*[؀-ۿـ])|([؀-ۿ])/g;

// ---- elle çizilmiş şekiller (tohumlu: her açılışta aynı çizim)
let tohum = 7; const r = () => (tohum = (tohum * 9301 + 49297) % 233280) / 233280 - .5;
const n1 = x => x.toFixed(1);
const SEKIL = {
  elips(cx, cy, rx, ry, tur = 1.08) {
    const n = 44, a0 = -2.2; let d = "";
    for (let i = 0; i <= n * tur; i++) { const a = a0 + i / n * 2 * Math.PI, j = 1 + r() * .03 + (i / n) * .045; d += (i ? "L" : "M") + n1(cx + Math.cos(a) * rx * j) + " " + n1(cy + Math.sin(a) * ry * j); }
    return d;
  },
  ok(x1, y1, x2, y2) {
    const mx = (x1 + x2) / 2 + r() * 6, my = (y1 + y2) / 2 + r() * 6, an = Math.atan2(y2 - y1, x2 - x1), u = 26;
    return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2} M${x2 - u * Math.cos(an - .45)} ${y2 - u * Math.sin(an - .45)} L${x2} ${y2} L${x2 - u * Math.cos(an + .45)} ${y2 - u * Math.sin(an + .45)}`;
  },
  kavis(x1, y1, x2, y2, h) {
    const an = Math.atan2(y2 - (y1 - h), x2 - (x1 + x2) / 2), u = 24;
    return `M${x1} ${y1} C${x1} ${y1 - h} ${x2} ${y2 - h} ${x2} ${y2} M${x2 - u * Math.cos(an - .5)} ${y2 - u * Math.sin(an - .5)} L${x2} ${y2} L${x2 - u * Math.cos(an + .5)} ${y2 - u * Math.sin(an + .5)}`;
  },
  cizgi(x1, y1, x2, y2) { return `M${x1} ${y1} Q${(x1 + x2) / 2 + r() * 8} ${(y1 + y2) / 2 + r() * 8} ${x2} ${y2}`; },
  carpi(cx, cy, u) { return `M${cx - u} ${cy - u} L${cx + u} ${cy + u} M${cx + u} ${cy - u} L${cx - u} ${cy + u}`; },
  // çöp adam: tur "e" (müzekker) / "k" (müennes, örtülü); poz: "" | "ben" (kendini gösterir) | "sag" | "sol" (o yönü gösterir)
  kisi(cx, cy, b, tur, poz) {
    const k = b / 200, X = v => n1(cx + v * k), Y = v => n1(cy + v * k); let d = "";
    d += `M${X(28)} ${Y(-70)} A${n1(28 * k)} ${n1(28 * k)} 0 1 1 ${X(-28)} ${Y(-70)} A${n1(28 * k)} ${n1(28 * k)} 0 1 1 ${X(28)} ${Y(-70)} `;
    d += `M${X(-10)} ${Y(-74)} l${n1(1)} 0 M${X(10)} ${Y(-74)} l${n1(1)} 0 M${X(-10)} ${Y(-60)} Q${X(0)} ${Y(-52)} ${X(10)} ${Y(-60)} `;
    if (tur === "k") d += `M${X(-26)} ${Y(-44)} Q${X(-44)} ${Y(-112)} ${X(0)} ${Y(-112)} Q${X(44)} ${Y(-112)} ${X(26)} ${Y(-44)} L${X(48)} ${Y(66)} L${X(-48)} ${Y(66)} Z M${X(-16)} ${Y(66)} L${X(-16)} ${Y(96)} M${X(16)} ${Y(66)} L${X(16)} ${Y(96)} `;
    else d += `M${X(0)} ${Y(-42)} L${X(0)} ${Y(34)} M${X(0)} ${Y(34)} L${X(-26)} ${Y(96)} M${X(0)} ${Y(34)} L${X(26)} ${Y(96)} `;
    const s = tur === "k" ? 24 : 0;
    d += poz === "sag" ? `M${X(s)} ${Y(-20)} L${X(78)} ${Y(-26)} M${X(-s)} ${Y(-20)} L${X(-46)} ${Y(24)}`
      : poz === "sol" ? `M${X(-s)} ${Y(-20)} L${X(-78)} ${Y(-26)} M${X(s)} ${Y(-20)} L${X(46)} ${Y(24)}`
      : poz === "ben" ? `M${X(-s)} ${Y(-20)} L${X(-46)} ${Y(24)} M${X(s)} ${Y(-20)} L${X(46)} ${Y(12)} L${X(8)} ${Y(2)}`
      : `M${X(-s)} ${Y(-20)} L${X(-46)} ${Y(24)} M${X(s)} ${Y(-20)} L${X(46)} ${Y(24)}`;
    return d;
  },
};

function arapcaEkle(kok, metin) {           // Türkçe metnin içindeki Arapça ayrı <span dir=rtl>
  let son = 0, m; AR_RE.lastIndex = 0;
  while ((m = AR_RE.exec(metin))) {
    if (m.index > son) kok.append(metin.slice(son, m.index));
    const s = document.createElement("span"); s.className = "ar"; s.textContent = m[0]; kok.append(s); son = m.index + m[0].length;
  }
  if (son < metin.length) kok.append(metin.slice(son));
}
function isle(kok, metin, ar, kayit) {
  const re = /\[([a-z])(_?)(?:#([\w]+))?\|([^\]]*)\]/g;
  metin.split("\n").forEach((sat, si) => {
    if (si) kok.append(document.createElement("br"));
    let son = 0, m; re.lastIndex = 0;
    const duz = t => ar ? kok.append(t) : arapcaEkle(kok, t);
    while ((m = re.exec(sat))) {
      if (m.index > son) duz(sat.slice(son, m.index));
      const s = document.createElement("span"); s.style.color = RENK[m[1]];
      if (m[2]) { s.style.textDecoration = "underline"; s.style.textDecorationThickness = "4px"; s.style.textUnderlineOffset = "14px"; }
      if (ar) s.textContent = m[4]; else arapcaEkle(s, m[4]);
      if (m[3]) kayit(m[3], s);
      kok.append(s); son = m.index + m[0].length;
    }
    if (son < sat.length) duz(sat.slice(son));
  });
}

/* mp3'ün süresi: çerçeveler sayılır (dosyalar değişken hızlı, boyuttan hesaplanmaz) */
function sesSure(b64) {
  if (!b64) return 0;
  const b = atob(b64), n = b.length, c = i => b.charCodeAt(i), BR1 = [0,32,40,48,56,64,80,96,112,128,160,192,224,256,320], BR2 = [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160], HZ = [44100, 48000, 32000];
  let i = 0, t = 0; if (b.slice(0, 3) === "ID3") i = 10 + (c(6) << 21 | c(7) << 14 | c(8) << 7 | c(9));
  /* ilk çerçeve bilgi çerçevesiyse (Xing/Info) sayılmaz; baştaki ve sondaki boşluk (LAME) düşülür */
  const x = b.slice(i, i + 60).search(/Xing|Info/); let ilk = x >= 0, bos = 0;
  if (ilk) { const q = i + x + 8, f = c(i + x + 7), l = q + (f & 1 ? 4 : 0) + (f & 2 ? 4 : 0) + (f & 4 ? 100 : 0) + (f & 8 ? 4 : 0); if (/^La/i.test(b.slice(l, l + 2))) bos = (c(l + 21) << 4 | c(l + 22) >> 4) + ((c(l + 22) & 15) << 8 | c(l + 23)); }
  while (i + 4 < n) {
    if (c(i) !== 255 || (c(i + 1) & 224) !== 224) { i++; continue; }
    const v = c(i + 1) >> 3 & 3, br = c(i + 2) >> 4, h = c(i + 2) >> 2 & 3; if (v === 1 || !br || br === 15 || h === 3) { i++; continue; }
    const hz = HZ[h] / (v === 3 ? 1 : v === 2 ? 2 : 4), or = v === 3 ? 1152 : 576;
    if (ilk) { ilk = false; t -= bos / hz; } else t += or / hz; i += Math.floor(or / 8 * (v === 3 ? BR1 : BR2)[br] * 1000 / hz) + (c(i + 2) >> 1 & 1);
  }
  return Math.max(0, t);
}
window.KonuOynatici = function (yer, konu, secenek = {}) {
  if (!cssVar) { const s = document.createElement("style"); s.textContent = CSS; document.head.append(s); cssVar = true; }
  tohum = 7;
  const el = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
  const cer = el("div", "ka-cer"), st = el("div", "ka-st"), cap = el("div", "ka-cap"), alt = el("div", "ka-alt"), perde = el("button", "ka-perde");
  perde.type = "button"; perde.append(Object.assign(el("b"), { textContent: "▶ Anlatımı başlat" }));
  st.append(cap); cer.append(st, perde); yer.append(cer, alt);
  const ID = {}, SAYFA = {};
  const kayit = (id, e) => { if (ID[id]) console.error("aynı kimlik iki kez:", id); (ID[id] = ID[id] || []).push(e); e.dataset.kid = id; };
  konu.sayfalar.forEach(pg => {
    const d = el("div", "ka-pg"), s = document.createElementNS(NS, "svg"); s.setAttribute("class", "k"); d.append(s); st.insertBefore(d, cap); SAYFA[pg.id] = d; d.dataset.sid = pg.id;
    pg.ogeler.forEach(o => {
      if (o.sekil) {
        const p = document.createElementNS(NS, "path"); p.setAttribute("d", SEKIL[o.sekil](...o.a)); p.setAttribute("pathLength", "1");
        p.setAttribute("stroke", RENK[o.renk || "n"]); p.setAttribute("stroke-width", o.w || 5); s.append(p); kayit(o.id, p); return;
      }
      const e = el("div", `ka-e g ${o.tur}${o.kut ? " kut" : ""}`);
      const ax = o.an === "r" ? "-100%" : o.an === "l" ? "0" : "-50%";
      e.style.cssText = `left:${o.x}px;top:${o.y}px;transform:translate(${ax},-50%);text-align:${o.an === "r" ? "right" : o.an === "l" ? "left" : "center"}`;
      if (o.tur === "kit") e.style.background = KIT[o.k]; else { e.style.color = RENK[o.renk || "n"]; e.style.fontSize = o.fs + "px"; }
      if (o.kalin) e.style.fontWeight = 700;
      if (o.minw) e.style.minWidth = o.minw + "px";
      if (o.don) e.style.rotate = o.don + "deg";
      if (o.maxw) e.dataset.maxw = o.maxw;
      isle(e, o.m, o.tur === "ar", kayit); d.append(e); kayit(o.id, e);
    });
  });
  const sigdir = () => st.querySelectorAll(".ka-e[data-maxw]").forEach(e => { let f = parseFloat(e.style.fontSize), n = 0; while (e.offsetWidth > +e.dataset.maxw && f > 24 && n++ < 60) e.style.fontSize = (f -= 1.5) + "px"; });
  const hazir = Promise.race([Promise.all(["700 50px Caveat", "600 40px Nunito", "800 28px Nunito", '500 40px "Noto Naskh Arabic"', '700 40px "Noto Naskh Arabic"'].map(f => document.fonts.load(f, "aşتُ"))), new Promise(c => setTimeout(c, 6000))]).then(sigdir, sigdir);
  const GRUP = konu.gruplar || {};
  const ac = i => GRUP[i] ? GRUP[i].flatMap(ac) : [i];
  const coz = x => (x || []).flatMap(ac).flatMap(i => { if (!ID[i]) { console.error("yok:", i); return []; } return ID[i]; });
  konu.adimlar.forEach(a => a.p.forEach(p => { coz(p.on); coz(p.off); coz(p.isik); if (p.sayfa && !SAYFA[p.sayfa]) console.error("sayfa yok:", p.sayfa); }));

  const olc = () => { st.style.transform = `scale(${cer.clientWidth / W})`; altBoy(); };
  /* alt yazının yeri en uzun yazıya göre baştan ayrılır: yazı değişince sayfa oynamaz */
  let altEn = 0;
  function altBoy(zorla) {
    const en = alt.clientWidth; if (!en || en === altEn && !zorla) return; altEn = en;
    const o = alt.cloneNode(false); o.style.cssText = `position:absolute;visibility:hidden;min-height:0;width:${en}px`; alt.after(o); let b = 0;
    konu.adimlar.forEach(a => a.p.forEach(p => { yazi(o, p); b = Math.max(b, o.offsetHeight); })); o.remove(); alt.style.minHeight = b + "px";
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => altBoy(true));
  const ro = new ResizeObserver(olc); ro.observe(cer); olc();
  function yazi(k, p) { const t = p.cap || p.alt; k.textContent = ""; if (p.t === "ar" && !p.cap) { const s = el("span", "ar"); s.textContent = t; k.append(s); } else arapcaEkle(k, t); }
  function altyazi(p) {
    const tam = p.t === "ar" && !p.cap;
    yazi(cap, p); yazi(alt, p);
    cap.classList.toggle("arc", tam);
  }
  const A = konu.adimlar, ses = new Audio(), url = {};
  ses.preload = "auto";
  const sesUrl = k => { if (url[k]) return url[k]; const v = konu.sesler[k]; if (!v) return ""; const b = atob(v), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return (url[k] = URL.createObjectURL(new Blob([u], { type: "audio/mpeg" }))); };
  let adim = 0, parca = 0, oynuyor = false, bekle = null, ofs = 0, oran = 1;   /* oran: oynatma hızı; ofs: parçanın içinde başlanacak saniye */
  /* zaman çizgisi: her parçanın başlangıcı ve süresi (ses + ara) */
  const araSn = p => (p.ara || (p.cap ? 120 : p.t === "ar" ? 550 : 400)) / 1000;
  const Z = []; let TOPLAM = 0; A.forEach((a, i) => a.p.forEach((p, j) => { const s = sesSure(konu.sesler[p.f]), u = s + araSn(p); Z.push({ i, j, b: TOPLAM, s, u }); TOPLAM += u; }));
  const simdi = () => { if (adim >= A.length) return TOPLAM; const z = Z.find(x => x.i === adim && x.j === parca); return z.b + (ses.getAttribute("src") && ses.currentTime > 0 ? Math.min(ses.currentTime, z.s) : ofs); };
  const bildir = () => secenek.durum && secenek.durum({ adim, parca, oynuyor, ad: (A[adim] || A[A.length - 1]).ad, bitti: adim >= A.length });
  const sondur = () => st.querySelectorAll(".isik").forEach(e => e.classList.remove("isik"));
  function uygula(p, hizli) {
    sondur();
    if (p.sayfa) { Object.values(SAYFA).forEach(d => d.classList.remove("on")); SAYFA[p.sayfa].querySelectorAll(".on").forEach(e => e.classList.remove("on")); SAYFA[p.sayfa].classList.add("on"); }
    coz(p.off).forEach(e => e.classList.remove("on")); coz(p.on).forEach(e => e.classList.add("on"));
    if (!hizli) coz(p.isik).forEach(e => e.classList.add("isik"));
  }
  function git(k, pk = 0, of = 0) {
    clearTimeout(bekle); ses.onended = ses.onerror = null; ses.pause(); ofs = of; st.classList.add("ka-hiz");
    st.querySelectorAll(".on,.isik").forEach(e => e.classList.remove("on", "isik"));
    for (let i = 0; i <= k && i < A.length; i++) A[i].p.forEach((p, j) => { if (i < k || j < pk) uygula(p, true); });
    if (k === 0 && pk === 0) SAYFA[konu.sayfalar[0].id].classList.add("on");
    void st.offsetWidth; st.classList.remove("ka-hiz"); adim = k; parca = pk; cap.textContent = alt.textContent = ""; ses.removeAttribute("src"); bildir(); if (oynuyor) calis();
  }
  function calis() {
    if (!oynuyor) return;
    if (adim >= A.length) { oynuyor = false; bildir(); return; }
    const p = A[adim].p[parca]; uygula(p); altyazi(p); bildir();
    const sonra = () => { ses.onended = ses.onerror = null; bekle = setTimeout(() => { parca++; if (parca >= A[adim].p.length) { adim++; parca = 0; } calis(); }, araSn(p) * 1000 / oran); };
    ses.onended = sonra; ses.onerror = sonra; ses.src = sesUrl(p.f); ses.defaultPlaybackRate = ses.playbackRate = oran;
    if (ofs > .15) { const of = ofs, src = ses.src; const kur = () => { if (ses.src === src) ses.currentTime = of; }; ses.addEventListener("loadedmetadata", kur, { once: true }); } ofs = 0;
    ses.play().catch(e => { if (e.name === "NotAllowedError") { oynuyor = false; bildir(); } });
  }
  function oynat() {
    perde.style.display = "none";
    if (adim >= A.length) { oynuyor = false; git(0); }
    oynuyor = !oynuyor; bildir();
    if (oynuyor) { if (ses.getAttribute("src") && !ses.ended && ses.currentTime > 0) ses.play(); else calis(); } else { ses.pause(); clearTimeout(bekle); }
  }
  /* saniyeye git: o anın tahtası çizilir; oynuyorsa oradan sürer */
  function gitSn(sn) {
    sn = Math.max(0, Math.min(TOPLAM - .05, sn)); perde.style.display = "none";
    const z = Z.filter(x => x.b <= sn).pop(), of = Math.min(sn - z.b, Math.max(0, z.s - .05)); git(z.i, z.j, of);
    if (!oynuyor) { const p = A[z.i].p[z.j]; uygula(p, true); altyazi(p); }
  }
  perde.onclick = oynat; cer.addEventListener("click", e => { if (e.target.closest(".ka-perde")) return; oynat(); });
  SAYFA[konu.sayfalar[0].id].classList.add("on"); bildir();
  return {
    hiz(r) { oran = r; ses.defaultPlaybackRate = ses.playbackRate = r; },
    oynat, hazir, sure: TOPLAM, simdi, gitSn, bolumler: A.map((a, i) => Z.find(z => z.i === i).b), durdur() { if (oynuyor) oynat(); },
    git(k) { perde.style.display = "none"; oynuyor = true; git(k); },
    geri() { perde.style.display = "none"; git(Math.max(0, adim - (parca > 1 ? 0 : 1))); },
    ileri() { perde.style.display = "none"; git(Math.min(A.length - 1, adim + 1)); },
    kapat() { clearTimeout(bekle); oynuyor = false; ses.pause(); ses.removeAttribute("src"); ro.disconnect(); Object.values(url).forEach(u => URL.revokeObjectURL(u)); yer.textContent = ""; },
    // denetim için: adım k'nin sonundaki tahta, sessiz
    kare(k, j) { perde.style.display = "none"; oynuyor = false; git(k, 0); st.classList.add("ka-hiz"); for (let i = 0; i <= j; i++) { uygula(A[k].p[i]); altyazi(A[k].p[i]); } },
  };
};
})();
