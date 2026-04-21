import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { palette, radius, spacing } from "../theme/tokens";
import { Screen } from "../components/Screen";
import { NotificationRow } from "../components/NotificationRow";
import { useAppModel } from "../services/AppModel";

export function NotificationsScreen() {
  const { notifications, markNotificationRead } = useAppModel();

  return (
    <Screen title="Уведомления" subtitle="В mobile-версии это подготовлено как отдельный системный модуль под будущие push-события.">
      {notifications.map((item) => (
        <NotificationRow key={item.id} item={item} onPress={() => markNotificationRead(item.id)} />
      ))}
      {notifications.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Пока пусто</Text>
          <Text style={styles.emptyBody}>Новые события по заказам и сообщениям появятся здесь.</Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
    gap: spacing.xs,
  },
  emptyTitle: {
    color: palette.ink,
    fontWeight: "700",
  },
  emptyBody: {
    color: palette.inkSoft,
    lineHeight: 22,
  },
});
