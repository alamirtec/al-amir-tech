const PLATFORMS = ["الكل", "PS5", "PS4", "PS3", "PC"];
const SHOP_TABS = [["all", "الكل"], ["device", "الأجهزة"], ["accessory", "الإكسسوارات"]];
const COMP_TABS = [["all", "الكل"], ["laptop", "اللابتوبات"], ["storage", "الهاردات والتخزين"], ["pcacc", "ملحقات اللابتوب والكمبيوتر"]];
const COMP_TYPES = ["laptop", "storage", "pcacc"];
const state = { platform: "الكل", q: "", sort: "new", shop: "all", comp: "all", hero: 0 };
const $ = (id) => document.getElementById(id);
const money = (n) => SETTINGS.currency + n;
const wa = (text) => `https://wa.me/${SETTINGS.whatsapp}?text=${encodeURIComponent(text)}`;
const find = (id) => ALL.find((x) => x.id === id);

/* ---------- السلة (تُحفظ في المتصفح) ---------- */
let cart = {};
try { cart = JSON.parse(localStorage.getItem("alamir-cart") || "{}"); } catch (e) { cart = {}; }
Object.keys(cart).forEach((id) => { if (!find(id)) delete cart[id]; });
function saveCart() {
  try { localStorage.setItem("alamir-cart", JSON.stringify(cart)); } catch (e) {}
  $("count").textContent = Object.values(cart).reduce((a, b) => a + b, 0);
}
function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1800);
}
function sorted(list) {
  const l = [...list];
  if (state.sort === "low") l.sort((a, b) => a.price - b.price);
  if (state.sort === "high") l.sort((a, b) => b.price - a.price);
  if (state.sort === "az") l.sort((a, b) => a.title.localeCompare(b.title));
  return l;
}
const sortSelect = () => `<select id="sort" aria-label="الترتيب">${[["new", "الأحدث"], ["low", "السعر: الأقل أولاً"], ["high", "السعر: الأعلى أولاً"], ["az", "الاسم"]]
  .map(([v, t]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${t}</option>`).join("")}</select>`;

/* ---------- مكوّنات ---------- */
function cover(g, cls = "") {
  const img = g.img ? `;--img:url('${String(g.img).replace(/['"()\\]/g, "")}')` : "";
  return `<div class="cover ${cls}${g.img ? " hasimg" : ""}" style="--h:${g.hue}${img}"><span class="plat" dir="ltr">${g.platform}</span>
    <span class="name"${/[a-z]/i.test(g.title) ? ' dir="ltr"' : ""}>${g.title}</span></div>`;
}
function card(g) {
  const sub = g.specs ? g.specs.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 2).join(" · ") : g.genre;
  return `<article class="card">
    <a class="cardlink" href="#/item/${g.id}" tabindex="-1" aria-hidden="true">${cover(g)}</a>
    <div class="cbody"><a class="ctitle" href="#/item/${g.id}"${/[a-z]/i.test(g.title) ? ' dir="ltr"' : ""}>${g.title}</a>
      <span class="genre">${sub}</span>
      <div class="row"><strong class="price">${money(g.price)}</strong>
        <button class="addc" data-add="${g.id}" aria-label="أضف ${g.title} إلى السلة">+</button></div></div></article>`;
}

