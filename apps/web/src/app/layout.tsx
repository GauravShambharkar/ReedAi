import type { Metadata } from "next";
import localFont from "next/font/local";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "ReedAi — Select text. Press once. Hear it anywhere.",
  description:
    "ReedAi reads selected text aloud from any Windows app with local Kokoro voices. No cloud, no accounts, no monthly limits.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistMono.variable} antialiased`}>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
