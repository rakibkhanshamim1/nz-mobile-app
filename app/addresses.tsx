import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { api } from "@/lib/api";
import { addressLine } from "@/lib/address";
import { space } from "@/lib/theme";
import { useAuth } from "@/store/auth";
import { useDevice } from "@/store/device";
import { toast } from "@/store/toast";
import { Header, IconButton } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Bits";
import { Empty } from "@/components/ui/States";
import type { SavedAddress, User } from "@/lib/types";

export default function Addresses() {
  const { user, setUser } = useAuth();
  const { address: local, setAddress } = useDevice();

  const add = () => router.push({ pathname: "/address-form", params: user ? {} : { target: "checkout" } });
  const change = async (task: Promise<User>) => {
    try {
      setUser(await task);
    } catch (e) {
      toast(e instanceof Error ? e.message : "পরিবর্তন করা যায়নি");
    }
  };

  const saved = (a: SavedAddress) => (
    <Card key={a._id} style={{ gap: 4 }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Text weight="bold" style={{ flex: 1 }}>
          {a.label}
          {a.isDefault ? "  ·  Default" : ""}
        </Text>
        <IconButton icon="pencil-outline" label="Edit" size={20} onPress={() => router.push({ pathname: "/address-form", params: { id: a._id } })} />
        <IconButton icon="trash-outline" label="Delete" size={20} onPress={() => change(api.deleteAddress(a._id))} />
      </View>
      <Text>{a.name}</Text>
      <Text size={13} mute>
        {addressLine(a)}
      </Text>
      <Text size={13} mute>
        {a.phone}
      </Text>
      {!a.isDefault && (
        <Button
          title="Set as default"
          small
          variant="outline"
          style={{ alignSelf: "flex-start", marginTop: 8 }}
          onPress={() => change(api.updateAddress(a._id, { ...a, isDefault: true }))}
        />
      )}
    </Card>
  );

  const empty = user ? !user.addresses.length : !local;

  return (
    <View style={{ flex: 1 }}>
      <Header title="My Addresses" />
      {empty ? (
        <Empty icon="location-outline" title="No saved address" message="Add one to check out faster." action="Add Address" onAction={add} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: space, gap: 12 }}>
          {user ? (
            user.addresses.map(saved)
          ) : (
            <Card style={{ gap: 4 }}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text weight="bold" style={{ flex: 1 }}>
                  {local!.name}
                </Text>
                <IconButton icon="pencil-outline" label="Edit" size={20} onPress={() => router.push({ pathname: "/address-form", params: { target: "checkout", edit: "1" } })} />
                <IconButton icon="trash-outline" label="Delete" size={20} onPress={() => setAddress(null)} />
              </View>
              <Text size={13} mute>
                {addressLine(local!)}
              </Text>
              <Text size={13} mute>
                {local!.phone}
              </Text>
            </Card>
          )}
          {user && <Button title="Add New Address" icon="add" onPress={add} />}
        </ScrollView>
      )}
    </View>
  );
}
