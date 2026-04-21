import React from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { JobCard } from "../components/JobCard";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import { WorkerCard } from "../components/WorkerCard";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useAppModel } from "../services/AppModel";
import { adsApi, getImageUrl } from "../services/api";
import { palette, radius, shadows, spacing, typography } from "../theme/tokens";
import { initials } from "../utils/format";

type StoryCard = {
  id: string;
  label: string;
  title: string;
  note: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: [string, string];
  onPress: () => void;
};

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    activeRole,
    currentUser,
    currentCustomerProfileId,
    workers,
    jobs,
    notifications,
    favoriteWorkerIds,
    toggleFavorite,
    isLoading,
    error,
  } = useAppModel();

  const unreadNotifications = notifications.filter((item) => !item.read).length;
  const userLogin = `@${currentUser.firstName.toLowerCase()}_${currentUser.lastName.charAt(0).toLowerCase()}`;
  const customerJobs = jobs.filter((job) =>
    activeRole === "customer" ? job.customerId === (currentCustomerProfileId || currentUser.id) : job.isOpen
  );
  const highlightedWorkers = workers.slice(0, 3);
  const featuredWorker = highlightedWorkers[0];
  const primaryJob = customerJobs[0];
  const notificationRoute = () => navigation.navigate("Notifications");
  const [activeAd, setActiveAd] = React.useState<any | null>(null);
  const canCreateJobs = activeRole === "customer";
  const ctaAction = () => {
    if (activeRole === "customer") {
      navigation.navigate("PostJob");
      return;
    }

    navigation.navigate("Tabs", { screen: "Projects" });
  };

  React.useEffect(() => {
    let cancelled = false;

    async function loadActiveAd() {
      try {
        const response = await adsApi.getActive("banner_homepage");
        if (!cancelled && response) {
          setActiveAd(response);
          if ((response as any).id) {
            void adsApi.trackImpression(Number((response as any).id));
          }
        }
      } catch {
        if (!cancelled) {
          setActiveAd(null);
        }
      }
    }

    void loadActiveAd();

    return () => {
      cancelled = true;
    };
  }, []);

  const stories: StoryCard[] = [
    {
      id: "story-1",
      label: canCreateJobs ? "Подборка" : "Поток заказов",
      title: canCreateJobs ? "Смета и запуск за 24 часа" : "Берите новые проекты без веб-кабинета",
      note: canCreateJobs
        ? "Оформите заказ и получите первые отклики в тот же день."
        : "Открытые заказы и быстрый переход к отклику собраны прямо на телефоне.",
      icon: "sparkles-outline",
      colors: ["#E9DCC9", "#F7F1E7"],
      onPress: () => {
        if (canCreateJobs) {
          navigation.navigate("PostJob");
          return;
        }

        navigation.navigate("Tabs", { screen: "Projects" });
      },
    },
    {
      id: "story-2",
      label: "Контроль",
      title: "Следите за ответами без лишнего шума",
      note: "Все новые отклики и сообщения собраны в одном месте.",
      icon: "notifications-outline",
      colors: ["#DCE8DF", "#EEF4EF"],
      onPress: notificationRoute,
    },
    {
      id: "story-3",
      label: "Рекомендация",
      title: "Проверенные мастера рядом с вами",
      note: "Профили с рейтингом, портфолио и подтвержденными данными.",
      icon: "people-outline",
      colors: ["#DDE7EC", "#F4F7F8"],
      onPress: () => {
        if (!featuredWorker) {
          navigation.navigate("Tabs", { screen: "Directory" });
          return;
        }

        navigation.navigate("WorkerDetail", { workerId: featuredWorker.id });
      },
    },
    {
      id: "story-4",
      label: "Объявления",
      title: canCreateJobs ? "Держите проекты под рукой" : "Отслеживайте, где нужен мастер",
      note: canCreateJobs
        ? "Открывайте активные объявления и быстро переходите к откликам."
        : "Смотрите активные заказы и переходите к отклику без лишних шагов.",
      icon: "albums-outline",
      colors: ["#E6E0D0", "#F8F4EA"],
      onPress: () => {
        if (primaryJob && activeRole === "customer") {
          navigation.navigate("Applications", { jobId: primaryJob.id });
          return;
        }
        navigation.navigate("Tabs", { screen: "Projects" });
      },
    },
  ];

  return (
    <Screen title="" headerVariant="none" contentStyle={styles.content}>
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>SM</Text>
          </View>
          <View style={styles.brandText}>
            <Text style={styles.brandTitle}>StroyMaster</Text>
            <Text style={styles.brandSubtitle}>
              {activeRole === "admin"
                ? "Панель управления"
                : activeRole === "worker"
                  ? "Кабинет мастера"
                  : "Кабинет заказчика"}
            </Text>
          </View>
        </View>

        <View style={styles.topBarRight}>
          <View style={styles.loginBlock}>
            <Text style={styles.loginLabel}>{userLogin}</Text>
            <Text style={styles.loginName}>
              {currentUser.firstName} {currentUser.lastName}
            </Text>
          </View>
          <Pressable style={styles.notificationButton} onPress={notificationRoute}>
            <Ionicons name="notifications-outline" size={20} color={palette.ink} />
            {unreadNotifications > 0 ? (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>{unreadNotifications}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>

      <View style={styles.storySection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storyRow}
        >
          {stories.map((story) => (
            <Pressable key={story.id} onPress={story.onPress} style={styles.storyCard}>
              <LinearGradient
                colors={story.colors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.storyGradient}
              >
                <View style={styles.storyIconWrap}>
                  <Ionicons name={story.icon} size={18} color={palette.primaryDeep} />
                </View>
                <View style={styles.storyText}>
                  <Text style={styles.storyLabel}>{story.label}</Text>
                  <Text style={styles.storyTitle}>{story.title}</Text>
                  <Text style={styles.storyNote} numberOfLines={2}>
                    {story.note}
                  </Text>
                </View>
              </LinearGradient>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <Pressable onPress={ctaAction} style={styles.ctaShell}>
        <LinearGradient
          colors={["#51695A", "#718977"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.ctaCard}
        >
          <View style={styles.ctaText}>
            <Text style={styles.ctaEyebrow}>{canCreateJobs ? "Новый заказ" : "Открытые заказы"}</Text>
            <Text style={styles.ctaTitle}>
              {canCreateJobs ? "Добавить новый проект" : "Перейти к рабочему потоку"}
            </Text>
            <Text style={styles.ctaNote}>
              {canCreateJobs
                ? "Крупный, заметный и быстрый вход в публикацию заказа: адрес, бюджет, сроки и фото в одном потоке."
                : "В мобильном кабинете мастера теперь доступны открытые заказы, отклики и рабочие статусы без перехода в веб."}
            </Text>

            <View style={styles.ctaFooter}>
              <View style={styles.ctaButton}>
                <Text style={styles.ctaButtonText}>{canCreateJobs ? "Создать объявление" : "Открыть заказы"}</Text>
              </View>
              <Text style={styles.ctaMeta}>
                {activeRole === "customer"
                  ? `${customerJobs.length} активных объявлений`
                  : `${workers.length} мастеров в подборке`}
              </Text>
            </View>
          </View>

          <View style={styles.ctaAccent}>
            <Ionicons name="add" size={30} color={palette.white} />
          </View>
        </LinearGradient>
      </Pressable>

      {isLoading ? (
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>Загружаем данные из backend...</Text>
        </View>
      ) : null}

      {error ? (
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>{error}</Text>
        </View>
      ) : null}

      {activeAd?.image_url || activeAd?.imageUrl ? (
        <Pressable
          style={styles.adCard}
          onPress={() => {
            if (activeAd?.id) {
              void adsApi.trackClick(Number(activeAd.id));
            }

            if (activeAd?.link_url || activeAd?.linkUrl) {
              void Linking.openURL(activeAd.link_url || activeAd.linkUrl);
            }
          }}
        >
          <Image
            source={{ uri: getImageUrl(activeAd.image_url || activeAd.imageUrl) }}
            style={styles.adImage}
          />
        </Pressable>
      ) : null}

      <View style={styles.sectionBlock}>
        <SectionHeader
          title={activeRole === "customer" ? "Мои объявления" : "Доступные заказы"}
        />
        {customerJobs.slice(0, 3).map((job) => (
          <JobCard
            key={job.id}
            job={job}
            primaryLabel={activeRole === "customer" ? (job.isOpen ? "Отклики" : undefined) : "Откликнуться"}
            onPrimaryPress={() => {
              if (activeRole !== "customer") {
                navigation.navigate("ApplyJob", { jobId: job.id });
                return;
              }
              if (job.isOpen) {
                navigation.navigate("Applications", { jobId: job.id });
              }
            }}
          />
        ))}
        {customerJobs.length === 0 ? (
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>
              {activeRole === "customer"
                ? "Активных объявлений пока нет."
                : "Открытых заказов пока нет."}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Рекомендации мастеров"
          actionLabel="Смотреть всех"
          onPressAction={() => navigation.navigate("Tabs", { screen: "Directory" })}
        />

        {featuredWorker ? (
          <View style={styles.featuredCard}>
            <View style={styles.featuredTopRow}>
              <View style={styles.featuredIdentity}>
                <View style={styles.featuredAvatar}>
                  <Text style={styles.featuredAvatarText}>{initials(featuredWorker.fullName)}</Text>
                </View>
                <View style={styles.featuredText}>
                  <Text style={styles.featuredName}>{featuredWorker.fullName}</Text>
                  <Text style={styles.featuredMeta}>
                    {featuredWorker.specialty} · {featuredWorker.city}
                  </Text>
                </View>
              </View>
              <View style={styles.featuredRating}>
                <Ionicons name="star" size={14} color="#C58B3A" />
                <Text style={styles.featuredRatingText}>{featuredWorker.rating}</Text>
              </View>
            </View>

            <Text style={styles.featuredBio} numberOfLines={2}>
              {featuredWorker.bio}
            </Text>

            <View style={styles.featuredTags}>
              <View style={styles.featuredPill}>
                <Text style={styles.featuredPillText}>{featuredWorker.experienceYears} лет опыта</Text>
              </View>
              <View style={styles.featuredPill}>
                <Text style={styles.featuredPillText}>{featuredWorker.reviewCount} отзывов</Text>
              </View>
              <View style={styles.featuredPill}>
                <Text style={styles.featuredPillText}>
                  {featuredWorker.availability === "available" ? "Свободен" : "Занят"}
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>Пока нет мастеров для рекомендаций.</Text>
          </View>
        )}

        {highlightedWorkers.map((worker) => (
          <WorkerCard
            key={worker.id}
            worker={worker}
            isFavorite={favoriteWorkerIds.includes(worker.id)}
            onToggleFavorite={() => toggleFavorite(worker.id)}
            onPress={() => navigation.navigate("WorkerDetail", { workerId: worker.id })}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  infoCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
  },
  infoText: {
    color: palette.inkSoft,
    lineHeight: 22,
  },
  adCard: {
    borderRadius: radius.xl,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
  },
  adImage: {
    width: "100%",
    height: 120,
    resizeMode: "cover",
  },
  content: {
    paddingTop: spacing.md,
    gap: spacing.xl,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: 18,
    backgroundColor: palette.primaryDeep,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.card,
  },
  logoText: {
    color: palette.white,
    fontSize: typography.h3,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  brandText: {
    gap: 2,
  },
  brandTitle: {
    color: palette.ink,
    fontSize: typography.h2,
    fontWeight: "700",
  },
  brandSubtitle: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
  },
  topBarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  loginBlock: {
    alignItems: "flex-end",
    maxWidth: 120,
  },
  loginLabel: {
    color: palette.primary,
    fontSize: typography.caption,
    fontWeight: "700",
  },
  loginName: {
    color: palette.ink,
    fontSize: typography.bodySmall,
    fontWeight: "600",
    textAlign: "right",
  },
  notificationButton: {
    width: 42,
    height: 42,
    borderRadius: 16,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.card,
  },
  notificationBadge: {
    position: "absolute",
    top: -4,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: palette.danger,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    color: palette.white,
    fontSize: 10,
    fontWeight: "700",
  },
  storySection: {
    gap: spacing.sm,
  },
  storyRow: {
    gap: spacing.sm,
    paddingRight: spacing.md,
  },
  storyCard: {
    width: 150,
  },
  storyGradient: {
    minHeight: 156,
    borderRadius: radius.xl,
    padding: spacing.md,
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    ...shadows.card,
  },
  storyIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(252, 251, 248, 0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  storyText: {
    gap: 4,
  },
  storyLabel: {
    color: palette.primaryDeep,
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  storyTitle: {
    color: palette.ink,
    fontSize: typography.h3,
    fontWeight: "700",
    lineHeight: 20,
  },
  storyNote: {
    color: palette.inkSoft,
    fontSize: typography.caption,
    lineHeight: 17,
  },
  ctaShell: {
    borderRadius: 30,
  },
  ctaCard: {
    borderRadius: 30,
    padding: spacing.xl,
    flexDirection: "row",
    gap: spacing.lg,
    alignItems: "center",
    ...shadows.card,
  },
  ctaText: {
    flex: 1,
    gap: spacing.sm,
  },
  ctaEyebrow: {
    color: "rgba(255,255,255,0.75)",
    fontSize: typography.caption,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    fontWeight: "700",
  },
  ctaTitle: {
    color: palette.white,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "700",
  },
  ctaNote: {
    color: "rgba(255,255,255,0.84)",
    fontSize: typography.body,
    lineHeight: 22,
  },
  ctaFooter: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  ctaButton: {
    alignSelf: "flex-start",
    backgroundColor: palette.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  ctaButtonText: {
    color: palette.primaryDeep,
    fontWeight: "700",
  },
  ctaMeta: {
    color: "rgba(255,255,255,0.72)",
    fontSize: typography.bodySmall,
  },
  ctaAccent: {
    width: 58,
    height: 58,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionBlock: {
    gap: spacing.md,
  },
  featuredCard: {
    backgroundColor: "#F7F2E9",
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
    gap: spacing.md,
  },
  featuredTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  featuredIdentity: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    flex: 1,
  },
  featuredAvatar: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: palette.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  featuredAvatarText: {
    color: palette.primaryDeep,
    fontWeight: "800",
  },
  featuredText: {
    flex: 1,
    gap: 3,
  },
  featuredName: {
    color: palette.ink,
    fontSize: typography.h3,
    fontWeight: "700",
  },
  featuredMeta: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
  },
  featuredRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.8)",
  },
  featuredRatingText: {
    color: palette.ink,
    fontWeight: "700",
  },
  featuredBio: {
    color: palette.inkSoft,
    lineHeight: 21,
  },
  featuredTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  featuredPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.7)",
  },
  featuredPillText: {
    color: palette.primaryDeep,
    fontSize: typography.caption,
    fontWeight: "700",
  },
});
