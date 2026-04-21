import {
  Application,
  Conversation,
  DashboardMetric,
  Job,
  NotificationItem,
  UserProfile,
  WorkerProfile,
} from "../types/models";

export const categories = [
  "Ремонт квартиры",
  "Электрика",
  "Сантехника",
  "Кровельные работы",
  "Малярные работы",
  "Напольные работы",
  "Технадзор",
];

export const cities = ["Астана", "Алматы", "Шымкент", "Павлодар", "Тараз"];
export const supportConversationId = "conv-support";
export const supportGuides = [
  {
    id: "guide-1",
    title: "Как быстрее получить отклики",
    body: "Добавьте точный адрес, бюджет, сроки и 2-3 фотографии. Чем конкретнее заказ, тем быстрее мастера отвечают.",
  },
  {
    id: "guide-2",
    title: "Как выбрать исполнителя",
    body: "Сравнивайте рейтинг, отзывы, опыт и первое сообщение. Лучше выбирать мастера с понятным планом работ и прозрачной сметой.",
  },
  {
    id: "guide-3",
    title: "Когда писать в поддержку",
    body: "Обращайтесь, если есть вопросы по аккаунту, публикации заказа, откликам, сообщениям, оплате или статусам проверки.",
  },
];

export const customerProfile: UserProfile = {
  id: "customer-1",
  role: "customer",
  firstName: "Айдана",
  lastName: "Серик",
  city: "Астана",
  phone: "+7 777 111 22 33",
  isVerified: true,
  isIdentityVerified: true,
  avatarColor: "#C7B39A",
};

export const workerProfile: UserProfile = {
  id: "worker-1-user",
  role: "worker",
  firstName: "Нуржан",
  lastName: "Абылай",
  city: "Алматы",
  phone: "+7 701 555 44 33",
  rating: 4.9,
  isVerified: true,
  isIdentityVerified: true,
  avatarColor: "#7A8E9C",
};

export const workers: WorkerProfile[] = [
  {
    id: "worker-1",
    userId: "worker-1-user",
    fullName: "Нуржан Абылай",
    specialty: "Ремонт квартиры",
    city: "Алматы",
    district: "Бостандыкский",
    bio: "Веду проекты под ключ: от черновых работ до финальной отделки. Сильная сторона — спокойная коммуникация, прозрачная смета и фотоотчеты по этапам.",
    rate: 12000,
    paymentType: "за день",
    currency: "KZT",
    experienceYears: 11,
    availability: "available",
    skills: ["Ремонт квартиры", "Малярные работы", "Напольные работы"],
    rating: 4.9,
    reviewCount: 68,
    totalJobs: 112,
    promotionType: "premium",
    isVerified: true,
    isIdentityVerified: true,
    certificateCount: 4,
    portfolio: [
      { id: "p-1", title: "Квартира 84 м²", category: "Под ключ", status: "approved" },
      { id: "p-2", title: "Гостиная в теплой палитре", category: "Чистовая отделка", status: "approved" },
    ],
    certificates: [
      { id: "c-1", title: "Техника безопасности", issuedBy: "StroyMaster Center", issuedDate: "2025-02-12" },
      { id: "c-2", title: "Отделочные работы", issuedBy: "KazBuild Academy", issuedDate: "2024-11-04" },
    ],
    reviews: [
      { id: "r-1", author: "Айсулу Т.", rating: 5, comment: "Смета была прозрачной, сроки соблюдены, качество отличное.", createdAt: "2026-03-28" },
      { id: "r-2", author: "Данияр М.", rating: 5, comment: "Очень аккуратная команда и понятная коммуникация.", createdAt: "2026-03-17" },
    ],
  },
  {
    id: "worker-2",
    userId: "worker-2-user",
    fullName: "Ермек Сапар",
    specialty: "Электрика",
    city: "Астана",
    district: "Есильский",
    bio: "Монтаж, диагностика, силовые линии, освещение, щитовые. Работаю быстро, без лишнего шума и с понятным планом по безопасности.",
    rate: 8500,
    paymentType: "за час",
    currency: "KZT",
    experienceYears: 8,
    availability: "busy",
    skills: ["Электрика", "Аварийный ремонт", "Технадзор"],
    rating: 4.8,
    reviewCount: 41,
    totalJobs: 74,
    promotionType: "top",
    isVerified: true,
    isIdentityVerified: true,
    certificateCount: 3,
    portfolio: [
      { id: "p-3", title: "Освещение офиса", category: "Коммерческий объект", status: "approved" },
    ],
    certificates: [
      { id: "c-3", title: "Электробезопасность", issuedBy: "KazEnergy School", issuedDate: "2025-01-09" },
    ],
    reviews: [
      { id: "r-3", author: "Мирас Б.", rating: 5, comment: "Приехал вовремя, все сделал чисто и профессионально.", createdAt: "2026-03-09" },
    ],
  },
  {
    id: "worker-3",
    userId: "worker-3-user",
    fullName: "Карина Омарова",
    specialty: "Дизайнер",
    city: "Шымкент",
    district: "Абайский",
    bio: "Собираю спокойные современные интерьеры и визуализации, помогаю заказчикам принять решения заранее и без стресса.",
    rate: 15000,
    paymentType: "за проект",
    currency: "KZT",
    experienceYears: 6,
    availability: "available",
    skills: ["Дизайнер", "Ремонт квартиры", "Малярные работы"],
    rating: 4.7,
    reviewCount: 25,
    totalJobs: 39,
    promotionType: "featured",
    isVerified: true,
    isIdentityVerified: false,
    certificateCount: 2,
    portfolio: [
      { id: "p-4", title: "Soft minimal apartment", category: "Дизайн-проект", status: "approved" },
    ],
    certificates: [
      { id: "c-4", title: "Интерьерный дизайн", issuedBy: "Interior Lab", issuedDate: "2024-08-13" },
    ],
    reviews: [
      { id: "r-4", author: "Лаура К.", rating: 4, comment: "Очень приятный стиль и понятные решения по бюджету.", createdAt: "2026-02-25" },
    ],
  },
];

