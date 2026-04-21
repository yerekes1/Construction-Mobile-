import React, { useState } from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppNavigator } from "./src/navigation/AppNavigator";
import { AuthScreen, AuthSubmitPayload } from "./src/screens/AuthScreen";
import { AppModelProvider, AppSession } from "./src/services/AppModel";
import { authApi } from "./src/services/api";
import { palette } from "./src/theme/tokens";

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: palette.canvas,
    card: palette.surface,
    text: palette.ink,
    border: palette.border,
    primary: palette.primary,
  },
};

export default function App() {
  const [session, setSession] = useState<AppSession | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [authError, setAuthError] = useState<string | undefined>();

  const handleAuthenticated = async (payload: AuthSubmitPayload) => {
    setIsSubmittingAuth(true);
    setAuthError(undefined);

    try {
      if (payload.mode === "signup") {
        await authApi.register({
          email: payload.email,
          password: payload.password,
          firstName: payload.firstName || "",
          lastName: payload.lastName || "",
          phone: payload.phone,
          userType: payload.signupRole || "customer",
        });
      }

      const response = await authApi.login({
        email: payload.email,
        password: payload.password,
      });

      setSession({
        token: response.token,
        user: response.user as AppSession["user"],
      });
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Не удалось выполнить вход.");
      throw error;
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLogout = () => {
    setSession(null);
    setAuthError(undefined);
  };

  return (
    <SafeAreaProvider>
      <AppModelProvider session={session}>
        <NavigationContainer theme={navigationTheme}>
          <StatusBar style="dark" />
          {session ? (
            <AppNavigator onLogout={handleLogout} />
          ) : (
            <AuthScreen
              onAuthenticated={handleAuthenticated}
              isSubmitting={isSubmittingAuth}
              authError={authError}
            />
          )}
        </NavigationContainer>
      </AppModelProvider>
    </SafeAreaProvider>
  );
}
