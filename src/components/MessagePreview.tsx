import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Conversation } from "../types/models";
import { palette, radius, spacing, typography } from "../theme/tokens";
import { initials } from "../utils/format";

type Props = {
  item: Conversation;
  onPress: () => void;
};

export function MessagePreview({ item, onPress }: Props) {
  const lastMessage = item.messages[item.messages.length - 1];

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials(item.peerName)}</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.name}>{item.peerName}</Text>
          <Text style={styles.booking}>{item.bookingLabel}</Text>
        </View>
        <Text style={styles.text} numberOfLines={1}>
          {lastMessage?.text}
        </Text>
      </View>
      {item.unreadCount > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.unreadCount}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: palette.line,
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
  content: {
    flex: 1,
    gap: 4,
  },
  row: {
    gap: 2,
  },
  name: {
    color: palette.ink,
    fontWeight: "700",
    fontSize: typography.body,
  },
  booking: {
    color: palette.inkSoft,
    fontSize: typography.caption,
  },
  text: {
    color: palette.inkSoft,
  },
  badge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: palette.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  badgeText: {
    color: palette.white,
    fontWeight: "700",
    fontSize: typography.caption,
  },
});
