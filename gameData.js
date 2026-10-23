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

// Helper to round money amounts to clean thousands
function roundToThousands(val) {
  return Math.round(val / 1000) * 1000;
}

// Generate proportional, logical Chance cards relative to starter cash and player state
function generateProportionalChanceCards(startingCash, player) {
  const propCount = player.properties ? player.properties.length : 0;
  const repairPerProp = roundToThousands(startingCash * 0.015);
  const totalRepairCost = propCount > 0 ? (propCount * repairPerProp) : roundToThousands(startingCash * 0.02);

  const profitSmall = roundToThousands(startingCash * 0.05);
  const profitMedium = roundToThousands(startingCash * 0.08);
  const taxMedium = -roundToThousands(startingCash * 0.04);
  const feeSmall = -roundToThousands(startingCash * 0.02);

  return [
    {
      id: 'chance_jail_free',
      title: 'کارت آزادی مشروط از زندان 📜',
      desc: 'این کارت ارزشمند را نزد خود نگه دارید! در صورتی که به هر دلیلی به زندان فرستاده شوید، بلافاصله و رایگان با این کارت آزاد خواهید شد.',
      type: 'jail_free_card'
    },
    {
      id: 'chance_profit_market',
      title: 'سود سهام در بازار سرمایه 📈',
      desc: `سرمایه‌گذاری شما در پروژه‌های عمرانی شهر ونچر به بار نشست! مبلغ $${profitMedium.toLocaleString('en-US')} سود سهام دریافت کردید.`,
      amount: profitMedium,
      type: 'money'
    },
    {
      id: 'chance_repair_tax',
      title: 'هزینه نگهداری و نوسازی تاسیسات 🛠️',
      desc: propCount > 0
        ? `شهرداری هزینه نوسازی ${propCount} ملک تحت تملک شما را به مبلغ کل $${totalRepairCost.toLocaleString('en-US')} صادر کرد.`
        : `قبض بازسازی معابر عمومی به مبلغ $${totalRepairCost.toLocaleString('en-US')} پرداخت شد.`,
      amount: -totalRepairCost,
      type: 'money'
    },
    {
      id: 'chance_go_flight',
      title: 'پرواز VIP به خط شروع (GO) ✈️',
      desc: 'یک بلیط پرواز ویژه دریافت کردید! مستقیماً به خط شروع (Go) پرواز کنید و پاداش عبور را دریافت نمایید.',
      type: 'move_to_go'
    },
    {
      id: 'chance_speeding_jail',
      title: 'تخلف رانندگی و دستور بازداشت 🚨',
      desc: 'پلیس راه شما را متوقف کرد! مستقیماً به سمت زندان بروید (بدون دریافت پاداش Go). اگر کارت آزادی داشته باشید نجات پیدا می‌کنید!',
      type: 'go_to_jail'
    },
    {
      id: 'chance_bonus_award',
      title: 'جایزه تعالی کسب‌وکار 🏆',
      desc: `اتحادیه بازرگانان ونچر به پاس حسن شهرت و انضباط مالی، مبلغ $${profitSmall.toLocaleString('en-US')} به شما اهدا کرد.`,
      amount: profitSmall,
      type: 'money'
    },
    {
      id: 'chance_audit_fee',
      title: 'حسابرسی سالیانه و عوارض 📋',
      desc: `بررسی دفاتر مالی پایان سال انجام شد. مبلغ $${Math.abs(feeSmall).toLocaleString('en-US')} بابت عوارض تجاری کسر شد.`,
      amount: feeSmall,
      type: 'money'
    },
    {
      id: 'chance_move_3',
      title: 'مسیر سبز باز است! 🚀',
      desc: 'ترافیک شهر روان است! ۳ خانه به سمت جلو حرکت کنید.',
      type: 'move_forward',
      steps: 3
    }
  ];
}

// Generate proportional, logical Luck cards (کیسه طلا و شانس) relative to starter cash
function generateProportionalLuckCards(startingCash) {
  const jackpot = roundToThousands(startingCash * 0.20);
  const rewardBig = roundToThousands(startingCash * 0.12);
  const rewardMedium = roundToThousands(startingCash * 0.08);
  const rewardSmall = roundToThousands(startingCash * 0.05);

  return [
    {
      id: 'luck_jackpot',
      title: '💰 جک‌پات طلایی ونچر (Jackpot)!',
      desc: `شگفت‌انگیز! برنده خوش‌شانس جک‌پات طلایی ونچر شدید و مبلغ فوق‌العاده $${jackpot.toLocaleString('en-US')} به حسابتان واریز شد!`,
      amount: jackpot,
      type: 'money'
    },
    {
      id: 'luck_dividend',
      title: 'سود کلان هلدینگ بین‌المللی 💎',
      desc: `تقسیم سود سهام ممتاز شرکت‌های زیرمجموعه انجام شد: مبلغ $${rewardBig.toLocaleString('en-US')} نقدینگی دریافت کردید.`,
      amount: rewardBig,
      type: 'money'
    },
    {
      id: 'luck_entrepreneur',
      title: 'نشان زرین کارآفرین برتر سال 🥇',
      desc: `به عنوان فعال‌ترین سرمایه‌گذار منطقه برگزیده شدید. جایزه ویژه نقدی $${rewardMedium.toLocaleString('en-US')} تقدیم شما می‌گردد.`,
      amount: rewardMedium,
      type: 'money'
    },
    {
      id: 'luck_treasure',
      title: 'کشف گنجینه و ارثیه خانوادگی 🎁',
      desc: `یک حساب سپرده راکد قدیمی با موجودی $${rewardSmall.toLocaleString('en-US')} کشف و به حسابتان اضافه شد.`,
      amount: rewardSmall,
      type: 'money'
    }
  ];
}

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
  generateProportionalChanceCards,
  generateProportionalLuckCards,
  PLAYER_COLORS
};
