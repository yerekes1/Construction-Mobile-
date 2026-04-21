import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NotificationItem } from "../types/models";
import { palette, radius, spacing, typography } from "../theme/tokens";

type Props = {
  item: NotificationItem;
  onPress: () => void;
};

export function NotificationRow({ item, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.row, !item.read && styles.unread]}>
      <View style={styles.dot} />
      <View style={styles.content}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.body}>{item.body}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: palette.line,
  },
  unread: {
    borderColor: palette.primary,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: palette.primary,
    marginTop: 6,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: palette.ink,
    fontWeight: "700",
    fontSize: typography.body,
  },
  body: {
    color: palette.inkSoft,
    lineHeight: 21,
  },
});
