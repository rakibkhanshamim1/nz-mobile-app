import { create } from "zustand";
import { persist } from "zustand/middleware";
import { storage } from "./persist";

/** The website has no wishlist, so saved products stay on this phone. */
interface WishlistState {
  slugs: string[];
  toggle: (slug: string) => void;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set) => ({
      slugs: [],
      toggle: (slug) =>
        set((s) => ({
          slugs: s.slugs.includes(slug) ? s.slugs.filter((x) => x !== slug) : [slug, ...s.slugs].slice(0, 40),
        })),
    }),
    { name: "nz-wishlist", storage },
  ),
);