/* ---------- الصفحات ---------- */
function home() {
  const q = state.q.toLowerCase(), filtered = !!q || state.platform !== "الكل";
  const feat = GAMES.filter((g) => g.featured), F = (feat.length ? feat : GAMES).slice(0, 5);
  let banner = "";
  if (F.length && !q) {
    state.hero = ((state.hero % F.length) + F.length) % F.length;
    const h = F[state.hero];
    banner = `<section class="banner" style="--h:${h.hue}"><div class="btxt"><span class="tag" dir="ltr">${h.platform}</span>
      <h1${/[a-z]/i.test(h.title) ? ' dir="ltr"' : ""}>${h.title}</h1><p>${h.desc}</p><div class="bprice">${money(h.price)}</div>
      <div class="actions"><button class="buy lg" data-add="${h.id}">أضف إلى السلة</button><a class="ghost lg" href="#/item/${h.id}">التفاصيل</a></div></div>
      <a class="bart" href="#/item/${h.id}" tabindex="-1" aria-hidden="true">${cover(h)}</a>
      ${F.length > 1 ? `<div class="bnav"><button data-hero="-1" aria-label="السابق">›</button>
        ${F.map((_, i) => `<button class="dot${i === state.hero ? " on" : ""}" data-heroi="${i}" aria-label="العرض ${i + 1}"></button>`).join("")}
        <button data-hero="1" aria-label="التالي">‹</button></div>` : ""}</section>`;
  }
  const pills = PLATFORMS.map((p) => {
    const n = p === "الكل" ? GAMES.length : GAMES.filter((g) => g.platform === p).length;
    return `<button class="pill${p === state.platform ? " on" : ""}" data-p="${p}"><span dir="ltr">${p}</span><small>${n}</small></button>`;
  }).join("");
  let body;
  if (filtered) {
    const list = sorted(GAMES.filter((g) => (state.platform === "الكل" || g.platform === state.platform) && g.title.toLowerCase().includes(q)));
    body = `<div class="bar"><h2>${q ? "نتائج البحث" : "ألعاب <bdi>" + state.platform + "</bdi>"}</h2>${sortSelect()}</div>
      <div class="grid">${list.map(card).join("")}</div>${list.length ? "" : '<p class="empty">لا توجد نتائج. جرّب اسماً آخر أو منصّة أخرى.</p>'}`;
  } else {
    body = PLATFORMS.slice(1).map((p) => {
      const l = GAMES.filter((g) => g.platform === p); if (!l.length) return "";
      return `<section><div class="bar"><h2>ألعاب <bdi>${p}</bdi></h2><button class="more" data-p="${p}">عرض الكل ‹</button></div>
        <div class="rail">${l.map(card).join("")}</div></section>`;
    }).join("") + `<section class="promo"><div><h2>أجهزة وإكسسوارات ولابتوبات وهاردات</h2><p>أجهزة PlayStation وملحقاتها، واللابتوبات والهاردات وملحقاتها.</p></div>
      <div class="actions"><a class="buy lg" href="#/shop">الأجهزة والإكسسوارات</a><a class="ghost lg" href="#/computers">اللابتوبات والهاردات</a></div></section>`;
  }
  return `<div class="wrap">${banner}<div class="pills" role="tablist" aria-label="المنصّة">${pills}</div>${body}</div>`;
}
function shop() {
  const tabs = SHOP_TABS.map(([k, t]) => `<button class="chip${state.shop === k ? " on" : ""}" data-shop="${k}">${t}</button>`).join("");
  const list = sorted(ITEMS.filter((g) => (state.shop === "all" || g.type === state.shop) && g.title.toLowerCase().includes(state.q.toLowerCase())));
  return `<section class="hero slim"><h1>أجهزة PlayStation والإكسسوارات</h1>
    <p>أجهزة وأيدي تحكم وسماعات وملحقات. الأسعار تقريبية، تواصل معنا لتأكيد التوفر.</p></section>
    <section class="list"><div class="bar"><div class="chips">${tabs}</div>${sortSelect()}</div>
    <div class="grid">${list.map(card).join("")}</div>
    ${list.length ? "" : '<p class="empty">لا توجد نتائج.</p>'}</section>`;
}
function computers() {
  const tabs = COMP_TABS.map(([k, t]) => `<button class="chip${state.comp === k ? " on" : ""}" data-comp="${k}">${t}</button>`).join("");
  const list = sorted(COMP.filter((g) => (state.comp === "all" || g.type === state.comp) && g.title.toLowerCase().includes(state.q.toLowerCase())));
  return `<section class="hero slim"><h1>اللابتوبات والهاردات وملحقاتها</h1>
    <p>لابتوبات وهاردات (HDD وSSD) وحقائب وشواحن وملحقات. اضغط على أي منتج لرؤية مواصفاته.</p></section>
    <section class="list"><div class="bar"><div class="chips">${tabs}</div>${sortSelect()}</div>
    <div class="grid">${list.map(card).join("")}</div>
    ${list.length ? "" : '<p class="empty">لا توجد منتجات في هذا القسم بعد.</p>'}</section>`;
}
function specsHTML(g) {
  const l = (g.specs || "").split("\n").map((s) => s.trim()).filter(Boolean);
  return l.length ? `<ul class="specs">${l.map((x) => `<li>${x}</li>`).join("")}</ul>` : "";
}
function detail(id) {
  const g = find(id);
  if (!g) return `<section class="list"><p class="empty">لم نجد هذا المنتج. <a class="lnk" href="#/">العودة للألعاب</a></p></section>`;
  const back = g.type === "game" ? ["#/", "الألعاب"] : COMP_TYPES.includes(g.type) ? ["#/computers", "اللابتوبات والهاردات"] : ["#/shop", "الأجهزة والإكسسوارات"];
  const others = g.type === "game" ? GAMES.filter((x) => x.title === g.title && x.id !== g.id) : [];
  const rel = ALL.filter((x) => x.id !== g.id && x.type === g.type && (g.type !== "game" || x.platform === g.platform)).slice(0, 4);
  return `<section class="list"><a class="lnk" href="${back[0]}">${back[1]} ‹</a>
    <div class="detail dwrap" style="--h:${g.hue}">${cover(g, "big")}
      <div class="dinfo"><h1${/[a-z]/i.test(g.title) ? ' dir="ltr" style="text-align:start"' : ""}>${g.title}</h1>
        <p class="meta"><span class="tag" dir="ltr">${g.platform}</span><span class="tag">${g.genre}</span></p>
        <p class="desc">${g.desc}</p>${specsHTML(g)}
        <strong class="price big">${money(g.price)}</strong>
        <div class="actions"><button class="buy lg" data-add="${g.id}">أضف إلى السلة</button>
          <a class="ghost" target="_blank" rel="noopener" href="${wa(`مرحباً، أريد ${g.title} (${g.platform})`)}">اطلبها الآن عبر واتساب</a></div>
        ${others.length ? `<p class="meta">متوفرة أيضاً على: ${others.map((o) => `<a class="tag" dir="ltr" href="#/item/${o.id}">${o.platform}</a>`).join("")}</p>` : ""}
      </div></div>
    ${rel.length ? `<div class="bar"><h2>قد يعجبك أيضاً</h2></div><div class="grid">${rel.map(card).join("")}</div>` : ""}</section>`;
}
function cartView() {
  const ids = Object.keys(cart);
  if (!ids.length) return `<section class="list"><h1 class="ph">السلة</h1><p class="empty">السلة فارغة. <a class="lnk" href="#/">تصفّح الألعاب</a> أو <a class="lnk" href="#/shop">الأجهزة والإكسسوارات</a></p></section>`;
  const total = ids.reduce((s, id) => s + find(id).price * cart[id], 0);
  const rows = ids.map((id) => { const g = find(id); return `<li class="line"><div class="lt"><a href="#/item/${id}"${/[a-z]/i.test(g.title) ? ' dir="ltr"' : ""}>${g.title}</a><small dir="ltr">${g.platform}</small></div>
    <div class="qty"><button data-dec="${id}" aria-label="أنقص">−</button><span>${cart[id]}</span><button data-inc="${id}" aria-label="زِد">+</button></div>
    <strong class="price">${money(g.price * cart[id])}</strong><button class="x" data-del="${id}" aria-label="احذف">×</button></li>`; }).join("");
  const msg = "مرحباً، أريد طلب:\n" + ids.map((id) => { const g = find(id); return `- ${g.title} (${g.platform}) ×${cart[id]} = ${money(g.price * cart[id])}`; }).join("\n") + `\nالمجموع: ${money(total)}`;
  return `<section class="list"><h1 class="ph">السلة</h1><ul class="lines">${rows}</ul>
    <div class="sum"><span>المجموع</span><strong class="price big">${money(total)}</strong></div>
    <div class="actions"><a class="buy lg" target="_blank" rel="noopener" href="${wa(msg)}">أرسل الطلب عبر واتساب</a>
      <button class="ghost" data-clear>أفرغ السلة</button></div>
    <p class="note">يصل طلبك إلينا برسالة واتساب جاهزة، ونؤكد معك التوفر والدفع والتسليم.</p></section>`;
}

