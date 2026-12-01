import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { api } from "@/lib/api";
import { useTheme, space } from "@/lib/theme";
import { useAuth } from "@/store/auth";
import { ThemeMode, useSettings } from "@/store/settings";
import { toast } from "@/store/toast";
import { Header } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card, Radio } from "@/components/ui/Bits";
import type { User } from "@/lib/types";

const THEMES: { id: ThemeMode; label: string }[] = [
  { id: "system", label: "Use phone setting" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

function Profile({ user }: { user: User }) {
  const setUser = useAuth((s) => s.setUser);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      setUser(await api.updateMe({ name: name.trim(), email: email.trim() }));
      toast("প্রোফাইল আপডেট হয়েছে");
    } catch (e) {
      toast(e instanceof Error ? e.message : "সেভ করা যায়নি");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ gap: 14 }}>
      <Text size={16} weight="bold">
        Profile
      </Text>
      <Input label="Name" value={name} onChangeText={setName} maxLength={50} />
      <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <Input label="Mobile number" value={user.phone} editable={false} />
      <Button title="Save Changes" loading={saving} onPress={save} />
    </View>
  );
}

export default function Settings() {
  const t = useTheme();
  const { theme, setTheme } = useSettings();
  const user = useAuth((s) => s.user);
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Header title="Account Settings" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space, gap: 24 }}>
        <View style={{ gap: 12 }}>
          <Text size={16} weight="bold">
            Appearance
          </Text>
          <Card style={{ paddingVertical: 4 }}>
            {THEMES.map((o, i) => (
              <Pressable key={o.id} accessibilityRole="radio" accessibilityState={{ selected: theme === o.id }} onPress={() => setTheme(o.id)} style={{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 50, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
                <Radio selected={theme === o.id} />
                <Text>{o.label}</Text>
              </Pressable>
            ))}
          </Card>
        </View>
        {user ? <Profile user={user} /> : <Button title="Login to edit your profile" variant="outline" onPress={() => router.push("/login")} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
