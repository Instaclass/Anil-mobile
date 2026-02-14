import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { login } from "@/store/slices/authSlice";
import { AppButton } from "@/ui/AppButton";
import { AppInput } from "@/ui/AppInput";
import { AppSelect } from "@/ui/AppSelect";
import { AppText } from "@/ui/AppText";
import { Screen } from "@/ui/Screen";
import { useTheme } from "@/theme/ThemeContext";

export function LoginScreen() {
  const dispatch = useAppDispatch();
  const { theme } = useTheme();
  const auth = useAppSelector((state) => state.auth);
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<
    "teacher" | "schoolAdmin" | "superAdmin" | "student"
  >(
    "teacher"
  );
  const isStudent = role === "student";

  return (
    <Screen scroll={false}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
        <View style={styles.header}>
          <AppText bold style={styles.title}>
            InstaClass Mobile
          </AppText>
          <AppText muted>Sign in to continue</AppText>
        </View>

        <View style={styles.form}>
          <AppSelect
            label="Role"
            value={role}
            options={[
              { value: "teacher", label: "Teacher" },
              { value: "schoolAdmin", label: "School Admin" },
              { value: "superAdmin", label: "Super Admin" },
              { value: "student", label: "Student" },
            ]}
            placeholder="Select role"
            onChange={(next) =>
              setRole(next as "teacher" | "schoolAdmin" | "superAdmin" | "student")
            }
          />
          <AppInput
            placeholder={isStudent ? "Admission Number" : "Email"}
            keyboardType={isStudent ? "default" : "email-address"}
            autoCapitalize="none"
            value={loginId}
            onChangeText={setLoginId}
          />
          <AppInput
            placeholder="Password"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
            onPressRightIcon={() => setShowPassword((prev) => !prev)}
            rightIconAccessibilityLabel={showPassword ? "Hide password" : "Show password"}
          />
          {auth.error ? (
            <AppText style={{ color: theme.colors.danger }}>{auth.error}</AppText>
          ) : null}
          <AppButton
            title="Login"
            loading={auth.isLoading}
            onPress={() =>
              dispatch(
                login(
                  isStudent
                    ? {
                        admissionNumber: loginId.trim(),
                        password,
                        role,
                      }
                    : {
                        email: loginId.trim(),
                        password,
                        role,
                      }
                )
              )
            }
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  header: {
    marginBottom: 24,
    gap: 6,
  },
  title: {
    fontSize: 28,
  },
  form: {
    gap: 12,
  },
});
