import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Job } from "../types/models";
import { palette, radius, shadows, spacing, typography } from "../theme/tokens";
import { formatDateLabel, formatMoney } from "../utils/format";

type Props = {
  job: Job;
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimaryPress?: () => void;
  onSecondaryPress?: () => void;
};

export function JobCard({
  job,
  primaryLabel,
  secondaryLabel,
  onPrimaryPress,
  onSecondaryPress,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.statusPill}>
          <Text style={styles.statusText}>{job.isOpen ? "Открытый заказ" : "Назначен мастер"}</Text>
        </View>
        <Text style={styles.date}>{formatDateLabel(job.scheduledDate)}</Text>
      </View>
      <Text style={styles.title}>{job.title}</Text>
      <Text style={styles.description} numberOfLines={2}>
        {job.description}
      </Text>
      <Text style={styles.meta}>
        {job.city}, {job.district} · {job.photoCount} фото
      </Text>
      <View style={styles.bottomRow}>
        <View>
          <Text style={styles.budget}>{formatMoney(job.budget)}</Text>
          <Text style={styles.note}>
            {job.applicationCount > 0 ? `${job.applicationCount} отклика` : "Откликов пока нет"}
          </Text>
        </View>
        <View style={styles.actions}>
          {secondaryLabel ? (
            <Pressable onPress={onSecondaryPress} style={styles.secondaryButton}>
              <Text style={styles.secondaryText}>{secondaryLabel}</Text>
            </Pressable>
          ) : null}
          {primaryLabel ? (
            <Pressable onPress={onPrimaryPress} style={styles.primaryButton}>
              <Text style={styles.primaryText}>{primaryLabel}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
    ...shadows.card,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusPill: {
    backgroundColor: palette.surfaceMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  statusText: {
    color: palette.primaryDeep,
    fontSize: typography.caption,
    fontWeight: "700",
  },
  date: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
  },
  title: {
    color: palette.ink,
    fontWeight: "700",
    fontSize: typography.h3,
  },
  description: {
    color: palette.inkSoft,
    lineHeight: 21,
  },
  meta: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: spacing.sm,
  },
  budget: {
    color: palette.ink,
    fontSize: typography.h3,
    fontWeight: "700",
  },
  note: {
    color: palette.inkSoft,
    fontSize: typography.caption,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  secondaryButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
  },
  secondaryText: {
    color: palette.inkSoft,
    fontWeight: "600",
  },
  primaryButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: palette.primary,
  },
  primaryText: {
    color: palette.white,
    fontWeight: "700",
  },
});
