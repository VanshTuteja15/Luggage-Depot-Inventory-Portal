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
import { useSignUp } from "@clerk/clerk-expo";
import { signupSchema, SignupFormData } from "../schemas/signupSchema";
import { CustomInput } from "../components/CustomInput";
import { PasswordInput } from "../components/PasswordInput";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { spacing, typography } from "../theme/spacing";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "SignUp">;

export default function SignUpScreen({ navigation }: Props) {
  const { signUp, isLoaded } = useSignUp();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    getValues,
    formState: { isValid },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: { fullName: "", email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = async (data: SignupFormData) => {
    if (!isLoaded) return;
    setIsSubmitting(true);
    try {
      await signUp.create({
        emailAddress: data.email,
        password: data.password,
        firstName: data.fullName.split(" ")[0],
        lastName: data.fullName.split(" ").slice(1).join(" "),
      });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      // In a full build, navigate to a verification-code screen here.
      // Once verified, an admin assigns the new user to a location via
      // the Employee Information form (next screen).
      navigation.navigate("EmployeeForm");
    } catch (err: any) {
      Alert.alert("Sign up failed", err.errors?.[0]?.message ?? "Please try again");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Set up your staff login</Text>

          <View style={{ marginTop: spacing.lg }}>
            <CustomInput control={control} name="fullName" label="Full Name" icon="person-outline" placeholder="Jordan Smith" />
            <CustomInput
              control={control}
              name="email"
              label="Email"
              icon="mail-outline"
              placeholder="you@luggagedepot.ca"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <PasswordInput control={control} name="password" label="Password" placeholder="At least 8 characters" />
            <PasswordInput control={control} name="confirmPassword" label="Confirm Password" placeholder="Re-enter password" />

            <PrimaryButton
              label="Continue"
              onPress={handleSubmit(onSubmit)}
              disabled={!isValid}
              loading={isSubmitting}
            />

            <Pressable onPress={() => navigation.navigate("SignIn")} style={styles.linkRow}>
              <Text style={styles.linkText}>
                Already have an account? <Text style={styles.linkBold}>Sign In</Text>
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
