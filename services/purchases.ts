import { Platform } from "react-native";

// Replace these with your RevenueCat API keys
const REVENUECAT_IOS_KEY = "test_WfeAwpbzjVQfYMpNMqVPfkZmpLn";
const REVENUECAT_ANDROID_KEY = "test_WfeAwpbzjVQfYMpNMqVPfkZmpLn";

// The entitlement ID you create in RevenueCat dashboard
const ENTITLEMENT_ID = "unlimited_stories";

// Lazy-load RevenueCat so the app doesn't crash in Expo Go
let Purchases: any = null;

function getPurchases() {
  if (Purchases) return Purchases;
  try {
    Purchases = require("react-native-purchases").default;
    return Purchases;
  } catch {
    return null;
  }
}

export async function initPurchases(): Promise<void> {
  const rc = getPurchases();
  if (!rc) return;

  const apiKey =
    Platform.OS === "ios" ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;

  if (apiKey.startsWith("your_")) return;

  rc.configure({ apiKey });
}

export async function checkUnlockedStories(): Promise<boolean> {
  try {
    const rc = getPurchases();
    if (!rc) return false;
    const customerInfo = await rc.getCustomerInfo();
    return customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
  } catch {
    return false;
  }
}

export async function getOfferings(): Promise<any[] | null> {
  try {
    const rc = getPurchases();
    if (!rc) return null;
    const offerings = await rc.getOfferings();
    return offerings.current?.availablePackages ?? null;
  } catch {
    return null;
  }
}

export async function purchasePackage(pkg: any): Promise<boolean> {
  try {
    const rc = getPurchases();
    if (!rc) return false;
    const { customerInfo } = await rc.purchasePackage(pkg);
    return customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
  } catch {
    return false;
  }
}

export async function restorePurchases(): Promise<boolean> {
  try {
    const rc = getPurchases();
    if (!rc) return false;
    const customerInfo = await rc.restorePurchases();
    return customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
  } catch {
    return false;
  }
}
