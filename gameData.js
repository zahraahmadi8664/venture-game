// Game Data for Venture (Monopoly-like Game)
const DEFAULT_TILES = [
  // Top Row (0 to 10)
  { id: 0, name: "Go", faName: "خط شروع (Go)", type: "go", color: "#2e7d32", defaultPrice: 0, x: 6.42, y: 6.42 },
  { id: 1, name: "Sun St", faName: "خیابان Sun", type: "property", color: "#7b1fa2", defaultPrice: 60000, x: 16.97, y: 6.42 },
  { id: 2, name: "Sky St", faName: "خیابان Sky", type: "property", color: "#7b1fa2", defaultPrice: 60000, x: 25.23, y: 6.42 },
  { id: 3, name: "Sea St", faName: "خیابان Sea", type: "property", color: "#1b5e20", defaultPrice: 100000, x: 33.49, y: 6.42 },
  { id: 4, name: "Fox Rd", faName: "جاده Fox", type: "property", color: "#1b5e20", defaultPrice: 100000, x: 41.75, y: 6.42 },
  { id: 5, name: "Owl St", faName: "خیابان Owl", type: "property", color: "#1b5e20", defaultPrice: 120000, x: 50.01, y: 6.42 },
  { id: 6, name: "Luck", faName: "کیسه شانس (Luck)", type: "luck", color: "#e65100", defaultPrice: 0, x: 58.26, y: 6.42 },
  { id: 7, name: "Ice St", faName: "خیابان Ice", type: "property", color: "#006064", defaultPrice: 140000, x: 66.52, y: 6.42 },
  { id: 8, name: "Gold Rd", faName: "جاده Gold", type: "property", color: "#006064", defaultPrice: 140000, x: 74.78, y: 6.42 },
  { id: 9, name: "Blue Rd", faName: "جاده Blue", type: "property", color: "#006064", defaultPrice: 160000, x: 83.04, y: 6.42 },
  { id: 10, name: "Just Visiting", faName: "زندان / ملاقات", type: "jail", color: "#f57c00", defaultPrice: 0, x: 93.58, y: 6.42 },

  // Right Column (11 to 19)
  { id: 11, name: "Red St", faName: "خیابان Red", type: "property", color: "#1565c0", defaultPrice: 180000, x: 93.58, y: 16.97 },
  { id: 12, name: "Ash Rd", faName: "جاده Ash", type: "property", color: "#a1887f", defaultPrice: 180000, x: 93.58, y: 25.23 },
  { id: 13, name: "Rain St", faName: "خیابان Rain", type: "property", color: "#a1887f", defaultPrice: 200000, x: 93.58, y: 33.49 },
  { id: 14, name: "Wind St", faName: "خیابان Wind", type: "property", color: "#00acc1", defaultPrice: 220000, x: 93.58, y: 41.75 },
  { id: 15, name: "Leaf St", faName: "خیابان Leaf", type: "property", color: "#00acc1", defaultPrice: 220000, x: 93.58, y: 50.01 },
  { id: 16, name: "Rose St", faName: "خیابان Rose", type: "property", color: "#00acc1", defaultPrice: 240000, x: 93.58, y: 58.26 },
  { id: 17, name: "Mint St", faName: "خیابان Mint", type: "property", color: "#8bc34a", defaultPrice: 260000, x: 93.58, y: 66.52 },
  { id: 18, name: "Luck", faName: "کیسه شانس (Luck)", type: "luck", color: "#e65100", defaultPrice: 0, x: 93.58, y: 74.78 },
  { id: 19, name: "Fern St", faName: "خیابان Fern", type: "property", color: "#c62828", defaultPrice: 280000, x: 93.58, y: 83.04 },

  // Bottom-Right Corner (20)
  { id: 20, name: "Checkpoint", faName: "چک‌پوینت (Checkpoint)", type: "checkpoint", color: "#00c853", defaultPrice: 0, x: 93.58, y: 93.58 },

  // Bottom Row (21 to 29)
  { id: 21, name: "Ash St", faName: "خیابان Ash", type: "property", color: "#d32f2f", defaultPrice: 300000, x: 83.04, y: 93.58 },
  { id: 22, name: "Elm St", faName: "خیابان Elm", type: "property", color: "#d32f2f", defaultPrice: 300000, x: 74.78, y: 93.58 },
  { id: 23, name: "Pine St", faName: "خیابان Pine", type: "property", color: "#fbc02d", defaultPrice: 320000, x: 66.52, y: 93.58 },
  { id: 24, name: "Chance", faName: "کارت شانس (Chance)", type: "chance", color: "#d50000", defaultPrice: 0, x: 58.26, y: 93.58 },
  { id: 25, name: "Wall St", faName: "خیابان Wall", type: "property", color: "#fbc02d", defaultPrice: 320000, x: 50.01, y: 93.58 },
  { id: 26, name: "Bay St", faName: "خیابان Bay", type: "property", color: "#d81b60", defaultPrice: 350000, x: 41.75, y: 93.58 },
  { id: 27, name: "Hill St", faName: "خیابان Hill", type: "property", color: "#d81b60", defaultPrice: 350000, x: 33.49, y: 93.58 },
  { id: 28, name: "Lake St", faName: "خیابان Lake", type: "property", color: "#bcaaa4", defaultPrice: 360000, x: 25.23, y: 93.58 },
  { id: 29, name: "Hope St", faName: "خیابان Hope", type: "property", color: "#e91e63", defaultPrice: 380000, x: 16.97, y: 93.58 },

  // Bottom-Left Corner (30)
  { id: 30, name: "Go To Jail", faName: "برو به زندان", type: "gotojail", color: "#b71c1c", defaultPrice: 0, x: 6.42, y: 93.58 },

  // Left Column (31 to 39)
  { id: 31, name: "Grand Ave", faName: "بلوار Grand", type: "property", color: "#795548", defaultPrice: 400000, x: 6.42, y: 83.04 },
  { id: 32, name: "Main St", faName: "خیابان Main", type: "property", color: "#3949ab", defaultPrice: 400000, x: 6.42, y: 74.78 },
  { id: 33, name: "Mill St", faName: "خیابان Mill", type: "property", color: "#3949ab", defaultPrice: 420000, x: 6.42, y: 66.52 },
  { id: 34, name: "Doc St", faName: "خیابان Doc", type: "property", color: "#3949ab", defaultPrice: 420000, x: 6.42, y: 58.26 },
  { id: 35, name: "Map St", faName: "خیابان Map", type: "property", color: "#7cb342", defaultPrice: 450000, x: 6.42, y: 50.01 },
  { id: 36, name: "Chance", faName: "کارت شانس (Chance)", type: "chance", color: "#d50000", defaultPrice: 0, x: 6.42, y: 41.75 },
  { id: 37, name: "Bus St", faName: "خیابان Bus", type: "property", color: "#424242", defaultPrice: 480000, x: 6.42, y: 33.49 },
  { id: 38, name: "Star Rd", faName: "جاده Star", type: "property", color: "#424242", defaultPrice: 480000, x: 6.42, y: 25.23 },
  { id: 39, name: "Moon St", faName: "خیابان Moon", type: "property", color: "#6a1b9a", defaultPrice: 500000, x: 6.42, y: 16.97 }
];

