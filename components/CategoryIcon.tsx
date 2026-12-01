import Svg, { Circle, Path } from "react-native-svg";

export type Garment = "hoodie" | "tshirt" | "shirt" | "sweatshirt" | "jacket" | "polo" | "sale" | "all";

/** Picks a line icon from the category's name. */
export function garmentOf(name: string): Garment {
  const n = name.toLowerCase();
  if (n.includes("jacket")) return "jacket";
  if (n.includes("hoodie")) return "hoodie";
  if (n.includes("sweatshirt")) return "sweatshirt";
  if (n.includes("polo")) return "polo";
  if (/t-?shirt|\btee/.test(n)) return "tshirt";
  if (n.includes("shirt")) return "shirt";
  return "hoodie";
}

const SLEEVED = "M17 9 L8 14 L4 38 L11 39 L14 26 L14 42 L34 42 L34 26 L37 39 L44 38 L40 14 L31 9";

const PATHS: Record<Garment, string[]> = {
  hoodie: [
    SLEEVED,
    "M17 10 C16 2 32 2 31 10 C29 14 26 16 24 17 C22 16 19 14 17 10 Z",
    "M22 17 V24 M26 17 V24 M18 37 L20 31 H28 L30 37",
  ],
  sweatshirt: [SLEEVED, "M17 9 C19 15 29 15 31 9 M14 37 H34 M5 34 L12 35 M43 34 L36 35"],
  jacket: [SLEEVED, "M17 9 L24 16 L31 9 M24 16 V42 M18 25 H21 M27 25 H30 M18 34 H21 M27 34 H30"],
  tshirt: ["M17 8 L6 13 L9 22 L14 20 V41 H34 V20 L39 22 L42 13 L31 8 C29 14 19 14 17 8 Z"],
  polo: ["M17 8 L6 13 L9 22 L14 20 V41 H34 V20 L39 22 L42 13 L31 8", "M17 8 L21 15 L24 11 L27 15 L31 8 Z M24 11 V23"],
  shirt: [
    "M17 7 L7 12 L5 28 L13 29 V42 H35 V29 L43 28 L41 12 L31 7",
    "M17 7 L21 14 L24 10 L27 14 L31 7 Z M24 10 V42 M13 19 V29 M35 19 V29 M17 22 H21 M27 22 H31",
  ],
  sale: [
    "M24 4 L29 8 L35 7 L37 13 L43 16 L41 22 L44 28 L39 32 L38 39 L31 39 L26 44 L21 40 L14 41 L11 35 L5 32 L7 25 L4 19 L10 16 L11 9 L18 9 Z",
    "M18 31 L30 17",
  ],
  all: ["M9 9 H20 V20 H9 Z M28 9 H39 V20 H28 Z M9 28 H20 V39 H9 Z M28 28 H39 V39 H28 Z"],
};

export function CategoryIcon({ type, color, size = 48 }: { type: Garment; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      {PATHS[type].map((d) => (
        <Path key={d} d={d} stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {type === "sale" && (
        <>
          <Circle cx={19} cy={19} r={2.6} stroke={color} strokeWidth={2} />
          <Circle cx={29} cy={29} r={2.6} stroke={color} strokeWidth={2} />
        </>
      )}
    </Svg>
  );
}
