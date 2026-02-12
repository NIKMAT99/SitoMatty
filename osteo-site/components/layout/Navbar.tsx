"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, User, Loader2, LogIn } from "lucide-react"; // Ho aggiunto icone utili
import { supabase } from "@/lib/supabase"; // Importiamo Supabase
import { cn } from "@/lib/utils";

export function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function checkUser() {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
            setLoading(false);
        }

        checkUser();

        // Ascolta se l'utente fa login/logout in altre schede
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-white/80 backdrop-blur-md">
            <div className="container mx-auto px-4 md:px-8">
                <div className="flex h-16 items-center justify-between">

+                    <Link href="/" className="text-xl font-bold text-secondary">
                        Dr. <span className="text-primary">Mattia Borsani</span>
                    </Link>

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

                        <div className="flex items-center gap-4">
                            {loading ? (
                                <div className="h-10 w-32 bg-gray-100 rounded-full animate-pulse"></div>
                            ) : user ? (
                                <Link
                                    href="/dashboard"
                                    className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-hover transition transform hover:-translate-y-0.5"
                                >
                                    <User size={18} />
                                    Area Personale
                                </Link>
                            ) : (
                                <Link
                                    href="/login"
                                    className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-hover transition transform hover:-translate-y-0.5"
                                >
                                    <LogIn size={18} />
                                    Accedi / Registrati
                                </Link>
                            )}
                        </div>
                    </div>

                    <button
                        className="md:hidden text-secondary"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        {isOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>
            </div>

            {isOpen && (
                <div className="md:hidden border-t border-neutral-100 bg-white p-4 shadow-lg absolute w-full left-0 flex flex-col space-y-4 animate-in slide-in-from-top-2">
                    <Link href="/" onClick={() => setIsOpen(false)} className="text-2xl font-heading font-bold text-secondary tracking-tight">
                        Dr. <span className="text-primary italic">Mattia Borsani</span>
                    </Link>

                    <Link href="/#servizi" onClick={() => setIsOpen(false)} className="text-base font-medium text-neutral-700 hover:text-primary">
                        Servizi
                    </Link>
                    <Link href="/#chi-sono" onClick={() => setIsOpen(false)} className="text-base font-medium text-neutral-700 hover:text-primary">
                        Chi Sono
                    </Link>

                    <div className="h-px bg-neutral-100 my-2"></div>

                    {user ? (
                        <Link
                            href="/dashboard"
                            className="w-full flex justify-center items-center gap-2 rounded-lg bg-primary px-4 py-3 text-white font-semibold hover:bg-primary-hover"
                            onClick={() => setIsOpen(false)}
                        >
                            <User size={20} /> Area Personale
                        </Link>
                    ) : (
                        <Link
                            href="/login"
                            className="w-full flex justify-center items-center gap-2 rounded-lg bg-primary px-4 py-3 text-white font-semibold hover:bg-primary-hover"
                            onClick={() => setIsOpen(false)}
                        >
                            <LogIn size={20} /> Accedi / Prenota
                        </Link>
                    )}
                </div>
            )}
        </nav>
    );
}