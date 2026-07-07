import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Pressable,
} from "react-native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSignIn } from "@clerk/clerk-expo";
import { signinSchema, SigninFormData } from "../schemas/signinSchema";
import { CustomInput } from "../components/CustomInput";
import { PasswordInput } from "../components/PasswordInput";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { spacing, typography } from "../theme/spacing";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "SignIn">;

export default function SignInScreen({ navigation }: Props) {
  const { signIn, setActive, isLoaded } = useSignIn();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<SigninFormData>({
    resolver: zodResolver(signinSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: SigninFormData) => {
    if (!isLoaded) return;
    setIsSubmitting(true);
    try {
      const result = await signIn.create({ identifier: data.email, password: data.password });
      await setActive({ session: result.createdSessionId });
      // Navigation resets to the authenticated stack automatically once
      // Clerk's session state updates (handled in AppNavigator).
    } catch (err: any) {
      Alert.alert("Sign in failed", err.errors?.[0]?.message ?? "Please try again");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to your location</Text>

          <View style={{ marginTop: spacing.lg }}>
            <CustomInput
              control={control}
              name="email"
              label="Email"
              icon="mail-outline"
              placeholder="you@luggagedepot.ca"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <PasswordInput control={control} name="password" label="Password" placeholder="********" />

            <PrimaryButton
              label="Sign In"
              onPress={handleSubmit(onSubmit)}
              disabled={!isValid}
              loading={isSubmitting}
            />

            <Pressable onPress={() => navigation.navigate("SignUp")} style={styles.linkRow}>
              <Text style={styles.linkText}>
                New here? <Text style={styles.linkBold}>Create an account</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xl, flexGrow: 1 },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.subtitle, color: colors.subtext, marginTop: spacing.xs },
  linkRow: { marginTop: spacing.md, alignItems: "center" },
  linkText: { color: colors.subtext, fontSize: 14 },
  linkBold: { color: colors.primary, fontWeight: "700" },
});
