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


/* ---------- prices ---------- */
const fmt = n => { try { return new Intl.NumberFormat("ar-EG").format(n) + " ج.م"; } catch (e) { return n + " ج.م"; } };
const cur = p => p.isOffer && p.offerPrice != null ? p.offerPrice : p.price != null ? p.price : p.offerPrice != null ? p.offerPrice : null;
const old = p => { const c = cur(p); return p.oldPrice != null && c != null && p.oldPrice > c ? p.oldPrice : null; };
const priceHTML = p => cur(p) == null ? "" : `<div class="price"><b>${fmt(cur(p))}</b>${old(p) ? `<del>${fmt(old(p))}</del>` : ""}</div>`;

/* ---------- cart & favourites (kept in the browser, same keys as the old site) ---------- */
const LS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const CK = C.CACHE.cart, WK = C.CACHE.wishlist, MAXQ = 99;
const clampQ = n => Math.max(1, Math.min(MAXQ, parseInt(n, 10) || 1));
let cart = (LS(CK, []) || []).map(x => ({ id: String(x && x.id), q: clampQ(x && (x.q ?? x.quantity)) })).filter(x => x.id && x.id !== "undefined");
let fav = (LS(WK, []) || []).map(x => String(x && typeof x === "object" ? x.id : x)).filter(x => x && x !== "undefined");
let mode = "";
const find = id => D.products.find(p => p.id === id);
const pl = p => `product.html?id=${encodeURIComponent(p.id)}`;
const count = () => cart.reduce((a, x) => a + x.q, 0);
const total = () => cart.reduce((a, x) => { const p = find(x.id); return a + (p && cur(p) != null ? cur(p) * x.q : 0); }, 0);

function toast(m) {
  let t = $("#ts"); if (!t) { document.body.insertAdjacentHTML("beforeend", '<div id="ts" class="ts" role="status" aria-live="polite"></div>'); t = $("#ts"); }
  t.textContent = m; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), 1800);
}
function sync() {
  put(CK, cart.map(x => ({ id: x.id, quantity: x.q }))); put(WK, fav);
  document.querySelectorAll("[data-fav]").forEach(b => b.setAttribute("aria-pressed", fav.indexOf(b.dataset.fav) !== -1));
  const a = $("#cc"), b = $("#fc");
  if (a) { a.textContent = count(); a.hidden = !count(); }
  if (b) { b.textContent = fav.length; b.hidden = !fav.length; }
  if (mode) drawer();
}
const orderOne = (p, q) => window.open(wa(["مرحبًا أبو طارق 👋", "", "أرغب في طلب:", `المنتج: ${p.name}`, `الكمية: ${q}`, cur(p) != null ? `السعر: ${fmt(cur(p))}` : null, `الرابط: ${location.origin}${location.pathname.replace(/[^/]*$/, "")}${pl(p)}`, "", "من موقع أبو طارق."].filter(x => x !== null).join("\n")), "_blank", "noopener");
function orderCart() {
  const rows = cart.map(x => ({ p: find(x.id), q: x.q })).filter(x => x.p);
  if (!rows.length) { toast("السلة فاضية"); return; }
  const lines = ["مرحبًا أبو طارق 👋", "", "أرغب في طلب المنتجات التالية:", ""];
  rows.forEach((r, i) => lines.push(`${i + 1}. ${r.p.name} × ${r.q}` + (cur(r.p) != null ? ` — ${fmt(cur(r.p))}` : "")));
  if (total() > 0) lines.push("", `الإجمالي التقريبي: ${fmt(total())}`);
  lines.push("", "الطلب من موقع أبو طارق.");
  window.open(wa(lines.join("\n")), "_blank", "noopener");
}
function drawer() {
  let el = $("#dr"); if (!el) { document.body.insertAdjacentHTML("beforeend", '<div id="dr" class="dr" hidden></div>'); el = $("#dr"); }
  document.body.classList.toggle("lock", !!mode); el.hidden = !mode; if (!mode) return;
  const isCart = mode === "cart";
  const rows = (isCart ? cart.map(x => ({ p: find(x.id), q: x.q })) : fav.map(id => ({ p: find(id) }))).filter(x => x.p);
  const row = r => `<div class="dri"><a href="${pl(r.p)}" class="dth">${img(r.p.image, r.p.name)}</a><div class="dif"><a href="${pl(r.p)}">${esc(r.p.name)}</a>${priceHTML(r.p)}
    ${isCart ? `<div class="step sm"><button data-q="${esc(r.p.id)}:-1" aria-label="أقل">−</button><span>${r.q}</span><button data-q="${esc(r.p.id)}:1" aria-label="أكتر">+</button></div>` : `<button class="lk" data-add="${esc(r.p.id)}">أضف للسلة</button>`}</div>
    <button class="x" data-rm="${esc(r.p.id)}" aria-label="حذف">✕</button></div>`;
  const empty = (isCart ? cart : fav).length && !D.products.length ? "جارٍ التحميل..." : isCart ? "السلة فاضية." : "مفيش منتجات في المفضلة لسه.";
  el.innerHTML = `<div class="dv" data-close></div><aside class="dp" role="dialog" aria-modal="true" aria-label="${isCart ? "السلة" : "المفضلة"}">
  <div class="dh"><h2>${isCart ? "سلة المشتريات" : "المفضلة"}</h2><button data-close aria-label="إغلاق">✕</button></div>
  <div class="db">${rows.length ? rows.map(row).join("") : `<p class="msg">${empty}</p>`}</div>
  ${isCart && rows.length ? `<div class="df">${total() > 0 ? `<p class="tot"><span>الإجمالي التقريبي</span><b>${fmt(total())}</b></p>` : ""}<button class="btn btn-wa" data-order="cart">اطلب عبر واتساب</button><button class="lk" data-clear>إفراغ السلة</button></div>` : ""}</aside>`;
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-fav],[data-add],[data-open],[data-q],[data-rm],[data-clear],[data-order],[data-close],[data-pq]");
  if (!t) return;
  const d = t.dataset;
  if (t.hasAttribute("data-fav")) { const i = fav.indexOf(d.fav); i === -1 ? (fav.push(d.fav), toast("اتضاف للمفضلة")) : (fav.splice(i, 1), toast("اتشال من المفضلة")); sync(); }
  else if (t.hasAttribute("data-add")) { const n = t.hasAttribute("data-useqty") ? clampQ($("#qty") && $("#qty").value) : 1; const x = cart.find(c => c.id === d.add); x ? x.q = clampQ(x.q + n) : cart.push({ id: d.add, q: n }); toast("اتضاف للسلة"); sync(); }
  else if (t.hasAttribute("data-open")) { mode = d.open; drawer(); }
  else if (t.hasAttribute("data-close")) { mode = ""; drawer(); }
  else if (t.hasAttribute("data-q")) { const [id, s] = d.q.split(":"); const x = cart.find(c => c.id === id); if (x) { x.q += Number(s); if (x.q < 1) cart = cart.filter(c => c !== x); x && (x.q = clampQ(x.q)); } sync(); }
  else if (t.hasAttribute("data-rm")) { if (mode === "fav") fav = fav.filter(i => i !== d.rm); else cart = cart.filter(c => c.id !== d.rm); sync(); }
  else if (t.hasAttribute("data-clear")) { cart = []; sync(); }
  else if (t.hasAttribute("data-order")) { if (d.order === "cart") orderCart(); else { const p = find(d.order); if (p) orderOne(p, clampQ($("#qty") && $("#qty").value)); } }
  else if (t.hasAttribute("data-pq")) { const q = $("#qty"); if (q) q.value = clampQ((parseInt(q.value, 10) || 1) + Number(d.pq)); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && mode) { mode = ""; drawer(); } });

