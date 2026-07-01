import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "PolitiTrack — Political Ad Spend Intelligence",
  description: "Track and analyze political ad spending across official and unofficial channels using AI-powered sentiment analysis on Google Ads data.",
  keywords: ["political ads", "ad spending", "campaign finance", "sentiment analysis", "Google Ads"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <div className="page-wrapper">
          {children}
        </div>
      </body>
    </html>
  );
}
