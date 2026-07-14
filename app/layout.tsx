import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Drikkekalkulator for bryllup",
  description: "En enkel norsk kalkulator for drikke, pris og handleliste til bryllup."
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="no">
      <body>{children}</body>
    </html>
  );
}
