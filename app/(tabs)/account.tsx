import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api";
import { imageUri } from "@/lib/config";
import { useTheme, space } from "@/lib/theme";
import { useAuth } from "@/store/auth";
import { useDevice } from "@/store/device";
import { Header, IconButton } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { MenuRow } from "@/components/ui/Bits";
import { Sheet } from "@/components/ui/Sheet";

export default function Account() {
  const t = useTheme();
  const client = useQueryClient();
  const { token, user, setUser, logout } = useAuth();
  const setAddress = useDevice((s) => s.setAddress);
  const [confirm, setConfirm] = useState(false);
  const me = useQuery({ queryKey: ["me", token], queryFn: api.me, enabled: Boolean(token) });

  useEffect(() => {
    if (me.data) setUser(me.data);
  }, [me.data, setUser]);

  const signOut = () => {
    logout();
    // The delivery address may be the account's; don't leave it on a shared phone
    setAddress(null);
    client.removeQueries({ queryKey: ["me"] });
    client.removeQueries({ queryKey: ["orders"] });
    setConfirm(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <Header right={<IconButton icon="settings-outline" label="Settings" onPress={() => router.push("/settings")} />} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space, paddingBottom: 30 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 18, paddingBottom: 20 }}>
          <View style={{ width: 74, height: 74, borderRadius: 37, backgroundColor: t.card, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            {user?.profileImage ? (
              <Image source={imageUri(user.profileImage)} style={{ width: 74, height: 74 }} />
            ) : (
              <Ionicons name="person" size={38} color={t.mute} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text size={19} weight="bold" numberOfLines={1}>
              {user ? user.name || "Neeshanz Customer" : "Guest"}
            </Text>
            <Text size={13} mute numberOfLines={1}>
              {user ? user.email || user.phone : "You can shop without an account"}
            </Text>
          </View>
        </View>

        {!user && <Button title="Login / Register (optional)" onPress={() => router.push("/login")} style={{ marginBottom: 10 }} />}

        <MenuRow icon="clipboard-outline" label="My Orders" onPress={() => router.navigate("/orders")} />
        <MenuRow icon="location-outline" label="My Addresses" onPress={() => router.push("/addresses")} />
        <MenuRow icon="heart-outline" label="Wishlist" onPress={() => router.push("/wishlist")} />
        <MenuRow icon="locate-outline" label="Track Order" onPress={() => router.push("/track")} />
        <MenuRow icon="settings-outline" label="Account Settings" onPress={() => router.push("/settings")} />
        <MenuRow icon="help-circle-outline" label="Help & Support" onPress={() => router.push("/help")} />
        <MenuRow icon="information-circle-outline" label="About Neeshanz" onPress={() => router.push({ pathname: "/info/[page]", params: { page: "about" } })} />

        {user && (
          <Pressable onPress={() => setConfirm(true)} style={{ flexDirection: "row", alignItems: "center", gap: 16, minHeight: 54 }}>
            <Ionicons name="log-out-outline" size={22} color={t.text} />
            <Text size={15} weight="bold" style={{ flex: 1 }}>
              Logout
            </Text>
            <Ionicons name="chevron-forward" size={18} color={t.text} />
          </Pressable>
        )}
      </ScrollView>

      <Sheet visible={confirm} title="Log out?" onClose={() => setConfirm(false)}>
        <View style={{ paddingHorizontal: 20, gap: 10 }}>
          <Button title="Logout" onPress={signOut} />
          <Button title="Cancel" variant="outline" onPress={() => setConfirm(false)} />
        </View>
      </Sheet>
    </View>
  );
}
