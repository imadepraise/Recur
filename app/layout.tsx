import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Recur — Subscription control, simplified",
  description: "Keep every subscription and renewal in one clear place.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
