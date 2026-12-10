import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ONE — Make today count.",
  description: "Choose one meaningful action, define a measurable result, and reflect on the evidence. Free, private, and no account required.",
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