export const initialJobs: Job[] = [
  {
    id: "job-1",
    title: "Ремонт кухни 16 м²",
    description: "Нужна подготовка стен, укладка фартука и покраска. Желательно исполнитель с опытом под ключ.",
    city: "Астана",
    district: "Нура",
    street: "ул. Толе би, 12",
    scheduledDate: "2026-04-18",
    budget: 480000,
    status: "pending",
    isOpen: true,
    customerId: "customer-1",
    applicationCount: 2,
    photoCount: 5,
  },
  {
    id: "job-2",
    title: "Электрика в новой квартире",
    description: "Монтаж точек, щитка и сценариев освещения. План есть, нужен аккуратный монтаж.",
    city: "Алматы",
    district: "Медеуский",
    street: "пр. Абая, 112",
    scheduledDate: "2026-04-22",
    budget: 350000,
    status: "accepted",
    isOpen: false,
    customerId: "customer-1",
    workerId: "worker-2",
    applicationCount: 0,
    photoCount: 3,
  },
  {
    id: "job-3",
    title: "Срочный вызов: течь под раковиной",
    description: "Нужен мастер сегодня вечером. Желательно подтвержденный исполнитель.",
    city: "Алматы",
    district: "Алмалинский",
    street: "ул. Жандосова, 8",
    scheduledDate: "2026-04-10",
    budget: 35000,
    status: "pending",
    isOpen: true,
    customerId: "customer-2",
    applicationCount: 1,
    photoCount: 1,
  },
];

export const initialApplications: Application[] = [
  {
    id: "app-1",
    jobId: "job-1",
    workerId: "worker-1",
    workerName: "Нуржан Абылай",
    workerSpecialty: "Ремонт квартиры",
    rating: 4.9,
    message: "Могу взять проект под ключ, сделать поэтапную смету и присылать фото после каждого этапа.",
    proposedPrice: 460000,
    status: "pending",
  },
  {
    id: "app-2",
    jobId: "job-1",
    workerId: "worker-3",
    workerName: "Карина Омарова",
    workerSpecialty: "Дизайнер",
    rating: 4.7,
    message: "Могу начать с дизайн-плана и комплектации, затем подключить исполнителей по отделке.",
    proposedPrice: 520000,
    status: "pending",
  },
  {
    id: "app-3",
    jobId: "job-3",
    workerId: "worker-1",
    workerName: "Нуржан Абылай",
    workerSpecialty: "Ремонт квартиры",
    rating: 4.9,
    message: "Смогу подъехать сегодня после 19:00 и устранить проблему на месте.",
    proposedPrice: 30000,
    status: "pending",
  },
];

