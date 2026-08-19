import type { Metadata } from "next";
import { Newsreader, Inter, JetBrains_Mono } from "next/font/google";

import { SmoothScroll } from "@/components/SmoothScroll";
import { kit } from "@/data/kit";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  variable: "--font-newsreader",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-inter",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: `${kit.identity.name} — Media Kit`,
  description: `${kit.identity.role} in ${kit.identity.location}. Audience, past work, and partnership formats.`,
  openGraph: {
    title: `${kit.identity.name} — Media Kit`,
    description: `${kit.identity.role} in ${kit.identity.location}.`,
    type: "profile",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${inter.variable} ${jetbrains.variable}`}
    >
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
