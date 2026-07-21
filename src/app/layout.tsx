import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScholarVerse Grand Scholarship Mock Test 2026",
  description:
    "Register for one of the largest Class VIII scholarship mock tests in Uttara and surrounding areas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
