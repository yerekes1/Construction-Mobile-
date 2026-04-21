import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useAppModel } from "../services/AppModel";
import { palette, radius, spacing, typography } from "../theme/tokens";

type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

export function ChatScreen({ route }: Props) {
  const { conversationId } = route.params;
  const { conversations, currentUser, sendMessage } = useAppModel();
  const [value, setValue] = useState("");

  const conversation = useMemo(
    () => conversations.find((item) => item.id === conversationId),
    [conversations, conversationId]
  );

  if (!conversation) {
    return <Screen title="Диалог не найден"> </Screen>;
  }

  return (
    <Screen title={conversation.peerName} subtitle={conversation.bookingLabel}>
      <View style={styles.thread}>
        {conversation.messages.map((message) => {
          const mine = message.senderId === currentUser.id;
          return (
            <View key={message.id} style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
              <Text style={[styles.text, mine && styles.textMine]}>{message.text}</Text>
            </View>
          );
        })}
        {conversation.messages.length === 0 ? (
          <View style={styles.emptyThread}>
            <Text style={styles.emptyThreadTitle}>Сообщений пока нет</Text>
            <Text style={styles.emptyThreadText}>Начните диалог первым, чтобы обсудить детали заказа.</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          placeholder="Напишите сообщение"
          placeholderTextColor={palette.inkSoft}
          value={value}
          onChangeText={setValue}
        />
        <Pressable
          style={styles.button}
          onPress={() => {
            void sendMessage(conversation.id, value);
            setValue("");
          }}
        >
          <Text style={styles.buttonText}>Отправить</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  thread: {
    gap: spacing.sm,
  },
  emptyThread: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
    gap: spacing.xs,
  },
  emptyThreadTitle: {
    color: palette.ink,
    fontWeight: "700",
    fontSize: typography.h3,
  },
  emptyThreadText: {
    color: palette.inkSoft,
    lineHeight: 21,
  },
  bubble: {
    maxWidth: "86%",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
  },
  mine: {
    alignSelf: "flex-end",
    backgroundColor: palette.primary,
  },
  theirs: {
    alignSelf: "flex-start",
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
  },
  text: {
    color: palette.ink,
    lineHeight: 20,
  },
  textMine: {
    color: palette.white,
  },
  composer: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "center",
  },
  input: {
    flex: 1,
    backgroundColor: palette.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: palette.ink,
  },
  button: {
    backgroundColor: palette.primary,
    borderRadius: radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  buttonText: {
    color: palette.white,
    fontWeight: "700",
  },
});
