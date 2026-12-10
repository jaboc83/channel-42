import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Channel 42 | Lakeville news, Minnesota headlines & events",
  description: "Lakeville civic news, south-metro events and openings, and statewide reporting.",
  referrer: "no-referrer",
  icons: { icon: "/favicon.svg?v=mn-flag" },
};

export const viewport: Viewport = { themeColor: "#002d5d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
