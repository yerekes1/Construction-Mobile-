import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import { useAppModel } from "../services/AppModel";
import { certificatesApi, portfolioApi } from "../services/api";
import { palette, radius, spacing, typography } from "../theme/tokens";
import { pickDocumentAsset, pickMultipleImageAssets } from "../utils/pickers";

export function WorkerToolsScreen() {
  const { currentWorker, sessionToken, refreshData } = useAppModel();
  const [portfolioTitle, setPortfolioTitle] = useState("");
  const [portfolioDescription, setPortfolioDescription] = useState("");
  const [certificateTitle, setCertificateTitle] = useState("");
  const [issuedBy, setIssuedBy] = useState("");
  const [issuedDate, setIssuedDate] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const handlePortfolioUpload = async () => {
    if (!sessionToken) {
      return;
    }

    if (!portfolioTitle.trim()) {
      Alert.alert("Нужно название", "Введите название работы перед загрузкой портфолио.");
      return;
    }

    try {
      const images = await pickMultipleImageAssets(5);
      if (images.length === 0) {
        return;
      }

      setIsBusy(true);
      await portfolioApi.upload(
        {
          title: portfolioTitle.trim(),
          description: portfolioDescription.trim(),
          images,
        },
        sessionToken
      );
      setPortfolioTitle("");
      setPortfolioDescription("");
      await refreshData();
      Alert.alert("Портфолио отправлено", "Материал появился в кабинете и ушел на модерацию.");
    } catch (error) {
      Alert.alert("Не удалось загрузить портфолио", error instanceof Error ? error.message : "Попробуйте еще раз.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleCertificateUpload = async () => {
    if (!sessionToken) {
      return;
    }

    if (!certificateTitle.trim() || !issuedBy.trim()) {
      Alert.alert("Заполните поля", "Для сертификата нужны название и организация, которая его выдала.");
      return;
    }

    try {
      const file = await pickDocumentAsset();
      if (!file) {
        return;
      }

      setIsBusy(true);
      await certificatesApi.upload(
        {
          title: certificateTitle.trim(),
          issuedBy: issuedBy.trim(),
          issuedDate: issuedDate.trim() || undefined,
          file,
        },
        sessionToken
      );
      setCertificateTitle("");
      setIssuedBy("");
      setIssuedDate("");
      await refreshData();
      Alert.alert("Сертификат добавлен", "Документ появился в профиле мастера.");
    } catch (error) {
      Alert.alert("Не удалось загрузить сертификат", error instanceof Error ? error.message : "Попробуйте еще раз.");
    } finally {
      setIsBusy(false);
    }
  };

  const handlePortfolioDelete = async (itemId: string) => {
    if (!sessionToken) {
      return;
    }
    try {
      await portfolioApi.deleteItem(itemId, sessionToken);
      await refreshData();
    } catch (error) {
      Alert.alert("Не удалось удалить элемент", error instanceof Error ? error.message : "Попробуйте еще раз.");
    }
  };

  const handleCertificateDelete = async (certificateId: string) => {
    if (!sessionToken) {
      return;
    }
    try {
      await certificatesApi.deleteItem(certificateId, sessionToken);
      await refreshData();
    } catch (error) {
      Alert.alert("Не удалось удалить сертификат", error instanceof Error ? error.message : "Попробуйте еще раз.");
    }
  };

  return (
    <Screen
      title="Материалы мастера"
      subtitle="Управление портфолио и сертификатами перенесено в mobile без изменения текущего визуального языка приложения."
    >
      <SectionHeader title="Новое портфолио" />
      <View style={styles.formCard}>
        <TextInput
          value={portfolioTitle}
          onChangeText={setPortfolioTitle}
          placeholder="Название работы"
          placeholderTextColor={palette.inkSoft}
          style={styles.input}
        />
        <TextInput
          value={portfolioDescription}
          onChangeText={setPortfolioDescription}
          placeholder="Описание проекта"
          placeholderTextColor={palette.inkSoft}
          style={[styles.input, styles.multiline]}
          multiline
        />
        <Pressable style={styles.primaryButton} onPress={() => void handlePortfolioUpload()}>
          <Text style={styles.primaryText}>{isBusy ? "Загружаем..." : "Добавить фото в портфолио"}</Text>
        </Pressable>
      </View>

      <SectionHeader title="Текущее портфолио" />
      <View style={styles.listCard}>
        {currentWorker?.portfolio.map((item) => (
          <View key={item.id} style={styles.listRow}>
            <Text style={styles.listTitle}>{item.title}</Text>
            <Text style={styles.listMeta}>{item.category}</Text>
            <Text style={styles.listMeta}>Статус: {item.status}</Text>
            <Pressable style={styles.secondaryButton} onPress={() => void handlePortfolioDelete(item.id)}>
              <Text style={styles.secondaryText}>Удалить</Text>
            </Pressable>
          </View>
        ))}
        {currentWorker?.portfolio.length ? null : (
          <View style={styles.listRow}>
            <Text style={styles.listTitle}>Портфолио пока пустое</Text>
            <Text style={styles.listMeta}>Добавленные работы появятся здесь со статусом модерации.</Text>
          </View>
        )}
      </View>

      <SectionHeader title="Новый сертификат" />
      <View style={styles.formCard}>
        <TextInput
          value={certificateTitle}
          onChangeText={setCertificateTitle}
          placeholder="Название сертификата"
          placeholderTextColor={palette.inkSoft}
          style={styles.input}
        />
        <TextInput
          value={issuedBy}
          onChangeText={setIssuedBy}
          placeholder="Кем выдан"
          placeholderTextColor={palette.inkSoft}
          style={styles.input}
        />
        <TextInput
          value={issuedDate}
          onChangeText={setIssuedDate}
          placeholder="Дата YYYY-MM-DD"
          placeholderTextColor={palette.inkSoft}
          style={styles.input}
        />
        <Pressable style={styles.primaryButton} onPress={() => void handleCertificateUpload()}>
          <Text style={styles.primaryText}>{isBusy ? "Загружаем..." : "Добавить сертификат"}</Text>
        </Pressable>
      </View>

      <SectionHeader title="Сертификаты" />
      <View style={styles.listCard}>
        {currentWorker?.certificates.map((item) => (
          <View key={item.id} style={styles.listRow}>
            <Text style={styles.listTitle}>{item.title}</Text>
            <Text style={styles.listMeta}>{item.issuedBy}</Text>
            <Text style={styles.listMeta}>{item.issuedDate}</Text>
            <Pressable style={styles.secondaryButton} onPress={() => void handleCertificateDelete(item.id)}>
              <Text style={styles.secondaryText}>Удалить</Text>
            </Pressable>
          </View>
        ))}
        {currentWorker?.certificates.length ? null : (
          <View style={styles.listRow}>
            <Text style={styles.listTitle}>Сертификатов пока нет</Text>
            <Text style={styles.listMeta}>Новые документы появятся здесь сразу после загрузки.</Text>
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  formCard: {
    gap: spacing.sm,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
  },
  listCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.line,
    overflow: "hidden",
  },
  listRow: {
    gap: 4,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  listTitle: {
    color: palette.ink,
    fontSize: typography.h3,
    fontWeight: "700",
  },
  listMeta: {
    color: palette.inkSoft,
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
    minHeight: 96,
    textAlignVertical: "top",
  },
  primaryButton: {
    alignSelf: "flex-start",
    backgroundColor: palette.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  primaryText: {
    color: palette.white,
    fontWeight: "700",
  },
  secondaryButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  secondaryText: {
    color: palette.danger,
    fontWeight: "700",
  },
});
