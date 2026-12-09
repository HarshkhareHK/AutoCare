import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import ChatbotWidget from "@/components/chatbot/ChatbotWidget";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "AUTOCare — Independent Car Service & Diagnostics Workshop",
  description:
    "Single-vendor six-bay car service centre offering transparent itemized estimates, digital 50-point inspections, and direct bay booking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#E14817]/20 selection:text-current">
        {children}
        <ChatbotWidget />
      </body>
    </html>
  );
}
