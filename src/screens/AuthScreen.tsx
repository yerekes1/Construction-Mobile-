import React, { useEffect, useMemo, useRef, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";

type AuthMode = "login" | "signup";
type SignupRole = "worker" | "customer";

export type AuthSubmitPayload = {
  mode: AuthMode;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  signupRole?: SignupRole;
};

type AuthScreenProps = {
  onAuthenticated: (payload: AuthSubmitPayload) => Promise<void>;
  isSubmitting?: boolean;
  authError?: string;
};

type FormErrors = {
  email?: string;
  firstName?: string;
  lastName?: string;
  password?: string;
  confirmPassword?: string;
  agreement?: string;
  signupRole?: string;
};

const signupOptions: Array<{
  value: SignupRole;
  title: string;
  note: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  {
    value: "worker",
    title: "Как мастер",
    note: "Для специалистов, бригад и исполнителей работ.",
    icon: "construct-outline",
  },
  {
    value: "customer",
    title: "Как заказчик",
    note: "Для публикации заказов и подбора мастеров.",
    icon: "home-outline",
  },
];

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateEmail(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "Введите email.";
  }

  return isEmail(trimmed) ? undefined : "Укажите корректный email.";
}

function validateName(value: string, label: string) {
  if (!value.trim()) {
    return `Введите ${label}.`;
  }

  return undefined;
}

function validatePassword(value: string) {
  if (!value) {
    return "Введите пароль.";
  }

  if (value.length < 8) {
    return "Пароль должен содержать минимум 8 символов.";
  }

  if (!/[A-Za-zА-Яа-я]/.test(value) || !/\d/.test(value)) {
    return "Добавьте в пароль буквы и цифры.";
  }

  return undefined;
}

function AuthInput({
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  error,
  onBlur,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  error?: string;
  onBlur?: () => void;
}) {
  return (
    <View style={styles.inputBlock}>
      <View style={[styles.inputShell, error ? styles.inputShellError : null]}>
        <Ionicons name={icon} size={18} color={error ? "#EF4444" : "#6B7280"} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onBlur={onBlur}
          style={styles.input}
        />
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

function SocialButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.socialButton} onPress={onPress}>
      <Ionicons name={icon} size={18} color="#111827" />
      <Text style={styles.socialButtonText}>{label}</Text>
    </Pressable>
  );
}

