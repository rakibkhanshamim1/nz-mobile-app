import { useEffect, useState } from "react";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { Image } from "expo-image";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { isPhone } from "@/lib/format";
import { startGoogleLogin } from "@/lib/googleLogin";
import { space, useTheme } from "@/lib/theme";
import { useAuth } from "@/store/auth";
import { useDevice } from "@/store/device";
import { toast } from "@/store/toast";
import { Header, goBack } from "@/components/ui/Header";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import type { User } from "@/lib/types";

/** Phone + OTP or Google, same as the website. The first login creates the account. */
export default function Login() {
  const t = useTheme();
  const client = useQueryClient();
  const login = useAuth((s) => s.login);
  const setAddress = useDevice((s) => s.setAddress);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const [error, setError] = useState("");
  /** Set while a new Google customer still has to give a phone number */
  const [google, setGoogle] = useState<{ code: string; verifier: string } | null>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : "কিছু একটা সমস্যা হয়েছে");
    } finally {
      setBusy(false);
    }
  };

  const send = () => {
    if (!isPhone(phone)) return setError("বৈধ বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)");
    run(async () => {
      await api.requestOtp(phone);
      setSent(true);
      setWait(60);
    });
  };

  const verify = () => {
    if (!/^\d{6}$/.test(otp)) return setError("৬ সংখ্যার কোড দিন");
    run(async () => {
      finish(await api.verifyOtp(phone, otp));
    });
  };

  const finish = (result: { token: string; user: User }) => {
    login(result.token, result.user);
    // Use the account's saved address if it has one
    if (result.user.addresses.length) setAddress(null);
    client.invalidateQueries();
    toast("লগইন সফল হয়েছে");
    goBack();
  };

  const withGoogle = () =>
    run(async () => {
      const started = await startGoogleLogin();
      if (!started) return;
      const result = await api.googleLogin(started);
      if ("needPhone" in result) setGoogle(started);
      else finish(result);
    });

  const completeGoogle = () => {
    if (!google) return;
    if (!isPhone(phone)) return setError("বৈধ বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)");
    run(async () => {
      const result = await api.googleLogin({ ...google, phone });
      if (!("needPhone" in result)) finish(result);
    });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Header />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, gap: 16 }}>
        <View style={{ alignItems: "center", gap: 6, marginBottom: 12 }}>
          <Image source={require("@/assets/logo-mark.png")} style={{ width: 60, height: 66 }} tintColor={t.text} contentFit="contain" />
          <Text size={24} weight="heavy">
            {google ? "Add your number" : sent ? "Verify your number" : "Login or Register"}
          </Text>
          <Text mute center>
            {google
              ? "অ্যাকাউন্ট তৈরি করতে আপনার মোবাইল নম্বর দিন"
              : sent
                ? `${phone} নম্বরে পাঠানো ৬ সংখ্যার কোড দিন`
                : "আপনার মোবাইল নম্বরে একটি OTP কোড পাঠানো হবে"}
          </Text>
        </View>

        {google ? (
          <>
            <Input autoFocus label="Mobile number" placeholder="01XXXXXXXXX" keyboardType="phone-pad" autoComplete="tel" maxLength={11} value={phone} onChangeText={setPhone} onSubmitEditing={completeGoogle} />
            {error ? <Text weight="semibold" center>ⓘ {error}</Text> : null}
            <Button title="Create account" arrow loading={busy} onPress={completeGoogle} />
            <Button
              title="Use OTP instead"
              variant="soft"
              disabled={busy}
              onPress={() => {
                setGoogle(null);
                setError("");
              }}
            />
          </>
        ) : sent ? (
          <>
            <Input autoFocus label="OTP code" placeholder="••••••" keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="sms-otp" maxLength={6} value={otp} onChangeText={setOtp} onSubmitEditing={verify} style={{ fontSize: 22, letterSpacing: 8, textAlign: "center" }} />
            {error ? <Text weight="semibold" center>ⓘ {error}</Text> : null}
            <Button title="Verify & Continue" arrow loading={busy} onPress={verify} />
            <Button title={wait > 0 ? `Resend code in ${wait}s` : "Resend code"} variant="soft" disabled={wait > 0 || busy} onPress={send} />
            <Text
              center
              weight="semibold"
              onPress={() => {
                setSent(false);
                setOtp("");
                setError("");
              }}
              style={{ padding: 8 }}
            >
              Change number
            </Text>
          </>
        ) : (
          <>
            <Input label="Mobile number" placeholder="01XXXXXXXXX" keyboardType="phone-pad" autoComplete="tel" maxLength={11} value={phone} onChangeText={setPhone} onSubmitEditing={send} />
            {error ? <Text weight="semibold" center>ⓘ {error}</Text> : null}
            <Button title="Send OTP" arrow loading={busy} onPress={send} />
            <Button title="Continue with Google" variant="outline" disabled={busy} onPress={withGoogle} />
          </>
        )}
        <Button title="Continue as guest" variant="outline" onPress={goBack} style={{ marginTop: space }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
