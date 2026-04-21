import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useAppModel } from "../services/AppModel";
import { palette, radius, spacing, typography } from "../theme/tokens";

type Props = NativeStackScreenProps<RootStackParamList, "ApplyJob">;

export function ApplyJobScreen({ navigation, route }: Props) {
  const { jobId } = route.params;
  const { jobs, submitApplication } = useAppModel();
  const job = useMemo(() => jobs.find((item) => item.id === jobId), [jobs, jobId]);
  const [message, setMessage] = useState("");
  const [proposedPrice, setProposedPrice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!message.trim()) {
      Alert.alert("Добавьте сообщение", "Опишите опыт, подход к работе и сроки.");
      return;
    }

    const price = Number(proposedPrice);
    if (!Number.isFinite(price) || price <= 0) {
      Alert.alert("Проверьте цену", "Укажите корректную стоимость предложения.");
      return;
    }

    try {
      setIsSubmitting(true);
      await submitApplication(jobId, message.trim(), price);
      Alert.alert("Отклик отправлен", "Заказчик увидит ваше предложение в списке откликов.");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Не удалось отправить отклик", error instanceof Error ? error.message : "Попробуйте еще раз.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen
      title="Отклик на заказ"
      subtitle={job ? `${job.title} · ${job.city}, ${job.district}` : "Заполните сообщение и свою стоимость."}
    >
      {job ? (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>{job.title}</Text>
          <Text style={styles.summaryBody}>{job.description}</Text>
          <Text style={styles.summaryMeta}>
            {job.city}, {job.district} · бюджет клиента {job.budget} ₸
          </Text>
        </View>
      ) : null}

      <View style={styles.formCard}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Расскажите, как вы выполните работу"
          placeholderTextColor={palette.inkSoft}
          style={[styles.input, styles.multiline]}
          multiline
        />
        <TextInput
          value={proposedPrice}
          onChangeText={setProposedPrice}
          placeholder="Ваша цена"
          placeholderTextColor={palette.inkSoft}
          style={styles.input}
          keyboardType="numeric"
        />
        <Pressable style={styles.button} onPress={() => void handleSubmit()}>
          <Text style={styles.buttonText}>{isSubmitting ? "Отправляем..." : "Отправить отклик"}</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    gap: spacing.sm,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
  },
  summaryTitle: {
    color: palette.ink,
    fontSize: typography.h3,
    fontWeight: "700",
  },
  summaryBody: {
    color: palette.inkSoft,
    lineHeight: 22,
  },
  summaryMeta: {
    color: palette.primaryDeep,
    fontWeight: "600",
  },
  formCard: {
    gap: spacing.sm,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
  },
  input: {
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: palette.ink,
  },
  multiline: {
    minHeight: 120,
    textAlignVertical: "top",
  },
  button: {
    backgroundColor: palette.primary,
    borderRadius: radius.pill,
    paddingVertical: 16,
    alignItems: "center",
  },
  buttonText: {
    color: palette.white,
    fontWeight: "700",
    fontSize: typography.body,
  },
});
