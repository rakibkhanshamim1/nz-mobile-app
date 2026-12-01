import { requireOptionalNativeModule } from "expo";
import * as Linking from "expo-linking";
import { API_URL, USE_MOCK } from "./config";

const ERRORS: Record<string, string> = {
  google_unavailable: "Google লগইন এখন চালু নেই।",
  google_failed: "Google লগইন হয়নি। আবার চেষ্টা করুন।",
  account_disabled: "এই অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে।",
};

/**
 * Opens the website's Google sign-in in a browser. Returns the one-time code and the secret that
 * unlocks it, or null if the user closed or cancelled it. The Google keys stay on the server.
 */
export async function startGoogleLogin(): Promise<{ code: string; verifier: string } | null> {
  if (USE_MOCK) throw new Error("ডেমো মোডে এটি কাজ করে না।");
  // Loaded only when needed: an app build without these modules must still offer OTP login
  if (!requireOptionalNativeModule("ExpoCrypto") || !requireOptionalNativeModule("ExpoWebBrowser"))
    throw new Error("এই অ্যাপ ভার্সনে Google লগইন নেই। অ্যাপ আপডেট করুন, অথবা OTP দিয়ে লগইন করুন।");
  const Crypto = require("expo-crypto") as typeof import("expo-crypto");
  const WebBrowser = require("expo-web-browser") as typeof import("expo-web-browser");
  const verifier = Crypto.randomUUID() + Crypto.randomUUID();
  const challenge = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, verifier);
  const returnUrl = Linking.createURL("google-auth");
  const result = await WebBrowser.openAuthSessionAsync(
    `${API_URL}/api/auth/google?app=${encodeURIComponent(returnUrl)}&challenge=${challenge}`,
    returnUrl,
  );
  if (result.type !== "success") return null;
  const { code, error } = Linking.parse(result.url).queryParams ?? {};
  if (error === "google_cancelled") return null;
  if (typeof code !== "string") throw new Error(ERRORS[String(error)] ?? ERRORS.google_failed);
  return { code, verifier };
}
