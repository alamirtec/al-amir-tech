const KEY = "alamir-draft";
const $ = (id) => document.getElementById(id);
const LABEL = { game: "لعبة", device: "جهاز", accessory: "إكسسوار", laptop: "لابتوب", storage: "هارد / تخزين", pcacc: "ملحقات لابتوب وكمبيوتر" };
const clone = (o) => JSON.parse(JSON.stringify(o));
let store, dirty = false, editing = null, img = "";
try { store = JSON.parse(localStorage.getItem(KEY) || "null"); dirty = !!store; } catch (e) {}
if (!store || !store.products) { store = clone(STORE_DATA); dirty = false; }

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function toast(m) { const t = $("toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1800); }
function persist() {
  dirty = true;
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { toast("تعذّر حفظ المسودة. المساحة ممتلئة، صغّر الصور"); }
  renderState();
}
function renderState() { $("state").textContent = dirty ? "توجد تغييرات غير منشورة" : "لا توجد تغييرات"; $("state").className = dirty ? "warn" : ""; }

function thumb(p) {
  const u = p.img ? `;--img:url('${esc(String(p.img).replace(/['"()\\]/g, ""))}')` : "";
  return `<span class="th${p.img ? " hasimg" : ""}" style="--h:${p.hue ?? 210}${u}"></span>`;
}
function renderList() {
  const q = $("s").value.trim().toLowerCase(), t = $("ft").value;
  const l = store.products.filter((p) => (!t || p.type === t) && p.title.toLowerCase().includes(q));
  $("n").textContent = store.products.length;
  $("list").innerHTML = l.map((p) => `<li>${thumb(p)}<div class="pt"><b${/[a-z]/i.test(p.title) ? ' dir="ltr"' : ""}>${esc(p.title)}</b>
    <small>${LABEL[p.type]} · <span dir="ltr">${esc(p.platform)}</span> · ${esc(store.settings.currency)}${esc(p.price)}</small></div>
    <button class="ghost sm" data-e="${p.id}">تعديل</button><button class="ghost sm del" data-d="${p.id}">حذف</button></li>`).join("")
    || '<li class="empty">لا توجد منتجات مطابقة.</li>';
}
function showPrev() {
  $("prev").innerHTML = thumb({ img, hue: $("hue").value }) + (img ? '<button type="button" class="ghost sm" id="rmimg">إزالة الصورة</button>' : "");
}
function fillForm(p) {
  editing = p ? p.id : null;
  $("ftitle").textContent = p ? "تعديل منتج" : "منتج جديد";
  $("type").value = p ? p.type : "game"; $("title").value = p ? p.title : "";
  $("platform").value = p ? p.platform : "PS5"; $("price").value = p ? p.price : "";
  $("genre").value = p ? p.genre : ""; $("desc").value = p ? p.desc : ""; $("specs").value = p ? p.specs || "" : "";
  $("hue").value = p ? p.hue ?? 210 : 210; $("featured").checked = !!(p && p.featured); img = p ? p.img || "" : ""; $("img").value = img.startsWith("data:") ? "" : img;
  $("file").value = ""; $("save").textContent = p ? "حفظ التعديل" : "حفظ المنتج"; showPrev();
}
function compress(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => { const i = new Image(); i.onload = () => {
      const k = Math.min(1, 480 / i.width), c = document.createElement("canvas");
      c.width = Math.round(i.width * k); c.height = Math.round(i.height * k);
      c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.78));
    }; i.onerror = rej; i.src = r.result; };
    r.onerror = rej; r.readAsDataURL(file);
  });
}

$("f").addEventListener("submit", (e) => {
  e.preventDefault();
  const p = { id: editing || "p" + Date.now().toString(36), type: $("type").value, title: $("title").value.trim(),
    platform: $("platform").value, price: Number($("price").value), genre: $("genre").value.trim(),
    desc: $("desc").value.trim(), specs: $("specs").value.trim(), hue: Number($("hue").value), img, featured: $("featured").checked };
  if (!p.title || !(p.price >= 0)) return toast("أدخل الاسم والسعر");
  const i = store.products.findIndex((x) => x.id === p.id);
  if (i >= 0) store.products[i] = p; else store.products.unshift(p);
  persist(); renderList(); fillForm(null); toast(i >= 0 ? "تم حفظ التعديل" : "تمت إضافة المنتج");
});
$("new").onclick = () => fillForm(null);
$("hue").oninput = showPrev;
$("img").oninput = (e) => { img = e.target.value.trim(); showPrev(); };
$("file").onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try { img = await compress(f); $("img").value = ""; showPrev(); } catch (x) { toast("تعذّرت قراءة الصورة"); }
};
$("prev").addEventListener("click", (e) => { if (e.target.id === "rmimg") { img = ""; $("img").value = ""; $("file").value = ""; showPrev(); } });
$("list").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.e) { fillForm(store.products.find((p) => p.id === b.dataset.e)); window.scrollTo(0, 0); }
  if (b.dataset.d && confirm("حذف هذا المنتج؟")) { store.products = store.products.filter((p) => p.id !== b.dataset.d); if (editing === b.dataset.d) fillForm(null); persist(); renderList(); }
});
$("s").oninput = renderList; $("ft").onchange = renderList;

[["wa", "whatsapp"], ["ph", "phone"], ["cur", "currency"]].forEach(([id, k]) => {
  $(id).value = store.settings[k] || "";
  $(id).oninput = (e) => { store.settings[k] = e.target.value.trim(); persist(); renderList(); };
});
$("dl").onclick = () => {
  const txt = "// بيانات المتجر. تُنشأ وتُحدَّث من لوحة الإدخال (admin.html) ولا تحتاج تعديلاً يدوياً.\nconst STORE_DATA = " + JSON.stringify(store, null, 2) + ";\n";
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/javascript" }));
  a.download = "data.js"; a.click(); URL.revokeObjectURL(a.href);
  toast("نُزّل data.js. استبدل به الملف على GitHub");
};
$("imp").onchange = (e) => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { try {
    const t = r.result, d = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
    if (!d.products || !d.settings) throw 0; store = d; persist(); location.reload();
  } catch (x) { toast("الملف غير صالح"); } };
  r.readAsText(f);
};
$("reset").onclick = () => { if (confirm("سيتم حذف كل تعديلاتك غير المنشورة. متابعة؟")) { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } };

renderState(); renderList(); fillForm(null);
