import React from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useAppModel } from "../services/AppModel";
import { palette, radius, spacing, typography } from "../theme/tokens";
import { formatMoney } from "../utils/format";

type Props = NativeStackScreenProps<RootStackParamList, "Applications">;

export function ApplicationsScreen({ route }: Props) {
  const { jobId } = route.params;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { applications, jobs, acceptApplication, ensureConversation } = useAppModel();

  const items = applications.filter((item) => item.jobId === jobId);
  const job = jobs.find((item) => item.id === jobId);

  return (
    <Screen title="Отклики на заказ" subtitle="Сравнивайте рейтинг, специализацию, сообщение и цену перед назначением исполнителя.">
      {items.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.workerName}</Text>
              <Text style={styles.meta}>{item.workerSpecialty} · ★ {item.rating}</Text>
            </View>
            <Text style={styles.price}>{formatMoney(item.proposedPrice)}</Text>
          </View>
          <Text style={styles.message}>{item.message}</Text>
          <View style={styles.actionRow}>
            <Pressable
              style={styles.secondaryButton}
              onPress={() => {
                if (!item.workerUserId) {
                  Alert.alert("Чат пока недоступен", "Для этого отклика не удалось определить пользователя мастера.");
                  return;
                }

                const conversationId = ensureConversation({
                  peerUserId: item.workerUserId,
                  peerName: item.workerName,
                  bookingId: item.jobId,
                  bookingLabel: job?.title || "Диалог по заказу",
                });
                navigation.navigate("Chat", { conversationId });
              }}
            >
              <Text style={styles.secondaryText}>Написать</Text>
            </Pressable>
            <Pressable style={styles.primaryButton} onPress={() => acceptApplication(item.id)}>
              <Text style={styles.primaryText}>Назначить</Text>
            </Pressable>
          </View>
        </View>
      ))}
      {items.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.name}>Откликов пока нет</Text>
          <Text style={styles.message}>Когда мастера ответят на этот заказ, они появятся в этом списке.</Text>
        </View>
      ) : null}
    </Screen>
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
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  name: {
    color: palette.ink,
    fontWeight: "700",
    fontSize: typography.h3,
  },
  meta: {
    color: palette.inkSoft,
  },
  price: {
    color: palette.primaryDeep,
    fontWeight: "700",
  },
  message: {
    color: palette.inkSoft,
    lineHeight: 22,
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
  primaryText: {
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
  secondaryText: {
    color: palette.inkSoft,
    fontWeight: "700",
  },
});
