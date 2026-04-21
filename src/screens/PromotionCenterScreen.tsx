import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Pill } from "../components/Pill";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import { useAppModel } from "../services/AppModel";
import { promotionsApi } from "../services/api";
import { palette, radius, spacing, typography } from "../theme/tokens";
import { PromotionHistory, PromotionPricing, PromotionRequest } from "../types/models";

function mapPricing(item: any): PromotionPricing {
  return {
    id: String(item.id || item.promotionType),
    promotionType: item.promotionType,
    pricePerDay: Number(item.pricePerDay || 0),
    minDurationDays: Number(item.minDurationDays || 7),
    maxDurationDays: Number(item.maxDurationDays || 365),
    description: item.description || "",
    displayOrder: Number(item.displayOrder || 0),
  };
}

function mapHistory(item: any): PromotionHistory {
  return {
    id: String(item.id),
    workerId: String(item.workerId || ""),
    promotionType: item.promotionType || "featured",
    paymentAmount: item.paymentAmount,
    durationDays: Number(item.durationDays || 0),
    startedAt: item.startedAt || item.createdAt || new Date().toISOString(),
    expiresAt: item.expiresAt,
    status: item.status || "pending",
    notes: item.notes,
  };
}

function mapRequest(item: any): PromotionRequest {
  return {
    id: String(item.id),
    workerId: String(item.workerId || ""),
    promotionType: item.promotionType || "featured",
    durationDays: Number(item.durationDays || 0),
    message: item.message || "",
    status: item.status || "pending",
    adminNotes: item.adminNotes,
    reviewedAt: item.reviewedAt,
    createdAt: item.createdAt || new Date().toISOString(),
  };
}

const tabs = ["Тарифы", "Мои заявки", "История"] as const;
type TabKey = (typeof tabs)[number];

