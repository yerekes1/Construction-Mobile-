import { NativeModules, Platform } from "react-native";
import type { UploadAsset } from "../utils/upload";

const DEFAULT_API_PORT = "8080";

function getLoopbackHost() {
  return Platform.OS === "android" ? "10.0.2.2" : "localhost";
}

function getMetroHost() {
  const scriptURL = NativeModules.SourceCode?.scriptURL;

  if (!scriptURL) {
    return undefined;
  }

  try {
    const { hostname } = new URL(scriptURL);

    if (!hostname || hostname === "0.0.0.0" || hostname === "::1") {
      return getLoopbackHost();
    }

    if (Platform.OS === "android" && (hostname === "localhost" || hostname === "127.0.0.1")) {
      return "10.0.2.2";
    }

    return hostname;
  } catch {
    return undefined;
  }
}

function resolveRawApiBaseUrl() {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

  if (envUrl) {
    return envUrl;
  }

  const metroHost = getMetroHost();
  const host = metroHost || getLoopbackHost();

  return `http://${host}:${DEFAULT_API_PORT}/api`;
}

const RAW_API_BASE_URL = resolveRawApiBaseUrl();

type RequestOptions = RequestInit & {
  token?: string;
};

type WorkerFilters = {
  specialty?: string;
  location?: string;
  minRate?: number;
  maxRate?: number;
  availability?: string;
};

type RegisterPayload = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  userType: "customer" | "worker" | "admin";
  specialty?: string;
  hourlyRate?: number;
  paymentType?: string;
  currency?: string;
  experienceYears?: number;
  bio?: string;
  location?: string;
  skills?: string[];
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
};

type LoginPayload = {
  email: string;
  password: string;
};

type UpdateProfilePayload = {
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatarUrl?: string;
};

type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

type CreateReviewPayload = {
  bookingId: string;
  customerId?: string;
  rating: number;
  comment: string;
};

type UploadDocumentPayload = {
  document: UploadAsset;
  documentType: string;
};

type UploadPortfolioPayload = {
  title: string;
  description?: string;
  images: UploadAsset[];
};

type UploadCertificatePayload = {
  title: string;
  issuedBy: string;
  issuedDate?: string;
  file: UploadAsset;
};

type SaveAdPayload = {
  slotId: string;
  title: string;
  linkUrl?: string;
  startsAt?: string;
  endsAt?: string;
  isActive: boolean;
  image?: UploadAsset;
};

type CreateBookingPayload = {
  workerId?: string;
  title?: string;
  description?: string;
  location?: string;
  city?: string;
  district?: string;
  street?: string;
  scheduledDate?: string;
  totalCost?: number;
  photos?: string[];
  isOpen?: boolean;
  status?: string;
};

type CreateApplicationPayload = {
  bookingId: string;
  message: string;
  proposedPrice: number;
};

type SendMessagePayload = {
  receiverId: string;
  content: string;
  bookingId?: string;
};

type ReviewVerificationPayload = {
  comment?: string;
};

function normalizeBaseUrl(url: string) {
  const trimmed = url.replace(/\/+$/g, "");
  if (trimmed.endsWith("/api")) {
    return trimmed;
  }
  return `${trimmed}/api`;
}

function isFormDataBody(body: BodyInit | null | undefined): body is FormData {
  return typeof FormData !== "undefined" && body instanceof FormData;
}

function appendUploadAsset(formData: FormData, field: string, asset: UploadAsset) {
  formData.append(field, {
    uri: asset.uri,
    name: asset.name,
    type: asset.type,
  } as unknown as Blob);
}

function withQuery(path: string, query?: Record<string, string | number | undefined>) {
  if (!query) {
    return path;
  }

  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const queryString = params.toString();
  return queryString ? `${path}?${queryString}` : path;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      typeof body === "object" && body !== null
        ? (body.message as string) || (body.error as string) || `API request failed: ${response.status}`
        : `API request failed: ${response.status}`;
    throw new Error(message);
  }

  return body as T;
}

