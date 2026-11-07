// Game Data for Venture (Monopoly-like Game)

const PROPERTY_GROUPS = {
  purple: {
    id: "purple",
    name: "مجموعه بنفش",
    color: "#7b1fa2",
    size: 2,
    tileIds: [1, 2],
    desc: "خیابان Sun و خیابان Sky (۲ تایی)"
  },
  green: {
    id: "green",
    name: "مجموعه سبز",
    color: "#1b5e20",
    size: 3,
    tileIds: [3, 4, 5],
    desc: "خیابان Sea، جاده Fox و خیابان Owl (۳ تایی)"
  },
  teal: {
    id: "teal",
    name: "مجموعه یشمی",
    color: "#006064",
    size: 3,
    tileIds: [7, 8, 9],
    desc: "خیابان Ice، جاده Gold و جاده Blue (۳ تایی)"
  },
  indigo: {
    id: "indigo",
    name: "مجموعه سرمه‌ای",
    color: "#1e40af",
    size: 2,
    tileIds: [11, 39],
    desc: "خیابان Red و خیابان Moon (۲ تایی)"
  },
  orange: {
    id: "orange",
    name: "مجموعه نارنجی",
    color: "#ea580c",
    size: 3,
    tileIds: [12, 13, 15],
    desc: "جاده Ash، خیابان Rain و خیابان Leaf (۳ تایی)"
  },
  cyan: {
    id: "cyan",
    name: "مجموعه فیروزه‌ای",
    color: "#00acc1",
    size: 3,
    tileIds: [14, 16, 17],
    desc: "خیابان Wind، خیابان Rose و خیابان Mint (۳ تایی)"
  },
  red: {
    id: "red",
    name: "مجموعه قرمز",
    color: "#dc2626",
    size: 3,
    tileIds: [19, 21, 22],
    desc: "خیابان Fern، خیابان Ash و خیابان Elm (۳ تایی)"
  },
  yellow: {
    id: "yellow",
    name: "مجموعه زرد",
    color: "#fbc02d",
    size: 2,
    tileIds: [23, 25],
    desc: "خیابان Pine و خیابان Wall (۲ تایی)"
  },
  pink: {
    id: "pink",
    name: "مجموعه صورتی",
    color: "#d81b60",
    size: 3,
    tileIds: [26, 27, 29],
    desc: "خیابان Bay، خیابان Hill و خیابان Hope (۳ تایی)"
  },
  brown: {
    id: "brown",
    name: "مجموعه قهوه‌ای",
    color: "#795548",
    size: 2,
    tileIds: [28, 31],
    desc: "خیابان Lake و بلوار Grand (۲ تایی)"
  },
  blue: {
    id: "blue",
    name: "مجموعه آبی",
    color: "#3949ab",
    size: 3,
    tileIds: [32, 33, 34],
    desc: "خیابان Main، خیابان Mill و خیابان Doc (۳ تایی)"
  },
  dark_grey: {
    id: "dark_grey",
    name: "مجموعه خاکستری",
    color: "#424242",
    size: 3,
    tileIds: [35, 37, 38],
    desc: "خیابان Map، خیابان Bus و جاده Star (۳ تایی)"
  }
};

