import { Inter, Playfair_Display, Lato } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {Metadata} from "next";

// 2. Configura i font
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-heading" });
const lato = Lato({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
    title: "Osteopata & Massofisioterapista | Dr. Rossi",
    description: "Servizi professionali a domicilio.",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="it">
        {/* 3. Aggiungi le variabili dei font qui nel body */}
        <body className={cn(
            "min-h-screen bg-stone-50 font-body text-stone-800 antialiased",
            playfair.variable,
            lato.variable
        )}>
        <Navbar />
        <main className="flex-1">
            {children}
        </main>
        <Footer />
        </body>
        </html>
    );
}