export const initialConversations: Conversation[] = [
  {
    id: supportConversationId,
    peerName: "Поддержка StroyMaster",
    peerRole: "Служба поддержки",
    bookingLabel: "Помощь по аккаунту, заказам и оплате",
    unreadCount: 1,
    messages: [
      {
        id: "m-support-1",
        senderId: "support-agent",
        text: "Здравствуйте! Мы на связи и готовы помочь с аккаунтом, заказами или откликами.",
        sentAt: "2026-04-10T08:30:00",
      },
      {
        id: "m-support-2",
        senderId: "support-agent",
        text: "Опишите вопрос в одном сообщении, и поддержка ответит в этом чате.",
        sentAt: "2026-04-10T08:31:00",
      },
    ],
  },
  {
    id: "conv-1",
    peerName: "Ермек Сапар",
    peerRole: "Электрик",
    bookingLabel: "Электрика в новой квартире",
    unreadCount: 2,
    messages: [
      { id: "m-1", senderId: "customer-1", text: "Здравствуйте, когда сможете начать разводку?", sentAt: "2026-04-09T10:15:00" },
      { id: "m-2", senderId: "worker-2-user", text: "Добрый день. Могу выйти в понедельник, сначала сделаем осмотр.", sentAt: "2026-04-09T10:18:00" },
      { id: "m-3", senderId: "worker-2-user", text: "Если удобно, вечером пришлю список материалов.", sentAt: "2026-04-09T10:19:00" },
    ],
  },
  {
    id: "conv-2",
    peerName: "Айдана Серик",
    peerRole: "Заказчик",
    bookingLabel: "Ремонт кухни 16 м²",
    unreadCount: 0,
    messages: [
      { id: "m-4", senderId: "customer-1", text: "Здравствуйте, увидела ваш отклик. Можете расписать этапы работ?", sentAt: "2026-04-08T17:10:00" },
      { id: "m-5", senderId: "worker-1-user", text: "Да, конечно. Сначала подготовка и замеры, затем закуп и этапы отделки.", sentAt: "2026-04-08T17:14:00" },
    ],
  },
];

export const initialNotifications: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Новый отклик на заказ",
    body: "По проекту «Ремонт кухни 16 м²» пришел новый отклик.",
    kind: "booking",
    createdAt: "2026-04-10T09:00:00",
    read: false,
  },
  {
    id: "notif-2",
    title: "Новое сообщение",
    body: "Ермек Сапар уточнил сроки по электрике.",
    kind: "message",
    createdAt: "2026-04-09T10:19:00",
    read: false,
  },
  {
    id: "notif-3",
    title: "Проверка профиля подтверждена",
    body: "Документы мастера проверены, бейдж доверия активен.",
    kind: "trust",
    createdAt: "2026-04-07T15:45:00",
    read: true,
  },
];

export const customerMetrics: DashboardMetric[] = [
  { id: "cm-1", label: "Активные проекты", value: "2", note: "1 открытый тендер и 1 назначенный мастер" },
  { id: "cm-2", label: "Отклики", value: "3", note: "Живой спрос по текущим заказам" },
  { id: "cm-3", label: "Расходы", value: "830 000 ₸", note: "Подтвержденные работы за месяц" },
];

export const workerMetrics: DashboardMetric[] = [
  { id: "wm-1", label: "Доход месяца", value: "1 240 000 ₸", note: "Из завершенных и активных заказов" },
  { id: "wm-2", label: "Рейтинг", value: "4.9", note: "На основе 68 отзывов" },
  { id: "wm-3", label: "Свободные слоты", value: "3", note: "На ближайшие 14 дней" },
];