const CHANCE_CARDS = [
  { id: 1, title: "جریمه فرار مالیاتی", desc: "اداره مالیات پرونده شما را بررسی کرد. ۲۰,۰۰۰ دلار جریمه شدید!", amount: -20000, type: "money" },
  { id: 2, title: "تعمیرات عمومی", desc: "هزینه نگهداری و بازسازی تاسیسات شهری ۳۰,۰۰۰ دلار شد.", amount: -30000, type: "money" },
  { id: 3, title: "پیشرفت سریع", desc: "یک پرواز چارتر خصوصی! مستقیم به خط شروع (GO) پرواز کنید.", type: "move_to_go" },
  { id: 4, title: "تخلف سرعت غیرمجاز", desc: "پلیس گشت راه شما را به زندان راهنمایی کرد!", type: "go_to_jail" },
  { id: 5, title: "پاداش استارت‌آپ", desc: "سرمایه‌گذاری شما در یک پروژه نوآورانه ۵۰,۰۰۰ دلار سود داد!", amount: 50000, type: "money" },
  { id: 6, title: "جایزه حسن انجام کار", desc: "اتحادیه املاک Venture مبلغ ۲۵,۰۰۰ دلار به شما پاداش داد.", amount: 25000, type: "money" },
  { id: 7, title: "حرکت به جلو", desc: "راه باز است! ۳ خانه به جلو حرکت کنید.", type: "move_forward", steps: 3 },
  { id: 8, title: "عوارض شهرداری", desc: "قبض عوارض سالیانه شهرداری به مبلغ ۱۰,۰۰۰ دلار صادر شد.", amount: -10000, type: "money" }
];