/* ---------- التوجيه ---------- */
function route() {
  const [, page, arg] = (location.hash.slice(1) || "/").split("/");
  const v = $("view");
  v.innerHTML = page === "shop" ? shop() : page === "computers" ? computers() : page === "item" ? detail(arg) : page === "cart" ? cartView() : home();
  document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === (page === "item" ? (find(arg) && COMP_TYPES.includes(find(arg).type) ? "computers" : find(arg) && find(arg).type !== "game" ? "shop" : "home") : page === "shop" || page === "computers" || page === "cart" ? page : "home")));
  document.title = (page === "item" && find(arg) ? find(arg).title + " | " : "") + "الأمير تك";
}
function go() { route(); window.scrollTo(0, 0); }
window.addEventListener("hashchange", go);

document.addEventListener("click", (e) => {
  const t = e.target.closest("button"); if (!t) return;
  const d = t.dataset;
  if (d.add) { cart[d.add] = (cart[d.add] || 0) + 1; saveCart(); toast("أُضيفت إلى السلة"); return; }
  if (d.inc) cart[d.inc]++;
  else if (d.dec) { cart[d.dec]--; if (cart[d.dec] < 1) delete cart[d.dec]; }
  else if (d.del) delete cart[d.del];
  else if ("clear" in d) cart = {};
  else if (d.p) state.platform = d.p;
  else if (d.shop) state.shop = d.shop;
  else if (d.comp) state.comp = d.comp;
  else if (d.hero) state.hero = (state.hero || 0) + Number(d.hero);
  else if (d.heroi) state.hero = Number(d.heroi);
  else return;
  saveCart(); route();
});
document.addEventListener("change", (e) => { if (e.target.id === "sort") { state.sort = e.target.value; route(); } });
$("q").addEventListener("input", (e) => {
  state.q = e.target.value.trim();
  const page = (location.hash.slice(1) || "/").split("/")[1];
  if (page === "shop" || page === "computers") route(); else if (page) location.hash = "#/"; else route();
});
$("waFoot").href = wa("مرحباً، لدي استفسار");
saveCart(); route();
