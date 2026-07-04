import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import ClientInit from "./client-init";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CareerOS - AI-Powered Career Guidance & Adaptive Learning Platform",
  description: "Experience hyper-personalized career recommendations, interactive roadmaps, adaptive study syllabus, and your own dedicated AI Career Mentor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="font-sans antialiased">
        <ClientInit>
          {children}
        </ClientInit>
      </body>
    </html>
  );
}
