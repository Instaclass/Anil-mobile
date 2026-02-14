import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";
import { LoginScreen } from "@/features/auth/screens/LoginScreen";
import { AppTabsNavigator } from "@/navigation/TabsNavigator";
import { rootNavigationRef } from "@/navigation/rootNavigation";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/ThemeContext";

type RootStackParamList = {
  Login: undefined;
  AppTabs: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { theme } = useTheme();
  const auth = useAppSelector((state) => state.auth);

  if (auth.isHydrating) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer
      ref={rootNavigationRef}
      theme={theme.isDark ? DarkTheme : DefaultTheme}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {auth.accessToken ? (
          <Stack.Screen name="AppTabs" component={AppTabsNavigator} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
