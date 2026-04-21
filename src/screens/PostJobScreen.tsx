import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { useAppModel } from "../services/AppModel";
import { bookingsApi } from "../services/api";
import { palette, radius, spacing, typography } from "../theme/tokens";
import { RootStackParamList } from "../navigation/AppNavigator";
import { pickMultipleImageAssets } from "../utils/pickers";
import type { UploadAsset } from "../utils/upload";

type Props = NativeStackScreenProps<RootStackParamList, "PostJob">;

export function PostJobScreen({ navigation, route }: Props) {
  const workerId = route.params?.workerId;
  const workerName = route.params?.workerName;
  const { postJob, workers, currentUser, sessionToken } = useAppModel();
  const cities = useMemo(() => {
    const values = Array.from(new Set([currentUser.city, ...workers.map((worker) => worker.city)]));
    return values.filter((item) => item && item !== "Город не указан");
  }, [currentUser.city, workers]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState(cities[0] || "");
  const [district, setDistrict] = useState("");
  const [street, setStreet] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [budget, setBudget] = useState("");
  const [photos, setPhotos] = useState<UploadAsset[]>([]);

  const submit = async () => {
    if (!title.trim() || !description.trim() || !city.trim() || !district.trim() || !street.trim() || !scheduledDate.trim()) {
      Alert.alert("Заполните поля", "Нужны название, описание, город, точный адрес и дата.");
      return;
    }

    const numericBudget = Number(budget);
    if (!Number.isFinite(numericBudget) || numericBudget <= 0) {
      Alert.alert("Проверьте бюджет", "Укажите корректный бюджет заказа.");
      return;
    }

    try {
      let uploadedPhotos: string[] = [];
      if (photos.length > 0 && sessionToken) {
        const response = await bookingsApi.uploadPhotos(photos, sessionToken);
        uploadedPhotos = response.photos || [];
      }

      await postJob({
        title,
        description,
        city,
        district,
        street,
        scheduledDate,
        budget: numericBudget,
        workerId,
        photos: uploadedPhotos,
      });

      Alert.alert(
        workerId ? "Запрос отправлен мастеру" : "Заказ создан",
        workerId
          ? "Заявка отправлена конкретному мастеру и появится у него в рабочих запросах."
          : "Новый проект появился в ленте открытых заказов."
      );
      navigation.goBack();
    } catch (error) {
      Alert.alert("Не удалось создать заказ", error instanceof Error ? error.message : "Попробуйте ещё раз.");
    }
  };

  return (
    <Screen
      title={workerId ? "Заказ мастеру" : "Новый заказ"}
      subtitle={
        workerId && workerName
          ? `Прямой запрос для ${workerName}: задача, адрес, дата и бюджет без автозаполнения.`
          : "Подача заказа в мобильной версии повторяет веб-логику: задача, дата, адрес и бюджет."
      }
    >
      <TextInput style={styles.input} placeholder="Название проекта" placeholderTextColor={palette.inkSoft} value={title} onChangeText={setTitle} />
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Описание работ"
        placeholderTextColor={palette.inkSoft}
        value={description}
        onChangeText={setDescription}
        multiline
      />
      <View style={styles.row}>
        {cities.slice(0, 3).map((item) => (
          <Pressable
            key={item}
            onPress={() => setCity(item)}
            style={[styles.cityChip, city === item && styles.cityChipActive]}
          >
            <Text style={[styles.cityText, city === item && styles.cityTextActive]}>{item}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput style={styles.input} placeholder="Город" placeholderTextColor={palette.inkSoft} value={city} onChangeText={setCity} />
      <TextInput style={styles.input} placeholder="Район" placeholderTextColor={palette.inkSoft} value={district} onChangeText={setDistrict} />
      <TextInput style={styles.input} placeholder="Улица и дом" placeholderTextColor={palette.inkSoft} value={street} onChangeText={setStreet} />
      <TextInput style={styles.input} placeholder="Дата YYYY-MM-DD" placeholderTextColor={palette.inkSoft} value={scheduledDate} onChangeText={setScheduledDate} />
      <TextInput style={styles.input} placeholder="Бюджет" placeholderTextColor={palette.inkSoft} keyboardType="numeric" value={budget} onChangeText={setBudget} />
      <View style={styles.photoStub}>
        <Text style={styles.photoTitle}>Фото объекта</Text>
        <Text style={styles.photoText}>
          {photos.length > 0
            ? `Выбрано файлов: ${photos.length}. Они загрузятся перед созданием заказа.`
            : "Можно добавить до 5 фотографий объекта, как и в веб-приложении."}
        </Text>
        <Pressable
          style={styles.photoButton}
          onPress={async () => {
            try {
              const assets = await pickMultipleImageAssets(5);
              setPhotos(assets);
            } catch (error) {
              Alert.alert("Не удалось выбрать фото", error instanceof Error ? error.message : "Попробуйте еще раз.");
            }
          }}
        >
          <Text style={styles.photoButtonText}>{photos.length > 0 ? "Обновить фото" : "Выбрать фото"}</Text>
        </Pressable>
      </View>
      <Pressable style={styles.button} onPress={() => void submit()}>
        <Text style={styles.buttonText}>{workerId ? "Отправить мастеру" : "Опубликовать заказ"}</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  cityChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  cityChipActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  cityText: {
    color: palette.inkSoft,
    fontWeight: "600",
  },
  cityTextActive: {
    color: palette.white,
  },
  photoStub: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: palette.border,
    gap: spacing.xs,
  },
  photoTitle: {
    color: palette.ink,
    fontWeight: "700",
    fontSize: typography.h3,
  },
  photoText: {
    color: palette.inkSoft,
    lineHeight: 22,
  },
  photoButton: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceMuted,
    borderWidth: 1,
    borderColor: palette.border,
  },
  photoButtonText: {
    color: palette.primaryDeep,
    fontWeight: "700",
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
