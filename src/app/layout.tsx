import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AOC Calculator | Options Analytics",
  description: "Options chain analytics, strategy tools and market insights."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}