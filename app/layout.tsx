import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Interview Grind",
  description: "Personalized behavioral interview prep with STAR answers, audio, and practice mode."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
