import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { Pill } from "../components/Pill";
import { SectionHeader } from "../components/SectionHeader";
import { useAppModel } from "../services/AppModel";
import { toWorkerProfile } from "../services/backendAdapters";
import { reviewsApi, workersApi } from "../services/api";
import { palette, radius, spacing, typography } from "../theme/tokens";
import { RootStackParamList } from "../navigation/AppNavigator";
import { Review } from "../types/models";
import { formatMoney, initials } from "../utils/format";

type Props = NativeStackScreenProps<RootStackParamList, "WorkerDetail">;

export function WorkerDetailScreen({ route }: Props) {
  const { workerId } = route.params;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { workers, favoriteWorkerIds, toggleFavorite } = useAppModel();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [worker, setWorker] = useState(workers.find((item) => item.id === workerId));

  useEffect(() => {
    let cancelled = false;

    async function loadWorker() {
      try {
        const response = await workersApi.getById(workerId);
        if (!cancelled) {
          setWorker(toWorkerProfile(response.worker as any));
        }
      } catch {
        if (!cancelled) {
          setWorker(workers.find((item) => item.id === workerId));
        }
      }
    }

    async function loadReviews() {
      try {
        const response = await reviewsApi.getWorkerReviews(workerId);
        const nextReviews = (response.reviews || []).map((item: any) => ({
          id: String(item.id),
          author: `${item.customer?.user?.firstName || "Пользователь"} ${item.customer?.user?.lastName || ""}`.trim(),
          rating: Number(item.rating || 0),
          comment: item.comment || "Комментарий не добавлен.",
          createdAt: item.createdAt || new Date().toISOString(),
        }));
        if (!cancelled) {
          setReviews(nextReviews);
        }
      } catch {
        if (!cancelled) {
          setReviews([]);
        }
      }
    }

    void loadWorker();
    void loadReviews();

    return () => {
      cancelled = true;
    };
  }, [workerId, workers]);

  if (!worker) {
    return <Screen title="Профиль не найден"> </Screen>;
  }

  return (
    <Screen title={worker.fullName} subtitle={`${worker.specialty} · ${worker.city}, ${worker.district}`}>
      <View style={styles.heroCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(worker.fullName)}</Text>
        </View>
        <Text style={styles.rate}>{formatMoney(worker.rate)} {worker.paymentType}</Text>
        <Text style={styles.bio}>{worker.bio}</Text>
        <View style={styles.tagRow}>
          <Pill label={`★ ${worker.rating}`} active />
          <Pill label={`${worker.reviewCount} отзывов`} />
          <Pill label={worker.isIdentityVerified ? "Личность проверена" : "Проверка в процессе"} />
        </View>
        <View style={styles.actionRow}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => navigation.navigate("PostJob", { workerId: worker.id, workerName: worker.fullName })}
          >
            <Text style={styles.primaryButtonText}>Предложить заказ</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={() => toggleFavorite(worker.id)}>
            <Text style={styles.secondaryButtonText}>
              {favoriteWorkerIds.includes(worker.id) ? "Сохранено" : "В избранное"}
            </Text>
          </Pressable>
        </View>
      </View>

      <SectionHeader title="Навыки" />
      <View style={styles.tagRow}>
        {worker.skills.map((skill) => (
          <Pill key={skill} label={skill} />
        ))}
      </View>

      <SectionHeader title="Портфолио" />
      <View style={styles.listCard}>
        {worker.portfolio.map((item) => (
          <View key={item.id} style={styles.listRow}>
            <Text style={styles.listTitle}>{item.title}</Text>
            <Text style={styles.listMeta}>{item.category} · {item.status === "approved" ? "Проверено" : "На модерации"}</Text>
          </View>
        ))}
      </View>

      <SectionHeader title="Сертификаты" />
      <View style={styles.listCard}>
        {worker.certificates.map((item) => (
          <View key={item.id} style={styles.listRow}>
            <Text style={styles.listTitle}>{item.title}</Text>
            <Text style={styles.listMeta}>{item.issuedBy} · {item.issuedDate}</Text>
          </View>
        ))}
      </View>

      <SectionHeader title="Отзывы" />
      <View style={styles.listCard}>
        {reviews.map((review) => (
          <View key={review.id} style={styles.listRow}>
            <Text style={styles.listTitle}>{review.author} · ★ {review.rating}</Text>
            <Text style={styles.listMeta}>{review.comment}</Text>
          </View>
        ))}
        {reviews.length === 0 ? (
          <View style={styles.listRow}>
            <Text style={styles.listTitle}>Отзывов пока нет</Text>
            <Text style={styles.listMeta}>Новые оценки и комментарии подтянутся сюда автоматически.</Text>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    gap: spacing.md,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: palette.line,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.surfaceMuted,
  },
  avatarText: {
    color: palette.primaryDeep,
    fontSize: 22,
    fontWeight: "700",
  },
  rate: {
    fontSize: typography.h1,
    color: palette.ink,
    fontWeight: "700",
  },
  bio: {
    color: palette.inkSoft,
    lineHeight: 22,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  actionRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: palette.primary,
    borderRadius: radius.pill,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryButtonText: {
    color: palette.white,
    fontWeight: "700",
  },
  secondaryButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radius.pill,
    paddingVertical: 14,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: palette.inkSoft,
    fontWeight: "700",
  },
  listCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.line,
    overflow: "hidden",
  },
  listRow: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
    gap: 4,
  },
  listTitle: {
    color: palette.ink,
    fontWeight: "700",
  },
  listMeta: {
    color: palette.inkSoft,
    lineHeight: 21,
  },
});
