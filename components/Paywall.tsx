import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import {
  getOfferings,
  purchasePackage,
  restorePurchases,
} from "../services/purchases";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

interface Props {
  onDismiss: () => void;
  onPurchased: () => void;
}

export default function Paywall({ onDismiss, onPurchased }: Props) {
  const [packages, setPackages] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    getOfferings().then((pkgs) => {
      setPackages(pkgs);
      setLoading(false);
    });
  }, []);

  const handlePurchase = async (pkg: any) => {
    setPurchasing(true);
    const success = await purchasePackage(pkg);
    setPurchasing(false);
    if (success) onPurchased();
  };

  const handleRestore = async () => {
    setPurchasing(true);
    const success = await restorePurchases();
    setPurchasing(false);
    if (success) onPurchased();
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.emoji}>📖</Text>
        <Text style={styles.title}>Unlock Unlimited Stories</Text>
        <Text style={styles.subtitle}>
          You've used all 3 free story generations. Upgrade to keep creating
          stories from your photos.
        </Text>

        {loading ? (
          <ActivityIndicator
            size="small"
            color={COLORS.accent}
            style={styles.loader}
          />
        ) : packages && packages.length > 0 ? (
          <View style={styles.packages}>
            {packages.map((pkg) => (
              <TouchableOpacity
                key={pkg.identifier}
                style={styles.purchaseBtn}
                onPress={() => handlePurchase(pkg)}
                disabled={purchasing}
              >
                <Text style={styles.purchaseBtnText}>
                  {pkg.product.title} — {pkg.product.priceString}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <Text style={styles.errorText}>
            Purchases are not available right now. Please try again later.
          </Text>
        )}

        <TouchableOpacity
          style={styles.restoreBtn}
          onPress={handleRestore}
          disabled={purchasing}
        >
          <Text style={styles.restoreText}>Restore Purchases</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.dismissBtn} onPress={onDismiss}>
          <Text style={styles.dismissText}>Not Now</Text>
        </TouchableOpacity>

        {purchasing && (
          <View style={styles.purchasingOverlay}>
            <ActivityIndicator size="large" color={COLORS.accent} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    width: "100%",
    alignItems: "center",
  },
  emoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xl,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: SPACING.sm,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  loader: {
    marginBottom: SPACING.lg,
  },
  packages: {
    width: "100%",
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  purchaseBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: "center",
  },
  purchaseBtnText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
  errorText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    textAlign: "center",
    marginBottom: SPACING.lg,
  },
  restoreBtn: {
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  restoreText: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  dismissBtn: {
    paddingVertical: SPACING.sm,
  },
  dismissText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
  },
  purchasingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: BORDER_RADIUS.xl,
    justifyContent: "center",
    alignItems: "center",
  },
});
