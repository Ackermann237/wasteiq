import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { main } from "framer-motion/m";

export const metadata: Metadata = {
  title: "WasteIQ - Assistant IA Veolia",
  description: "Plateforme data et IA pour la gestion des dechets industriels",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className="dark">
      <body className="antialiased">
        <div className="min-h-screen bg-background text-foreground">
          <Navbar />
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}