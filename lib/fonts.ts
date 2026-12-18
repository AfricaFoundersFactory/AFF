import { Plus_Jakarta_Sans, DM_Serif_Display } from "next/font/google";

// AFF R03 type system: one sans for interface/body, one serif for editorial
// statements, quotes and big numbers. Deliberately only two font families.
export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-dm-serif-display",
  display: "swap",
});
