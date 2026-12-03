import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Literata } from "next/font/google";
import "./globals.css";
import PenangkapGalat from "@/components/PenangkapGalat";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const judul = Literata({ subsets: ["latin"], variable: "--font-judul", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Tallyseal: research forms with a verifiable record", template: "%s · Tallyseal" },
  description: "Build research questionnaires, collect responses, and give every response a hash-chained receipt anchored on Solana devnet.",
  icons: { icon: "/logo.svg" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#1a1714" }, { color: "#f6f1e9" }] };

// Tema dipilih sebelum halaman tampil supaya tidak berkedip.
const skripTema = `try{var t=localStorage.getItem('tallyseal:tema');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${judul.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: skripTema }} /></head>
      <body>
        <PenangkapGalat />
        {children}
      </body>
    </html>
  );
}
