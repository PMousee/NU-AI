import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NU AI | Intelligent Assistant",
  description:
    "An AI-powered web assistant built with Next.js, React, Tailwind CSS, and Google Gemini.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}