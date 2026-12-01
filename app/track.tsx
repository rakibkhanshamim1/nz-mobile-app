import { useState } from "react";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { isPhone } from "@/lib/format";
import { space } from "@/lib/theme";
import { useAuth } from "@/store/auth";
import { toast } from "@/store/toast";
import { Header } from "@/components/ui/Header";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";

export default function Track() {
  const userPhone = useAuth((s) => s.user?.phone);
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState(userPhone ?? "");

  const submit = () => {
    const number = orderNumber.trim().replace(/^#/, "").toUpperCase();
    if (!number) return toast("অর্ডার নম্বর দিন");
    if (!isPhone(phone.trim())) return toast("বৈধ বাংলাদেশি মোবাইল নম্বর দিন");
    router.push({ pathname: "/order/[orderNumber]", params: { orderNumber: number, phone: phone.trim() } });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Header title="Track Order" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space, gap: 16 }}>
        <View style={{ gap: 4 }}>
          <Text size={22} weight="heavy">
            Where is my order?
          </Text>
          <Text mute>অর্ডার নম্বর ও অর্ডারে ব্যবহৃত মোবাইল নম্বর দিন।</Text>
        </View>
        <Input label="Order number" placeholder="NEE-XXXXXXXX-XXXXXX" autoCapitalize="characters" autoCorrect={false} value={orderNumber} onChangeText={setOrderNumber} />
        <Input label="Mobile number" placeholder="01XXXXXXXXX" keyboardType="phone-pad" value={phone} onChangeText={setPhone} maxLength={11} onSubmitEditing={submit} />
        <Button title="Track Order" arrow onPress={submit} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
