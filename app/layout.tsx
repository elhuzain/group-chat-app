import type { Metadata } from "next";
// Self-hosted fonts keep the family names "Antonio" and "Albert Sans",
// which starter/tokens.css refers to by name.
import "@fontsource/antonio/600.css";
import "@fontsource/antonio/700.css";
import "@fontsource/albert-sans/400.css";
import "@fontsource/albert-sans/600.css";
import "@fontsource/albert-sans/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Usuals",
  description: "Where your club talks between meet-ups.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
