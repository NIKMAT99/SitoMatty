"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation"; // Serve per cambiare pagina dopo il login
import { supabase } from "@/lib/supabase";   // Il nostro client
import { Mail, Lock, Loader2, ArrowRight, AlertCircle } from "lucide-react";

interface AuthFormProps {
    view: "login" | "register";
}

export function AuthForm({ view }: AuthFormProps) {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setIsLoading(true);
        setErrorMsg("");

        try {
            if (view === "register") {
                // --- LOGICA REGISTRAZIONE ---
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                });

                if (error) throw error;

                // Se la registrazione va a buon fine
                alert("Account creato con successo! Ora puoi accedere.");
                router.push("/login"); // Sposta l'utente al login

            } else {
                // --- LOGICA LOGIN ---
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });

                if (error) throw error;

                // Se il login va a buon fine
                router.push("/dashboard");
                router.refresh();
            }
        } catch (error: any) {
            // Gestione errori pulita per l'utente
            if (error.message.includes("already registered")) {
                setErrorMsg("Questa email è già in uso. Prova ad accedere.");
            } else if (error.message.includes("Invalid login")) {
                setErrorMsg("Email o password non corrette.");
            } else {
                setErrorMsg(error.message || "Si è verificato un errore.");
            }
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-10 shadow-xl border border-neutral-100">
            <div className="text-center">
                <h2 className="text-3xl font-bold text-secondary">
                    {view === "login" ? "Bentornato" : "Crea Account"}
                </h2>
                <p className="mt-2 text-sm text-neutral-500">
                    {view === "login"
                        ? "Inserisci le tue credenziali per accedere."
                        : "Registrati per prenotare la tua prima visita."}
                </p>
            </div>

            {errorMsg && (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">
                    <AlertCircle className="w-4 h-4" />
                    {errorMsg}
                </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                <div className="space-y-4">
                    {/* Input Email */}
                    <div>
                        <label htmlFor="email" className="sr-only">Email</label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Mail className="h-5 w-5 text-neutral-400" />
                            </div>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block w-full rounded-lg border border-neutral-200 bg-neutral-50 py-3 pl-10 text-neutral-900 placeholder-neutral-400 focus:border-primary focus:ring-primary sm:text-sm outline-none transition-all"
                                placeholder="nome@esempio.com"
                            />
                        </div>
                    </div>

                    {/* Input Password */}
                    <div>
                        <label htmlFor="password" className="sr-only">Password</label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Lock className="h-5 w-5 text-neutral-400" />
                            </div>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                minLength={6}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block w-full rounded-lg border border-neutral-200 bg-neutral-50 py-3 pl-10 text-neutral-900 placeholder-neutral-400 focus:border-primary focus:ring-primary sm:text-sm outline-none transition-all"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="group relative flex w-full justify-center rounded-lg bg-primary py-3 px-4 text-sm font-semibold text-white hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-70 transition-all"
                >
                    {isLoading ? (
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    ) : (
                        <span className="flex items-center">
               {view === "login" ? "Accedi" : "Registrati"}
                            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
             </span>
                    )}
                </button>
            </form>

            <div className="text-center text-sm">
                <p className="text-neutral-600">
                    {view === "login" ? "Non hai ancora un account?" : "Hai già un account?"}{" "}
                    <Link
                        href={view === "login" ? "/register" : "/login"}
                        className="font-medium text-primary hover:text-primary-hover hover:underline"
                    >
                        {view === "login" ? "Registrati ora" : "Accedi qui"}
                    </Link>
                </p>
            </div>
        </div>
    );
}