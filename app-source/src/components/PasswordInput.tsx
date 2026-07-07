import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { colors } from "../theme/colors";
import { spacing, radius, typography } from "../theme/spacing";

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
};

export function PasswordInput<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
}: Props<T>) {
  const [isFocused, setIsFocused] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <View style={styles.container}>
          <Text style={styles.label}>{label}</Text>
          <View
            style={[
              styles.wrapper,
              isFocused && styles.wrapperFocused,
              error && styles.wrapperError,
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={18}
              color={error ? colors.error : isFocused ? colors.primary : colors.subtext}
              style={{ marginRight: spacing.sm }}
            />
            <TextInput
              value={value as string}
              onChangeText={onChange}
              onFocus={() => setIsFocused(true)}
              onBlur={() => {
                setIsFocused(false);
                onBlur();
              }}
              placeholder={placeholder}
              placeholderTextColor={colors.subtext}
              secureTextEntry={!isVisible}
              style={styles.input}
            />
            <Pressable onPress={() => setIsVisible((v) => !v)} hitSlop={8}>
              <Ionicons
                name={isVisible ? "eye-off-outline" : "eye-outline"}
                size={20}
                color={colors.subtext}
              />
            </Pressable>
          </View>
          {error && (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle" size={13} color={colors.error} />
              <Text style={styles.errorText}>{error.message}</Text>
            </View>
          )}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: { ...typography.label, color: colors.text, marginBottom: spacing.xs },
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.sm,
  },
  wrapperFocused: { borderColor: colors.borderFocus },
  wrapperError: { borderColor: colors.error, backgroundColor: colors.errorBackground },
  input: { flex: 1, ...typography.input, color: colors.text, paddingVertical: 12 },
  errorRow: { flexDirection: "row", alignItems: "center", marginTop: spacing.xs, gap: 4 },
  errorText: { ...typography.error, color: colors.error, marginLeft: 4 },
});
