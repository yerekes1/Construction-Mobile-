export type Role = "customer" | "worker" | "admin";

export type UserProfile = {
  id: string;
  role: Role;
  firstName: string;
  lastName: string;
  city: string;
  phone: string;
  rating?: number;
  isVerified: boolean;
  isIdentityVerified: boolean;
  avatarColor: string;
};

export type Review = {
  id: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type PortfolioItem = {
  id: string;
  title: string;
  category: string;
  status: "approved" | "pending";
};

export type Certificate = {
  id: string;
  title: string;
  issuedBy: string;
  issuedDate: string;
};

export type WorkerProfile = {
  id: string;
  userId: string;
  fullName: string;
  specialty: string;
  city: string;
  district: string;
  bio: string;
  rate: number;
  paymentType: string;
  currency: "KZT";
  experienceYears: number;
  availability: "available" | "busy";
  skills: string[];
  rating: number;
  reviewCount: number;
  totalJobs: number;
  promotionType?: "featured" | "top" | "premium";
  isVerified: boolean;
  isIdentityVerified: boolean;
  certificateCount: number;
  portfolio: PortfolioItem[];
  certificates: Certificate[];
  reviews: Review[];
};

export type JobStatus = "pending" | "accepted" | "completed" | "cancelled";

export type Job = {
  id: string;
  title: string;
  description: string;
  city: string;
  district: string;
  street: string;
  scheduledDate: string;
  budget: number;
  status: JobStatus;
  isOpen: boolean;
  customerId: string;
  workerId?: string;
  applicationCount: number;
  photoCount: number;
};

export type Application = {
  id: string;
  jobId: string;
  workerId: string;
  workerUserId?: string;
  workerName: string;
  workerSpecialty: string;
  rating: number;
  message: string;
  proposedPrice: number;
  status: "pending" | "accepted" | "rejected";
};

export type Message = {
  id: string;
  senderId: string;
  text: string;
  sentAt: string;
};

export type Conversation = {
  id: string;
  peerUserId?: string;
  peerName: string;
  peerRole: string;
  bookingId?: string;
  bookingLabel: string;
  unreadCount: number;
  messages: Message[];
};

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  kind: "message" | "review" | "booking" | "trust";
  createdAt: string;
  read: boolean;
};

export type DashboardMetric = {
  id: string;
  label: string;
  value: string;
  note: string;
};

export type VerificationFlags = {
  emailVerified: boolean;
  phoneVerified: boolean;
  identityVerified: boolean;
};

export type BookingStats = {
  totalBookings: number;
  completedBookings: number;
  averageRating: number;
};

export type CustomerPublicProfile = {
  id: string;
  firstName: string;
  lastName: string;
  city: string;
  address: string;
  state: string;
  postalCode: string;
  createdAt: string;
  trustScore: number;
  trustLevel: string;
  verificationFlags: VerificationFlags;
  bookingStats: BookingStats;
};

export type PromotionPricing = {
  id: string;
  promotionType: string;
  pricePerDay: number;
  minDurationDays: number;
  maxDurationDays: number;
  description: string;
  displayOrder: number;
};

export type PromotionHistory = {
  id: string;
  workerId: string;
  promotionType: string;
  paymentAmount?: number;
  durationDays: number;
  startedAt: string;
  expiresAt?: string;
  status: string;
  notes?: string;
};

export type PromotionRequest = {
  id: string;
  workerId: string;
  promotionType: string;
  durationDays: number;
  message: string;
  status: string;
  adminNotes?: string;
  reviewedAt?: string;
  createdAt: string;
};

export type ActiveAd = {
  id: number;
  slotId: string;
  title: string;
  imageUrl?: string;
  linkUrl?: string;
};

export type VerificationDocument = {
  id: string;
  documentType: string;
  fileUrl?: string;
  status: string;
  comment?: string;
  createdAt?: string;
  reviewedAt?: string;
};

export type AdminDashboardStats = {
  totalUsers: number;
  totalWorkers: number;
  totalBookings: number;
  activeBookings: number;
  completedBookings?: number;
  pendingVerifications?: number;
  pendingPromotionRequests?: number;
  pendingPortfolioItems?: number;
};

export type AdminUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  userType: Role;
  isActive: boolean;
  isVerified: boolean;
  isIdentityVerified?: boolean;
  createdAt?: string;
  lastLoginAt?: string;
};

export type AdminBooking = {
  id: string;
  title?: string;
  status?: string;
  totalCost?: number;
  isOpen?: boolean;
  createdAt?: string;
  scheduledDate?: string;
  customer?: {
    id?: string;
    user?: {
      firstName?: string;
      lastName?: string;
    };
  };
  worker?: {
    id?: string;
    user?: {
      firstName?: string;
      lastName?: string;
    };
  };
};
