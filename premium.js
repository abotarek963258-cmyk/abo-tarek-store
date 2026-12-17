(() => {
"use strict";
const C = window.CFG, KEY = "at_data_v3", PAGE = document.body.dataset.page;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const url = s => !s ? "" : /^(https?:|data:|\.\/|\/)/.test(s) ? s : "./" + s;
const wa = m => `https://wa.me/${C.CONTACT.whatsapp}` + (m ? "?text=" + encodeURIComponent(m) : "");
const icon = n => (C.CATEGORIES.icons || {})[n] || "🏠";
const LOGO = url(C.URLS.logo);
let S = { ...C.DEFAULT_SETTINGS, address1: C.STORE.address1, address2: C.STORE.address2 }, D = { products: [], sections: [] };
const img = (src, alt) => `<img loading="lazy" crossorigin="anonymous" src="${esc(url(src) || LOGO)}" alt="${esc(alt)}" onerror="if(!this.dataset.r){this.dataset.r=1;this.removeAttribute('crossorigin');this.src=this.src}else{this.onerror=null;this.src='${LOGO}';this.classList.add('ph')}">`;
// Photos with a non-white background (e.g. shot in a room) fill their frame; studio shots on white blend into it.
document.addEventListener("load", e => {
  const i = e.target;
  if (i.tagName !== "IMG" || i.classList.contains("ph") || !i.closest(".ph-box,.cimg,.tile")) return;
  try {
    const c = document.createElement("canvas"); c.width = c.height = 12;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0, 12, 12);
    const white = [[0, 0], [11, 0], [0, 11], [11, 11], [5, 0], [5, 11]].every(([a, b]) => { const d = x.getImageData(a, b, 1, 1).data; return d[3] < 20 || (d[0] > 232 && d[1] > 232 && d[2] > 232); });
    if (!white) i.classList.add("cv");
  } catch (err) {}
}, true);

function chrome() {
  const nav = [["index.html", "الرئيسية", "home"], ["sections.html", "الأقسام", "catalog"], ["about.html", "من نحن"], ["contact.html", "تواصل معنا"]]
    .map(([h, t, p]) => `<a href="${h}"${p === PAGE ? " aria-current=page" : ""}>${t}</a>`).join("");
  $("#hd").className = "hd";
  $("#hd").innerHTML = `<div class="wrap"><a class="brand" href="index.html" aria-label="${esc(S.siteName)}"><img src="${esc(url(S.logoImage) || LOGO)}" alt="${esc(S.siteName)}" onerror="this.onerror=null;this.src='${LOGO}'"></a>
  <nav class="nav" aria-label="القائمة الرئيسية">${nav}</nav>
  <form class="hs" action="sections.html" role="search"><input name="q" type="search" placeholder="ابحث عن منتج" aria-label="بحث"><button aria-label="بحث">🔍</button></form>
  <a class="hwa" href="${wa("السلام عليكم، عايز أستفسر")}" target="_blank" rel="noopener">واتساب</a>
  <button class="mb" aria-label="القائمة" aria-expanded="false">☰</button></div>`;
  $(".mb").onclick = e => { const o = $("#hd").classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", o); };
  const ph = [S.phone1, S.phone2, S.phone3, S.phone4].filter(Boolean);
  $("#ft").className = "ft";
  $("#ft").innerHTML = `<div class="wrap"><div><h3>${esc(S.siteName)}</h3><p>${esc(S.siteTagline)}</p><p>${esc(S.address1)} — ${esc(S.address2)}، ${esc(C.STORE.city)}</p></div>
  <div><h3>تصفح</h3><ul><li><a href="sections.html">كل المنتجات</a></li><li><a href="about.html">من نحن</a></li><li><a href="contact.html">تواصل معنا</a></li><li><a href="privacy.html">الخصوصية</a></li><li><a href="terms.html">الشروط</a></li></ul></div>
  <div><h3>تواصل</h3><ul>${ph.map(p => `<li><a href="tel:${esc(p)}" dir="ltr">${esc(p)}</a></li>`).join("")}
  ${S.facebookUrl ? `<li><a href="${esc(S.facebookUrl)}" rel="noopener" target="_blank">فيسبوك</a></li>` : ""}${S.instagramUrl ? `<li><a href="${esc(S.instagramUrl)}" rel="noopener" target="_blank">إنستجرام</a></li>` : ""}${S.tiktokUrl ? `<li><a href="${esc(S.tiktokUrl)}" rel="noopener" target="_blank">تيك توك</a></li>` : ""}</ul></div></div>
  <p class="copy">© ${new Date().getFullYear()} ${esc(S.siteName)}. كل الحقوق محفوظة.</p>`;
  if (!$(".fw")) document.body.insertAdjacentHTML("beforeend", `<a class="fw" href="${wa("السلام عليكم، عايز أستفسر عن منتج")}" target="_blank" rel="noopener" aria-label="تواصل عبر واتساب">💬</a>`);
}

const card = p => `<a class="card" href="product.html?id=${encodeURIComponent(p.id)}"><div class="ph-box">${img(p.image, p.name)}${p.isOffer ? '<span class="tag">عرض</span>' : ""}</div>
<div class="cb"><small>${esc(p.category)}</small><h3>${esc(p.name)}</h3><span class="more">شوف التفاصيل</span></div></a>`;
const skel = n => Array(n).fill('<div class="sk"></div>').join("");
const head = (t, l) => `<div class="sh"><h2>${t}</h2>${l ? `<a href="${l}">عرض الكل ←</a>` : ""}</div>`;

function home() {
  const P = D.products, Sx = D.sections;
  const feat = P.filter(p => p.showHome), offers = P.filter(p => p.isOffer);
  const list = (feat.length ? feat : P).slice(0, 8);
  const pics = feat.concat(P).filter((p, i, a) => p.image && a.indexOf(p) === i).slice(0, 3);
  const collage = pics.length >= 3
    ? `<div class="col">${pics.map((p, i) => `<a class="tile t${i}" href="product.html?id=${encodeURIComponent(p.id)}" aria-label="${esc(p.name)}">${img(p.image, p.name)}</a>`).join("")}</div>`
    : `<div class="col one">${img(S.heroImage || C.URLS.hero, S.siteName)}</div>`;
  const rep = s => P.find(p => p.category === s.name && p.image);
  $("#app").innerHTML = `
  <section class="hero"><div class="wrap"><div><h1>${esc(S.heroTitle)}</h1><p>${esc(S.heroSubtitle)}</p>
  <div class="cta"><a class="btn btn-gold" href="sections.html">تصفح المنتجات</a><a class="btn btn-line" href="${wa("السلام عليكم، عايز أستفسر")}" target="_blank" rel="noopener">كلمنا على واتساب</a></div></div>${collage}</div></section>
  <div class="strip"><div class="wrap"><span>توصيل لكل ${esc(C.STORE.city)}</span><span>فرعين: ${esc(S.address1)} و${esc(S.address2)}</span><span>اطلب عبر واتساب</span></div></div>
  ${Sx.length ? `<section class="sec"><div class="wrap">${head("الأقسام")}<div class="cats">${Sx.map(s => `<a class="cat" href="sections.html?category=${encodeURIComponent(s.name)}"><div class="cimg">${rep(s) ? img(rep(s).image, s.name) : `<b>${icon(s.name)}</b>`}</div><span>${esc(s.name)}</span><small>${P.filter(p => p.category === s.name).length} منتج</small></a>`).join("")}</div></div></section>` : ""}
  ${offers.length ? `<section class="sec alt"><div class="wrap">${head("العروض")}<div class="grid">${offers.slice(0, 4).map(card).join("")}</div></div></section>` : ""}
  <section class="sec"><div class="wrap">${head(feat.length ? "مختارات من المحل" : "منتجاتنا", "sections.html")}<div class="grid">${list.length ? list.map(card).join("") : '<p class="msg">المنتجات هتظهر هنا قريب.</p>'}</div></div></section>
  <section class="visit"><div class="wrap"><div class="vt"><h2>زورنا في المحل</h2><p>${esc(S.address1)} — ${esc(S.address2)}، ${esc(C.STORE.city)}. تعالى شوف المنتجات بنفسك أو كلمنا قبل ما تيجي.</p>
  <div class="ph-list">${[S.phone1, S.phone2, S.phone3, S.phone4].filter(Boolean).map(p => `<a href="tel:${esc(p)}">${esc(p)}</a>`).join("")}</div>
  <a class="btn btn-wa" href="${wa("السلام عليكم")}" target="_blank" rel="noopener">اطلب عبر واتساب</a></div>${img(C.URLS.storefront, "واجهة المحل")}</div></section>`;
}

function catalog() {
  const q0 = new URLSearchParams(location.search);
  let cat = q0.get("category") || "", q = q0.get("q") || "";
  if (!$("#cx")) $("#app").innerHTML = `<section class="top"><div class="wrap"><h1>المنتجات</h1></div></section><div class="wrap" id="cx"><div class="tools" id="chips"></div><input class="sb" id="q" type="search" placeholder="ابحث باسم المنتج" aria-label="بحث"><div class="grid" id="list"></div></div>`;
  const draw = () => {
    $("#chips").innerHTML = [["", "الكل"], ...D.sections.map(s => [s.name, s.name])].map(([v, t]) => `<button class="chip" data-v="${esc(v)}" aria-pressed="${v === cat}">${esc(t)}</button>`).join("");
    document.querySelectorAll(".chip").forEach(b => b.onclick = () => { cat = b.dataset.v; draw(); });
    const n = q.trim().toLowerCase();
    const r = D.products.filter(p => (!cat || p.category === cat) && (!n || (p.name + " " + p.category + " " + p.description).toLowerCase().includes(n)));
    $("#list").innerHTML = r.length ? r.map(card).join("") : '<p class="msg">مفيش منتجات مطابقة. جرّب كلمة تانية أو قسم تاني، أو كلمنا على واتساب ونساعدك.</p>';
    history.replaceState(null, "", location.pathname + (cat || q ? "?" + new URLSearchParams({ ...(cat && { category: cat }), ...(q && { q }) }) : ""));
  };
  const inp = $("#q"); inp.value = q; inp.oninput = () => { q = inp.value; draw(); }; draw();
}

function product() {
  const id = new URLSearchParams(location.search).get("id") || new URLSearchParams(location.search).get("product");
  const p = D.products.find(x => x.id === id);
  if (!p) { $("#app").innerHTML = `<div class="wrap"><p class="msg">المنتج ده مش موجود أو اتشال. <a href="sections.html" style="color:var(--gold-d)">شوف كل المنتجات</a></p></div>`; return; }
  const ims = (p.images && p.images.length ? p.images : [p.image]).filter(Boolean);
  document.title = `${p.name} | ${S.siteName}`;
  const rel = D.products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
  const msg = `السلام عليكم، عايز أستفسر عن: ${p.name}\n${location.href}`;
  $("#app").innerHTML = `<div class="wrap"><p class="crumb"><a href="index.html">الرئيسية</a> / <a href="sections.html?category=${encodeURIComponent(p.category)}">${esc(p.category)}</a></p>
  <div class="pd"><div><div class="main-img" id="mi">${img(ims[0], p.name)}</div>${ims.length > 1 ? `<div class="th">${ims.map((s, i) => `<button data-i="${i}" aria-label="صورة ${i + 1}"${i ? "" : " aria-current=true"}>${img(s, "")}</button>`).join("")}</div>` : ""}</div>
  <div><small style="color:var(--gold-d);font-weight:600">${esc(p.category)}</small><h1>${esc(p.name)}</h1><p class="desc">${esc(p.description) || "اسألنا عن التفاصيل والمتاح من الألوان والمقاسات."}</p>
  <a class="btn btn-wa" href="${wa(msg)}" target="_blank" rel="noopener">اسأل عن المنتج على واتساب</a></div></div>
  ${rel.length ? `<section class="sec" style="padding-top:1rem">${head("منتجات مشابهة")}<div class="grid">${rel.map(card).join("")}</div></section>` : ""}</div>`;
  document.querySelectorAll(".th button").forEach(b => b.onclick = () => {
    $("#mi").innerHTML = img(ims[b.dataset.i], p.name);
    document.querySelectorAll(".th button").forEach(x => x.removeAttribute("aria-current")); b.setAttribute("aria-current", "true");
  });
}

const render = () => { chrome(); ({ home, catalog, product }[PAGE] || (() => {}))(); };
function boot() {
  chrome();
  if ({ home, catalog, product }[PAGE]) $("#app").innerHTML = `<div class="wrap sec"><div class="grid">${skel(8)}</div></div>`;
  let cached = null; try { cached = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  const apply = d => { D = { products: d.products || [], sections: d.sections || [] }; S = { ...C.DEFAULT_SETTINGS, address1: C.STORE.address1, address2: C.STORE.address2, ...(d.settings || {}) }; render(); };
  if (cached) apply(cached);
  fetch(C.API_URL).then(r => r.json()).then(d => {
    if (!d.ok) throw new Error(d.error);
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
    apply(d);
  }).catch(() => { if (!cached && { home, catalog, product }[PAGE]) $("#app").innerHTML = `<div class="wrap"><p class="msg">تعذّر تحميل المنتجات. اتأكد من الإنترنت وحدّث الصفحة، أو كلمنا على واتساب.</p></div>`; });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
}
boot();
})();
