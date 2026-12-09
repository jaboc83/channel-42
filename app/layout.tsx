import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Channel 42 | Lakeville news, Minnesota headlines & events",
  description: "Lakeville civic news, south-metro events and openings, and statewide reporting.",
  referrer: "no-referrer",
  icons: { icon: "/favicon.svg?v=station-flag" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