export function PromotionCenterScreen() {
  const { sessionToken, currentWorkerProfileId } = useAppModel();
  const [activeTab, setActiveTab] = useState<TabKey>("Тарифы");
  const [pricing, setPricing] = useState<PromotionPricing[]>([]);
  const [requests, setRequests] = useState<PromotionRequest[]>([]);
  const [history, setHistory] = useState<PromotionHistory[]>([]);
  const [selectedType, setSelectedType] = useState("");
  const [durationDays, setDurationDays] = useState("");
  const [message, setMessage] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const loadData = async () => {
    const pricingResponse = await promotionsApi.getPricing();
    setPricing((pricingResponse || []).map(mapPricing));

    if (sessionToken) {
      const myRequestsResponse = await promotionsApi.getMyRequests(sessionToken);
      setRequests((myRequestsResponse || []).map(mapRequest));
    }

    if (currentWorkerProfileId) {
      const historyResponse = await promotionsApi.getHistory(currentWorkerProfileId);
      setHistory((historyResponse || []).map(mapHistory));
    }
  };

  useEffect(() => {
    void loadData();
  }, [sessionToken, currentWorkerProfileId]);

  const selectedPricing = useMemo(
    () => pricing.find((item) => item.promotionType === selectedType),
    [pricing, selectedType]
  );

  const totalCost = selectedPricing ? selectedPricing.pricePerDay * Number(durationDays || 0) : 0;

  const handleSubmit = async () => {
    if (!sessionToken) {
      return;
    }

    if (!selectedType) {
      Alert.alert("Выберите тариф", "Сначала выберите пакет продвижения.");
      return;
    }

    if (!durationDays.trim() || Number(durationDays) <= 0) {
      Alert.alert("Проверьте срок", "Укажите количество дней для продвижения.");
      return;
    }

    try {
      setIsBusy(true);
      await promotionsApi.createRequest(selectedType, Number(durationDays), message.trim(), sessionToken);
      setMessage("");
      await loadData();
      Alert.alert("Заявка отправлена", "Администратор увидит её в очереди модерации.");
    } catch (error) {
      Alert.alert("Не удалось отправить заявку", error instanceof Error ? error.message : "Попробуйте еще раз.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Screen
      title="Продвижение"
      subtitle="Тарифы, заявка на продвижение и история кампаний теперь доступны в мобильном кабинете мастера."
    >
      <View style={styles.segmentRow}>
        {tabs.map((tab) => (
          <Pill key={tab} label={tab} active={activeTab === tab} onPress={() => setActiveTab(tab)} />
        ))}
      </View>

      {activeTab === "Тарифы" ? (
        <>
          <SectionHeader title="Пакеты продвижения" />
          {pricing.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setSelectedType(item.promotionType)}
              style={[styles.card, selectedType === item.promotionType && styles.cardActive]}
            >
              <Text style={styles.cardTitle}>{item.promotionType.toUpperCase()}</Text>
              <Text style={styles.cardPrice}>{item.pricePerDay} ₸ / день</Text>
              <Text style={styles.cardMeta}>{item.description}</Text>
            </Pressable>
          ))}

          <SectionHeader title="Новая заявка" />
          <View style={styles.card}>
            <TextInput
              value={durationDays}
              onChangeText={setDurationDays}
              keyboardType="numeric"
              placeholder="Длительность в днях"
              placeholderTextColor={palette.inkSoft}
              style={styles.input}
            />
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Комментарий для администратора"
              placeholderTextColor={palette.inkSoft}
              style={[styles.input, styles.multiline]}
              multiline
            />
            <Text style={styles.cardMeta}>Оценка: {totalCost} ₸</Text>
            <Pressable style={styles.primaryButton} onPress={() => void handleSubmit()}>
              <Text style={styles.primaryText}>{isBusy ? "Отправляем..." : "Отправить заявку"}</Text>
            </Pressable>
          </View>
        </>
      ) : null}

      {activeTab === "Мои заявки" ? (
        <>
          <SectionHeader title="Очередь моих запросов" />
          <View style={styles.listCard}>
            {requests.map((item) => (
              <View key={item.id} style={styles.listRow}>
                <Text style={styles.listTitle}>{item.promotionType.toUpperCase()}</Text>
                <Text style={styles.listMeta}>Статус: {item.status}</Text>
                <Text style={styles.listMeta}>Срок: {item.durationDays} дн.</Text>
                {item.message ? <Text style={styles.listMeta}>{item.message}</Text> : null}
                {item.adminNotes ? <Text style={styles.listMeta}>Ответ: {item.adminNotes}</Text> : null}
              </View>
            ))}
            {requests.length === 0 ? (
              <View style={styles.listRow}>
                <Text style={styles.listTitle}>Пока пусто</Text>
                <Text style={styles.listMeta}>Отправленные promotion-заявки появятся здесь.</Text>
              </View>
            ) : null}
          </View>
        </>
      ) : null}

      {activeTab === "История" ? (
        <>
          <SectionHeader title="История продвижения" />
          <View style={styles.listCard}>
            {history.map((item) => (
              <View key={item.id} style={styles.listRow}>
                <Text style={styles.listTitle}>{item.promotionType.toUpperCase()}</Text>
                <Text style={styles.listMeta}>Статус: {item.status}</Text>
                <Text style={styles.listMeta}>Период: {item.durationDays} дн.</Text>
                {item.expiresAt ? <Text style={styles.listMeta}>До: {item.expiresAt.slice(0, 10)}</Text> : null}
              </View>
            ))}
            {history.length === 0 ? (
              <View style={styles.listRow}>
                <Text style={styles.listTitle}>История еще не заполнена</Text>
                <Text style={styles.listMeta}>После первой кампании здесь появятся данные.</Text>
              </View>
            ) : null}
          </View>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  segmentRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  card: {
    gap: spacing.sm,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
  },
  cardActive: {
    borderColor: palette.primary,
    backgroundColor: palette.surfaceMuted,
  },
  cardTitle: {
    color: palette.ink,
    fontSize: typography.h3,
    fontWeight: "700",
  },
  cardPrice: {
    color: palette.primaryDeep,
    fontWeight: "700",
  },
  cardMeta: {
    color: palette.inkSoft,
    lineHeight: 20,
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
    minHeight: 100,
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
    fontWeight: "700",
  },
  listMeta: {
    color: palette.inkSoft,
  },
});