export function AuthScreen({ onAuthenticated, isSubmitting = false, authError }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [signupRole, setSignupRole] = useState<SignupRole | null>(null);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [helperMessage, setHelperMessage] = useState("");
  const animation = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();

  useEffect(() => {
    animation.setValue(0);
    Animated.timing(animation, {
      toValue: 1,
      duration: 320,
      useNativeDriver: true,
    }).start();
  }, [animation, mode]);

  const errors: FormErrors = useMemo(() => {
    const nextErrors: FormErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    };

    if (mode === "signup") {
      nextErrors.firstName = validateName(firstName, "имя");
      nextErrors.lastName = validateName(lastName, "фамилию");

      if (!signupRole) {
        nextErrors.signupRole = "Выберите роль для регистрации.";
      }

      if (!confirmPassword) {
        nextErrors.confirmPassword = "Подтвердите пароль.";
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = "Пароли не совпадают.";
      }

      if (!agreeToTerms) {
        nextErrors.agreement = "Нужно принять условия и политику.";
      }
    }

    return nextErrors;
  }, [agreeToTerms, confirmPassword, email, firstName, lastName, mode, password, signupRole]);

  const canSubmit =
    !!email.trim() &&
    !!password &&
    (mode === "login" || (!!firstName.trim() && !!lastName.trim() && !!confirmPassword && agreeToTerms)) &&
    Object.values(errors).every((value) => !value);

  const cardWidth = width >= 960 ? 460 : width >= 720 ? 520 : undefined;

  const visibleError = (key: keyof FormErrors) => {
    if (!errors[key]) {
      return undefined;
    }

    if (submitAttempted || touched[key]) {
      return errors[key];
    }

    return undefined;
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setTouched({});
    setSubmitAttempted(false);
    setHelperMessage("");
  };

  const handleSubmit = async () => {
    setSubmitAttempted(true);

    if (!canSubmit) {
      return;
    }

    await onAuthenticated({
      mode,
      email: email.trim(),
      password,
      firstName: firstName.trim() || undefined,
      lastName: lastName.trim() || undefined,
      phone: phone.trim() || undefined,
      signupRole: signupRole ?? undefined,
    });
  };

  const animatedStyle = {
    opacity: animation,
    transform: [
      {
        translateY: animation.interpolate({
          inputRange: [0, 1],
          outputRange: [18, 0],
        }),
      },
    ],
  };

  return (
    <LinearGradient
      colors={["#F5F7FF", "#F9FAFB", "#EEF2FF"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.page}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.card, cardWidth ? { width: cardWidth } : null, animatedStyle]}>
            <View style={styles.topGlow} />

            <View style={styles.brandRow}>
              <View style={styles.brandBadge}>
                <Text style={styles.brandBadgeText}>SM</Text>
              </View>
              <View style={styles.brandText}>
                <Text style={styles.brandName}>StroyMaster</Text>
                <Text style={styles.brandSubtitle}>Управление проектами и мастерами без лишнего шума</Text>
              </View>
            </View>

            <View style={styles.segment}>
              <Pressable
                style={[styles.segmentButton, mode === "login" ? styles.segmentButtonActive : null]}
                onPress={() => switchMode("login")}
              >
                <Text style={[styles.segmentText, mode === "login" ? styles.segmentTextActive : null]}>
                  Вход
                </Text>
              </Pressable>
              <Pressable
                style={[styles.segmentButton, mode === "signup" ? styles.segmentButtonActive : null]}
                onPress={() => switchMode("signup")}
              >
                <Text style={[styles.segmentText, mode === "signup" ? styles.segmentTextActive : null]}>
                  Регистрация
                </Text>
              </Pressable>
            </View>

            <View style={styles.headerBlock}>
              <Text style={styles.title}>
                {mode === "login" ? "Добро пожаловать обратно" : "Создайте новый аккаунт"}
              </Text>
              <Text style={styles.subtitle}>
                {mode === "login"
                  ? "Войдите по email и продолжайте работать с теми же данными, что и в веб-версии."
                  : "Создайте аккаунт, чтобы мобильное приложение использовало тот же backend, что и веб-платформа."}
              </Text>
            </View>

            <AuthInput
              icon="mail-outline"
              placeholder="Email"
              value={email}
              onChangeText={(text) => setEmail(text)}
              keyboardType="email-address"
              autoCapitalize="none"
              error={visibleError("email")}
              onBlur={() => setTouched((current) => ({ ...current, email: true }))}
            />

            {mode === "signup" ? (
              <>
                <AuthInput
                  icon="person-outline"
                  placeholder="Имя"
                  value={firstName}
                  onChangeText={(text) => setFirstName(text)}
                  autoCapitalize="words"
                  error={visibleError("firstName")}
                  onBlur={() => setTouched((current) => ({ ...current, firstName: true }))}
                />
                <AuthInput
                  icon="people-outline"
                  placeholder="Фамилия"
                  value={lastName}
                  onChangeText={(text) => setLastName(text)}
                  autoCapitalize="words"
                  error={visibleError("lastName")}
                  onBlur={() => setTouched((current) => ({ ...current, lastName: true }))}
                />
                <AuthInput
                  icon="call-outline"
                  placeholder="Телефон"
                  value={phone}
                  onChangeText={(text) => setPhone(text)}
                  keyboardType="phone-pad"
                />
              </>
            ) : null}

            <AuthInput
              icon="lock-closed-outline"
              placeholder="Пароль"
              value={password}
              onChangeText={(text) => setPassword(text)}
              secureTextEntry
              autoCapitalize="none"
              error={visibleError("password")}
              onBlur={() => setTouched((current) => ({ ...current, password: true }))}
            />

            {mode === "signup" ? (
              <View style={styles.roleBlock}>
                <View style={styles.roleHeader}>
                  <Text style={styles.roleTitle}>Зарегистрироваться как</Text>
                  <Text style={styles.roleSubtitle}>
                    Выберите формат аккаунта перед созданием профиля.
                  </Text>
                </View>

                <View style={styles.roleOptions}>
                  {signupOptions.map((option) => {
                    const isActive = signupRole === option.value;
                    return (
                      <Pressable
                        key={option.value}
                        style={[styles.roleOption, isActive ? styles.roleOptionActive : null]}
                        onPress={() => {
                          setSignupRole(option.value);
                          setTouched((current) => ({ ...current, signupRole: true }));
                        }}
                      >
                        <View style={[styles.roleIconWrap, isActive ? styles.roleIconWrapActive : null]}>
                          <Ionicons
                            name={option.icon}
                            size={18}
                            color={isActive ? "#4F46E5" : "#6B7280"}
                          />
                        </View>
                        <View style={styles.roleOptionText}>
                          <Text style={[styles.roleOptionTitle, isActive ? styles.roleOptionTitleActive : null]}>
                            {option.title}
                          </Text>
                          <Text style={styles.roleOptionNote}>{option.note}</Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>

                {visibleError("signupRole") ? (
                  <Text style={styles.errorText}>{visibleError("signupRole")}</Text>
                ) : null}
              </View>
            ) : null}

            {mode === "signup" ? (
              <AuthInput
                icon="shield-checkmark-outline"
                placeholder="Подтверждение пароля"
                value={confirmPassword}
                onChangeText={(text) => setConfirmPassword(text)}
                secureTextEntry
                autoCapitalize="none"
                error={visibleError("confirmPassword")}
                onBlur={() => setTouched((current) => ({ ...current, confirmPassword: true }))}
              />
            ) : null}

            {mode === "login" ? (
              <Pressable
                onPress={() =>
                  setHelperMessage("Восстановление пароля можно подключить следующим этапом через backend email-flow.")
                }
              >
                <Text style={styles.linkText}>Забыли пароль?</Text>
              </Pressable>
            ) : null}

            {mode === "signup" ? (
              <View style={styles.agreementRow}>
                <Switch
                  value={agreeToTerms}
                  onValueChange={setAgreeToTerms}
                  trackColor={{ false: "#E5E7EB", true: "#C7D2FE" }}
                  thumbColor={agreeToTerms ? "#4F46E5" : "#FFFFFF"}
                />
                <View style={styles.agreementTextBlock}>
                  <Text style={styles.agreementText}>
                    Я принимаю условия сервиса и политику конфиденциальности.
                  </Text>
                  {visibleError("agreement") ? (
                    <Text style={styles.errorText}>{visibleError("agreement")}</Text>
                  ) : null}
                </View>
              </View>
            ) : null}

            <Pressable
              style={[styles.submitButton, !canSubmit ? styles.submitButtonDisabled : null]}
              disabled={!canSubmit || isSubmitting}
              onPress={() => {
                void handleSubmit();
              }}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? "Подключение..." : mode === "login" ? "Войти" : "Создать аккаунт"}
              </Text>
            </Pressable>

            {authError ? <Text style={styles.errorText}>{authError}</Text> : null}
            {helperMessage ? <Text style={styles.helperMessage}>{helperMessage}</Text> : null}

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>или</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialRow}>
              <SocialButton
                icon="logo-google"
                label="Продолжить с Google"
                onPress={() => setHelperMessage("Google-вход можно подключить следующим этапом через OAuth.")}
              />
              <SocialButton
                icon="logo-apple"
                label="Продолжить с Apple"
                onPress={() => setHelperMessage("Apple Sign In можно добавить как нативный провайдер для iOS.")}
              />
            </View>

            <Pressable
              onPress={() => switchMode(mode === "login" ? "signup" : "login")}
              style={styles.footerLink}
            >
              <Text style={styles.footerText}>
                {mode === "login" ? "Нет аккаунта? " : "Уже есть аккаунт? "}
                <Text style={styles.footerTextAccent}>
                  {mode === "login" ? "Зарегистрироваться" : "Войти"}
                </Text>
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  page: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "100%",
    maxWidth: 560,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 28,
    padding: 28,
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.08)",
    shadowColor: "rgba(79,70,229,0.16)",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 1,
    shadowRadius: 40,
    elevation: 8,
    overflow: "hidden",
    gap: 18,
  },
  topGlow: {
    position: "absolute",
    top: -64,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(99,102,241,0.12)",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  brandBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
  },
  brandBadgeText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  brandText: {
    flex: 1,
    gap: 2,
  },
  brandName: {
    color: "#111827",
    fontSize: 23,
    fontWeight: "700",
  },
  brandSubtitle: {
    color: "#6B7280",
    fontSize: 14,
    lineHeight: 20,
  },
  segment: {
    flexDirection: "row",
    backgroundColor: "#F3F4F6",
    borderRadius: 16,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  segmentButtonActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "rgba(17,24,39,0.08)",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 2,
  },
  segmentText: {
    color: "#6B7280",
    fontSize: 15,
    fontWeight: "600",
  },
  segmentTextActive: {
    color: "#111827",
  },
  headerBlock: {
    gap: 8,
  },
  title: {
    color: "#111827",
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "700",
  },
  subtitle: {
    color: "#6B7280",
    fontSize: 15,
    lineHeight: 23,
  },
  inputBlock: {
    gap: 6,
  },
  inputShell: {
    minHeight: 58,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  inputShellError: {
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },
  input: {
    flex: 1,
    color: "#111827",
    fontSize: 16,
    paddingVertical: 16,
  },
  linkText: {
    color: "#4F46E5",
    fontSize: 14,
    fontWeight: "600",
  },
  agreementRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  roleBlock: {
    gap: 10,
  },
  roleHeader: {
    gap: 4,
  },
  roleTitle: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "700",
  },
  roleSubtitle: {
    color: "#6B7280",
    fontSize: 13,
    lineHeight: 18,
  },
  roleOptions: {
    gap: 10,
  },
  roleOption: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    padding: 14,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  roleOptionActive: {
    borderColor: "#6366F1",
    backgroundColor: "#EEF2FF",
  },
  roleIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  roleIconWrapActive: {
    backgroundColor: "#FFFFFF",
  },
  roleOptionText: {
    flex: 1,
    gap: 2,
  },
  roleOptionTitle: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "600",
  },
  roleOptionTitleActive: {
    color: "#312E81",
  },
  roleOptionNote: {
    color: "#6B7280",
    fontSize: 13,
    lineHeight: 18,
  },
  agreementTextBlock: {
    flex: 1,
    gap: 4,
    paddingTop: 2,
  },
  agreementText: {
    color: "#374151",
    fontSize: 14,
    lineHeight: 20,
  },
  submitButton: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "rgba(79,70,229,0.22)",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 6,
  },
  submitButtonDisabled: {
    backgroundColor: "#C7D2FE",
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  helperMessage: {
    color: "#6B7280",
    fontSize: 13,
    lineHeight: 20,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E7EB",
  },
  dividerText: {
    color: "#9CA3AF",
    fontSize: 13,
    fontWeight: "600",
  },
  socialRow: {
    gap: 12,
  },
  socialButton: {
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  socialButtonText: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "600",
  },
  footerLink: {
    alignItems: "center",
    paddingTop: 4,
  },
  footerText: {
    color: "#6B7280",
    fontSize: 14,
  },
  footerTextAccent: {
    color: "#4F46E5",
    fontWeight: "700",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    lineHeight: 18,
  },
});
