import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Pill } from "../components/Pill";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import { useAppModel } from "../services/AppModel";
import { adminApi, adsApi, portfolioApi } from "../services/api";
import { palette, radius, spacing, typography } from "../theme/tokens";
import { AdminBooking, AdminDashboardStats, AdminUser } from "../types/models";
import { pickSingleImageAsset } from "../utils/pickers";

type AdminTab = "Обзор" | "Пользователи" | "Заказы" | "Промо" | "Верификация" | "Портфолио" | "Реклама";

const adminTabs: AdminTab[] = [
  "Обзор",
  "Пользователи",
  "Заказы",
  "Промо",
  "Верификация",
  "Портфолио",
  "Реклама",
];

const adSlots = [
  { id: "banner_top", label: "Баннер сверху" },
  { id: "banner_sidebar", label: "Боковой блок" },
  { id: "banner_homepage", label: "Главная" },
  { id: "banner_sidebar_bottom", label: "Доп. блок" },
];

function mapAdminStats(stats: any): AdminDashboardStats {
  return {
    totalUsers: Number(stats?.totalUsers || 0),
    totalWorkers: Number(stats?.totalWorkers || 0),
    totalBookings: Number(stats?.totalBookings || 0),
    activeBookings: Number(stats?.activeBookings || 0),
    completedBookings: Number(stats?.completedBookings || 0),
    pendingVerifications: Number(stats?.pendingVerifications || 0),
    pendingPromotionRequests: Number(stats?.pendingPromotionRequests || 0),
    pendingPortfolioItems: Number(stats?.pendingPortfolioItems || 0),
  };
}

function mapAdminUser(item: any): AdminUser {
  return {
    id: String(item.id),
    email: item.email || "",
    firstName: item.firstName || "",
    lastName: item.lastName || "",
    phone: item.phone || "",
    userType: item.userType || "customer",
    isActive: Boolean(item.isActive),
    isVerified: Boolean(item.isVerified),
    isIdentityVerified: Boolean(item.isIdentityVerified),
    createdAt: item.createdAt,
    lastLoginAt: item.lastLoginAt,
  };
}

function mapAdminBooking(item: any): AdminBooking {
  return {
    id: String(item.id),
    title: item.title || "Заказ без названия",
    status: item.status || "pending",
    totalCost: item.totalCost || 0,
    isOpen: Boolean(item.isOpen),
    createdAt: item.createdAt,
    scheduledDate: item.scheduledDate,
    customer: item.customer,
    worker: item.worker,
  };
}

