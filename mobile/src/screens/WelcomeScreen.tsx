import React from "react";
import { View, Text, StyleSheet, SafeAreaView, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import { colors } from "../theme/colors";
import { spacing, radius, typography } from "../theme/spacing";
import { PrimaryButton } from "../components/PrimaryButton";

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">;

export default function WelcomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.logoMark}>
          <Ionicons name="briefcase" size={40} color={colors.gold} />
        </View>

        <Text style={styles.title}>Luggage Depot</Text>
        <Text style={styles.subtitle}>Inventory Portal</Text>

        <Text style={styles.description}>
          Track stock across every location, in real time, from your phone.
        </Text>

        <View style={styles.buttons}>
          <PrimaryButton label="Sign In" onPress={() => navigation.navigate("SignIn")} />
          <PrimaryButton
            label="Create Account"
            variant="outline"
            onPress={() => navigation.navigate("SignUp")}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.navy },
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl },
  logoMark: {
    width: 84,
    height: 84,
    borderRadius: radius.lg,
    backgroundColor: colors.navyLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  title: { ...typography.title, fontSize: 30, color: "#FFFFFF" },
  subtitle: { ...typography.subtitle, color: colors.goldMuted, marginTop: 4, letterSpacing: 1 },
  description: {
    ...typography.subtitle,
    color: "#C8CEDA",
    textAlign: "center",
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  buttons: { width: "100%", gap: spacing.sm },
});
