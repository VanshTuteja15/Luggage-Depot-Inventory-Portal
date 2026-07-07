import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@clerk/clerk-expo";
import { employeeSchema, EmployeeFormData } from "../schemas/employeeSchema";
import { CustomInput } from "../components/CustomInput";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { spacing, radius, typography } from "../theme/spacing";
import { api, Location } from "../api/client";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "EmployeeForm">;

const ROLES: { value: EmployeeFormData["role"]; label: string }[] = [
  { value: "staff", label: "Staff" },
  { value: "manager", label: "Manager" },
  { value: "admin", label: "Admin" },
];

export default function EmployeeFormScreen({ navigation }: Props) {
  const { getToken } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [locations, setLocations] = useState<Location[]>([]);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { isValid },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      postalCode: "",
      employeeId: "",
      locationId: "",
      role: "staff",
    },
  });

  const selectedRole = watch("role");
  const selectedLocationId = watch("locationId");

  useEffect(() => {
    (async () => {
      const token = await getToken();
      const data = await api.getLocations(token);
      setLocations(data);
    })();
  }, []);

  const onSubmit = async (data: EmployeeFormData) => {
    setIsSubmitting(true);
    // In production this calls an /api/employees route that writes to
    // employee_profiles and updates the user's Clerk org membership/role.
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsSubmitting(false);
    navigation.navigate("Success", {
      title: "Employee Added",
      message: `${data.fullName} was assigned to their location as ${data.role}.`,
      nextScreen: "Dashboard",
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Employee Information</Text>
          <Text style={styles.subtitle}>Assign this staff member to a location and role</Text>

          <View style={{ marginTop: spacing.lg }}>
            <CustomInput control={control} name="fullName" label="Full Name" icon="person-outline" placeholder="Jordan Smith" />
            <CustomInput
              control={control}
              name="email"
              label="Email"
              icon="mail-outline"
              placeholder="jordan@luggagedepot.ca"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <CustomInput control={control} name="phone" label="Phone Number" icon="call-outline" placeholder="403-555-0182" keyboardType="phone-pad" />
            <CustomInput control={control} name="postalCode" label="Postal Code" icon="location-outline" placeholder="T2N 1N4" autoCapitalize="characters" />
            <CustomInput control={control} name="employeeId" label="Employee ID" icon="card-outline" placeholder="EMP1024" autoCapitalize="characters" />

            <Text style={styles.label}>Location</Text>
            <View style={styles.chipRow}>
              {locations.length === 0 && (
                <Text style={styles.emptyText}>No locations yet — add one from the Dashboard first.</Text>
              )}
              {locations.map((loc) => (
                <Pressable
                  key={loc.id}
                  onPress={() => setValue("locationId", loc.id, { shouldValidate: true })}
                  style={[styles.chip, selectedLocationId === loc.id && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, selectedLocationId === loc.id && styles.chipTextSelected]}>
                    {loc.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, { marginTop: spacing.md }]}>Role</Text>
            <View style={styles.chipRow}>
              {ROLES.map((r) => (
                <Pressable
                  key={r.value}
                  onPress={() => setValue("role", r.value, { shouldValidate: true })}
                  style={[styles.chip, selectedRole === r.value && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, selectedRole === r.value && styles.chipTextSelected]}>
                    {r.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <PrimaryButton
              label="Save Employee"
              onPress={handleSubmit(onSubmit)}
              disabled={!isValid}
              loading={isSubmitting}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.subtitle, color: colors.subtext, marginTop: spacing.xs },
  label: { ...typography.label, color: colors.text, marginBottom: spacing.xs },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipSelected: { borderColor: colors.primary, backgroundColor: colors.navy },
  chipText: { color: colors.text, fontSize: 13, fontWeight: "600" },
  chipTextSelected: { color: "#FFFFFF" },
  emptyText: { color: colors.subtext, fontSize: 13, fontStyle: "italic" },
});
