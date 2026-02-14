import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AttendanceLandingScreen } from "@/features/attendance/screens/AttendanceLandingScreen";
import { MarkAttendanceScreen } from "@/features/attendance/screens/MarkAttendanceScreen";
import { ViewAttendanceScreen } from "@/features/attendance/screens/ViewAttendanceScreen";
import { HomeDashboardScreen } from "@/features/dashboard/screens/HomeDashboardScreen";
import { HomeScreen } from "@/features/home/screens/HomeScreen";
import { HomeworkLandingScreen } from "@/features/homework/screens/HomeworkLandingScreen";
import { ManageHomeworkScreen } from "@/features/homework/screens/ManageHomeworkScreen";
import { ViewHomeworkScreen } from "@/features/homework/screens/ViewHomeworkScreen";
import { ManageNotificationsScreen } from "@/features/notifications/screens/ManageNotificationsScreen";
import { NotificationsLandingScreen } from "@/features/notifications/screens/NotificationsLandingScreen";
import { ViewNotificationsScreen } from "@/features/notifications/screens/ViewNotificationsScreen";
import { ManageTestsScreen } from "@/features/tests/screens/ManageTestsScreen";
import { TestsLandingScreen } from "@/features/tests/screens/TestsLandingScreen";
import { ViewTestsScreen } from "@/features/tests/screens/ViewTestsScreen";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/ThemeContext";

export type TabsParamList = {
  HomeTab: undefined;
  AttendanceTab: undefined;
  HomeworkTab: undefined;
  TestsTab: undefined;
  NotificationsTab: undefined;
};

const Tabs = createBottomTabNavigator<TabsParamList>();
const HomeStack = createNativeStackNavigator();
const AttendanceStack = createNativeStackNavigator();
const HomeworkStack = createNativeStackNavigator();
const TestsStack = createNativeStackNavigator();
const NotificationsStack = createNativeStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
      <HomeStack.Screen name="Dashboard" component={HomeDashboardScreen} />
    </HomeStack.Navigator>
  );
}

function AttendanceStackNavigator() {
  return (
    <AttendanceStack.Navigator screenOptions={{ headerShown: false }}>
      <AttendanceStack.Screen name="AttendanceHome" component={AttendanceLandingScreen} />
      <AttendanceStack.Screen name="MarkAttendance" component={MarkAttendanceScreen} />
      <AttendanceStack.Screen name="ViewAttendance" component={ViewAttendanceScreen} />
    </AttendanceStack.Navigator>
  );
}

function HomeworkStackNavigator() {
  return (
    <HomeworkStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeworkStack.Screen name="HomeworkHome" component={HomeworkLandingScreen} />
      <HomeworkStack.Screen name="ManageHomework" component={ManageHomeworkScreen} />
      <HomeworkStack.Screen name="ViewHomework" component={ViewHomeworkScreen} />
    </HomeworkStack.Navigator>
  );
}

function TestsStackNavigator() {
  return (
    <TestsStack.Navigator screenOptions={{ headerShown: false }}>
      <TestsStack.Screen name="TestsHome" component={TestsLandingScreen} />
      <TestsStack.Screen name="ManageTests" component={ManageTestsScreen} />
      <TestsStack.Screen name="ViewTests" component={ViewTestsScreen} />
    </TestsStack.Navigator>
  );
}

function NotificationsStackNavigator() {
  return (
    <NotificationsStack.Navigator screenOptions={{ headerShown: false }}>
      <NotificationsStack.Screen
        name="NotificationsHome"
        component={NotificationsLandingScreen}
      />
      <NotificationsStack.Screen
        name="ManageNotifications"
        component={ManageNotificationsScreen}
      />
      <NotificationsStack.Screen
        name="ViewNotifications"
        component={ViewNotificationsScreen}
      />
    </NotificationsStack.Navigator>
  );
}

export function AppTabsNavigator() {
  const { theme } = useTheme();
  const moduleOverrides = useAppSelector(
    (state) => state.auth.user?.moduleOverrides
  );
  const isEnabled = (key: string) => moduleOverrides?.[key] ?? true;
  const enabled = {
    dashboard: isEnabled("dashboard"),
    attendance: isEnabled("attendance"),
    homework: isEnabled("homework"),
    tests: isEnabled("tests"),
    notifications: isEnabled("notices"),
  };
  const hasAnyEnabled = Object.values(enabled).some(Boolean) || enabled.dashboard;

  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        tabBarIcon: ({ color, size }) => {
          const iconMap: Record<keyof TabsParamList, keyof typeof Ionicons.glyphMap> = {
            HomeTab: "home-outline",
            AttendanceTab: "calendar-outline",
            HomeworkTab: "book-outline",
            TestsTab: "reader-outline",
            NotificationsTab: "notifications-outline",
          };
          return <Ionicons name={iconMap[route.name]} size={size} color={color} />;
        },
      })}
    >
      {enabled.dashboard || !hasAnyEnabled ? (
        <Tabs.Screen
          name="HomeTab"
          component={HomeStackNavigator}
          options={{ title: "Home" }}
        />
      ) : null}
      {enabled.attendance ? (
        <Tabs.Screen
          name="AttendanceTab"
          component={AttendanceStackNavigator}
          options={{ title: "Attendance" }}
        />
      ) : null}
      {enabled.homework ? (
        <Tabs.Screen
          name="HomeworkTab"
          component={HomeworkStackNavigator}
          options={{ title: "Homework" }}
        />
      ) : null}
      {enabled.tests ? (
        <Tabs.Screen
          name="TestsTab"
          component={TestsStackNavigator}
          options={{ title: "Tests" }}
        />
      ) : null}
      {enabled.notifications ? (
        <Tabs.Screen
          name="NotificationsTab"
          component={NotificationsStackNavigator}
          options={{ title: "Updates" }}
        />
      ) : null}
    </Tabs.Navigator>
  );
}
