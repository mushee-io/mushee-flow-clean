import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mushee Flow",
  description: "Pay-per-use AI tools powered by Yellow-style instant settlement.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
