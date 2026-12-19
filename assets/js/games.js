// يقرأ بيانات المتجر من data.js. لإضافة منتجات استعمل لوحة الإدخال admin.html.
let STORE = STORE_DATA;
try { // معاينة المسودة: افتح index.html?preview
  if (/[?&]preview/.test(location.search)) {
    const d = JSON.parse(localStorage.getItem("alamir-draft") || "null");
    if (d && d.products) STORE = d;
  }
} catch (e) {}
const SETTINGS = STORE.settings;
const ALL = STORE.products.map((p) => ({ hue: 210, img: "", desc: "", ...p,
  genre: p.genre || (p.type === "game" ? "ألعاب" : p.type === "device" ? "جهاز" : "إكسسوار") }));
const GAMES = ALL.filter((p) => p.type === "game");
const ITEMS = ALL.filter((p) => p.type !== "game");