export const API_BASE_URL = normalizeBaseUrl(RAW_API_BASE_URL);

export const endpoints = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    me: "/auth/me",
    profile: (userId: string) => `/auth/profile/${userId}`,
    avatar: (userId: string) => `/auth/profile/${userId}/avatar`,
    changePassword: (userId: string) => `/auth/profile/${userId}/password`,
  },
  workers: {
    list: "/workers",
    byId: (workerId: string) => `/workers/${workerId}`,
    byUserId: (userId: string) => `/workers/user/${userId}`,
    search: "/workers/search",
    filter: "/workers/filter",
    reviews: (workerId: string) => `/workers/${workerId}/reviews`,
  },
  customers: {
    byId: (customerId: string) => `/customers/${customerId}`,
    byUserId: (userId: string) => `/customers/user/${userId}`,
    publicProfile: (customerId: string) => `/customers/${customerId}/public-profile`,
    bookings: (customerId: string) => `/customers/${customerId}/bookings`,
    reviews: (customerId: string) => `/customers/${customerId}/reviews-from-workers`,
    createReview: (customerId: string) => `/customers/${customerId}/reviews`,
    favorites: (customerId: string) => `/customers/${customerId}/favorites`,
    favorite: (customerId: string, workerId: string) => `/customers/${customerId}/favorites/${workerId}`,
  },
  bookings: {
    create: "/bookings",
    mine: (userId: string) => `/bookings/user/${userId}`,
    worker: (workerId: string) => `/bookings/worker/${workerId}`,
    open: "/bookings/open",
    accept: (bookingId: string) => `/bookings/${bookingId}/accept`,
    decline: (bookingId: string) => `/bookings/${bookingId}/decline`,
    complete: (bookingId: string) => `/bookings/${bookingId}/complete`,
    claim: (bookingId: string) => `/bookings/${bookingId}/claim`,
    uploadPhotos: "/bookings/photos/upload",
  },
  applications: {
    create: "/applications",
    mine: "/applications/my",
    customer: "/applications/customer",
    booking: (bookingId: string) => `/applications/booking/${bookingId}`,
    accept: (applicationId: string) => `/applications/${applicationId}/accept`,
    reject: (applicationId: string) => `/applications/${applicationId}/reject`,
  },
  messages: {
    create: "/messages",
    conversations: "/messages/conversations",
    thread: (userId: string) => `/messages/${userId}`,
    booking: (bookingId: string) => `/messages/booking/${bookingId}`,
    markAsRead: (messageId: string) => `/messages/${messageId}/read`,
    markBookingRead: (bookingId: string) => `/messages/booking/${bookingId}/read`,
  },
  verification: {
    upload: "/verification/upload",
    documents: "/verification/my-documents",
    status: "/verification/status",
    document: (documentId: string) => `/verification/${documentId}`,
  },
  promotions: {
    pricing: "/promotions/pricing",
    topWorkers: "/promotions/top-workers",
    history: (workerId: string) => `/promotions/workers/${workerId}/history`,
    request: "/workers/request-promotion",
    myRequests: "/workers/my-promotion-requests",
  },
  ads: {
    admin: "/admin/ads",
    active: "/ads/active",
    impression: (adId: number) => `/ads/${adId}/impression`,
    click: (adId: number) => `/ads/${adId}/click`,
  },
  portfolio: {
    upload: "/workers/portfolio",
    byWorker: (workerId: string) => `/workers/${workerId}/portfolio`,
    item: (itemId: string) => `/workers/portfolio/${itemId}`,
    pending: "/admin/portfolio/pending",
    approve: (itemId: string) => `/admin/portfolio/${itemId}/approve`,
    reject: (itemId: string) => `/admin/portfolio/${itemId}/reject`,
  },
  certificates: {
    upload: "/workers/certificates",
    item: (certificateId: string) => `/workers/certificates/${certificateId}`,
  },
  admin: {
    dashboard: "/admin/dashboard",
    users: "/admin/users",
    userStatus: (userId: string) => `/admin/users/${userId}/toggle-status`,
    userVerification: (userId: string) => `/admin/users/${userId}/toggle-verification`,
    user: (userId: string) => `/admin/users/${userId}`,
    bookings: "/admin/bookings",
    verifyWorker: (workerId: string) => `/admin/workers/${workerId}/verify`,
    verifications: "/admin/verifications",
    verificationDownload: (documentId: string) => `/admin/verifications/${documentId}/download`,
    verificationApprove: (documentId: string) => `/admin/verifications/${documentId}/approve`,
    verificationReject: (documentId: string) => `/admin/verifications/${documentId}/reject`,
    verificationRework: (documentId: string) => `/admin/verifications/${documentId}/rework`,
    promotionRequests: "/admin/promotion-requests",
    promotionApprove: (requestId: string) => `/admin/promotion-requests/${requestId}/approve`,
    promotionReject: (requestId: string) => `/admin/promotion-requests/${requestId}/reject`,
    promoteWorker: (workerId: string) => `/admin/workers/${workerId}/promote`,
    cancelPromotion: (workerId: string) => `/admin/workers/${workerId}/cancel-promotion`,
  },
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options;
  const requestUrl = `${API_BASE_URL}${path}`;
  const bodyIsFormData = isFormDataBody(rest.body);

  try {
    const response = await fetch(requestUrl, {
      ...rest,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(bodyIsFormData ? {} : { "Content-Type": "application/json" }),
        ...headers,
      },
    });

    return parseResponse<T>(response);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `Network request failed. Проверьте, что сервер API запущен и доступен по адресу ${requestUrl}.`
      );
    }

    throw error;
  }
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiRequest<{ token: string; user: unknown }>(endpoints.auth.login, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  register: (payload: RegisterPayload) =>
    apiRequest<{ user: unknown; message: string }>(endpoints.auth.register, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getCurrentUser: (token: string) =>
    apiRequest<{ user: unknown }>(endpoints.auth.me, {
      method: "GET",
      token,
    }),
  updateProfile: (userId: string, payload: UpdateProfilePayload, token: string) =>
    apiRequest<{ user: unknown; message: string }>(endpoints.auth.profile(userId), {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    }),
  uploadAvatar: (userId: string, asset: UploadAsset, token: string) => {
    const formData = new FormData();
    appendUploadAsset(formData, "avatar", asset);

    return apiRequest<{ avatarUrl?: string; user?: unknown; message?: string }>(
      endpoints.auth.avatar(userId),
      {
        method: "POST",
        token,
        body: formData,
      }
    );
  },
  deleteAvatar: (userId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.auth.avatar(userId), {
      method: "DELETE",
      token,
    }),
  changePassword: (userId: string, payload: ChangePasswordPayload, token: string) =>
    apiRequest<{ message: string }>(endpoints.auth.changePassword(userId), {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    }),
};

export const workersApi = {
  getAll: (filters?: WorkerFilters) =>
    apiRequest<{ workers: unknown[]; count: number }>(
      withQuery(endpoints.workers.list, filters),
      { method: "GET" }
    ),
  getById: (workerId: string) =>
    apiRequest<{ worker: unknown }>(endpoints.workers.byId(workerId), {
      method: "GET",
    }),
  getByUserId: (userId: string, token: string) =>
    apiRequest<{ worker: unknown }>(endpoints.workers.byUserId(userId), {
      method: "GET",
      token,
    }),
  search: (query: string) =>
    apiRequest<{ workers: unknown[]; count: number }>(
      withQuery(endpoints.workers.search, { q: query }),
      { method: "GET" }
    ),
  filterBySkill: (skill: string) =>
    apiRequest<{ workers: unknown[]; count: number }>(
      withQuery(endpoints.workers.filter, { skill }),
      { method: "GET" }
    ),
  update: (workerId: string, payload: Record<string, unknown>, token: string) =>
    apiRequest<{ worker: unknown; message: string }>(endpoints.workers.byId(workerId), {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    }),
};

export const bookingsApi = {
  create: (payload: CreateBookingPayload, token: string) =>
    apiRequest<{ booking: unknown; message: string }>(endpoints.bookings.create, {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
  getUserBookings: (userId: string, token: string) =>
    apiRequest<{ bookings: unknown[]; count: number }>(endpoints.bookings.mine(userId), {
      method: "GET",
      token,
    }),
  getWorkerBookings: (workerId: string, token: string) =>
    apiRequest<{ bookings: unknown[]; count: number }>(endpoints.bookings.worker(workerId), {
      method: "GET",
      token,
    }),
  getOpenBookings: (token: string) =>
    apiRequest<{ bookings: unknown[]; count: number }>(endpoints.bookings.open, {
      method: "GET",
      token,
    }),
  accept: (bookingId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.bookings.accept(bookingId), {
      method: "PUT",
      token,
    }),
  decline: (bookingId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.bookings.decline(bookingId), {
      method: "PUT",
      token,
    }),
  complete: (bookingId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.bookings.complete(bookingId), {
      method: "PUT",
      token,
    }),
  claim: (bookingId: string, workerId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.bookings.claim(bookingId), {
      method: "PUT",
      token,
      body: JSON.stringify({ workerId }),
    }),
  uploadPhotos: (assets: UploadAsset[], token: string) => {
    const formData = new FormData();
    assets.forEach((asset) => appendUploadAsset(formData, "photos", asset));

    return apiRequest<{ photos: string[] }>(endpoints.bookings.uploadPhotos, {
      method: "POST",
      token,
      body: formData,
    });
  },
};

export const customersApi = {
  getById: (customerId: string, token: string) =>
    apiRequest<{ customer: unknown }>(endpoints.customers.byId(customerId), {
      method: "GET",
      token,
    }),
  getByUserId: (userId: string, token: string) =>
    apiRequest<{ customer: unknown }>(endpoints.customers.byUserId(userId), {
      method: "GET",
      token,
    }),
  getPublicProfile: (customerId: string, token: string) =>
    apiRequest<{ customer: unknown }>(endpoints.customers.publicProfile(customerId), {
      method: "GET",
      token,
    }),
  update: (customerId: string, payload: Record<string, unknown>, token: string) =>
    apiRequest<{ customer: unknown; message: string }>(endpoints.customers.byId(customerId), {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    }),
  getBookings: (customerId: string, token: string) =>
    apiRequest<{ bookings: unknown[]; count: number }>(endpoints.customers.bookings(customerId), {
      method: "GET",
      token,
    }),
  getReviews: (customerId: string, token: string) =>
    apiRequest<{ reviews: unknown[]; count: number }>(endpoints.customers.reviews(customerId), {
      method: "GET",
      token,
    }),
  createReview: (customerId: string, payload: CreateReviewPayload, token: string) =>
    apiRequest<{ review: unknown; message: string }>(endpoints.customers.createReview(customerId), {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
  createReviewWithMedia: (customerId: string, payload: CreateReviewPayload, media: UploadAsset[], token: string) => {
    const formData = new FormData();
    formData.append("bookingId", payload.bookingId);
    formData.append("rating", String(payload.rating));
    formData.append("comment", payload.comment);
    media.forEach((asset) => appendUploadAsset(formData, "media", asset));

    return apiRequest<{ review: unknown; message: string }>(endpoints.customers.createReview(customerId), {
      method: "POST",
      token,
      body: formData,
    });
  },
  getFavorites: (customerId: string, token: string) =>
    apiRequest<{ workers: unknown[]; count: number }>(endpoints.customers.favorites(customerId), {
      method: "GET",
      token,
    }),
  addFavorite: (customerId: string, workerId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.customers.favorites(customerId), {
      method: "POST",
      token,
      body: JSON.stringify({ workerId }),
    }),
  removeFavorite: (customerId: string, workerId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.customers.favorite(customerId, workerId), {
      method: "DELETE",
      token,
    }),
};

export const applicationsApi = {
  create: (payload: CreateApplicationPayload, token: string) =>
    apiRequest<{ application: unknown; message: string }>(endpoints.applications.create, {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
  getMine: (token: string) =>
    apiRequest<{ applications: unknown[] }>(endpoints.applications.mine, {
      method: "GET",
      token,
    }),
  getCustomerApplications: (token: string) =>
    apiRequest<{ applications: unknown[] }>(endpoints.applications.customer, {
      method: "GET",
      token,
    }),
  getByBooking: (bookingId: string, token: string) =>
    apiRequest<{ applications: unknown[] }>(endpoints.applications.booking(bookingId), {
      method: "GET",
      token,
    }),
  accept: (applicationId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.applications.accept(applicationId), {
      method: "PUT",
      token,
    }),
  reject: (applicationId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.applications.reject(applicationId), {
      method: "PUT",
      token,
    }),
};

export const messagesApi = {
  getConversations: (token: string) =>
    apiRequest<{ conversations: unknown[]; count: number }>(endpoints.messages.conversations, {
      method: "GET",
      token,
    }),
  getThread: (userId: string, token: string) =>
    apiRequest<{ messages: unknown[]; count: number }>(endpoints.messages.thread(userId), {
      method: "GET",
      token,
    }),
  getBookingMessages: (bookingId: string, token: string) =>
    apiRequest<{ messages: unknown[]; count: number }>(endpoints.messages.booking(bookingId), {
      method: "GET",
      token,
    }),
  send: (payload: SendMessagePayload, token: string) =>
    apiRequest<{ message: unknown; status: string }>(endpoints.messages.create, {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
  markAsRead: (messageId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.messages.markAsRead(messageId), {
      method: "PATCH",
      token,
    }),
  markBookingAsRead: (bookingId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.messages.markBookingRead(bookingId), {
      method: "PATCH",
      token,
    }),
};

export const verificationApi = {
  uploadDocument: (payload: UploadDocumentPayload, token: string) => {
    const formData = new FormData();
    appendUploadAsset(formData, "document", payload.document);
    formData.append("documentType", payload.documentType);

    return apiRequest<unknown>(endpoints.verification.upload, {
      method: "POST",
      token,
      body: formData,
    });
  },
  getMyDocuments: (token: string) =>
    apiRequest<unknown[]>(endpoints.verification.documents, {
      method: "GET",
      token,
    }),
  getStatus: (token: string) =>
    apiRequest<{
      isIdentityVerified: boolean;
      latestStatus?: string;
      documents: unknown[];
    }>(endpoints.verification.status, {
      method: "GET",
      token,
    }),
  deleteDocument: (documentId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.verification.document(documentId), {
      method: "DELETE",
      token,
    }),
};

export const reviewsApi = {
  getWorkerReviews: (workerId: string) =>
    apiRequest<{ reviews: unknown[]; count: number }>(endpoints.workers.reviews(workerId), {
      method: "GET",
    }),
  createReview: (workerId: string, payload: CreateReviewPayload, token: string) =>
    apiRequest<{ review: unknown; message: string }>(endpoints.workers.reviews(workerId), {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
  createReviewWithMedia: (workerId: string, payload: CreateReviewPayload, media: UploadAsset[], token: string) => {
    const formData = new FormData();
    formData.append("bookingId", payload.bookingId);
    formData.append("customerId", payload.customerId || "");
    formData.append("rating", String(payload.rating));
    formData.append("comment", payload.comment);
    media.forEach((asset) => appendUploadAsset(formData, "media", asset));

    return apiRequest<{ review: unknown; message: string }>(endpoints.workers.reviews(workerId), {
      method: "POST",
      token,
      body: formData,
    });
  },
};

export const portfolioApi = {
  upload: (payload: UploadPortfolioPayload, token: string) => {
    const formData = new FormData();
    formData.append("title", payload.title);
    formData.append("description", payload.description || "");
    payload.images.forEach((asset) => appendUploadAsset(formData, "images", asset));

    return apiRequest<unknown>(endpoints.portfolio.upload, {
      method: "POST",
      token,
      body: formData,
    });
  },
  getByWorker: (workerId: string, token?: string) =>
    apiRequest<unknown[]>(endpoints.portfolio.byWorker(workerId), {
      method: "GET",
      token,
    }),
  deleteItem: (itemId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.portfolio.item(itemId), {
      method: "DELETE",
      token,
    }),
  getPending: (token: string) =>
    apiRequest<unknown[]>(endpoints.portfolio.pending, {
      method: "GET",
      token,
    }),
  approve: (itemId: string, token: string) =>
    apiRequest<unknown>(endpoints.portfolio.approve(itemId), {
      method: "PUT",
      token,
    }),
  reject: (itemId: string, reason: string, token: string) =>
    apiRequest<unknown>(endpoints.portfolio.reject(itemId), {
      method: "PUT",
      token,
      body: JSON.stringify({ reason }),
    }),
};

export const certificatesApi = {
  upload: (payload: UploadCertificatePayload, token: string) => {
    const formData = new FormData();
    formData.append("title", payload.title);
    formData.append("issuedBy", payload.issuedBy);
    if (payload.issuedDate) {
      formData.append("issuedDate", payload.issuedDate);
    }
    appendUploadAsset(formData, "file", payload.file);

    return apiRequest<unknown>(endpoints.certificates.upload, {
      method: "POST",
      token,
      body: formData,
    });
  },
  deleteItem: (certificateId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.certificates.item(certificateId), {
      method: "DELETE",
      token,
    }),
};

export const promotionsApi = {
  getPricing: () =>
    apiRequest<unknown[]>(endpoints.promotions.pricing, {
      method: "GET",
    }),
  getTopWorkers: (limit = 10) =>
    apiRequest<unknown[]>(withQuery(endpoints.promotions.topWorkers, { limit }), {
      method: "GET",
    }),
  getHistory: (workerId: string) =>
    apiRequest<unknown[]>(endpoints.promotions.history(workerId), {
      method: "GET",
    }),
  createRequest: (promotionType: string, durationDays: number, message: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.promotions.request, {
      method: "POST",
      token,
      body: JSON.stringify({ promotionType, durationDays, message }),
    }),
  getMyRequests: (token: string) =>
    apiRequest<unknown[]>(endpoints.promotions.myRequests, {
      method: "GET",
      token,
    }),
};

export const adsApi = {
  getActive: (slotId: string) =>
    apiRequest<unknown>(withQuery(endpoints.ads.active, { slot: slotId }), {
      method: "GET",
    }),
  trackImpression: (adId: number) =>
    apiRequest<{ message: string }>(endpoints.ads.impression(adId), {
      method: "POST",
    }),
  trackClick: (adId: number) =>
    apiRequest<{ message: string }>(endpoints.ads.click(adId), {
      method: "POST",
    }),
  getAdminAds: (token: string) =>
    apiRequest<{ ads: unknown[]; stats: unknown }>(endpoints.ads.admin, {
      method: "GET",
      token,
    }),
  createAd: (payload: SaveAdPayload, token: string) => {
    const formData = new FormData();
    formData.append("slot_id", payload.slotId);
    formData.append("title", payload.title);
    formData.append("link_url", payload.linkUrl || "");
    formData.append("starts_at", payload.startsAt || "");
    formData.append("ends_at", payload.endsAt || "");
    formData.append("is_active", String(payload.isActive));
    if (payload.image) {
      appendUploadAsset(formData, "image", payload.image);
    }

    return apiRequest<{ ad: unknown }>(endpoints.ads.admin, {
      method: "POST",
      token,
      body: formData,
    });
  },
  updateAd: (adId: number, payload: SaveAdPayload, token: string) => {
    const formData = new FormData();
    formData.append("slot_id", payload.slotId);
    formData.append("title", payload.title);
    formData.append("link_url", payload.linkUrl || "");
    formData.append("starts_at", payload.startsAt || "");
    formData.append("ends_at", payload.endsAt || "");
    formData.append("is_active", String(payload.isActive));
    if (payload.image) {
      appendUploadAsset(formData, "image", payload.image);
    }

    return apiRequest<{ ad: unknown }>(`${endpoints.ads.admin}/${adId}`, {
      method: "PATCH",
      token,
      body: formData,
    });
  },
  deleteAd: (adId: number, token: string) =>
    apiRequest<{ message: string }>(`${endpoints.ads.admin}/${adId}`, {
      method: "DELETE",
      token,
    }),
};

export const adminApi = {
  getDashboardStats: (token: string) =>
    apiRequest<{ stats: unknown }>(endpoints.admin.dashboard, {
      method: "GET",
      token,
    }),
  getUsers: (token: string, page = 1, limit = 20, userType = "") =>
    apiRequest<{ users: unknown[]; total: number; page: number; limit: number }>(
      withQuery(endpoints.admin.users, { page, limit, userType }),
      {
        method: "GET",
        token,
      }
    ),
  toggleUserStatus: (userId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.admin.userStatus(userId), {
      method: "PUT",
      token,
    }),
  toggleUserVerification: (userId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.admin.userVerification(userId), {
      method: "PUT",
      token,
    }),
  deleteUser: (userId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.admin.user(userId), {
      method: "DELETE",
      token,
    }),
  getBookings: (token: string, page = 1, limit = 20, status = "") =>
    apiRequest<{ bookings: unknown[]; total: number; page: number; limit: number }>(
      withQuery(endpoints.admin.bookings, { page, limit, status }),
      {
        method: "GET",
        token,
      }
    ),
  verifyWorker: (workerId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.admin.verifyWorker(workerId), {
      method: "PUT",
      token,
    }),
  getVerifications: (token: string, status = "pending", page = 1, limit = 20) =>
    apiRequest<{ documents: unknown[]; total: number; page: number; limit: number; totalPages: number }>(
      withQuery(endpoints.admin.verifications, { status, page, limit }),
      {
        method: "GET",
        token,
      }
    ),
  approveVerification: (documentId: string, payload: ReviewVerificationPayload, token: string) =>
    apiRequest<{ message: string }>(endpoints.admin.verificationApprove(documentId), {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
  rejectVerification: (documentId: string, payload: ReviewVerificationPayload, token: string) =>
    apiRequest<{ message: string }>(endpoints.admin.verificationReject(documentId), {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
  requestVerificationRework: (documentId: string, payload: ReviewVerificationPayload, token: string) =>
    apiRequest<{ message: string }>(endpoints.admin.verificationRework(documentId), {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),
  getPromotionRequests: (token: string, status = "") =>
    apiRequest<unknown[]>(withQuery(endpoints.admin.promotionRequests, { status }), {
      method: "GET",
      token,
    }),
  approvePromotionRequest: (requestId: string, notes: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.admin.promotionApprove(requestId), {
      method: "POST",
      token,
      body: JSON.stringify({ notes }),
    }),
  rejectPromotionRequest: (requestId: string, notes: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.admin.promotionReject(requestId), {
      method: "POST",
      token,
      body: JSON.stringify({ notes }),
    }),
  promoteWorker: (workerId: string, promotionType: string, durationDays: number, token: string) =>
    apiRequest<{ message: string }>(endpoints.admin.promoteWorker(workerId), {
      method: "POST",
      token,
      body: JSON.stringify({ promotionType, durationDays }),
    }),
  cancelPromotion: (workerId: string, token: string) =>
    apiRequest<{ message: string }>(endpoints.admin.cancelPromotion(workerId), {
      method: "POST",
      token,
      body: JSON.stringify({}),
    }),
};

export function getImageUrl(path?: string) {
  if (!path) {
    return "";
  }

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${API_BASE_URL.replace(/\/api$/, "")}${path}`;
}
