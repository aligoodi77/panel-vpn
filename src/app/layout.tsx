import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BPB Real Panel",
  description: "BPB subscription proxy with users, quota and expiry",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
