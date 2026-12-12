import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sol & Mar Pizzaria | Cardápio e Delivery",
  description: "Peça sua pizza favorita na Sol & Mar Pizzaria.",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
