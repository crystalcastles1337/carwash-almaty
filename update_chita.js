const fs = require("fs");

const chitaConfig = `export const siteConfig = {
  brand: {
    name: "AQUA JET CHITA",
    city: "Чита",
    slogan: "Идеальная чистота авто без очередей и ожидания",
    address: "г. Чита, ул. Ленина, 128 (Боксы 1–3)",
    workingHours: "Ежедневно с 08:00 до 22:00",
    currency: "₽",
    baysCount: 2,
    mapEmbedUrl: "https://yandex.ru"
  },

  supabase: {
    url: "ВАШ_SUPABASE_URL",
    anonKey: "ВАШ_SUPABASE_ANON_KEY"
  },

  authUsers: [
    { login: "owner", password: "123", role: "owner", name: "Владелец автомойки" },
    { login: "admin", password: "123", role: "admin", name: "Администратор смены" }
  ],

  contacts: {
    phone: "+7 (3022) 55-44-33",
    phoneRaw: "+73022554433",
    socials: {
      telegram: "https://t.me",
      max: "https://max.ru",
      instagram: "https://instagram.com"
    }
  },

  timeSlots: [
    "09:00", "10:00", "11:00", "12:00", "13:00",
    "14:00", "15:00", "16:00", "17:00", "18:00",
    "19:00", "20:00", "21:00"
  ],

  services: [
    {
      id: "express-wash",
      category: "Экспресс",
      title: "Экспресс-мойка кузова",
      description: "Бесконтактная активная пена, мойка арок и порогов, сушка турбообдувом без протирки.",
      price: 650,
      durationMin: 25,
      image: "https://unsplash.com"
    },
    {
      id: "complex-3phase",
      category: "Хит продаж",
      title: "Трехфазная нано-мойка",
      description: "Бережная ручная мойка пористой губкой, очистка дисков, чернение резины, пылесос салона и влажная уборка.",
      price: 1650,
      durationMin: 55,
      image: "https://unsplash.com"
    },
    {
      id: "salon-clean",
      category: "Интерьер",
      title: "Глубокая уборка салона",
      description: "Пылесос сидений и багажника, очистка пластика матовым составом, мойка стекол изнутри и ароматизация.",
      price: 950,
      durationMin: 35,
      image: "https://unsplash.com"
    },
    {
      id: "engine-wash",
      category: "Детейлинг",
      title: "Деликатная мойка двигателя",
      description: "Очистка подкапотного пространства диэлектрическим гелем с последующей консервацией пластика и патрубков.",
      price: 1400,
      durationMin: 40,
      image: "https://unsplash.com"
    },
    {
      id: "hydro-wax",
      category: "Защита",
      title: "Покрытие жидким воском / кварцем",
      description: "Гидрофобный состав для защиты ЛКП от дорожных реагентов и пыли, придает глубокий зеркальный блеск.",
      price: 800,
      durationMin: 20,
      image: "https://unsplash.com"
    },
    {
      id: "anti-rain",
      category: "Защита",
      title: "Антидождь (передняя полусфера)",
      description: "Нанесение гидрофобного покрытия на лобовое и передние боковые стекла — идеальный обзор в дождь и снег.",
      price: 1500,
      durationMin: 30,
      image: "https://unsplash.com"
    },
    {
      id: "bitumen-clean",
      category: "Очистка",
      title: "Удаление битума и реагентов",
      description: "Безопасное снятие битумных пятен, смолы и металлических вкраплений с кузова и колесных дисков.",
      price: 1100,
      durationMin: 30,
      image: "https://unsplash.com"
    },
    {
      id: "dry-cleaning",
      category: "Детейлинг",
      title: "Локальная химчистка сидений",
      description: "Выведение сложных пятен с ткани, алькантары или кожи с бережной сушкой салона.",
      price: 2500,
      durationMin: 90,
      image: "https://unsplash.com"
    }
  ],

  reviews: [
    {
      id: 1,
      author: "Алексей Морозов",
      car: "Toyota Land Cruiser Prado",
      rating: 5,
      text: "Лучшая мойка в Чите! Записался на 14:00, заехал ровно в это время без единой минуты ожидания. После трехфазной мойки черный кузов горит как новый."
    },
    {
      id: 2,
      author: "Екатерина Соколова",
      car: "Mazda CX-5",
      rating: 5,
      text: "Очень вежливые администраторы, удобная зона ожидания с кофе. Сделали антидождь и комплекс — ни одного развода на стеклах и пластике."
    },
    {
      id: 3,
      author: "ООО «ЗабайкалЛогистик»",
      car: "Корпоративный автопарк (8 авто)",
      rating: 5,
      text: "Обслуживаем служебные машины по безналичному расчету с закрывающими документами. Всегда четко по графику и без накладок."
    }
  ]
};
`;

fs.writeFileSync("config.js", chitaConfig, "utf8");
console.log("CONFIG UPDATED TO CHITA & RUBLES!");
