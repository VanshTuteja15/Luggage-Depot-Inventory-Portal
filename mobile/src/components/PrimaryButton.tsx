import React from "react";
import { Pressable, Text, StyleSheet, ActivityIndicator, View } from "react-native";
import { colors } from "../theme/colors";
import { radius, spacing, typography } from "../theme/spacing";

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "outline";
};

export function PrimaryButton({ label, onPress, disabled, loading, variant = "primary" }: Props) {
  const isInactive = disabled || loading;
  const isOutline = variant === "outline";

  return (
    <Pressable
      onPress={onPress}
      disabled={isInactive}
      style={({ pressed }) => [
        styles.button,
        isOutline && styles.outlineButton,
        isInactive && !isOutline && styles.disabledButton,
        pressed && !isInactive && !isOutline && styles.pressedButton,
      ]}
    >
      <View style={styles.content}>
        {loading && (
          <ActivityIndicator
            color={isOutline ? colors.primary : "#FFFFFF"}
            style={{ marginRight: spacing.sm }}
          />
        )}
        <Text style={[styles.label, isOutline && styles.outlineLabel]}>
          {loading ? "Working..." : label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: spacing.sm,
  },
  outlineButton: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: colors.goldMuted,
  },
  pressedButton: { backgroundColor: colors.primaryPressed },
  disabledButton: { backgroundColor: colors.disabled },
  content: { flexDirection: "row", alignItems: "center" },
  label: { ...typography.button, color: "#FFFFFF" },
  outlineLabel: { color: colors.goldMuted },
});
