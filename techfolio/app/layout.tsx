import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Open_Sans } from "next/font/google";
import { Providers } from "./components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://cjyfz.dpdns.org"),
  title: "Jason Chen | Electronic Engineer",
  description:
    "Building intelligent systems from hardware to AI — electronics, embedded, robotics, and low-altitude technology.",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    title: "Jason Chen | Electronic Engineer",
    description:
      "Building intelligent systems from hardware to AI — electronics, embedded, robotics, and low-altitude technology.",
    siteName: "Jason Chen Portfolio",
    type: "website",
    url: "https://cjyfz.dpdns.org",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jason Chen | Electronic Engineer",
    description:
      "Building intelligent systems from hardware to AI — electronics, embedded, robotics, and low-altitude technology.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F4F3EF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${openSans.variable} antialiased`}
    >
      <body className="min-h-screen overflow-x-hidden bg-[#F4F3EF] text-[#1E1E1E]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
