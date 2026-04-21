import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { WorkerProfile } from "../types/models";
import { palette, radius, shadows, spacing, typography } from "../theme/tokens";
import { formatMoney, initials } from "../utils/format";

type Props = {
  worker: WorkerProfile;
  isFavorite?: boolean;
  onPress: () => void;
  onToggleFavorite?: () => void;
};

export function WorkerCard({ worker, isFavorite, onPress, onToggleFavorite }: Props) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(worker.fullName)}</Text>
        </View>
        <View style={styles.identity}>
          <Text style={styles.name}>{worker.fullName}</Text>
          <Text style={styles.meta}>
            {worker.specialty} · {worker.city}
          </Text>
        </View>
        <Pressable onPress={onToggleFavorite} hitSlop={10}>
          <Text style={styles.favorite}>{isFavorite ? "Сохранено" : "В избранное"}</Text>
        </Pressable>
      </View>

      <Text style={styles.bio} numberOfLines={2}>
        {worker.bio}
      </Text>

      <View style={styles.row}>
        <Text style={styles.badge}>{worker.promotionType ? worker.promotionType.toUpperCase() : "ПРОФИЛЬ"}</Text>
        <Text style={styles.rating}>★ {worker.rating} · {worker.reviewCount} отзывов</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.price}>
          {formatMoney(worker.rate)} {worker.paymentType}
        </Text>
        <Text style={styles.link}>Открыть</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
    ...shadows.card,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: palette.primaryDeep,
    fontWeight: "700",
  },
  identity: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: typography.h3,
    fontWeight: "700",
    color: palette.ink,
  },
  meta: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
  },
  favorite: {
    color: palette.primary,
    fontSize: typography.caption,
    fontWeight: "700",
  },
  bio: {
    color: palette.inkSoft,
    lineHeight: 22,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badge: {
    color: palette.primaryDeep,
    backgroundColor: palette.surfaceMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    overflow: "hidden",
    fontSize: typography.caption,
    fontWeight: "700",
  },
  rating: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    fontSize: typography.h3,
    color: palette.ink,
    fontWeight: "700",
  },
  link: {
    color: palette.primary,
    fontWeight: "700",
  },
});
