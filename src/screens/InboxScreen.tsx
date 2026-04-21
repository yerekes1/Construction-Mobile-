import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { MessagePreview } from "../components/MessagePreview";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useAppModel } from "../services/AppModel";
import { palette, radius, spacing, typography } from "../theme/tokens";

export function InboxScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { conversations } = useAppModel();

  return (
    <Screen title="Сообщения" subtitle="Диалоги связаны с заказами, поэтому пользователь всегда видит контекст проекта.">
      {conversations.map((conversation) => (
        <MessagePreview
          key={conversation.id}
          item={conversation}
          onPress={() => navigation.navigate("Chat", { conversationId: conversation.id })}
        />
      ))}
      {conversations.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Диалогов пока нет</Text>
          <Text style={styles.emptyNote}>
            Чаты появятся после откликов, назначения мастера или прямого запроса по заказу.
          </Text>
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
    fontSize: typography.h3,
    fontWeight: "700",
  },
  emptyNote: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },
});
