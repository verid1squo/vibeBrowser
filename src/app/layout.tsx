import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "vibeBrowser",
  description: "The hallucination browser — every page is AI-generated",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