export function AdminPanelScreen() {
  const { sessionToken, workers, refreshData } = useAppModel();
  const [activeTab, setActiveTab] = useState<AdminTab>("Обзор");
  const [stats, setStats] = useState<AdminDashboardStats | undefined>();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [promotionRequests, setPromotionRequests] = useState<any[]>([]);
  const [verificationDocs, setVerificationDocs] = useState<any[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [promotionType, setPromotionType] = useState("top");
  const [promotionDays, setPromotionDays] = useState("30");
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("");
  const [reviewComment, setReviewComment] = useState("");
  const [adForms, setAdForms] = useState<Record<string, { title: string; linkUrl: string }>>({
    banner_top: { title: "", linkUrl: "" },
    banner_sidebar: { title: "", linkUrl: "" },
    banner_homepage: { title: "", linkUrl: "" },
    banner_sidebar_bottom: { title: "", linkUrl: "" },
  });

  const promotedWorkers = useMemo(
    () => workers.filter((item) => item.promotionType),
    [workers]
  );

  const loadAll = async () => {
    if (!sessionToken) {
      return;
    }

    const [
      statsResponse,
      usersResponse,
      bookingsResponse,
      promotionRequestsResponse,
      verificationsResponse,
      portfolioResponse,
      adsResponse,
    ] = await Promise.all([
      adminApi.getDashboardStats(sessionToken),
      adminApi.getUsers(sessionToken),
      adminApi.getBookings(sessionToken),
      adminApi.getPromotionRequests(sessionToken, "pending"),
      adminApi.getVerifications(sessionToken, "pending"),
      portfolioApi.getPending(sessionToken),
      adsApi.getAdminAds(sessionToken),
    ]);

    setStats(mapAdminStats(statsResponse.stats));
    setUsers((usersResponse.users || []).map(mapAdminUser));
    setBookings((bookingsResponse.bookings || []).map(mapAdminBooking));
    setPromotionRequests(promotionRequestsResponse || []);
    setVerificationDocs(verificationsResponse.documents || []);
    setPortfolioItems(portfolioResponse || []);
    setAds(adsResponse.ads || []);
  };

  useEffect(() => {
    void loadAll();
  }, [sessionToken]);

  const runAction = async (action: () => Promise<unknown>, successMessage?: string) => {
    try {
      setBusy(true);
      await action();
      await Promise.all([loadAll(), refreshData()]);
      if (successMessage) {
        Alert.alert("Готово", successMessage);
      }
    } catch (error) {
      Alert.alert("Не удалось выполнить действие", error instanceof Error ? error.message : "Попробуйте еще раз.");
    } finally {
      setBusy(false);
    }
  };

  const selectedWorker = workers.find((item) => item.id === selectedWorkerId);

  return (
    <Screen
      title="Панель администратора"
      subtitle="Веб-инструменты управления пользователями, заказами, промо, верификацией, портфолио и рекламой теперь доступны в mobile."
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.segmentRow}>
        {adminTabs.map((tab) => (
          <Pill key={tab} label={tab} active={activeTab === tab} onPress={() => setActiveTab(tab)} />
        ))}
      </ScrollView>

      {activeTab === "Обзор" ? (
        <>
          <SectionHeader title="Метрики платформы" />
          <View style={styles.grid}>
            {[
              ["Пользователи", stats?.totalUsers || 0],
              ["Мастера", stats?.totalWorkers || 0],
              ["Заказы", stats?.totalBookings || 0],
              ["Активные", stats?.activeBookings || 0],
              ["На проверке", stats?.pendingVerifications || 0],
              ["Промо-заявки", stats?.pendingPromotionRequests || 0],
            ].map(([label, value]) => (
              <View key={String(label)} style={styles.metricCard}>
                <Text style={styles.metricLabel}>{label}</Text>
                <Text style={styles.metricValue}>{value}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {activeTab === "Пользователи" ? (
        <>
          <SectionHeader title="Пользователи" />
          <View style={styles.listCard}>
            {users.map((item) => (
              <View key={item.id} style={styles.listRow}>
                <Text style={styles.listTitle}>
                  {item.firstName} {item.lastName}
                </Text>
                <Text style={styles.listMeta}>{item.email}</Text>
                <Text style={styles.listMeta}>
                  {item.userType} · {item.isActive ? "активен" : "заблокирован"} ·{" "}
                  {item.isVerified ? "проверен" : "без бейджа"}
                </Text>
                <View style={styles.actions}>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={() =>
                      void runAction(() => adminApi.toggleUserStatus(item.id, sessionToken || ""), "Статус обновлен")
                    }
                  >
                    <Text style={styles.secondaryText}>{item.isActive ? "Блок" : "Разблок"}</Text>
                  </Pressable>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={() =>
                      void runAction(
                        () => adminApi.toggleUserVerification(item.id, sessionToken || ""),
                        "Верификация обновлена"
                      )
                    }
                  >
                    <Text style={styles.secondaryText}>Бейдж</Text>
                  </Pressable>
                  <Pressable
                    style={styles.dangerButton}
                    onPress={() =>
                      void runAction(() => adminApi.deleteUser(item.id, sessionToken || ""), "Пользователь удален")
                    }
                  >
                    <Text style={styles.dangerText}>Удалить</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {activeTab === "Заказы" ? (
        <>
          <SectionHeader title="Все заказы" />
          <View style={styles.listCard}>
            {bookings.map((item) => (
              <View key={item.id} style={styles.listRow}>
                <Text style={styles.listTitle}>{item.title}</Text>
                <Text style={styles.listMeta}>
                  {item.status} · {item.totalCost || 0} ₸
                </Text>
                <Text style={styles.listMeta}>
                  Заказчик: {item.customer?.user?.firstName || "—"} {item.customer?.user?.lastName || ""}
                </Text>
                <Text style={styles.listMeta}>
                  Мастер: {item.worker?.user?.firstName || "—"} {item.worker?.user?.lastName || ""}
                </Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {activeTab === "Промо" ? (
        <>
          <SectionHeader title="Выдать продвижение" />
          <View style={styles.formCard}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.segmentRow}>
              {workers.slice(0, 20).map((item) => (
                <Pill
                  key={item.id}
                  label={item.fullName}
                  active={selectedWorkerId === item.id}
                  onPress={() => setSelectedWorkerId(item.id)}
                />
              ))}
            </ScrollView>
            <TextInput
              value={promotionType}
              onChangeText={setPromotionType}
              placeholder="Тип promotion"
              placeholderTextColor={palette.inkSoft}
              style={styles.input}
            />
            <TextInput
              value={promotionDays}
              onChangeText={setPromotionDays}
              placeholder="Срок в днях"
              placeholderTextColor={palette.inkSoft}
              keyboardType="numeric"
              style={styles.input}
            />
            <Pressable
              style={styles.primaryButton}
              onPress={() =>
                selectedWorker
                  ? void runAction(
                      () =>
                        adminApi.promoteWorker(
                          selectedWorker.id,
                          promotionType.trim(),
                          Number(promotionDays || 0),
                          sessionToken || ""
                        ),
                      "Продвижение выдано"
                    )
                  : Alert.alert("Выберите мастера")
              }
            >
              <Text style={styles.primaryText}>{busy ? "Сохраняем..." : "Выдать promotion"}</Text>
            </Pressable>
          </View>

          <SectionHeader title="Активные продвижения" />
          <View style={styles.listCard}>
            {promotedWorkers.map((item) => (
              <View key={item.id} style={styles.listRow}>
                <Text style={styles.listTitle}>{item.fullName}</Text>
                <Text style={styles.listMeta}>
                  {item.specialty} · {item.promotionType}
                </Text>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() =>
                    void runAction(() => adminApi.cancelPromotion(item.id, sessionToken || ""), "Продвижение снято")
                  }
                >
                  <Text style={styles.secondaryText}>Снять</Text>
                </Pressable>
              </View>
            ))}
          </View>

          <SectionHeader title="Запросы мастеров" />
          <View style={styles.listCard}>
            {promotionRequests.map((item: any) => (
              <View key={String(item.id)} style={styles.listRow}>
                <Text style={styles.listTitle}>{item.promotionType}</Text>
                <Text style={styles.listMeta}>Срок: {item.durationDays} дн.</Text>
                <Text style={styles.listMeta}>{item.message || "Без комментария"}</Text>
                <View style={styles.actions}>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={() =>
                      void runAction(
                        () => adminApi.approvePromotionRequest(String(item.id), "Approved in mobile", sessionToken || ""),
                        "Заявка одобрена"
                      )
                    }
                  >
                    <Text style={styles.secondaryText}>Одобрить</Text>
                  </Pressable>
                  <Pressable
                    style={styles.dangerButton}
                    onPress={() =>
                      void runAction(
                        () => adminApi.rejectPromotionRequest(String(item.id), "Rejected in mobile", sessionToken || ""),
                        "Заявка отклонена"
                      )
                    }
                  >
                    <Text style={styles.dangerText}>Отклонить</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {activeTab === "Верификация" ? (
        <>
          <SectionHeader title="Документы на проверке" />
          <TextInput
            value={reviewComment}
            onChangeText={setReviewComment}
            placeholder="Комментарий для отклонения или доработки"
            placeholderTextColor={palette.inkSoft}
            style={styles.input}
          />
          <View style={styles.listCard}>
            {verificationDocs.map((item: any) => (
              <View key={String(item.id)} style={styles.listRow}>
                <Text style={styles.listTitle}>{item.documentType || item.document_type}</Text>
                <Text style={styles.listMeta}>Статус: {item.status}</Text>
                <Text style={styles.listMeta}>
                  Пользователь: {item.user?.firstName || "—"} {item.user?.lastName || ""}
                </Text>
                <View style={styles.actions}>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={() =>
                      void runAction(
                        () =>
                          adminApi.approveVerification(String(item.id), { comment: reviewComment }, sessionToken || ""),
                        "Документ подтвержден"
                      )
                    }
                  >
                    <Text style={styles.secondaryText}>Одобрить</Text>
                  </Pressable>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={() =>
                      void runAction(
                        () =>
                          adminApi.requestVerificationRework(
                            String(item.id),
                            { comment: reviewComment || "Нужна доработка" },
                            sessionToken || ""
                          ),
                        "Документ отправлен на доработку"
                      )
                    }
                  >
                    <Text style={styles.secondaryText}>Доработка</Text>
                  </Pressable>
                  <Pressable
                    style={styles.dangerButton}
                    onPress={() =>
                      void runAction(
                        () =>
                          adminApi.rejectVerification(
                            String(item.id),
                            { comment: reviewComment || "Отклонено" },
                            sessionToken || ""
                          ),
                        "Документ отклонен"
                      )
                    }
                  >
                    <Text style={styles.dangerText}>Отклонить</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {activeTab === "Портфолио" ? (
        <>
          <SectionHeader title="Работы на модерации" />
          <View style={styles.listCard}>
            {portfolioItems.map((item: any) => (
              <View key={String(item.id)} style={styles.listRow}>
                <Text style={styles.listTitle}>{item.title || "Работа"}</Text>
                <Text style={styles.listMeta}>{item.description || "Без описания"}</Text>
                <Text style={styles.listMeta}>Статус: {item.status}</Text>
                <View style={styles.actions}>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={() =>
                      void runAction(() => portfolioApi.approve(String(item.id), sessionToken || ""), "Работа одобрена")
                    }
                  >
                    <Text style={styles.secondaryText}>Одобрить</Text>
                  </Pressable>
                  <Pressable
                    style={styles.dangerButton}
                    onPress={() =>
                      void runAction(
                        () => portfolioApi.reject(String(item.id), reviewComment || "Отклонено", sessionToken || ""),
                        "Работа отклонена"
                      )
                    }
                  >
                    <Text style={styles.dangerText}>Отклонить</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {activeTab === "Реклама" ? (
        <>
          <SectionHeader title="Рекламные слоты" />
          {adSlots.map((slot) => {
            const existingAd = ads.find((item) => item.slot_id === slot.id);
            const form = adForms[slot.id];

            return (
              <View key={slot.id} style={styles.formCard}>
                <Text style={styles.listTitle}>{slot.label}</Text>
                <TextInput
                  value={form.title}
                  onChangeText={(value) =>
                    setAdForms((current) => ({
                      ...current,
                      [slot.id]: {
                        ...current[slot.id],
                        title: value,
                      },
                    }))
                  }
                  placeholder="Заголовок баннера"
                  placeholderTextColor={palette.inkSoft}
                  style={styles.input}
                />
                <TextInput
                  value={form.linkUrl}
                  onChangeText={(value) =>
                    setAdForms((current) => ({
                      ...current,
                      [slot.id]: {
                        ...current[slot.id],
                        linkUrl: value,
                      },
                    }))
                  }
                  placeholder="Ссылка"
                  placeholderTextColor={palette.inkSoft}
                  style={styles.input}
                />
                <View style={styles.actions}>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={async () => {
                      try {
                        const image = await pickSingleImageAsset();
                        if (!image) {
                          return;
                        }

                        await runAction(
                          () =>
                            existingAd
                              ? adsApi.updateAd(
                                  Number(existingAd.id),
                                  {
                                    slotId: slot.id,
                                    title: form.title || existingAd.title || slot.label,
                                    linkUrl: form.linkUrl || existingAd.link_url || "",
                                    startsAt: existingAd.starts_at?.slice(0, 10),
                                    endsAt: existingAd.ends_at?.slice(0, 10),
                                    isActive: existingAd.is_active ?? true,
                                    image,
                                  },
                                  sessionToken || ""
                                )
                              : adsApi.createAd(
                                  {
                                    slotId: slot.id,
                                    title: form.title || slot.label,
                                    linkUrl: form.linkUrl,
                                    isActive: true,
                                    image,
                                  },
                                  sessionToken || ""
                                ),
                          "Баннер сохранен"
                        );
                      } catch (error) {
                        Alert.alert(
                          "Не удалось выбрать баннер",
                          error instanceof Error ? error.message : "Попробуйте еще раз."
                        );
                      }
                    }}
                  >
                    <Text style={styles.secondaryText}>{existingAd ? "Обновить" : "Создать"}</Text>
                  </Pressable>
                  {existingAd ? (
                    <Pressable
                      style={styles.dangerButton}
                      onPress={() =>
                        void runAction(
                          () => adsApi.deleteAd(Number(existingAd.id), sessionToken || ""),
                          "Баннер удален"
                        )
                      }
                    >
                      <Text style={styles.dangerText}>Удалить</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            );
          })}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  segmentRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  metricCard: {
    width: "47%",
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  metricLabel: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
  },
  metricValue: {
    color: palette.ink,
    fontSize: typography.h1,
    fontWeight: "700",
  },
  listCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.line,
    overflow: "hidden",
  },
  formCard: {
    gap: spacing.sm,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.lg,
  },
  listRow: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  listTitle: {
    color: palette.ink,
    fontSize: typography.h3,
    fontWeight: "700",
  },
  listMeta: {
    color: palette.inkSoft,
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: palette.ink,
  },
  primaryButton: {
    alignSelf: "flex-start",
    backgroundColor: palette.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  primaryText: {
    color: palette.white,
    fontWeight: "700",
  },
  secondaryButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  secondaryText: {
    color: palette.primaryDeep,
    fontWeight: "700",
  },
  dangerButton: {
    alignSelf: "flex-start",
    backgroundColor: palette.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  dangerText: {
    color: palette.danger,
    fontWeight: "700",
  },
});