function chrome() {
  const nav = [["index.html", "الرئيسية", "home"], ["sections.html", "الأقسام", "catalog"], ["about.html", "من نحن"], ["contact.html", "تواصل معنا"]]
    .map(([h, t, p]) => `<a href="${h}"${p === PAGE ? " aria-current=page" : ""}>${t}</a>`).join("");
  $("#hd").className = "hd";
  $("#hd").innerHTML = `<div class="wrap"><a class="brand" href="index.html" aria-label="${esc(S.siteName)}"><img src="${esc(url(S.logoImage) || LOGO)}" alt="${esc(S.siteName)}" onerror="this.onerror=null;this.src='${LOGO}'"></a>
  <nav class="nav" aria-label="القائمة الرئيسية">${nav}</nav>
  <form class="hs" action="sections.html" role="search"><input name="q" type="search" placeholder="ابحث عن منتج" aria-label="بحث"><button aria-label="بحث">🔍</button></form>
  <div class="ibs"><button class="ib" data-open="fav" aria-label="المفضلة"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/></svg><i id="fc" hidden>0</i></button>
  <button class="ib" data-open="cart" aria-label="السلة"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><i id="cc" hidden>0</i></button></div>
  <a class="hwa" href="${wa("السلام عليكم، عايز أستفسر")}" target="_blank" rel="noopener">واتساب</a>
  <button class="mb" aria-label="القائمة" aria-expanded="false">☰</button></div>`;
  $(".mb").onclick = e => { const o = $("#hd").classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", o); };
  const ph = [S.phone1, S.phone2, S.phone3, S.phone4].filter(Boolean);
  $("#ft").className = "ft";
  $("#ft").innerHTML = `<div class="wrap"><div><h3>${esc(S.siteName)}</h3><p>${esc(S.siteTagline)}</p><p>${esc(S.address1)} — ${esc(S.address2)}، ${esc(C.STORE.city)}</p></div>
  <div><h3>تصفح</h3><ul><li><a href="sections.html">كل المنتجات</a></li><li><a href="about.html">من نحن</a></li><li><a href="contact.html">تواصل معنا</a></li><li><a href="privacy.html">الخصوصية</a></li><li><a href="terms.html">الشروط</a></li></ul></div>
  <div><h3>العناوين</h3><ul>${[[S.address1, "https://maps.app.goo.gl/eSGccYFsFV8KmgCF7"], [S.address2, "https://maps.app.goo.gl/UuSj8ifqPBFMFxDY6"]].filter(a => a[0]).map(a => `<li><a href="${a[1]}" target="_blank" rel="noopener">فرع ${esc(a[0])} — افتح الخريطة</a></li>`).join("")}</ul></div>
  <div><h3>تواصل</h3><ul>${ph.map(p => `<li><a href="tel:${esc(p)}" dir="ltr">${esc(p)}</a></li>`).join("")}
  ${S.facebookUrl ? `<li><a href="${esc(S.facebookUrl)}" rel="noopener" target="_blank">فيسبوك</a></li>` : ""}${S.instagramUrl ? `<li><a href="${esc(S.instagramUrl)}" rel="noopener" target="_blank">إنستجرام</a></li>` : ""}${S.tiktokUrl ? `<li><a href="${esc(S.tiktokUrl)}" rel="noopener" target="_blank">تيك توك</a></li>` : ""}</ul></div></div>
  <p class="copy">© ${new Date().getFullYear()} ${esc(S.siteName)}. كل الحقوق محفوظة.</p>`;
  sync();
  if (!$(".fw")) document.body.insertAdjacentHTML("beforeend", `<a class="fw" href="${wa("السلام عليكم، عايز أستفسر عن منتج")}" target="_blank" rel="noopener" aria-label="تواصل عبر واتساب">💬</a>`);
}

const card = p => `<article class="card"><a class="ph-box" href="${pl(p)}" aria-label="${esc(p.name)}">${img(p.image, p.name)}${p.isOffer ? '<span class="tag">عرض</span>' : ""}</a>
<button class="fav" data-fav="${esc(p.id)}" aria-pressed="${fav.indexOf(p.id) !== -1}" aria-label="المفضلة">♥</button>
<a class="cb" href="${pl(p)}"><small>${esc(p.category)}</small><h3>${esc(p.name)}</h3>${priceHTML(p)}</a>
<button class="add" data-add="${esc(p.id)}">أضف للسلة</button></article>`;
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
  if (!p) { $("#app").innerHTML = `<div class="wrap"><p class="msg">المنتج ده مش موجود أو اتشال. <a href="sections.html" style="color:var(--f)">شوف كل المنتجات</a></p></div>`; return; }
  const ims = (p.images && p.images.length ? p.images : [p.image]).filter(Boolean);
  document.title = `${p.name} | ${S.siteName}`;
  const rel = D.products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
  $("#app").innerHTML = `<div class="wrap"><p class="crumb"><a href="index.html">الرئيسية</a> / <a href="sections.html?category=${encodeURIComponent(p.category)}">${esc(p.category)}</a></p>
  <div class="pd"><div><div class="main-img" id="mi">${img(ims[0], p.name)}</div>${ims.length > 1 ? `<div class="th">${ims.map((s, i) => `<button data-i="${i}" aria-label="صورة ${i + 1}"${i ? "" : " aria-current=true"}>${img(s, "")}</button>`).join("")}</div>` : ""}</div>
  <div><small style="color:var(--f);font-weight:600">${esc(p.category)}</small><h1>${esc(p.name)}</h1><p class="desc">${esc(p.description) || "اسألنا عن التفاصيل والمتاح من الألوان والمقاسات."}</p>`
  + `${priceHTML(p) ? priceHTML(p).replace('class="price"', 'class="price big"') : ""}
  <div class="buy"><div class="step"><button data-pq="-1" aria-label="أقل">−</button><input id="qty" type="number" min="1" max="99" value="1" inputmode="numeric" aria-label="الكمية"><button data-pq="1" aria-label="أكتر">+</button></div>
  <button class="btn btn-wa" data-order="${esc(p.id)}">اطلب عبر واتساب</button>
  <button class="btn btn-line" data-add="${esc(p.id)}" data-useqty>أضف للسلة</button>
  <button class="fav inl" data-fav="${esc(p.id)}" aria-pressed="${fav.indexOf(p.id) !== -1}" aria-label="المفضلة">♥</button></div></div></div>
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
  const apply = d => { D = { products: d.products || [], sections: d.sections || [] }; S = { ...C.DEFAULT_SETTINGS, address1: C.STORE.address1, address2: C.STORE.address2, ...(d.settings || {}) }; render(); sync(); };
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
