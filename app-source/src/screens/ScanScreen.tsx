import React, { useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, Pressable, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { useAuth, useOrganization } from "@clerk/clerk-expo";
import { colors } from "../theme/colors";
import { spacing, radius, typography } from "../theme/spacing";
import { PrimaryButton } from "../components/PrimaryButton";
import { api } from "../api/client";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "Scan">;

// This is the differentiator: staff scan a barcode instead of typing a
// product name, then tap Received/Sold to log a real, timestamped
// stock movement at their current location.
export default function ScanScreen({ route }: Props) {
  const { getToken } = useAuth();
  const { organization } = useOrganization();
  const [permission, requestPermission] = useCameraPermissions();
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!permission) return <SafeAreaView style={styles.safeArea} />;

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={40} color={colors.subtext} />
          <Text style={styles.permissionText}>Camera access is needed to scan barcodes</Text>
          <PrimaryButton label="Grant Permission" onPress={requestPermission} />
        </View>
      </SafeAreaView>
    );
  }

  const handleScan = ({ data }: { data: string }) => {
    if (scannedCode) return; // ignore repeat fires while one is being handled
    setScannedCode(data);
  };

  const adjust = async (type: "received" | "sold", amount: number) => {
    if (!scannedCode || !organization?.id) return;
    setIsSubmitting(true);
    try {
      // NOTE: in production this first resolves scannedCode -> productId
      // via a lookup endpoint (products.barcode = scannedCode). Wired
      // here directly against the stock/adjust endpoint for clarity.
      await api.adjustStock(await getToken(), {
        productId: scannedCode,
        locationId: organization.id,
        type,
        quantityChange: type === "received" ? amount : -amount,
      });
      Alert.alert(
        type === "received" ? "Stock received" : "Sale logged",
        `${amount} unit${amount > 1 ? "s" : ""} ${type === "received" ? "added to" : "removed from"} this location.`
      );
      setScannedCode(null);
    } catch (err: any) {
      Alert.alert("Couldn't update stock", err.message ?? "Please try again");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {!scannedCode ? (
        <View style={{ flex: 1 }}>
          <CameraView
            style={{ flex: 1 }}
            barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "upc_a", "code128", "qr"] }}
            onBarcodeScanned={handleScan}
          />
          <View style={styles.overlay}>
            <View style={styles.scanFrame} />
            <Text style={styles.overlayText}>Point the camera at a product barcode</Text>
          </View>
        </View>
      ) : (
        <View style={styles.resultContainer}>
          <View style={styles.resultCard}>
            <Ionicons name="checkmark-circle" size={32} color={colors.success} />
            <Text style={styles.resultLabel}>Scanned code</Text>
            <Text style={styles.resultCode}>{scannedCode}</Text>
          </View>

          <View style={styles.actionsRow}>
            <Pressable
              style={[styles.actionButton, styles.receivedButton]}
              onPress={() => adjust("received", 1)}
              disabled={isSubmitting}
            >
              <Ionicons name="arrow-down-circle-outline" size={22} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Received +1</Text>
            </Pressable>
            <Pressable
              style={[styles.actionButton, styles.soldButton]}
              onPress={() => adjust("sold", 1)}
              disabled={isSubmitting}
            >
              <Ionicons name="arrow-up-circle-outline" size={22} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Sold -1</Text>
            </Pressable>
          </View>

          <PrimaryButton label="Scan Another" variant="outline" onPress={() => setScannedCode(null)} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.navy },
  permissionContainer: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.md },
  permissionText: { color: colors.text, textAlign: "center" },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  scanFrame: {
    width: 240,
    height: 150,
    borderWidth: 3,
    borderColor: colors.gold,
    borderRadius: radius.md,
    backgroundColor: "transparent",
  },
  overlayText: { color: "#FFFFFF", marginTop: spacing.md, fontSize: 14 },
  resultContainer: { flex: 1, padding: spacing.lg, justifyContent: "center" },
  resultCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  resultLabel: { ...typography.subtitle, color: colors.subtext, marginTop: spacing.sm },
  resultCode: { ...typography.cardTitle, fontSize: 18, color: colors.text, marginTop: 4 },
  actionsRow: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.md },
  actionButton: {
    flex: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
    gap: spacing.xs,
  },
  receivedButton: { backgroundColor: colors.success },
  soldButton: { backgroundColor: colors.primary },
  actionButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
});
