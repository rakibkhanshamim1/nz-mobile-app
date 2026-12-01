import { requireOptionalNativeModule } from "expo";
import { API_URL } from "./config";
import { toast } from "@/store/toast";

/**
 * The website's invoice page as a self-contained document for printing: the same markup and styles,
 * without its scripts and floating buttons. `<base>` makes the QR image and stylesheets resolve.
 */
export function printableInvoice(page: string, origin: string): string {
  return page
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, "")
    .replace(/<link\b[^>]*as="script"[^>]*>/gi, "")
    .replace(/<head([^>]*)>/i, `<head$1><base href="${origin}/">`)
    .replace(/<\/head>/i, "<style>.no-print{display:none!important}</style></head>");
}

let busy = false;

/** Shows the invoice in the phone's own print screen, where "Save as PDF" downloads it. */
export async function downloadInvoice(orderNumber: string) {
  // Loaded only when needed: an app build without the module must still show these screens
  if (!requireOptionalNativeModule("ExpoPrint")) return toast("ইনভয়েস ডাউনলোড করতে অ্যাপ আপডেট করুন");
  if (busy) return;
  busy = true;
  toast("ইনভয়েস তৈরি হচ্ছে...");
  let html: string;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(`${API_URL}/invoice/${encodeURIComponent(orderNumber)}`, { signal: controller.signal });
    const page = await res.text();
    if (!res.ok || !page.includes('class="page"')) throw new Error("no invoice");
    html = printableInvoice(page, API_URL);
  } catch {
    busy = false;
    return toast("ইনভয়েস আনা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।");
  } finally {
    clearTimeout(timer);
  }
  try {
    const Print = require("expo-print") as typeof import("expo-print");
    await Print.printAsync({ html });
  } catch {
    // Also thrown when the customer simply closes the print screen
  } finally {
    busy = false;
  }
}
