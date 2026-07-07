import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Pressable, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth, useOrganizationList, useOrganization } from "@clerk/clerk-expo";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import { colors } from "../theme/colors";
import { spacing, radius, typography } from "../theme/spacing";
import { api, Product } from "../api/client";

type Props = NativeStackScreenProps<RootStackParamList, "Dashboard">;

export default function DashboardScreen({ navigation }: Props) {
  const { getToken } = useAuth();
  const { organization } = useOrganization(); // current location, via Clerk Organizations
  const { userMemberships, setActive } = useOrganizationList({ userMemberships: true });

  const [products, setProducts] = useState<Product[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const token = await getToken();
    const data = await api.getProducts(token, organization?.id);
    setProducts(data);
  };

  useEffect(() => {
    load();
  }, [organization?.id]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const { totalPieces, lowStockCount } = useMemo(() => {
    let pieces = 0;
    let low = 0;
    for (const p of products) {
      for (const s of p.stock) {
        pieces += s.quantity;
        if (s.quantity <= s.lowStockThreshold) low += 1;
      }
    }
    return { totalPieces: pieces, lowStockCount: low };
  }, [products]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.greeting}>{organization?.name ?? "All Locations"}</Text>
        <Text style={styles.subtitle}>Inventory overview</Text>

        {/* Location switcher — only meaningful for users in multiple orgs (admins) */}
        {userMemberships?.data && userMemberships.data.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.md }}>
            <View style={{ flexDirection: "row", gap: spacing.xs }}>
              {userMemberships.data.map((m) => (
                <Pressable
                  key={m.organization.id}
                  onPress={() => setActive?.({ organization: m.organization.id })}
                  style={[
                    styles.locationChip,
                    organization?.id === m.organization.id && styles.locationChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.locationChipText,
                      organization?.id === m.organization.id && styles.locationChipTextActive,
                    ]}
                  >
                    {m.organization.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        )}

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="cube-outline" size={20} color={colors.primary} />
            <Text style={styles.statNumber}>{totalPieces}</Text>
            <Text style={styles.statLabel}>Pieces in stock</Text>
          </View>
          <View style={[styles.statCard, lowStockCount > 0 && styles.statCardWarning]}>
            <Ionicons name="alert-circle-outline" size={20} color={colors.warning} />
            <Text style={[styles.statNumber, { color: colors.warning }]}>{lowStockCount}</Text>
            <Text style={styles.statLabel}>Low stock items</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <Pressable style={styles.actionCard} onPress={() => navigation.navigate("Scan")}>
            <Ionicons name="scan-outline" size={22} color="#FFFFFF" />
            <Text style={styles.actionLabel}>Scan & Adjust Stock</Text>
          </Pressable>
          <Pressable
            style={[styles.actionCard, styles.actionCardSecondary]}
            onPress={() => navigation.navigate("ProductList")}
          >
            <Ionicons name="list-outline" size={22} color={colors.primary} />
            <Text style={[styles.actionLabel, { color: colors.primary }]}>View Products</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xl },
  greeting: { ...typography.title, color: colors.text },
  subtitle: { ...typography.subtitle, color: colors.subtext, marginTop: spacing.xs },
  locationChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.xs,
  },
  locationChipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  locationChipText: { color: colors.text, fontWeight: "600", fontSize: 13 },
  locationChipTextActive: { color: "#FFFFFF" },
  statsRow: { flexDirection: "row", gap: spacing.md, marginTop: spacing.lg },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statCardWarning: { borderColor: colors.warning, backgroundColor: colors.warningBackground },
  statNumber: { ...typography.stat, color: colors.text, marginTop: spacing.xs },
  statLabel: { ...typography.subtitle, fontSize: 12, color: colors.subtext, marginTop: 2 },
  actionsRow: { flexDirection: "row", gap: spacing.md, marginTop: spacing.lg },
  actionCard: {
    flex: 1,
    backgroundColor: colors.navy,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: "center",
    gap: spacing.xs,
  },
  actionCardSecondary: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  actionLabel: { ...typography.cardTitle, color: "#FFFFFF", textAlign: "center" },
});
