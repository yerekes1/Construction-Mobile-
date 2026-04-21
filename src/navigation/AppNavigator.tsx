import React from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigatorScreenParams } from "@react-navigation/native";
import { HomeScreen } from "../screens/HomeScreen";
import { DirectoryScreen } from "../screens/DirectoryScreen";
import { ProjectsScreen } from "../screens/ProjectsScreen";
import { InboxScreen } from "../screens/InboxScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { WorkerDetailScreen } from "../screens/WorkerDetailScreen";
import { PostJobScreen } from "../screens/PostJobScreen";
import { ApplyJobScreen } from "../screens/ApplyJobScreen";
import { ApplicationsScreen } from "../screens/ApplicationsScreen";
import { ChatScreen } from "../screens/ChatScreen";
import { NotificationsScreen } from "../screens/NotificationsScreen";
import { VerificationCenterScreen } from "../screens/VerificationCenterScreen";
import { WorkerToolsScreen } from "../screens/WorkerToolsScreen";
import { PromotionCenterScreen } from "../screens/PromotionCenterScreen";
import { AdminPanelScreen } from "../screens/AdminPanelScreen";
import { palette } from "../theme/tokens";

export type TabParamList = {
  Home: undefined;
  Directory: undefined;
  Projects: undefined;
  Inbox: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  WorkerDetail: { workerId: string };
  PostJob: { workerId?: string; workerName?: string } | undefined;
  ApplyJob: { jobId: string };
  Applications: { jobId: string };
  Chat: { conversationId: string };
  Notifications: undefined;
  VerificationCenter: undefined;
  WorkerTools: undefined;
  PromotionCenter: undefined;
  AdminPanel: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function Tabs({ onLogout }: { onLogout: () => void }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        headerTitle: "",
        headerShadowVisible: false,
        headerStyle: { backgroundColor: palette.canvas },
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.line,
          height: 72,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarActiveTintColor: palette.primaryDeep,
        tabBarInactiveTintColor: palette.inkSoft,
        tabBarIcon: ({ color, size }) => {
          const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: "home-outline",
            Directory: "search-outline",
            Projects: "briefcase-outline",
            Inbox: "chatbubbles-outline",
            Profile: "person-outline",
          };
          return <Ionicons name={iconMap[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: "Главная" }} />
      <Tab.Screen name="Directory" component={DirectoryScreen} options={{ tabBarLabel: "Каталог" }} />
      <Tab.Screen name="Projects" component={ProjectsScreen} options={{ tabBarLabel: "Заказы" }} />
      <Tab.Screen name="Inbox" component={InboxScreen} options={{ tabBarLabel: "Чаты" }} />
      <Tab.Screen name="Profile" options={{ tabBarLabel: "Профиль" }}>
        {() => <ProfileScreen onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export function AppNavigator({ onLogout }: { onLogout: () => void }) {
  return (
    <Stack.Navigator
      screenOptions={{
        contentStyle: { backgroundColor: palette.canvas },
        headerStyle: { backgroundColor: palette.canvas },
        headerShadowVisible: false,
        headerTintColor: palette.ink,
      }}
    >
      <Stack.Screen name="Tabs" options={{ headerShown: false }}>
        {() => <Tabs onLogout={onLogout} />}
      </Stack.Screen>
      <Stack.Screen name="WorkerDetail" component={WorkerDetailScreen} options={{ title: "Профиль мастера" }} />
      <Stack.Screen name="PostJob" component={PostJobScreen} options={{ title: "Новый заказ" }} />
      <Stack.Screen name="ApplyJob" component={ApplyJobScreen} options={{ title: "Отклик" }} />
      <Stack.Screen name="Applications" component={ApplicationsScreen} options={{ title: "Отклики" }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ title: "Диалог" }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: "Уведомления" }} />
      <Stack.Screen
        name="VerificationCenter"
        component={VerificationCenterScreen}
        options={{ title: "Верификация" }}
      />
      <Stack.Screen
        name="WorkerTools"
        component={WorkerToolsScreen}
        options={{ title: "Материалы мастера" }}
      />
      <Stack.Screen
        name="PromotionCenter"
        component={PromotionCenterScreen}
        options={{ title: "Продвижение" }}
      />
      <Stack.Screen
        name="AdminPanel"
        component={AdminPanelScreen}
        options={{ title: "Панель администратора" }}
      />
    </Stack.Navigator>
  );
}
