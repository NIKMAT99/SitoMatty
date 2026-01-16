"use client"; // Fondamentale: serve per gestire l'interattività (aprire/chiudere il menu mobile)

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react"; // Le icone che abbiamo installato
import { cn } from "@/lib/utils";

export function Navbar() {
    const [isOpen, setIsOpen] = useState(false); // Stato per il menu mobile

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-white/80 backdrop-blur-md">
            <div className="container mx-auto px-4 md:px-8">
                <div className="flex h-16 items-center justify-between">

                    {/* LOGO / NOME */}
                    <Link href="/" className="text-xl font-bold text-secondary">
                        Dr. <span className="text-primary">Mattia Borsani</span>
                    </Link>

                    {/* MENU DESKTOP (Visibile solo su schermi grandi 'md') */}
                    <div className="hidden md:flex items-center gap-8">
                        <Link href="/" className="text-sm font-medium text-neutral-600 hover:text-primary transition">
                            Home
                        </Link>
                        <Link href="/#servizi" className="text-sm font-medium text-neutral-600 hover:text-primary transition">
                            Servizi
                        </Link>
                        <Link href="/#chi-sono" className="text-sm font-medium text-neutral-600 hover:text-primary transition">
                            Chi Sono
                        </Link>

                        {/* Pulsanti Azione */}
                        <div className="flex items-center gap-4">
                            <Link href="/login" className="text-sm font-medium text-secondary hover:underline">
                                Accedi
                            </Link>
                            <Link
                                href="/#servizi"
                                className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-hover transition"
                            >
                                Prenota Ora
                            </Link>
                        </div>
                    </div>

                    {/* BOTTONE MOBILE (Visibile solo su schermi piccoli) */}
                    <button
                        className="md:hidden text-secondary"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        {isOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>
            </div>

            {/* MENU MOBILE (Appare se isOpen è true) */}
            {isOpen && (
                <div className="md:hidden border-t border-neutral-100 bg-white p-4 shadow-lg absolute w-full left-0">
                    <div className="flex flex-col space-y-4">
                        <Link href="/" className="text-2xl font-heading font-bold text-secondary tracking-tight">
                            Dr. <span className="text-primary italic">Mattia Borsani</span>
                        </Link>
                        <Link
                            href="/servizi"
                            className="text-base font-medium text-neutral-700 hover:text-primary"
                            onClick={() => setIsOpen(false)}
                        >
                            Servizi
                        </Link>
                        <Link
                            href="/login"
                            className="text-base font-medium text-neutral-700 hover:text-primary"
                            onClick={() => setIsOpen(false)}
                        >
                            Area Clienti
                        </Link>
                        <Link
                            href="/booking"
                            className="w-full rounded-lg bg-primary px-4 py-3 text-center text-white font-semibold hover:bg-primary-hover"
                            onClick={() => setIsOpen(false)}
                        >
                            Prenota Visita
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}