import { requireOptionalNativeModule } from "expo";
import { toast } from "@/store/toast";

export async function copyText(value: string) {
  // Loaded only when needed: an app build without the module must still show the payment screen
  if (!requireOptionalNativeModule("ExpoClipboard")) return toast("লেখাটি চেপে ধরে কপি করুন");
  const Clipboard = require("expo-clipboard") as typeof import("expo-clipboard");
  await Clipboard.setStringAsync(value);
  toast("কপি হয়েছে");
}
