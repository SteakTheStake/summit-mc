import "./globals.css";
import "./village.css";

import Providers from "./providers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Stars } from "@/components/stars";

import localFont from "next/font/local";
const minecraft = localFont({
  src: [
    {
      path: "../font/400.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../font/400-italic.otf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../font/700.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../font/700-italic.otf",
      weight: "700",
      style: "italic",
    },
  ],
});

import type { Metadata } from "next";
export const metadata: Metadata = {
  metadataBase: new URL("https://summitmc.xyz"),
  title: {
    default: "Limitless Prism • SummitMC",
    template: "%s | Limitless Prism",
  },
  description:
    "SummitMC’s free 64× resource pack for Minecraft Java. Explore in-game captures, LabPBR materials, downloads and the Fabric setup guide.",
  openGraph: {
    siteName: "SummitMC",
    images: ["/prism/media/village-day.webp"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/prism/media/village-day.webp"],
  },
  icons: { icon: "/prism/media/prism.png" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${minecraft.className} antialiased`}>
        <Providers>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Navbar />
          {children}
          <Footer />

          <div className="bg-overlay" aria-hidden="true">
            <Stars />
          </div>
        </Providers>
      </body>
    </html>
  );
}
