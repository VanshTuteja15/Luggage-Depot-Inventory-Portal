import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, FlatList, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth, useOrganization } from "@clerk/clerk-expo";
import { api, Product } from "../api/client";
import { colors } from "../theme/colors";
import { spacing, radius, typography } from "../theme/spacing";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "ProductList">;

export default function ProductListScreen({ navigation }: Props) {
  const { getToken } = useAuth();
  const { organization } = useOrganization();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const token = await getToken();
      const data = await api.getProducts(token, organization?.id);
      setProducts(data);
      setLoading(false);
    })();
  }, [organization?.id]);

  const quantityAtLocation = (product: Product) =>
    product.stock.find((s) => s.locationId === organization?.id)?.quantity ?? 0;

  const isLow = (product: Product) => {
    const s = product.stock.find((s) => s.locationId === organization?.id);
    return s ? s.quantity <= s.lowStockThreshold : false;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>Products</Text>
        <Text style={styles.subtitle}>{organization?.name ?? "All locations"}</Text>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !loading ? <Text style={styles.emptyText}>No products in the catalog yet.</Text> : null
        }
        renderItem={({ item }) => (
          <Pressable
            style={[styles.card, isLow(item) && styles.cardLow]}
            onPress={() => navigation.navigate("Scan", { productId: item.id })}
          >
            <View style={styles.cardIcon}>
              <Ionicons name="briefcase-outline" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardSubtitle}>
                {item.brand ? `${item.brand} · ` : ""}
                {item.sku}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={[styles.quantity, isLow(item) && styles.quantityLow]}>
                {quantityAtLocation(item)}
              </Text>
              <Text style={styles.quantityLabel}>in stock</Text>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  header: { padding: spacing.lg, paddingBottom: spacing.sm },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.subtitle, color: colors.subtext, marginTop: spacing.xs },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  emptyText: { color: colors.subtext, textAlign: "center", marginTop: spacing.xl },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardLow: { borderColor: colors.warning, backgroundColor: colors.warningBackground },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EAF0FB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  cardTitle: { ...typography.cardTitle, color: colors.text },
  cardSubtitle: { ...typography.subtitle, fontSize: 12, color: colors.subtext, marginTop: 2 },
  quantity: { ...typography.stat, fontSize: 20, color: colors.text },
  quantityLow: { color: colors.warning },
  quantityLabel: { fontSize: 11, color: colors.subtext },
});
