import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { palette, radius, spacing, typography } from "../theme/tokens";

type Props = {
  label: string;
  active?: boolean;
  onPress?: () => void;
};

export function Pill({ label, active, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.pill, active && styles.active]}>
      <Text style={[styles.text, active && styles.textActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  active: {
    backgroundColor: palette.primaryDeep,
    borderColor: palette.primaryDeep,
  },
  text: {
    fontSize: typography.bodySmall,
    color: palette.inkSoft,
    fontWeight: "600",
  },
  textActive: {
    color: palette.white,
  },
});
