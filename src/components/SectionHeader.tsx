import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { palette, spacing, typography } from "../theme/tokens";

type Props = {
  title: string;
  actionLabel?: string;
  onPressAction?: () => void;
};

export function SectionHeader({ title, actionLabel, onPressAction }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {actionLabel ? (
        <Pressable onPress={onPressAction}>
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: typography.h2,
    fontWeight: "700",
    color: palette.ink,
  },
  action: {
    fontSize: typography.bodySmall,
    color: palette.primary,
    fontWeight: "600",
  },
});
