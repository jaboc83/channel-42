import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Moening News | South Metro headlines & events",
  description: "A local-first look at Dakota County and the south Twin Cities metro: headlines, civic news, outdoors, arts, and upcoming events.",
  referrer: "no-referrer",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
