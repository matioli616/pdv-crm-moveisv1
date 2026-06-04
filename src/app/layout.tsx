import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Marcenaria PRO — CRM + PDV",
  description: "CRM e PDV para lojas de móveis planejados",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
