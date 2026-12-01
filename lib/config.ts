import Constants from "expo-constants";

const trim = (url: string) => url.trim().replace(/\/+$/, "");

function apiUrl(): string {
  const fromEnv = trim(process.env.EXPO_PUBLIC_API_URL ?? "");
  if (fromEnv) return /^https?:\/\//.test(fromEnv) ? fromEnv : `http://${fromEnv}`;
  if (!__DEV__) return "https://neeshanz.com";
  // In development the phone reaches the computer at the same address Expo serves the app from
  const host = Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";
  return `http://${host}:4000`;
}

export const API_URL = apiUrl();
/** Demo data instead of the server. Never on in a release build. */
export const USE_MOCK = __DEV__ && process.env.EXPO_PUBLIC_USE_MOCK === "1";
/** Images come from the same server as the data, unless another address (e.g. a CDN) is set. */
export const IMAGE_URL = trim(process.env.EXPO_PUBLIC_IMAGE_URL || "") || API_URL;

/** Turns a stored path like /uploads/products/... into a full image address. */
export function imageUri(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//.test(path)) return path;
  return `${IMAGE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}
