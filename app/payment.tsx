import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, View } from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api, submitPayment } from "@/lib/api";
import { copyText } from "@/lib/copy";
import { imageUri } from "@/lib/config";
import { isPhone, money } from "@/lib/format";
import { downloadInvoice } from "@/lib/invoice";
import { usePaymentMethods } from "@/lib/queries";
import { isStopped } from "@/lib/status";
import { useTheme, radius, space } from "@/lib/theme";
import { toast } from "@/store/toast";
import { Header } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card, Radio, SummaryRow } from "@/components/ui/Bits";
import { Empty, ErrorState, Skeleton } from "@/components/ui/States";
import type { Order, PaymentMethod } from "@/lib/types";

/** Manual mobile-banking payment, with the same steps as the website's payment page. */
export default function Payment() {
  const p = useLocalSearchParams<{ orderNumber: string; token: string }>();
  const order = useQuery({ queryKey: ["order", p.orderNumber, "pay", p.token], queryFn: () => api.order(p.orderNumber, p.token), staleTime: 0 });
  const methods = usePaymentMethods();
  const error = order.error ?? methods.error;

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Header title="পেমেন্ট" />
      {order.data && methods.data ? (
        <Content order={order.data} methods={methods.data.methods} token={p.token} />
      ) : error ? (
        <ErrorState
          error={error}
          retry={() => {
            order.refetch();
            methods.refetch();
          }}
        />
      ) : (
        <View style={{ padding: space, gap: 14 }}>
          <Skeleton style={{ height: 100 }} />
          <Skeleton style={{ height: 240 }} />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

function Step({ number, title, hint, children }: { number: number; title: string; hint: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <Card style={{ gap: 14 }}>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: t.primary, alignItems: "center", justifyContent: "center" }}>
          <Text weight="bold" color={t.onPrimary}>
            {number}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text size={16} weight="bold">
            {title}
          </Text>
          <Text size={13} mute>
            {hint}
          </Text>
        </View>
      </View>
      {children}
    </Card>
  );
}

function CopyRow({ label, value, copy }: { label: string; value: string; copy: string }) {
  const t = useTheme();
  return (
    <View style={{ borderWidth: 1, borderColor: t.line, borderRadius: radius.md, padding: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
      <View style={{ flex: 1 }}>
        <Text size={12} mute weight="medium">
          {label}
        </Text>
        <Text size={22} weight="heavy" selectable>
          {value}
        </Text>
      </View>
      <Button title="কপি" small variant="outline" onPress={() => copyText(copy)} />
    </View>
  );
}

function Content({ order, methods, token }: { order: Order; methods: PaymentMethod[]; token: string }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const client = useQueryClient();
  const [chosen, setChosen] = useState(methods.length === 1 ? methods[0].id : "");
  const [sender, setSender] = useState("");
  const [shot, setShot] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const method = methods.find((m) => m.id === chosen);
  const cod = order.payment.method === "cod";
  const amount = order.payment.amount;

  const done = (paid?: boolean) => router.replace({ pathname: "/order-success", params: { orderNumber: order.orderNumber, ...(paid ? { paid: "1" } : {}) } });

  const pickScreenshot = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7 });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) return toast("ছবির আকার সর্বোচ্চ ৫ MB হতে হবে");
    setShot(asset);
  };

  const submit = async () => {
    const found: Record<string, string> = {};
    const phone = sender.replace(/\s/g, "");
    if (!method) found.method = "পেমেন্ট মাধ্যম নির্বাচন করুন";
    if (!phone) found.sender = "প্রেরকের নম্বর প্রয়োজন";
    else if (!isPhone(phone)) found.sender = "বৈধ বাংলাদেশি মোবাইল নম্বর দিন";
    setErrors(found);
    if (!method || Object.keys(found).length) return;

    setSending(true);
    try {
      const type = shot?.mimeType ?? "image/jpeg";
      await submitPayment({
        orderId: order._id,
        token,
        gateway: method.id,
        senderAccount: phone,
        screenshot: shot ? { uri: shot.uri, type, name: shot.fileName ?? `payment.${type.split("/")[1] ?? "jpg"}` } : undefined,
      });
      client.invalidateQueries({ queryKey: ["orders"] });
      client.invalidateQueries({ queryKey: ["order"] });
      done(true);
    } catch (e) {
      toast(e instanceof Error ? e.message : "জমা দেওয়া যায়নি");
    } finally {
      setSending(false);
    }
  };

  // Already sent or verified, or nothing left to pay
  const submitted = order.payment.status === "processing" || order.payment.status === "paid";
  if (submitted || amount <= 0 || isStopped(order.status)) {
    const paid = order.payment.status === "paid";
    return (
      <View style={{ flex: 1, padding: space, gap: 12 }}>
        <Empty
          icon={paid ? "checkmark-circle-outline" : "time-outline"}
          title={isStopped(order.status) ? "অর্ডারটি বাতিল হয়েছে" : paid ? "পেমেন্ট যাচাই হয়েছে!" : submitted ? "পেমেন্ট যাচাইয়ের অপেক্ষায়" : "অনলাইনে কিছু দিতে হবে না"}
          message={`অর্ডার নম্বর: ${order.orderNumber}`}
        />
        <Button title="ইনভয়েস ডাউনলোড করুন" icon="download-outline" onPress={() => downloadInvoice(order.orderNumber)} />
        <Button title="হোমে যান" variant="outline" onPress={() => router.dismissTo("/")} />
      </View>
    );
  }

  return (
    <>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space, gap: 16 }}>
        <Text mute>{cod ? "অগ্রিম ডেলিভারি চার্জ মোবাইল ব্যাংকিং-এ পরিশোধ করুন।" : "মোবাইল ব্যাংকিং-এ টাকা পাঠিয়ে যে নম্বর থেকে পাঠিয়েছেন তা দিন।"}</Text>
        {cod && (
          <View style={{ borderWidth: 1, borderColor: t.line, borderRadius: radius.md, padding: 12 }}>
            <Text size={13} weight="semibold">
              পণ্যের দাম ডেলিভারিম্যানকে দিন — এখন শুধু ডেলিভারি চার্জ {money(amount)} পরিশোধ করুন।
            </Text>
          </View>
        )}
        {order.payment.status === "failed" && order.payment.rejectionReason ? (
          <View style={{ borderWidth: 1.5, borderColor: t.text, borderRadius: radius.md, padding: 12, gap: 4 }}>
            <Text weight="bold">পেমেন্ট প্রত্যাখ্যান হয়েছে</Text>
            <Text size={13}>কারণ: {order.payment.rejectionReason}</Text>
            <Text size={13} mute>
              নিচে নতুন তথ্য দিয়ে আবার জমা দিন।
            </Text>
          </View>
        ) : null}

        <Step number={1} title="পেমেন্ট মাধ্যম বাছাই করুন" hint="যেকোনো একটি থেকে Send Money করুন">
          {methods.length === 0 ? (
            <Text size={13} mute>
              কোনো পেমেন্ট পদ্ধতি কনফিগার করা হয়নি।
            </Text>
          ) : (
            methods.map((m) => (
              <Pressable
                key={m.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: m.id === chosen }}
                onPress={() => {
                  setChosen(m.id);
                  setErrors(({ method: _, ...rest }) => rest);
                }}
                style={{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 48, paddingHorizontal: 12, borderRadius: radius.md, borderWidth: 1.4, borderColor: m.id === chosen ? t.text : t.line }}
              >
                <Radio selected={m.id === chosen} />
                <Text weight={m.id === chosen ? "bold" : "medium"}>{m.name}</Text>
              </Pressable>
            ))
          )}
          {errors.method ? <Text weight="semibold">ⓘ {errors.method}</Text> : null}
        </Step>

        <Step number={2} title={method ? `${method.name}-এ টাকা পাঠান` : "পেমেন্ট নির্দেশনা"} hint="নিচের নম্বরে ঠিক এই পরিমাণ টাকা পাঠান">
          {!method ? (
            <Text size={13} mute>
              উপরে পেমেন্ট মাধ্যম বাছাই করুন।
            </Text>
          ) : (
            <>
              <CopyRow label={`${method.type} নম্বর`} value={method.number} copy={method.number} />
              <CopyRow label={cod ? "অগ্রিম ডেলিভারি চার্জ" : "পাঠানোর পরিমাণ"} value={money(amount)} copy={String(amount)} />
              {method.instructions.map((step, i) => (
                <View key={step} style={{ flexDirection: "row", gap: 10 }}>
                  <Text weight="bold">{i + 1}.</Text>
                  <Text style={{ flex: 1 }}>{step}</Text>
                </View>
              ))}
              <Text size={13} mute>
                অবশ্যই Send Money করবেন, Cash Out বা Payment নয়। ভুল নম্বরে বা ভুল পরিমাণ পাঠালে অর্ডার কনফার্ম হতে দেরি হবে।
              </Text>
            </>
          )}
        </Step>

        <Step number={3} title="পেমেন্ট তথ্য দিন" hint="টাকা পাঠানোর পর তথ্য লিখুন">
          <Input label="যে নম্বর থেকে পাঠিয়েছেন *" placeholder="01XXXXXXXXX" keyboardType="phone-pad" value={sender} onChangeText={setSender} error={errors.sender} maxLength={14} />
          <Button title={shot ? "স্ক্রিনশট বদলান" : "পেমেন্টের স্ক্রিনশট (ঐচ্ছিক)"} variant="outline" icon="image-outline" onPress={pickScreenshot} />
          {shot ? (
            <>
              <Image source={shot.uri} style={{ height: 200, borderRadius: radius.md }} contentFit="contain" />
              <Text center weight="semibold" onPress={() => setShot(null)} style={{ padding: 6 }}>
                সরান
              </Text>
            </>
          ) : null}
        </Step>

        <Card style={{ gap: 10 }}>
          <Text size={16} weight="bold">
            অর্ডার সামারি · {order.orderNumber}
          </Text>
          {order.items.map((item, i) => (
            <View key={i} style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
              <Image source={imageUri(item.image)} style={{ width: 46, height: 50, borderRadius: radius.sm }} contentFit="cover" />
              <View style={{ flex: 1 }}>
                <Text size={13} weight="semibold" numberOfLines={1}>
                  {item.name}
                </Text>
                <Text size={12} mute>
                  {[item.size, item.color, `× ${item.quantity} = ${money(item.totalPrice)}`].filter(Boolean).join(" · ")}
                </Text>
              </View>
            </View>
          ))}
          <Text size={13} mute>
            ডেলিভারি: {[order.customer.address, order.customer.upazila, order.customer.district].filter(Boolean).join(", ")}
          </Text>
          <SummaryRow label="সাবটোটাল" value={money(order.subtotal)} />
          {order.discount > 0 && <SummaryRow label="ছাড়" value={`- ${money(order.discount)}`} />}
          <SummaryRow label="ডেলিভারি চার্জ" value={order.deliveryCharge ? money(order.deliveryCharge) : "ফ্রি"} />
          <SummaryRow label="সর্বমোট" value={money(order.totalAmount)} />
          <SummaryRow strong label="এখন পরিশোধযোগ্য" value={money(amount)} />
        </Card>
      </ScrollView>
      <View style={{ paddingHorizontal: space, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 14), gap: 6, borderTopWidth: 1, borderTopColor: t.line }}>
        <Button title="পেমেন্ট সাবমিট করুন" loading={sending} disabled={!methods.length} onPress={submit} />
        <Text size={13} weight="semibold" center onPress={() => done()} style={{ paddingVertical: 6 }}>
          পরে পরিশোধ করুন
        </Text>
      </View>
    </>
  );
}
