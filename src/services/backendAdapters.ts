import {
  Application,
  Conversation,
  Job,
  Message,
  NotificationItem,
  Role,
  UserProfile,
  WorkerProfile,
} from "../types/models";

const avatarPalette = ["#C7B39A", "#7A8E9C", "#B5A48C", "#8FA27C", "#B9B0A2"];

function pickAvatarColor(seed: string) {
  const value = seed.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return avatarPalette[value % avatarPalette.length];
}

function fullName(firstName?: string, lastName?: string) {
  const value = [firstName, lastName].filter(Boolean).join(" ").trim();
  return value || "Без имени";
}

function isoDate(value?: string) {
  if (!value) {
    return new Date().toISOString();
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function dayDate(value?: string) {
  return isoDate(value).slice(0, 10);
}

function asNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asPromotionType(value?: string, isPromoted?: boolean): WorkerProfile["promotionType"] {
  if (value === "featured" || value === "top" || value === "premium") {
    return value;
  }

  return isPromoted ? "featured" : undefined;
}

export type BackendUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  userType: Role;
  avatarUrl?: string;
  isVerified?: boolean;
  isIdentityVerified?: boolean;
};

export type BackendCustomer = {
  id: string;
  userId: string;
  city?: string;
  address?: string;
  state?: string;
  postalCode?: string;
};

export type BackendPortfolio = {
  id: string;
  title?: string;
  description?: string;
  status?: "approved" | "pending" | "rejected";
};

export type BackendCertificate = {
  id: string;
  title: string;
  issuedBy?: string;
  issuedDate?: string;
};

export type BackendWorker = {
  id: string;
  userId: string;
  user?: BackendUser;
  specialty?: string;
  hourlyRate?: number;
  paymentType?: string;
  currency?: string;
  experienceYears?: number;
  bio?: string;
  location?: string;
  availabilityStatus?: string;
  rating?: number;
  totalReviews?: number;
  totalJobs?: number;
  skills?: string[];
  portfolio?: BackendPortfolio[];
  certificates?: BackendCertificate[];
  isPromoted?: boolean;
  promotionType?: string;
};

export type BackendBooking = {
  id: string;
  customerId: string;
  customer?: {
    id: string;
    user?: BackendUser;
  };
  workerId?: string | null;
  worker?: BackendWorker | null;
  isOpen?: boolean;
  title?: string;
  description?: string;
  scheduledDate?: string;
  location?: string;
  city?: string;
  district?: string;
  street?: string;
  photos?: string[];
  status?: string;
  totalCost?: number;
  createdAt?: string;
};

export type BackendApplication = {
  id: string;
  bookingId: string;
  booking?: BackendBooking;
  workerId: string;
  worker?: BackendWorker;
  message?: string;
  proposedPrice?: number;
  status?: "pending" | "accepted" | "rejected";
  createdAt?: string;
};

export type BackendMessage = {
  id: string;
  bookingId?: string | null;
  senderId: string;
  receiverId: string;
  content: string;
  isRead?: boolean;
  createdAt?: string;
};

export type BackendConversationSummary = {
  userId: string;
  bookingId?: string;
  otherUser?: {
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
  };
  lastMessage?: {
    id?: string;
    content?: string;
    createdAt?: string;
  };
  unreadCount?: number;
};

export function toUserProfile(
  user: BackendUser,
  role: Role,
  options?: {
    city?: string;
  }
): UserProfile {
  return {
    id: user.id,
    role,
    firstName: user.firstName,
    lastName: user.lastName,
    city: options?.city || "Город не указан",
    phone: user.phone || "Телефон не указан",
    isVerified: Boolean(user.isVerified),
    isIdentityVerified: Boolean(user.isIdentityVerified),
    avatarColor: pickAvatarColor(user.id),
  };
}

export function toWorkerProfile(worker: BackendWorker): WorkerProfile {
  const workerName = fullName(worker.user?.firstName, worker.user?.lastName);
  const specialty = worker.specialty || "Строительные работы";
  const location = worker.location || "Локация не указана";
  const skills = worker.skills && worker.skills.length > 0 ? worker.skills : [specialty];

  return {
    id: worker.id,
    userId: worker.userId,
    fullName: workerName,
    specialty,
    city: location,
    district: location,
    bio: worker.bio || "Профиль мастера скоро будет дополнен.",
    rate: asNumber(worker.hourlyRate),
    paymentType: worker.paymentType || "за проект",
    currency: "KZT",
    experienceYears: asNumber(worker.experienceYears),
    availability: worker.availabilityStatus === "busy" ? "busy" : "available",
    skills,
    rating: asNumber(worker.rating),
    reviewCount: asNumber(worker.totalReviews),
    totalJobs: asNumber(worker.totalJobs),
    promotionType: asPromotionType(worker.promotionType, worker.isPromoted),
    isVerified: Boolean(worker.user?.isVerified),
    isIdentityVerified: Boolean(worker.user?.isIdentityVerified),
    certificateCount: worker.certificates?.length || 0,
    portfolio:
      worker.portfolio?.map((item) => ({
        id: item.id,
        title: item.title || "Работа без названия",
        category: item.description || "Портфолио",
        status: item.status === "approved" ? "approved" : "pending",
      })) || [],
    certificates:
      worker.certificates?.map((item) => ({
        id: item.id,
        title: item.title,
        issuedBy: item.issuedBy || "Не указан",
        issuedDate: dayDate(item.issuedDate),
      })) || [],
    reviews: [],
  };
}

function normalizeJobStatus(status?: string): Job["status"] {
  switch (status) {
    case "accepted":
      return "accepted";
    case "completed":
      return "completed";
    case "cancelled":
      return "cancelled";
    default:
      return "pending";
  }
}

export function toJob(
  booking: BackendBooking,
  applicationCountByBookingId: Record<string, number>
): Job {
  const customerUserId = booking.customer?.user?.id || booking.customerId;

  return {
    id: booking.id,
    title: booking.title || "Проект без названия",
    description: booking.description || "Описание проекта пока не добавлено.",
    city: booking.city || "Город не указан",
    district: booking.district || "Район не указан",
    street: booking.street || booking.location || "Адрес не указан",
    scheduledDate: dayDate(booking.scheduledDate || booking.createdAt),
    budget: asNumber(booking.totalCost),
    status: normalizeJobStatus(booking.status),
    isOpen: booking.isOpen ?? booking.status === "open",
    customerId: customerUserId,
    workerId: booking.workerId || booking.worker?.id || undefined,
    applicationCount: applicationCountByBookingId[booking.id] || 0,
    photoCount: booking.photos?.length || 0,
  };
}

export function toApplication(application: BackendApplication): Application {
  const worker = application.worker;

  return {
    id: application.id,
    jobId: application.bookingId,
    workerId: application.workerId,
    workerUserId: worker?.user?.id,
    workerName: fullName(worker?.user?.firstName, worker?.user?.lastName),
    workerSpecialty: worker?.specialty || "Специалист",
    rating: asNumber(worker?.rating),
    message: application.message || "Сообщение не добавлено.",
    proposedPrice: asNumber(application.proposedPrice),
    status: application.status || "pending",
  };
}

export function toMessage(message: BackendMessage): Message {
  return {
    id: message.id,
    senderId: message.senderId,
    text: message.content,
    sentAt: isoDate(message.createdAt),
  };
}

export function toConversation(
  summary: BackendConversationSummary,
  messages: Message[],
  bookingTitleById: Record<string, string>
): Conversation {
  const peerName = fullName(summary.otherUser?.firstName, summary.otherUser?.lastName);
  const bookingLabel = summary.bookingId
    ? bookingTitleById[summary.bookingId] || "Диалог по заказу"
    : "Личный диалог";

  return {
    id: summary.bookingId ? `${summary.bookingId}:${summary.userId}` : summary.userId,
    peerUserId: summary.userId,
    peerName,
    peerRole: "Пользователь",
    bookingId: summary.bookingId,
    bookingLabel,
    unreadCount: summary.unreadCount || 0,
    messages:
      messages.length > 0
        ? messages
        : [
            {
              id: summary.lastMessage?.id || `preview-${summary.userId}`,
              senderId: summary.userId,
              text: summary.lastMessage?.content || "Новых сообщений пока нет.",
              sentAt: isoDate(summary.lastMessage?.createdAt),
            },
          ],
  };
}

export function buildNotifications(input: {
  jobs: Job[];
  applications: Application[];
  conversations: Conversation[];
}): NotificationItem[] {
  const applicationNotifications = input.applications
    .filter((item) => item.status === "pending")
    .slice(0, 6)
    .map<NotificationItem>((item) => ({
      id: `application-${item.id}`,
      title: "Новый отклик",
      body: `${item.workerName} отправил предложение по вашему заказу.`,
      kind: "booking",
      createdAt: new Date().toISOString(),
      read: false,
    }));

  const messageNotifications = input.conversations
    .filter((item) => item.unreadCount > 0)
    .slice(0, 6)
    .map<NotificationItem>((item) => ({
      id: `conversation-${item.id}`,
      title: "Новые сообщения",
      body: `${item.peerName}: ${item.messages[item.messages.length - 1]?.text || "Откройте диалог"}`,
      kind: "message",
      createdAt: item.messages[item.messages.length - 1]?.sentAt || new Date().toISOString(),
      read: false,
    }));

  const statusNotifications = input.jobs
    .filter((item) => item.status === "accepted" || item.status === "completed")
    .slice(0, 6)
    .map<NotificationItem>((item) => ({
      id: `job-${item.id}-${item.status}`,
      title: item.status === "completed" ? "Заказ завершён" : "Исполнитель назначен",
      body:
        item.status === "completed"
          ? `Проект «${item.title}» отмечен как завершённый.`
          : `По проекту «${item.title}» уже выбран исполнитель.`,
      kind: "booking",
      createdAt: new Date().toISOString(),
      read: false,
    }));

  return [...messageNotifications, ...applicationNotifications, ...statusNotifications].slice(0, 12);
}