const DEFAULT_TILES = [
  // Top Row (0 to 10)
  { id: 0, name: "Go", faName: "خط شروع (Go)", type: "go", color: "#2e7d32", defaultPrice: 0, houses: 0, x: 6.42, y: 6.42 },
  { id: 1, name: "Sun St", faName: "خیابان Sun", type: "property", groupId: "purple", groupName: "مجموعه بنفش (۲ تایی)", groupSize: 2, color: "#7b1fa2", defaultPrice: 20000, housePrice: 10000, hotelPrice: 15000, hasHotel: false, houses: 0, x: 16.97, y: 6.42 },
  { id: 2, name: "Sky St", faName: "خیابان Sky", type: "property", groupId: "purple", groupName: "مجموعه بنفش (۲ تایی)", groupSize: 2, color: "#7b1fa2", defaultPrice: 20000, housePrice: 10000, hotelPrice: 15000, hasHotel: false, houses: 0, x: 25.23, y: 6.42 },
  { id: 3, name: "Sea St", faName: "خیابان Sea", type: "property", groupId: "green", groupName: "مجموعه سبز (۳ تایی)", groupSize: 3, color: "#1b5e20", defaultPrice: 40000, housePrice: 20000, hotelPrice: 30000, hasHotel: false, houses: 0, x: 33.49, y: 6.42 },
  { id: 4, name: "Fox Rd", faName: "جاده Fox", type: "property", groupId: "green", groupName: "مجموعه سبز (۳ تایی)", groupSize: 3, color: "#1b5e20", defaultPrice: 40000, housePrice: 20000, hotelPrice: 30000, hasHotel: false, houses: 0, x: 41.75, y: 6.42 },
  { id: 5, name: "Owl St", faName: "خیابان Owl", type: "property", groupId: "green", groupName: "مجموعه سبز (۳ تایی)", groupSize: 3, color: "#1b5e20", defaultPrice: 50000, housePrice: 25000, hotelPrice: 37500, hasHotel: false, houses: 0, x: 50.01, y: 6.42 },
  { id: 6, name: "Luck", faName: "کیسه شانس (Luck)", type: "luck", color: "#e65100", defaultPrice: 0, houses: 0, x: 58.26, y: 6.42 },
  { id: 7, name: "Ice St", faName: "خیابان Ice", type: "property", groupId: "teal", groupName: "مجموعه یشمی (۳ تایی)", groupSize: 3, color: "#006064", defaultPrice: 70000, housePrice: 35000, hotelPrice: 52500, hasHotel: false, houses: 0, x: 66.52, y: 6.42 },
  { id: 8, name: "Gold Rd", faName: "جاده Gold", type: "property", groupId: "teal", groupName: "مجموعه یشمی (۳ تایی)", groupSize: 3, color: "#006064", defaultPrice: 70000, housePrice: 35000, hotelPrice: 52500, hasHotel: false, houses: 0, x: 74.78, y: 6.42 },
  { id: 9, name: "Blue Rd", faName: "جاده Blue", type: "property", groupId: "teal", groupName: "مجموعه یشمی (۳ تایی)", groupSize: 3, color: "#006064", defaultPrice: 80000, housePrice: 40000, hotelPrice: 60000, hasHotel: false, houses: 0, x: 83.04, y: 6.42 },
  { id: 10, name: "Just Visiting", faName: "زندان / ملاقات", type: "jail", color: "#f57c00", defaultPrice: 0, houses: 0, x: 93.58, y: 6.42 },

  // Right Column (11 to 19)
  { id: 11, name: "Red St", faName: "خیابان Red", type: "property", groupId: "indigo", groupName: "مجموعه سرمه‌ای (۲ تایی)", groupSize: 2, color: "#1e40af", defaultPrice: 100000, housePrice: 50000, hotelPrice: 75000, hasHotel: false, houses: 0, x: 93.58, y: 16.97 },
  { id: 12, name: "Ash Rd", faName: "جاده Ash", type: "property", groupId: "orange", groupName: "مجموعه نارنجی (۳ تایی)", groupSize: 3, color: "#ea580c", defaultPrice: 120000, housePrice: 60000, hotelPrice: 90000, hasHotel: false, houses: 0, x: 93.58, y: 25.23 },
  { id: 13, name: "Rain St", faName: "خیابان Rain", type: "property", groupId: "orange", groupName: "مجموعه نارنجی (۳ تایی)", groupSize: 3, color: "#ea580c", defaultPrice: 130000, housePrice: 65000, hotelPrice: 97500, hasHotel: false, houses: 0, x: 93.58, y: 33.49 },
  { id: 14, name: "Wind St", faName: "خیابان Wind", type: "property", groupId: "cyan", groupName: "مجموعه فیروزه‌ای (۳ تایی)", groupSize: 3, color: "#00acc1", defaultPrice: 150000, housePrice: 75000, hotelPrice: 112500, hasHotel: false, houses: 0, x: 93.58, y: 41.75 },
  { id: 15, name: "Leaf St", faName: "خیابان Leaf", type: "property", groupId: "orange", groupName: "مجموعه نارنجی (۳ تایی)", groupSize: 3, color: "#ea580c", defaultPrice: 140000, housePrice: 70000, hotelPrice: 105000, hasHotel: false, houses: 0, x: 93.58, y: 50.01 },
  { id: 16, name: "Rose St", faName: "خیابان Rose", type: "property", groupId: "cyan", groupName: "مجموعه فیروزه‌ای (۳ تایی)", groupSize: 3, color: "#00acc1", defaultPrice: 160000, housePrice: 80000, hotelPrice: 120000, hasHotel: false, houses: 0, x: 93.58, y: 58.26 },
  { id: 17, name: "Mint St", faName: "خیابان Mint", type: "property", groupId: "cyan", groupName: "مجموعه فیروزه‌ای (۳ تایی)", groupSize: 3, color: "#00acc1", defaultPrice: 170000, housePrice: 85000, hotelPrice: 127500, hasHotel: false, houses: 0, x: 93.58, y: 66.52 },
  { id: 18, name: "Luck", faName: "کیسه شانس (Luck)", type: "luck", color: "#e65100", defaultPrice: 0, houses: 0, x: 93.58, y: 74.78 },
  { id: 19, name: "Fern St", faName: "خیابان Fern", type: "property", groupId: "red", groupName: "مجموعه قرمز (۳ تایی)", groupSize: 3, color: "#dc2626", defaultPrice: 190000, housePrice: 95000, hotelPrice: 142500, hasHotel: false, houses: 0, x: 93.58, y: 83.04 },

  // Bottom-Right Corner (20)
  { id: 20, name: "Checkpoint", faName: "چک‌پوینت (Checkpoint)", type: "checkpoint", color: "#00c853", defaultPrice: 0, houses: 0, x: 93.58, y: 93.58 },

  // Bottom Row (21 to 29)
  { id: 21, name: "Ash St", faName: "خیابان Ash", type: "property", groupId: "red", groupName: "مجموعه قرمز (۳ تایی)", groupSize: 3, color: "#dc2626", defaultPrice: 210000, housePrice: 105000, hotelPrice: 157500, hasHotel: false, houses: 0, x: 83.04, y: 93.58 },
  { id: 22, name: "Elm St", faName: "خیابان Elm", type: "property", groupId: "red", groupName: "مجموعه قرمز (۳ تایی)", groupSize: 3, color: "#dc2626", defaultPrice: 210000, housePrice: 105000, hotelPrice: 157500, hasHotel: false, houses: 0, x: 74.78, y: 93.58 },
  { id: 23, name: "Pine St", faName: "خیابان Pine", type: "property", groupId: "yellow", groupName: "مجموعه زرد (۲ تایی)", groupSize: 2, color: "#fbc02d", defaultPrice: 240000, housePrice: 120000, hotelPrice: 180000, hasHotel: false, houses: 0, x: 66.52, y: 93.58 },
  { id: 24, name: "Chance", faName: "کارت شانس (Chance)", type: "chance", color: "#d50000", defaultPrice: 0, houses: 0, x: 58.26, y: 93.58 },
  { id: 25, name: "Wall St", faName: "خیابان Wall", type: "property", groupId: "yellow", groupName: "مجموعه زرد (۲ تایی)", groupSize: 2, color: "#fbc02d", defaultPrice: 240000, housePrice: 120000, hotelPrice: 180000, hasHotel: false, houses: 0, x: 50.01, y: 93.58 },
  { id: 26, name: "Bay St", faName: "خیابان Bay", type: "property", groupId: "pink", groupName: "مجموعه صورتی (۳ تایی)", groupSize: 3, color: "#d81b60", defaultPrice: 270000, housePrice: 135000, hotelPrice: 202500, hasHotel: false, houses: 0, x: 41.75, y: 93.58 },
  { id: 27, name: "Hill St", faName: "خیابان Hill", type: "property", groupId: "pink", groupName: "مجموعه صورتی (۳ تایی)", groupSize: 3, color: "#d81b60", defaultPrice: 270000, housePrice: 135000, hotelPrice: 202500, hasHotel: false, houses: 0, x: 33.49, y: 93.58 },
  { id: 28, name: "Lake St", faName: "خیابان Lake", type: "property", groupId: "brown", groupName: "مجموعه قهوه‌ای (۲ تایی)", groupSize: 2, color: "#795548", defaultPrice: 300000, housePrice: 150000, hotelPrice: 225000, hasHotel: false, houses: 0, x: 25.23, y: 93.58 },
  { id: 29, name: "Hope St", faName: "خیابان Hope", type: "property", groupId: "pink", groupName: "مجموعه صورتی (۳ تایی)", groupSize: 3, color: "#d81b60", defaultPrice: 290000, housePrice: 145000, hotelPrice: 217500, hasHotel: false, houses: 0, x: 16.97, y: 93.58 },

  // Bottom-Left Corner (30)
  { id: 30, name: "Go To Jail", faName: "برو به زندان", type: "gotojail", color: "#b71c1c", defaultPrice: 0, houses: 0, x: 6.42, y: 93.58 },

  // Left Column (31 to 39)
  { id: 31, name: "Grand Ave", faName: "بلوار Grand", type: "property", groupId: "brown", groupName: "مجموعه قهوه‌ای (۲ تایی)", groupSize: 2, color: "#795548", defaultPrice: 320000, housePrice: 160000, hotelPrice: 240000, hasHotel: false, houses: 0, x: 6.42, y: 83.04 },
  { id: 32, name: "Main St", faName: "خیابان Main", type: "property", groupId: "blue", groupName: "مجموعه آبی (۳ تایی)", groupSize: 3, color: "#3949ab", defaultPrice: 350000, housePrice: 175000, hotelPrice: 262500, hasHotel: false, houses: 0, x: 6.42, y: 74.78 },
  { id: 33, name: "Mill St", faName: "خیابان Mill", type: "property", groupId: "blue", groupName: "مجموعه آبی (۳ تایی)", groupSize: 3, color: "#3949ab", defaultPrice: 370000, housePrice: 185000, hotelPrice: 277500, hasHotel: false, houses: 0, x: 6.42, y: 66.52 },
  { id: 34, name: "Doc St", faName: "خیابان Doc", type: "property", groupId: "blue", groupName: "مجموعه آبی (۳ تایی)", groupSize: 3, color: "#3949ab", defaultPrice: 370000, housePrice: 185000, hotelPrice: 277500, hasHotel: false, houses: 0, x: 6.42, y: 58.26 },
  { id: 35, name: "Map St", faName: "خیابان Map", type: "property", groupId: "dark_grey", groupName: "مجموعه خاکستری (۳ تایی)", groupSize: 3, color: "#424242", defaultPrice: 400000, housePrice: 200000, hotelPrice: 300000, hasHotel: false, houses: 0, x: 6.42, y: 50.01 },
  { id: 36, name: "Chance", faName: "کارت شانس (Chance)", type: "chance", color: "#d50000", defaultPrice: 0, houses: 0, x: 6.42, y: 41.75 },
  { id: 37, name: "Bus St", faName: "خیابان Bus", type: "property", groupId: "dark_grey", groupName: "مجموعه خاکستری (۳ تایی)", groupSize: 3, color: "#424242", defaultPrice: 420000, housePrice: 210000, hotelPrice: 315000, hasHotel: false, houses: 0, x: 6.42, y: 33.49 },
  { id: 38, name: "Star Rd", faName: "جاده Star", type: "property", groupId: "dark_grey", groupName: "مجموعه خاکستری (۳ تایی)", groupSize: 3, color: "#424242", defaultPrice: 440000, housePrice: 220000, hotelPrice: 330000, hasHotel: false, houses: 0, x: 6.42, y: 25.23 },
  { id: 39, name: "Moon St", faName: "خیابان Moon", type: "property", groupId: "indigo", groupName: "مجموعه سرمه‌ای (۲ تایی)", groupSize: 2, color: "#1e40af", defaultPrice: 450000, housePrice: 225000, hotelPrice: 337500, hasHotel: false, houses: 0, x: 6.42, y: 16.97 }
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
  const rewardBonus = roundToThousands(startingCash * 0.07);
  const rewardLottery = roundToThousands(startingCash * 0.10);
  const rewardRentBonus = roundToThousands(startingCash * 0.06);
  const rewardSurprise = roundToThousands(startingCash * 0.04);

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
    },
    {
      id: 'luck_lottery',
      title: 'بلیت برنده بخت‌آزمایی ونچر 🎟️',
      desc: `شماره بلیت شانس شما در قرعه‌کشی هفتگی بانک ونچر درآمد! جایزه نقدی $${rewardLottery.toLocaleString('en-US')} به شما تعلق گرفت.`,
      amount: rewardLottery,
      type: 'money'
    },
    {
      id: 'luck_investor',
      title: 'جذب سرمایه‌گذار فرشته 🚀',
      desc: `یک حامی ثروتمند برای توسعه کسب‌وکارتان مبلغ $${rewardBonus.toLocaleString('en-US')} هدیه بدون بازپرداخت به شما اعطا کرد.`,
      amount: rewardBonus,
      type: 'money'
    },
    {
      id: 'luck_city_grant',
      title: 'یارانه نوسازی شهری ونچر 🏛️',
      desc: `شورای شهر ونچر بابت توسعه گردشگری، یارانه بلاعوض $${rewardRentBonus.toLocaleString('en-US')} به حساب شما واریز کرد.`,
      amount: rewardRentBonus,
      type: 'money'
    },
    {
      id: 'luck_cashback',
      title: 'کش‌بک و پاداش تراکنش‌های بانکی 💳',
      desc: `به پاس گردش مالی بالا، بانک ونچر مبلغ $${rewardSurprise.toLocaleString('en-US')} کش‌بک نقدی به حسابتان برگرداند.`,
      amount: rewardSurprise,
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
  PROPERTY_GROUPS,
  DEFAULT_TILES,
  generateProportionalChanceCards,
  generateProportionalLuckCards,
  PLAYER_COLORS
};
