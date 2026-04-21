import React, { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useAppModel } from "../services/AppModel";
import { palette, radius, spacing, typography } from "../theme/tokens";
import { pickSingleImageAsset } from "../utils/pickers";

type ProfileScreenProps = {
  onLogout: () => void;
};

function statusLabel(status?: string) {
  switch (status) {
    case "approved":
      return "Документы подтверждены";
    case "pending":
      return "Документы на проверке";
    case "rejected":
      return "Проверка отклонена";
    case "rework_required":
      return "Нужна доработка документов";
    default:
      return "Пока без загруженных документов";
  }
}

function roleLabel(role: "customer" | "worker" | "admin") {
  switch (role) {
    case "admin":
      return "Администратор";
    case "worker":
      return "Мастер";
    default:
      return "Заказчик";
  }
}

export function ProfileScreen({ onLogout }: ProfileScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    activeRole,
    currentUser,
    accountEmail,
    verificationStatus,
    currentWorker,
    favoriteWorkerIds,
    workers,
    error,
    isLoading,
    updateAccountProfile,
    updateWorkerProfile,
    changePassword,
    uploadAvatar,
    deleteAvatar,
  } = useAppModel();

  const favoriteWorkers = workers.filter((worker) => favoriteWorkerIds.includes(worker.id));

  const [firstName, setFirstName] = useState(currentUser.firstName);
  const [lastName, setLastName] = useState(currentUser.lastName);
  const [phone, setPhone] = useState(currentUser.phone === "Телефон не указан" ? "" : currentUser.phone);

  const [specialty, setSpecialty] = useState(currentWorker?.specialty || "");
  const [location, setLocation] = useState(currentWorker?.city || "");
  const [bio, setBio] = useState(currentWorker?.bio || "");
  const [hourlyRate, setHourlyRate] = useState(currentWorker?.rate ? String(currentWorker.rate) : "");
  const [paymentType, setPaymentType] = useState(currentWorker?.paymentType || "");
  const [currency, setCurrency] = useState<string>(currentWorker?.currency || "KZT");
  const [experienceYears, setExperienceYears] = useState(
    currentWorker?.experienceYears ? String(currentWorker.experienceYears) : ""
  );
  const [skillsText, setSkillsText] = useState(currentWorker?.skills.join(", ") || "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingWorker, setIsSavingWorker] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    setFirstName(currentUser.firstName);
    setLastName(currentUser.lastName);
    setPhone(currentUser.phone === "Телефон не указан" ? "" : currentUser.phone);
  }, [currentUser.firstName, currentUser.lastName, currentUser.phone]);

  useEffect(() => {
    setSpecialty(currentWorker?.specialty || "");
    setLocation(currentWorker?.city || "");
    setBio(currentWorker?.bio || "");
    setHourlyRate(currentWorker?.rate ? String(currentWorker.rate) : "");
    setPaymentType(currentWorker?.paymentType || "");
    setCurrency(currentWorker?.currency || "KZT");
    setExperienceYears(currentWorker?.experienceYears ? String(currentWorker.experienceYears) : "");
    setSkillsText(currentWorker?.skills.join(", ") || "");
  }, [currentWorker]);

  const handleSaveProfile = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert("Проверьте поля", "Имя и фамилия обязательны.");
      return;
    }

    setIsSavingProfile(true);
    try {
      await updateAccountProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
      });
      Alert.alert("Профиль обновлен", "Изменения аккаунта сохранены.");
    } catch (nextError) {
      Alert.alert(
        "Не удалось сохранить профиль",
        nextError instanceof Error ? nextError.message : "Попробуйте еще раз."
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSaveWorker = async () => {
    setIsSavingWorker(true);
    try {
      await updateWorkerProfile({
        specialty: specialty.trim(),
        location: location.trim(),
        bio: bio.trim(),
        hourlyRate: hourlyRate ? Number(hourlyRate) : 0,
        paymentType: paymentType.trim(),
        currency: currency.trim() || "KZT",
        experienceYears: experienceYears ? Number(experienceYears) : 0,
        skills: skillsText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      });
      Alert.alert("Кабинет мастера обновлен", "Профессиональные данные синхронизированы с backend.");
    } catch (nextError) {
      Alert.alert(
        "Не удалось сохранить настройки мастера",
        nextError instanceof Error ? nextError.message : "Попробуйте еще раз."
      );
    } finally {
      setIsSavingWorker(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Проверьте поля", "Заполните все поля для смены пароля.");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Слишком короткий пароль", "Новый пароль должен содержать минимум 6 символов.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Пароли не совпадают", "Повторите новый пароль еще раз.");
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      Alert.alert("Пароль изменен", "Теперь можно входить с новым паролем.");
    } catch (nextError) {
      Alert.alert(
        "Не удалось изменить пароль",
        nextError instanceof Error ? nextError.message : "Попробуйте еще раз."
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <Screen
      title={`${currentUser.firstName} ${currentUser.lastName}`}
      subtitle={`${roleLabel(activeRole)} · ${currentUser.city}`}
      rightSlot={
        <Pressable onPress={onLogout} style={styles.logoutButton}>
          <Text style={styles.logoutButtonText}>Выйти</Text>
        </Pressable>
      }
    >
      <View style={styles.profileCard}>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.valueSmall}>{accountEmail || "Email не получен"}</Text>
        <Text style={styles.label}>Телефон</Text>
        <Text style={styles.value}>{currentUser.phone}</Text>
        <Text style={styles.caption}>
          Доверие: {currentUser.isVerified ? "профиль подтвержден" : "без бейджа"} ·{" "}
          {currentUser.isIdentityVerified ? "личность проверена" : "ожидает проверки"}
        </Text>
        <View style={styles.inlineRow}>
          <Pressable
            style={styles.secondaryButton}
            onPress={async () => {
              try {
                const asset = await pickSingleImageAsset();
                if (!asset) {
                  return;
                }
                await uploadAvatar(asset);
                Alert.alert("Аватар обновлен", "Изображение аккаунта синхронизировано с backend.");
              } catch (nextError) {
                Alert.alert(
                  "Не удалось обновить аватар",
                  nextError instanceof Error ? nextError.message : "Попробуйте еще раз."
                );
              }
            }}
          >
            <Text style={styles.secondaryButtonText}>Загрузить аватар</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={async () => {
              try {
                await deleteAvatar();
                Alert.alert("Аватар удален", "Профиль обновлен.");
              } catch (nextError) {
                Alert.alert(
                  "Не удалось удалить аватар",
                  nextError instanceof Error ? nextError.message : "Попробуйте еще раз."
                );
              }
            }}
          >
            <Text style={styles.secondaryButtonText}>Удалить</Text>
          </Pressable>
        </View>
      </View>

      <SectionHeader title="Данные аккаунта" />
      <View style={styles.formCard}>
        <TextInput
          value={firstName}
          onChangeText={setFirstName}
          placeholder="Имя"
          placeholderTextColor={palette.inkSoft}
          style={styles.input}
        />
        <TextInput
          value={lastName}
          onChangeText={setLastName}
          placeholder="Фамилия"
          placeholderTextColor={palette.inkSoft}
          style={styles.input}
        />
        <TextInput
          value={phone}
          onChangeText={setPhone}
          placeholder="Телефон"
          placeholderTextColor={palette.inkSoft}
          style={styles.input}
          keyboardType="phone-pad"
        />
        <Pressable style={styles.primaryButton} onPress={() => void handleSaveProfile()}>
          <Text style={styles.primaryButtonText}>
            {isSavingProfile ? "Сохраняем..." : "Сохранить профиль"}
          </Text>
        </Pressable>
      </View>

      <SectionHeader title="Безопасность" />
      <View style={styles.formCard}>
        <TextInput
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Текущий пароль"
          placeholderTextColor={palette.inkSoft}
          style={styles.input}
          secureTextEntry
        />
        <TextInput
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="Новый пароль"
          placeholderTextColor={palette.inkSoft}
          style={styles.input}
          secureTextEntry
        />
        <TextInput
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Повторите новый пароль"
          placeholderTextColor={palette.inkSoft}
          style={styles.input}
          secureTextEntry
        />
        <Pressable style={styles.secondaryButton} onPress={() => void handleChangePassword()}>
          <Text style={styles.secondaryButtonText}>
            {isChangingPassword ? "Обновляем..." : "Сменить пароль"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.supportCard}>
        <View style={styles.supportText}>
          <Text style={styles.supportTitle}>Сообщения по заказам</Text>
          <Text style={styles.supportNote}>
            Все рабочие диалоги теперь появляются только из реальных заказов, откликов и назначений без demo-чатов.
          </Text>
        </View>
      </View>

      {activeRole === "customer" ? (
        <>
          <SectionHeader title="Избранные мастера" />
          <View style={styles.listCard}>
            {favoriteWorkers.map((worker) => (
              <View key={worker.id} style={styles.listRow}>
                <Text style={styles.rowTitle}>{worker.fullName}</Text>
                <Text style={styles.rowMeta}>{worker.specialty} · ★ {worker.rating}</Text>
              </View>
            ))}
            {favoriteWorkers.length === 0 ? (
              <View style={styles.listRow}>
                <Text style={styles.rowTitle}>Пока пусто</Text>
                <Text style={styles.rowMeta}>Сохраненные мастера появятся здесь.</Text>
              </View>
            ) : null}
          </View>
        </>
      ) : (
        <>
          <SectionHeader title="Профессиональный кабинет" />
          <View style={styles.formCard}>
            <TextInput
              value={specialty}
              onChangeText={setSpecialty}
              placeholder="Специализация"
              placeholderTextColor={palette.inkSoft}
              style={styles.input}
            />
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="Город / локация"
              placeholderTextColor={palette.inkSoft}
              style={styles.input}
            />
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Описание профиля"
              placeholderTextColor={palette.inkSoft}
              style={[styles.input, styles.multiline]}
              multiline
            />
            <TextInput
              value={hourlyRate}
              onChangeText={setHourlyRate}
              placeholder="Ставка"
              placeholderTextColor={palette.inkSoft}
              style={styles.input}
              keyboardType="numeric"
            />
            <View style={styles.inlineRow}>
              <TextInput
                value={paymentType}
                onChangeText={setPaymentType}
                placeholder="Тип оплаты"
                placeholderTextColor={palette.inkSoft}
                style={[styles.input, styles.inlineInput]}
              />
              <TextInput
                value={currency}
                onChangeText={setCurrency}
                placeholder="Валюта"
                placeholderTextColor={palette.inkSoft}
                style={[styles.input, styles.inlineInput]}
                autoCapitalize="characters"
              />
            </View>
            <TextInput
              value={experienceYears}
              onChangeText={setExperienceYears}
              placeholder="Опыт в годах"
              placeholderTextColor={palette.inkSoft}
              style={styles.input}
              keyboardType="numeric"
            />
            <TextInput
              value={skillsText}
              onChangeText={setSkillsText}
              placeholder="Навыки через запятую"
              placeholderTextColor={palette.inkSoft}
              style={[styles.input, styles.multiline]}
              multiline
            />
            <Pressable style={styles.primaryButton} onPress={() => void handleSaveWorker()}>
              <Text style={styles.primaryButtonText}>
                {isSavingWorker ? "Сохраняем..." : "Сохранить кабинет мастера"}
              </Text>
            </Pressable>
          </View>
        </>
      )}

      <SectionHeader title="Верификация" />
      <View style={styles.profileCard}>
        <Text style={styles.label}>Статус документов</Text>
        <Text style={styles.valueSmall}>{statusLabel(verificationStatus)}</Text>
        <Text style={styles.caption}>
          {currentUser.isIdentityVerified
            ? "Backend подтвердил личность и данные профиля."
            : "Загрузка, удаление и отслеживание документов теперь доступны прямо в мобильном приложении."}
        </Text>
        <Pressable
          style={styles.primaryButton}
          onPress={() => navigation.navigate("VerificationCenter")}
        >
          <Text style={styles.primaryButtonText}>Открыть верификацию</Text>
        </Pressable>
      </View>

      {activeRole === "worker" ? (
        <>
          <SectionHeader title="Инструменты мастера" />
          <View style={styles.formCard}>
            <Pressable
              style={styles.primaryButton}
              onPress={() => navigation.navigate("WorkerTools")}
            >
              <Text style={styles.primaryButtonText}>Портфолио и сертификаты</Text>
            </Pressable>
            <Pressable
              style={styles.secondaryButton}
              onPress={() => navigation.navigate("PromotionCenter")}
            >
              <Text style={styles.secondaryButtonText}>Продвижение профиля</Text>
            </Pressable>
          </View>
        </>
      ) : null}

      {activeRole === "admin" ? (
        <>
          <SectionHeader title="Управление платформой" />
          <View style={styles.formCard}>
            <Pressable
              style={styles.primaryButton}
              onPress={() => navigation.navigate("AdminPanel")}
            >
              <Text style={styles.primaryButtonText}>Открыть admin-панель</Text>
            </Pressable>
          </View>
        </>
      ) : null}

      <SectionHeader title="Интеграция с backend" />
      <View style={styles.profileCard}>
        <Text style={styles.caption}>
          {isLoading
            ? "Сейчас подтягиваем данные из backend и синхронизируем мобильный кабинет с веб-версией."
            : error
              ? error
              : "Мобильное приложение уже использует те же `/auth`, `/workers`, `/bookings`, `/applications`, `/messages` и `/verification`, что и веб-репозиторий."}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    gap: spacing.xs,
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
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
    minHeight: 96,
    textAlignVertical: "top",
  },
  inlineRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  inlineInput: {
    flex: 1,
  },
  logoutButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
  },
  logoutButtonText: {
    color: palette.danger,
    fontSize: typography.bodySmall,
    fontWeight: "700",
  },
  primaryButton: {
    backgroundColor: palette.primary,
    borderRadius: radius.pill,
    paddingVertical: 15,
    alignItems: "center",
  },
  primaryButtonText: {
    color: palette.white,
    fontSize: typography.body,
    fontWeight: "700",
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surfaceMuted,
    borderRadius: radius.pill,
    paddingVertical: 15,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: palette.ink,
    fontSize: typography.body,
    fontWeight: "700",
  },
  supportCard: {
    backgroundColor: "#EEF2EC",
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
    gap: spacing.sm,
  },
  supportText: {
    gap: spacing.xs,
  },
  supportTitle: {
    color: palette.ink,
    fontSize: typography.h3,
    fontWeight: "700",
  },
  supportNote: {
    color: palette.inkSoft,
    lineHeight: 21,
  },
  supportLink: {
    color: palette.primaryDeep,
    fontSize: typography.bodySmall,
    fontWeight: "700",
  },
  label: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
  },
  value: {
    color: palette.ink,
    fontSize: typography.h1,
    fontWeight: "700",
  },
  valueSmall: {
    color: palette.ink,
    fontSize: typography.h3,
    fontWeight: "700",
  },
  caption: {
    color: palette.inkSoft,
    lineHeight: 22,
  },
  listCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.line,
    overflow: "hidden",
  },
  listRow: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
    gap: 4,
  },
  rowTitle: {
    color: palette.ink,
    fontWeight: "700",
  },
  rowMeta: {
    color: palette.inkSoft,
    lineHeight: 21,
  },
});
