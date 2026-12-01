import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/lib/api";
import { toDelivery } from "@/lib/address";
import { isPhone } from "@/lib/format";
import { useLocations } from "@/lib/queries";
import { useTheme, space } from "@/lib/theme";
import { useAuth } from "@/store/auth";
import { useDevice } from "@/store/device";
import { toast } from "@/store/toast";
import { Header, goBack } from "@/components/ui/Header";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { ErrorState, Skeleton } from "@/components/ui/States";
import { LocationPicker } from "@/components/LocationPicker";
import type { DeliveryAddress, Locations } from "@/lib/types";

export default function AddressForm() {
  const locations = useLocations();
  return (
    <View style={{ flex: 1 }}>
      <Header title="Delivery Address" />
      {locations.data ? (
        <Form locations={locations.data} />
      ) : locations.error ? (
        <ErrorState error={locations.error} retry={locations.refetch} />
      ) : (
        <View style={{ padding: space, gap: 14 }}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} style={{ height: 50 }} />
          ))}
        </View>
      )}
    </View>
  );
}

/**
 * target=checkout sets the address for the next order (also used by guests).
 * Otherwise it adds, or with ?id= edits, an address saved on the account.
 */
function Form({ locations }: { locations: Locations }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ target?: string; id?: string; edit?: string }>();
  const forCheckout = params.target === "checkout";
  const { user, setUser } = useAuth();
  const { address: current, setAddress } = useDevice();
  const saved = user?.addresses.find((a) => a._id === params.id);

  const [initial] = useState<Partial<DeliveryAddress>>(() => {
    if (saved) return toDelivery(saved, locations) ?? { name: saved.name, phone: saved.phone, address: saved.address };
    if (forCheckout && params.edit && current) return current;
    return { name: user?.name, phone: user?.phone, email: user?.email };
  });
  const [form, setForm] = useState(initial);
  const [label, setLabel] = useState(saved?.label ?? "Home");
  const [keep, setKeep] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<DeliveryAddress>) => setForm((f) => ({ ...f, ...patch }));

  const save = async () => {
    const name = form.name?.trim() ?? "";
    const phone = (form.phone ?? "").replace(/\D/g, "").replace(/^88/, "");
    const line = form.address?.trim() ?? "";
    const found: Record<string, string> = {};
    if (name.length < 2) found.name = "নাম দিন";
    if (!isPhone(phone)) found.phone = "বৈধ বাংলাদেশি মোবাইল নম্বর দিন";
    if (!form.divisionId) found.division = "বিভাগ নির্বাচন করুন";
    if (!form.districtId) found.district = "জেলা নির্বাচন করুন";
    if (line.length < 5) found.address = "পূর্ণ ঠিকানা লিখুন";
    setErrors(found);
    if (Object.keys(found).length) return;

    const district = locations.districts.find((d) => d.id === form.districtId)!;
    const upazila = locations.upazilas.find((u) => u.id === form.upazilaId);
    const delivery: DeliveryAddress = {
      name,
      phone,
      email: form.email?.trim() || undefined,
      divisionId: form.divisionId!,
      districtId: district.id,
      upazilaId: upazila?.id,
      district: district.name_bn,
      upazila: upazila?.name_bn,
      address: line,
    };
    const record = { label: label.trim() || "Home", name, phone, address: line, district: district.name_bn, city: upazila?.name_bn ?? "", isDefault: saved?.isDefault ?? false };

    setSaving(true);
    try {
      if (forCheckout) {
        setAddress(delivery);
        if (user && keep) setUser(await api.addAddress(record));
      } else if (user) {
        setUser(saved ? await api.updateAddress(saved._id, record) : await api.addAddress(record));
      } else {
        setAddress(delivery);
      }
      goBack();
    } catch (e) {
      toast(e instanceof Error ? e.message : "সেভ করা যায়নি");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space, gap: 14 }}>
        {!forCheckout && user ? <Input label="Label" placeholder="Home / Office" value={label} onChangeText={setLabel} maxLength={50} /> : null}
        <Input label="Full name" placeholder="আপনার নাম" value={form.name ?? ""} onChangeText={(name) => set({ name })} error={errors.name} maxLength={50} />
        <Input label="Mobile number" placeholder="01XXXXXXXXX" keyboardType="phone-pad" value={form.phone ?? ""} onChangeText={(phone) => set({ phone })} error={errors.phone} maxLength={14} />
        {forCheckout && (
          <Input label="Email (optional)" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" value={form.email ?? ""} onChangeText={(email) => set({ email })} />
        )}
        <LocationPicker label="Division" options={locations.divisions} value={form.divisionId} error={errors.division} onChange={(divisionId) => set({ divisionId, districtId: undefined, upazilaId: undefined })} />
        <LocationPicker label="District" disabled={!form.divisionId} options={locations.districts.filter((d) => d.division_id === form.divisionId)} value={form.districtId} error={errors.district} onChange={(districtId) => set({ districtId, upazilaId: undefined })} />
        <LocationPicker label="Upazila (optional)" disabled={!form.districtId} options={locations.upazilas.filter((u) => u.district_id === form.districtId)} value={form.upazilaId} onChange={(upazilaId) => set({ upazilaId })} />
        <Input label="Address" placeholder="বাড়ি নং, রোড, এলাকা..." multiline value={form.address ?? ""} onChangeText={(address) => set({ address })} error={errors.address} maxLength={500} />
        {forCheckout && user ? (
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: keep }} onPress={() => setKeep(!keep)} style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <Ionicons name={keep ? "checkbox" : "square-outline"} size={22} color={t.text} />
            <Text>Save to my account</Text>
          </Pressable>
        ) : null}
      </ScrollView>
      <View style={{ paddingHorizontal: space, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 14) }}>
        <Button title="Save Address" loading={saving} onPress={save} />
      </View>
    </KeyboardAvoidingView>
  );
}
