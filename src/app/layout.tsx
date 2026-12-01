import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "D-PERFORMANCE | Automotive Culture & Engineering",
  description: "Exklusive Fahrzeugprojekte, Performance und limitierte Builds.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="de"><body>{children}</body></html>;
}
