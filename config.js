export const siteConfig = {
  // Данные облачной базы Supabase
  supabase: {
    url: "https://grtoenitrayndfqxesmj.supabase.co",
    anonKey: "sb_publishable_Rl3cOJpVSE5vJ0r_Tf3pwg_tn6cYvgN",
  },

  brand: {
    name: "AQUA JET ALMATY",
    slogan: "Премиальный уход за вашим авто за 30 минут",
    city: "Алматы",
    address: "пр. Аль-Фараби, 77/8 (паркинг Esentai)",
    workingHours: "Ежедневно с 08:00 до 23:00",
    currency: "₸",
    // Количество одновременно работающих боксов на автомойке (1 = на одно время записывается только 1 авто)
    baysCount: 1,
    mapEmbedUrl:
      "https://yandex.ru/map-widget/v1/?ll=76.928610%2C43.218330&z=15&pt=76.928610,43.218330,pm2rdm",
  },

  contacts: {
    phone: "+7 (777) 123-45-67",
    phoneRaw: "+77771234567",
    socials: {
      telegram: "https://t.me/aquajet_almaty",
      max: "https://max.ru/aquajet_almaty",
      instagram: "https://instagram.com/aquajet_almaty",
    },
  },

  authUsers: [
    { login: "owner", password: "123", role: "owner", name: "Владелец (Алихан)" },
    { login: "admin", password: "123", role: "admin", name: "Администратор (Динара)" },
  ],

  timeSlots: [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
    "18:00", "19:00", "20:00", "21:00", "22:00"
  ],

  services: [
    {
      id: "demo",
      title: "Demo — Тестовая экспресс-мойка",
      description: "Демонстрационная услуга для проверки работы онлайн-записи и расчета стоимости.",
      price: 500,
      durationMin: 10,
      category: "Тест",
      image: "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "complex-3phase",
      title: "Трехфазная нано-мойка кузова",
      description: "Бесконтактная мойка, ручная чистка пористой губкой, консервация воском и сушка турбосушкой.",
      price: 6500,
      durationMin: 40,
      category: "Популярное",
      image: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "express-body",
      title: "Экспресс-мойка кузова",
      description: "Быстрое удаление дорожной пыли и грязи активной пеной без протирки.",
      price: 3000,
      durationMin: 20,
      category: "Быстро",
      image: "https://images.unsplash.com/photo-1605152276897-4f618f831968?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "interior-clean",
      title: "Влажная уборка салона и багажника",
      description: "Пылесос всех поверхностей, очистка пластика матовым полиролем, мойка стекол изнутри.",
      price: 4500,
      durationMin: 35,
      category: "Салон",
      image: "https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "hard-wax",
      title: "Покрытие твердым воском",
      description: "Глубокий блеск и гидрофобный эффект на 3–4 недели. Защита от реагентов.",
      price: 8000,
      durationMin: 45,
      category: "Защита",
      image: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "engine-wash",
      title: "Безопасная мойка двигателя паром",
      description: "Деликатная очистка подкапотного пространства диэлектрическим гелем и консервация.",
      price: 7000,
      durationMin: 50,
      category: "Детейлинг",
      image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "leather-care",
      title: "Чистка и кондиционирование кожи",
      description: "Очистка кожаных сидений и пропитка натуральным бальзамом от растрескивания.",
      price: 6000,
      durationMin: 40,
      category: "Салон",
      image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "corporate-fleet",
      title: "Корпоративное обслуживание (B2B)",
      description: "Комплексная мойка автопарка по безналичному расчету с закрывающими документами (ЭСФ/АВР).",
      price: 5500,
      durationMin: 35,
      category: "Для бизнеса",
      image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
    },
  ],

  reviews: [
    {
      id: 1,
      author: "Ерлан Садыков",
      car: "Toyota Camry 75",
      rating: 5,
      text: "Записался онлайн за минуту, заехал ровно в 14:00 без очереди. За 35 минут отмыли идеально, ни одного развода на черном кузове.",
    },
    {
      id: 2,
      author: "Айгерим Нурланова",
      car: "Zeekr 001",
      rating: 5,
      text: "Очень бережно относятся к электромобилям. Уютная зона ожидания с хорошим кофе, а главное — точное соблюдение времени.",
    },
    {
      id: 3,
      author: "ТОО «Almaty Logistics»",
      car: "Корпоративный клиент (12 авто)",
      rating: 5,
      text: "Обслуживаем служебный парк по договору. Удобно, что водители сами выбирают слоты на сайте, а в конце месяца получаем акты.",
    },
  ],
};
