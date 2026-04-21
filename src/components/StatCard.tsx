import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { palette, radius, shadows, spacing, typography } from "../theme/tokens";

type Props = {
  label: string;
  value: string;
  note: string;
};

export function StatCard({ label, value, note }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.note}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 160,
    gap: spacing.xs,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
    ...shadows.card,
  },
  label: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
  },
  value: {
    color: palette.ink,
    fontSize: 26,
    fontWeight: "700",
  },
  note: {
    color: palette.inkSoft,
    fontSize: typography.caption,
    lineHeight: 18,
  },
});
