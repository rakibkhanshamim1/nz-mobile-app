import type { DeliveryAddress, Locations, SavedAddress } from "./types";

/** Saved addresses keep place names; ordering needs their ids. Null if the district can't be matched. */
export function toDelivery(a: SavedAddress, loc: Locations): DeliveryAddress | null {
  const same = (x: { name_bn: string; name_en: string }, v: string) =>
    x.name_bn === v.trim() || x.name_en.toLowerCase() === v.trim().toLowerCase();
  const district = loc.districts.find((d) => same(d, a.district));
  if (!district) return null;
  const upazila = loc.upazilas.find((u) => u.district_id === district.id && same(u, a.city));
  return {
    name: a.name,
    phone: a.phone,
    divisionId: district.division_id,
    districtId: district.id,
    upazilaId: upazila?.id,
    district: district.name_bn,
    upazila: upazila?.name_bn,
    address: a.address,
  };
}

export const addressLine = (a: { address: string; upazila?: string; city?: string; district: string }) =>
  [a.address, a.upazila ?? a.city, a.district].filter(Boolean).join(", ");