const LUCK_CARDS = [
  { id: 101, title: "جک‌پات کیسه طلا!", desc: "کارت شانس ویژه! برنده خوش‌شانس ۱۰۰,۰۰۰ دلار پول نقد شدید!", amount: 100000, type: "money" },
  { id: 102, title: "سود سهام هلدینگ", desc: "سود سهام شرکت‌های هلدینگ واریز شد: ۴۰,۰۰۰ دلار به حسابتان اضافه گردید.", amount: 40000, type: "money" },
  { id: 103, title: "پاداش بانک مرکزی", desc: "به علت خوش‌حسابی، ۵۰,۰۰۰ دلار تسهیلات بلاعوض دریافت کردید.", amount: 50000, type: "money" },
  { id: 104, title: "هدیه گنج پنهان", desc: "یک کیف پول عتیقه در املاک پیدا شد! ۲۵,۰۰۰ دلار نقدینگی پیدا کردید.", amount: 25000, type: "money" },
  { id: 105, title: "جایزه برترین کارآفرین", desc: "برنده نشان افتخار شهر Venture و جایزه ۶۰,۰۰۰ دلاری شدید!", amount: 60000, type: "money" },
  { id: 106, title: "رونق بازار مسکن", desc: "ارزش دارایی‌های شما جهش کرد! ۳۵,۰۰۰ دلار پاداش نقدی واریز شد.", amount: 35000, type: "money" }
];

const PLAYER_COLORS = [
  { id: "emerald", name: "سبز زمردی", hex: "#10b981", bg: "bg-emerald-600", border: "border-emerald-500", text: "text-emerald-400" },
  { id: "crimson", name: "قرمز یاقوتی", hex: "#ef4444", bg: "bg-red-600", border: "border-red-500", text: "text-red-400" },
  { id: "royal", name: "آبی رویال", hex: "#3b82f6", bg: "bg-blue-600", border: "border-blue-500", text: "text-blue-400" },
  { id: "amber", name: "زرد کهربایی", hex: "#f59e0b", bg: "bg-amber-500", border: "border-amber-400", text: "text-amber-400" },
  { id: "purple", name: "بنفش سلطنتی", hex: "#8b5cf6", bg: "bg-purple-600", border: "border-purple-500", text: "text-purple-400" },
  { id: "cyan", name: "فیروزه‌ای", hex: "#06b6d4", bg: "bg-cyan-500", border: "border-cyan-400", text: "text-cyan-400" },
  { id: "pink", name: "صورتی درخشان", hex: "#ec4899", bg: "bg-pink-600", border: "border-pink-500", text: "text-pink-400" },
  { id: "orange", name: "نارنجی آتشین", hex: "#f97316", bg: "bg-orange-600", border: "border-orange-500", text: "text-orange-400" }
];

window.GAME_DATA = {
  DEFAULT_TILES,
  CHANCE_CARDS,
  LUCK_CARDS,
  PLAYER_COLORS
};
