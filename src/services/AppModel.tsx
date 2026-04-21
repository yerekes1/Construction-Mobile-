import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Application,
  Conversation,
  Job,
  NotificationItem,
  Role,
  UserProfile,
  WorkerProfile,
} from "../types/models";
import { applicationsApi, authApi, bookingsApi, customersApi, messagesApi, verificationApi, workersApi } from "./api";
import {
  BackendApplication,
  BackendBooking,
  BackendConversationSummary,
  BackendCustomer,
  BackendMessage,
  BackendUser,
  BackendWorker,
  buildNotifications,
  toApplication,
  toConversation,
  toJob,
  toMessage,
  toUserProfile,
  toWorkerProfile,
} from "./backendAdapters";
import type { UploadAsset } from "../utils/upload";

export type AppSession = {
  token: string;
  user: BackendUser;
};

type PostJobInput = {
  title: string;
  description: string;
  city: string;
  district: string;
  street: string;
  scheduledDate: string;
  budget: number;
  workerId?: string;
  photos?: string[];
};

type AppModelValue = {
  activeRole: Role;
  currentUser: UserProfile;
  sessionToken?: string;
  accountEmail: string;
  verificationStatus?: string;
  workers: WorkerProfile[];
  currentWorker?: WorkerProfile;
  jobs: Job[];
  applications: Application[];
  conversations: Conversation[];
  notifications: NotificationItem[];
  favoriteWorkerIds: string[];
  currentWorkerProfileId?: string;
  currentCustomerProfileId?: string;
  isLoading: boolean;
  error?: string;
  refreshData: () => Promise<void>;
  updateAccountProfile: (input: { firstName: string; lastName: string; phone: string }) => Promise<void>;
  updateWorkerProfile: (input: {
    specialty?: string;
    location?: string;
    bio?: string;
    hourlyRate?: number;
    paymentType?: string;
    currency?: string;
    experienceYears?: number;
    skills?: string[];
  }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  uploadAvatar: (asset: UploadAsset) => Promise<void>;
  deleteAvatar: () => Promise<void>;
  toggleFavorite: (workerId: string) => void;
  postJob: (input: PostJobInput) => Promise<void>;
  submitApplication: (jobId: string, message: string, proposedPrice: number) => Promise<void>;
  acceptApplication: (applicationId: string) => Promise<void>;
  completeJob: (jobId: string) => Promise<void>;
  sendMessage: (conversationId: string, text: string) => Promise<void>;
  ensureConversation: (input: {
    peerUserId: string;
    peerName: string;
    bookingId?: string;
    bookingLabel?: string;
  }) => string;
  markNotificationRead: (notificationId: string) => void;
};

type AppModelProviderProps = {
  children: React.ReactNode;
  session: AppSession | null;
};

const AppModelContext = createContext<AppModelValue | undefined>(undefined);

const emptyUserProfile: UserProfile = {
  id: "",
  role: "customer",
  firstName: "",
  lastName: "",
  city: "",
  phone: "",
  isVerified: false,
  isIdentityVerified: false,
  avatarColor: "#C7B39A",
};

function bookingLocationParts(input: PostJobInput) {
  return [input.city, input.district, input.street].filter(Boolean).join(", ");
}

function countApplicationsByBooking(applications: BackendApplication[]) {
  return applications.reduce<Record<string, number>>((accumulator, item) => {
    accumulator[item.bookingId] = (accumulator[item.bookingId] || 0) + 1;
    return accumulator;
  }, {});
}

function dedupeBookings(bookings: BackendBooking[]) {
  return Array.from(new Map(bookings.map((item) => [item.id, item])).values());
}

function emptyCurrentUser(role: Role) {
  return {
    ...emptyUserProfile,
    role,
  };
}

export function AppModelProvider({ children, session }: AppModelProviderProps) {
  const initialRole: Role = session?.user.userType || "customer";
  const [currentUser, setCurrentUser] = useState<UserProfile>(emptyCurrentUser(initialRole));
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [favoriteWorkerIds, setFavoriteWorkerIds] = useState<string[]>([]);
  const [currentWorkerProfileId, setCurrentWorkerProfileId] = useState<string | undefined>();
  const [currentCustomerProfileId, setCurrentCustomerProfileId] = useState<string | undefined>();
  const [accountEmail, setAccountEmail] = useState(session?.user.email || "");
  const [verificationStatus, setVerificationStatus] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const activeRole: Role = session?.user.userType || "customer";
  const currentWorker = workers.find((item) => item.id === currentWorkerProfileId);

  useEffect(() => {
    setAccountEmail(session?.user.email || "");
  }, [session?.user.email, session?.token]);

  function clearLiveState(role: Role, nextError?: string) {
    setCurrentUser(session ? toUserProfile(session.user, role) : emptyCurrentUser(role));
    setAccountEmail(session?.user.email || "");
    setWorkers([]);
    setJobs([]);
    setApplications([]);
    setConversations([]);
    setNotifications([]);
    setFavoriteWorkerIds([]);
    setCurrentWorkerProfileId(undefined);
    setCurrentCustomerProfileId(undefined);
    setVerificationStatus(undefined);
    setError(nextError);
  }

  async function refreshData() {
    if (!session) {
      clearLiveState("customer");
      return;
    }

    setIsLoading(true);
    setError(undefined);

    try {
      let verifiedUser = session.user;
      let resolvedVerificationStatus: string | undefined;
      try {
        const [currentUserResponse, verificationResponse] = await Promise.all([
          authApi.getCurrentUser(session.token),
          verificationApi.getStatus(session.token),
        ]);
        verifiedUser = {
          ...(currentUserResponse.user as BackendUser),
          isIdentityVerified: verificationResponse.isIdentityVerified,
        };
        resolvedVerificationStatus = verificationResponse.latestStatus;
      } catch {
        verifiedUser = session.user;
      }

      const workersResponse = await workersApi.getAll();
      const backendWorkers = (workersResponse.workers as BackendWorker[]).map(toWorkerProfile);
      const role = verifiedUser.userType;
      const liveWorkers = backendWorkers;

      if (role === "admin") {
        setCurrentUser(
          toUserProfile(verifiedUser, role, {
            city: "Панель управления",
          })
        );
        setAccountEmail(verifiedUser.email);
        setVerificationStatus(resolvedVerificationStatus);
        setWorkers(liveWorkers);
        setJobs([]);
        setApplications([]);
        setConversations([]);
        setNotifications([]);
        setFavoriteWorkerIds([]);
        setCurrentCustomerProfileId(undefined);
        setCurrentWorkerProfileId(undefined);
        return;
      }

      if (role === "customer") {
        const [customerResponse, bookingsResponse, applicationsResponse, conversationsResponse] =
          await Promise.all([
            customersApi.getByUserId(verifiedUser.id, session.token),
            bookingsApi.getUserBookings(verifiedUser.id, session.token),
            applicationsApi.getCustomerApplications(session.token),
            messagesApi.getConversations(session.token),
          ]);

        const customer = customerResponse.customer as BackendCustomer;
        const backendBookings = bookingsResponse.bookings as BackendBooking[];
        const backendApplications = applicationsResponse.applications as BackendApplication[];
        const applicationCountByBookingId = countApplicationsByBooking(backendApplications);
        const liveJobs = backendBookings.map((item) => toJob(item, applicationCountByBookingId));
        const liveApplications = backendApplications.map(toApplication);

        const bookingTitleById = liveJobs.reduce<Record<string, string>>((accumulator, item) => {
          accumulator[item.id] = item.title;
          return accumulator;
        }, {});

        const conversationSummaries = conversationsResponse.conversations as BackendConversationSummary[];
        const conversationMessages = await Promise.all(
          conversationSummaries.map(async (item) => {
            try {
              if (item.bookingId) {
                const response = await messagesApi.getBookingMessages(item.bookingId, session.token);
                return (response.messages as BackendMessage[]).map(toMessage);
              }

              const response = await messagesApi.getThread(item.userId, session.token);
              return (response.messages as BackendMessage[]).map(toMessage);
            } catch {
              return [];
            }
          })
        );

        const liveConversations = conversationSummaries.map((item, index) =>
          toConversation(item, conversationMessages[index] || [], bookingTitleById)
        );

        let nextFavoriteWorkerIds: string[] = [];
        try {
          const favoritesResponse = await customersApi.getFavorites(customer.id, session.token);
          nextFavoriteWorkerIds = (favoritesResponse.workers as BackendWorker[]).map((item) => item.id);
        } catch {
          nextFavoriteWorkerIds = [];
        }

        setCurrentUser(
          toUserProfile(verifiedUser, role, {
            city: customer.city,
          })
        );
        setAccountEmail(verifiedUser.email);
        setVerificationStatus(resolvedVerificationStatus);
        setWorkers(liveWorkers);
        setJobs(liveJobs);
        setApplications(liveApplications);
        setConversations(liveConversations);
        setNotifications(
          buildNotifications({
            jobs: liveJobs,
            applications: liveApplications,
            conversations: liveConversations,
          })
        );
        setFavoriteWorkerIds(nextFavoriteWorkerIds);
        setCurrentCustomerProfileId(customer.id);
        setCurrentWorkerProfileId(undefined);
        return;
      }

      const workerResponse = await workersApi.getByUserId(verifiedUser.id, session.token);
      const worker = workerResponse.worker as BackendWorker;
      const [workerBookingsResponse, openBookingsResponse, applicationsResponse, conversationsResponse] =
        await Promise.all([
          bookingsApi.getWorkerBookings(worker.id, session.token),
          bookingsApi.getOpenBookings(session.token),
          applicationsApi.getMine(session.token),
          messagesApi.getConversations(session.token),
        ]);
      const backendApplications = applicationsResponse.applications as BackendApplication[];
      const applicationCountByBookingId = countApplicationsByBooking(backendApplications);
      const combinedBookings = dedupeBookings([
        ...(workerBookingsResponse.bookings as BackendBooking[]),
        ...(openBookingsResponse.bookings as BackendBooking[]),
      ]);
      const liveJobs = combinedBookings.map((item) => toJob(item, applicationCountByBookingId));
      const liveApplications = backendApplications.map(toApplication);

      const bookingTitleById = liveJobs.reduce<Record<string, string>>((accumulator, item) => {
        accumulator[item.id] = item.title;
        return accumulator;
      }, {});

      const conversationSummaries = conversationsResponse.conversations as BackendConversationSummary[];
      const conversationMessages = await Promise.all(
        conversationSummaries.map(async (item) => {
          try {
            if (item.bookingId) {
              const response = await messagesApi.getBookingMessages(item.bookingId, session.token);
              return (response.messages as BackendMessage[]).map(toMessage);
            }

            const response = await messagesApi.getThread(item.userId, session.token);
            return (response.messages as BackendMessage[]).map(toMessage);
          } catch {
            return [];
          }
        })
      );

      const liveConversations = conversationSummaries.map((item, index) =>
        toConversation(item, conversationMessages[index] || [], bookingTitleById)
      );

      setCurrentUser(
        toUserProfile(verifiedUser, role, {
          city: worker.location,
        })
      );
      setAccountEmail(verifiedUser.email);
      setVerificationStatus(resolvedVerificationStatus);
      setWorkers(liveWorkers);
      setJobs(liveJobs);
      setApplications(liveApplications);
      setConversations(liveConversations);
      setNotifications(
        buildNotifications({
          jobs: liveJobs,
          applications: liveApplications,
          conversations: liveConversations,
        })
      );
      setFavoriteWorkerIds([]);
      setCurrentWorkerProfileId(worker.id);
      setCurrentCustomerProfileId(undefined);
    } catch (nextError) {
      const message = nextError instanceof Error ? nextError.message : "Не удалось загрузить данные из backend.";
      clearLiveState(session.user.userType, message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void refreshData();
  }, [session?.token, session?.user.id, session?.user.userType]);

  const updateAccountProfile = async (input: {
    firstName: string;
    lastName: string;
    phone: string;
  }) => {
    if (!session) {
      throw new Error("Нужна активная сессия.");
    }

    const response = await authApi.updateProfile(
      session.user.id,
      {
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
      },
      session.token
    );

    const nextUser = response.user as BackendUser;
    setCurrentUser((current) => ({
      ...current,
      firstName: nextUser.firstName || input.firstName,
      lastName: nextUser.lastName || input.lastName,
      phone: nextUser.phone || input.phone || "Телефон не указан",
    }));
    if (nextUser.email) {
      setAccountEmail(nextUser.email);
    }
  };

  const updateWorkerProfile = async (input: {
    specialty?: string;
    location?: string;
    bio?: string;
    hourlyRate?: number;
    paymentType?: string;
    currency?: string;
    experienceYears?: number;
    skills?: string[];
  }) => {
    if (!session || !currentWorkerProfileId) {
      throw new Error("Профиль мастера пока не готов.");
    }

    const response = await workersApi.update(
      currentWorkerProfileId,
      {
        specialty: input.specialty,
        location: input.location,
        bio: input.bio,
        hourlyRate: input.hourlyRate,
        paymentType: input.paymentType,
        currency: input.currency,
        experienceYears: input.experienceYears,
        skills: input.skills || [],
      },
      session.token
    );

    const nextWorker = toWorkerProfile(response.worker as BackendWorker);
    setWorkers((current) => current.map((item) => (item.id === nextWorker.id ? nextWorker : item)));
    setCurrentUser((current) => ({
      ...current,
      city: nextWorker.city || current.city,
    }));
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!session) {
      throw new Error("Нужна активная сессия.");
    }

    await authApi.changePassword(
      session.user.id,
      {
        currentPassword,
        newPassword,
      },
      session.token
    );
  };

  const uploadAvatar = async (asset: UploadAsset) => {
    if (!session) {
      throw new Error("Нужна активная сессия.");
    }

    await authApi.uploadAvatar(session.user.id, asset, session.token);
    await refreshData();
  };

  const deleteAvatar = async () => {
    if (!session) {
      throw new Error("Нужна активная сессия.");
    }

    await authApi.deleteAvatar(session.user.id, session.token);
    await refreshData();
  };

  const toggleFavorite = (workerId: string) => {
    const wasFavorite = favoriteWorkerIds.includes(workerId);
    const nextFavoriteWorkerIds = wasFavorite
      ? favoriteWorkerIds.filter((id) => id !== workerId)
      : [...favoriteWorkerIds, workerId];

    setFavoriteWorkerIds(nextFavoriteWorkerIds);

    if (!session || activeRole !== "customer" || !currentCustomerProfileId) {
      return;
    }

    const request = wasFavorite
      ? customersApi.removeFavorite(currentCustomerProfileId, workerId, session.token)
      : customersApi.addFavorite(currentCustomerProfileId, workerId, session.token);

    void request.catch((nextError) => {
      setFavoriteWorkerIds(favoriteWorkerIds);
      setError(nextError instanceof Error ? nextError.message : "Не удалось обновить избранное.");
    });
  };

  const postJob = async (input: PostJobInput) => {
    if (!session || activeRole !== "customer") {
      throw new Error("Создавать заказы можно только из аккаунта заказчика.");
    }

    await bookingsApi.create(
      {
        title: input.title,
        description: input.description,
        workerId: input.workerId,
        city: input.city,
        district: input.district,
        street: input.street,
        location: bookingLocationParts(input),
        scheduledDate: `${input.scheduledDate}T00:00:00Z`,
        totalCost: input.budget,
        photos: input.photos || [],
      },
      session.token
    );

    await refreshData();
  };

  const submitApplication = async (jobId: string, message: string, proposedPrice: number) => {
    if (!session || activeRole !== "worker") {
      throw new Error("Отклик может отправить только мастер.");
    }

    await applicationsApi.create(
      {
        bookingId: jobId,
        message,
        proposedPrice,
      },
      session.token
    );

    await refreshData();
  };

  const acceptApplication = async (applicationId: string) => {
    if (!session || activeRole !== "customer") {
      throw new Error("Назначать мастера может только заказчик.");
    }

    await applicationsApi.accept(applicationId, session.token);
    await refreshData();
  };

  const completeJob = async (jobId: string) => {
    if (!session || activeRole !== "worker") {
      throw new Error("Завершать заказ может только мастер.");
    }

    await bookingsApi.complete(jobId, session.token);
    await refreshData();
  };

  const ensureConversation = (input: {
    peerUserId: string;
    peerName: string;
    bookingId?: string;
    bookingLabel?: string;
  }) => {
    const conversationId = input.bookingId ? `${input.bookingId}:${input.peerUserId}` : input.peerUserId;

    setConversations((current) => {
      if (current.some((item) => item.id === conversationId)) {
        return current;
      }

      return [
        {
          id: conversationId,
          peerUserId: input.peerUserId,
          peerName: input.peerName,
          peerRole: "Пользователь",
          bookingId: input.bookingId,
          bookingLabel: input.bookingLabel || "Личный диалог",
          unreadCount: 0,
          messages: [],
        },
        ...current,
      ];
    });

    return conversationId;
  };

  const sendMessage = async (conversationId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      return;
    }

    if (!session) {
      return;
    }

    const conversation = conversations.find((item) => item.id === conversationId);
    if (!conversation?.peerUserId) {
      return;
    }

    const optimisticMessage = {
      id: `local-${Date.now()}`,
      senderId: currentUser.id,
      text: trimmed,
      sentAt: new Date().toISOString(),
    };

    setConversations((current) =>
      current.map((item) =>
        item.id === conversationId ? { ...item, messages: [...item.messages, optimisticMessage] } : item
      )
    );

    try {
      await messagesApi.send(
        {
          receiverId: conversation.peerUserId,
          content: trimmed,
          bookingId: conversation.bookingId,
        },
        session.token
      );
    } catch (nextError) {
      setConversations((current) =>
        current.map((item) =>
          item.id === conversationId
            ? {
                ...item,
                messages: item.messages.filter((message) => message.id !== optimisticMessage.id),
              }
            : item
        )
      );
      setError(nextError instanceof Error ? nextError.message : "Не удалось отправить сообщение.");
    }
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications((current) =>
      current.map((item) => (item.id === notificationId ? { ...item, read: true } : item))
    );
  };

  const value: AppModelValue = {
    activeRole,
    currentUser,
    sessionToken: session?.token,
    accountEmail,
    verificationStatus,
    workers,
    currentWorker,
    jobs,
    applications,
    conversations,
    notifications,
    favoriteWorkerIds,
    currentWorkerProfileId,
    currentCustomerProfileId,
    isLoading,
    error,
    refreshData,
    updateAccountProfile,
    updateWorkerProfile,
    changePassword,
    uploadAvatar,
    deleteAvatar,
    toggleFavorite,
    postJob,
    submitApplication,
    acceptApplication,
    completeJob,
    sendMessage,
    ensureConversation,
    markNotificationRead,
  };

  return <AppModelContext.Provider value={value}>{children}</AppModelContext.Provider>;
}

export function useAppModel() {
  const context = useContext(AppModelContext);
  if (!context) {
    throw new Error("useAppModel must be used within AppModelProvider");
  }
  return context;
}
