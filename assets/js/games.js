// يقرأ بيانات المتجر من data.js. لإضافة منتجات استعمل لوحة الإدخال admin.html.
let STORE = STORE_DATA;
try { // معاينة المسودة: افتح index.html?preview
  if (/[?&]preview/.test(location.search)) {
    const d = JSON.parse(localStorage.getItem("alamir-draft") || "null");
    if (d && d.products) STORE = d;
  }
} catch (e) {}
const SETTINGS = STORE.settings;
const TYPE_GENRE = { game: "ألعاب", device: "جهاز", accessory: "إكسسوار", laptop: "لابتوب", storage: "تخزين", pcacc: "ملحق" };
const ALL = STORE.products.map((p) => ({ hue: 210, img: "", desc: "", specs: "", ...p,
  genre: p.genre || TYPE_GENRE[p.type] || "" }));
const GAMES = ALL.filter((p) => p.type === "game");
const ITEMS = ALL.filter((p) => p.type === "device" || p.type === "accessory");
const COMP = ALL.filter((p) => ["laptop", "storage", "pcacc"].includes(p.type));   // قسم اللابتوبات والهاردات
