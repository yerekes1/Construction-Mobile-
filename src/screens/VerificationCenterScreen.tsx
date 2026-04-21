import React, { useEffect, useState } from "react";
import { Alert, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Pill } from "../components/Pill";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import { useAppModel } from "../services/AppModel";
import { getImageUrl, verificationApi } from "../services/api";
import { palette, radius, spacing, typography } from "../theme/tokens";
import { pickDocumentAsset } from "../utils/pickers";
import { VerificationDocument } from "../types/models";

function mapDocument(item: any): VerificationDocument {
  return {
    id: String(item.id),
    documentType: item.documentType || item.document_type || "document",
    fileUrl: item.fileUrl || item.file_url || item.documentUrl || item.url,
    status: item.status || "pending",
    comment: item.comment || item.reviewComment || item.adminComment,
    createdAt: item.createdAt || item.created_at,
    reviewedAt: item.reviewedAt || item.reviewed_at,
  };
}

function statusLabel(status?: string) {
  switch (status) {
    case "approved":
      return "Подтвержден";
    case "rejected":
      return "Отклонен";
    case "rework_required":
      return "Нужна доработка";
    default:
      return "На проверке";
  }
}

function documentLabel(type: string) {
  switch (type) {
    case "passport":
      return "Паспорт";
    case "driver_license":
      return "Водительское удостоверение";
    default:
      return "Удостоверение личности";
  }
}

export function VerificationCenterScreen() {
  const { sessionToken, verificationStatus, refreshData } = useAppModel();
  const [documents, setDocuments] = useState<VerificationDocument[]>([]);
  const [documentType, setDocumentType] = useState("id_card");
  const [isBusy, setIsBusy] = useState(false);

  const loadDocuments = async () => {
    if (!sessionToken) {
      return;
    }

    const response = await verificationApi.getMyDocuments(sessionToken);
    setDocuments((response || []).map(mapDocument));
  };

  useEffect(() => {
    void loadDocuments();
  }, [sessionToken]);

  const handleUpload = async () => {
    if (!sessionToken) {
      return;
    }

    try {
      const asset = await pickDocumentAsset();
      if (!asset) {
        return;
      }

      setIsBusy(true);
      await verificationApi.uploadDocument(
        {
          document: asset,
          documentType,
        },
        sessionToken
      );
      await Promise.all([loadDocuments(), refreshData()]);
      Alert.alert("Документ отправлен", "Статус проверки обновится после модерации.");
    } catch (error) {
      Alert.alert("Не удалось загрузить документ", error instanceof Error ? error.message : "Попробуйте еще раз.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async (documentId: string) => {
    if (!sessionToken) {
      return;
    }

    try {
      setIsBusy(true);
      await verificationApi.deleteDocument(documentId, sessionToken);
      await Promise.all([loadDocuments(), refreshData()]);
    } catch (error) {
      Alert.alert("Не удалось удалить документ", error instanceof Error ? error.message : "Попробуйте еще раз.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Screen
      title="Верификация"
      subtitle="Загрузка и статус документов теперь доступны в mobile в том же рабочем контуре, что и в web."
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Текущий статус</Text>
        <Text style={styles.heroValue}>{statusLabel(verificationStatus)}</Text>
        <Text style={styles.heroNote}>
          Поддерживаются изображения и PDF. Документы можно удалять до финального решения модерации.
        </Text>
        <View style={styles.typeRow}>
          <Pill label="Удостоверение" active={documentType === "id_card"} onPress={() => setDocumentType("id_card")} />
          <Pill label="Паспорт" active={documentType === "passport"} onPress={() => setDocumentType("passport")} />
          <Pill
            label="Права"
            active={documentType === "driver_license"}
            onPress={() => setDocumentType("driver_license")}
          />
        </View>
        <Pressable style={styles.primaryButton} onPress={() => void handleUpload()}>
          <Text style={styles.primaryText}>{isBusy ? "Загружаем..." : "Добавить документ"}</Text>
        </Pressable>
      </View>

      <SectionHeader title="Мои документы" />
      <View style={styles.listCard}>
        {documents.map((item) => (
          <View key={item.id} style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{documentLabel(item.documentType)}</Text>
              <Text style={styles.rowMeta}>Статус: {statusLabel(item.status)}</Text>
              {item.comment ? <Text style={styles.rowMeta}>{item.comment}</Text> : null}
            </View>
            <View style={styles.rowActions}>
              {item.fileUrl ? (
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => void Linking.openURL(getImageUrl(item.fileUrl))}
                >
                  <Text style={styles.secondaryText}>Открыть</Text>
                </Pressable>
              ) : null}
              {item.status !== "approved" ? (
                <Pressable style={styles.dangerButton} onPress={() => void handleDelete(item.id)}>
                  <Text style={styles.dangerText}>Удалить</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        ))}
        {documents.length === 0 ? (
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Пока нет документов</Text>
              <Text style={styles.rowMeta}>Первую загрузку можно сделать прямо с телефона.</Text>
            </View>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    gap: spacing.sm,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
  },
  heroLabel: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
  },
  heroValue: {
    color: palette.ink,
    fontSize: typography.h1,
    fontWeight: "700",
  },
  heroNote: {
    color: palette.inkSoft,
    lineHeight: 22,
  },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  listCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.line,
    overflow: "hidden",
  },
  row: {
    padding: spacing.lg,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  rowText: {
    gap: 4,
  },
  rowTitle: {
    color: palette.ink,
    fontSize: typography.h3,
    fontWeight: "700",
  },
  rowMeta: {
    color: palette.inkSoft,
    lineHeight: 20,
  },
  rowActions: {
    flexDirection: "row",
    gap: spacing.sm,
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
  },
  secondaryText: {
    color: palette.primaryDeep,
    fontWeight: "700",
  },
  dangerButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceMuted,
  },
  dangerText: {
    color: palette.danger,
    fontWeight: "700",
  },
});
