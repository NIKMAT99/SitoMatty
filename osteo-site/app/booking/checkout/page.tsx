"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { format, parse } from "date-fns";
import { it } from "date-fns/locale";
import { ArrowLeft, Calendar, Clock, CheckCircle2, Send, ShieldCheck, Mail } from "lucide-react";
import Link from "next/link";

export default function CheckoutPage() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const dateParam = searchParams.get("date");
    const timeParam = searchParams.get("time");
    const serviceName = searchParams.get("service");
    const price = searchParams.get("price");
    const duration = searchParams.get("duration");

    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    // Dati utente (se non loggato o vuole cambiarli)
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        notes: ""
    });

    useEffect(() => {
        async function getUser() {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                // Pre-compila se possibile
                setFormData(prev => ({ ...prev, name: user.user_metadata?.full_name || user.email?.split('@')[0] || "" }));
            }
        }
        getUser();
    }, []);

    // --- LOGICA DI CONFERMA (SENZA PAGAMENTO) ---
    const handleConfirm = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg("");

        if (!user) {
            setErrorMsg("Per favore effettua il login per confermare.");
            setLoading(false);
            return;
        }

        // 1. Controllo sicurezza (doppio check se slot è libero)
        const { data: existing } = await supabase
            .from('bookings')
            .select('*')
            .eq('date', dateParam)
            .eq('time', timeParam)
            .neq('status', 'cancellato')
            .single();

        if (existing) {
            setErrorMsg("Ops! Qualcuno ha appena prenotato questo orario. Torna indietro e scegline un altro.");
            setLoading(false);
            return;
        }

        // 2. Inserimento Prenotazione (Status: PENDING)
        const { error } = await supabase.from('bookings').insert({
            date: dateParam,
            time: timeParam,
            duration: parseInt(duration || "60"),
            service: serviceName,
            price: price, // Salviamo il prezzo anche se non pagato ora
            user_email: user.email,
            user_name: formData.name, // Nome inserito nel form
            notes: formData.notes,
            phone: formData.phone,    // Aggiungi colonna 'phone' su Supabase se vuoi salvarlo
            status: 'pending'         // <--- FONDAMENTALE: In attesa di conferma
        });

        if (error) {
            setErrorMsg("Errore nel salvataggio. Riprova.");
            setLoading(false);
        } else {
            // QUI PARTIREBBE LA MAIL (Simulazione)
            // In un'app reale, qui chiameresti: await fetch('/api/send-email', ...)
            setSuccess(true);
            setLoading(false);
        }
    };

    // --- SCHERMATA DI SUCCESSO ---
    if (success) {
        return (
            <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center space-y-6 animate-in zoom-in duration-300">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                        <Send className="w-10 h-10 text-green-600" />
                    </div>
                    <h1 className="text-2xl font-heading font-bold text-secondary">Richiesta Inviata!</h1>
                    <p className="text-neutral-600">
                        Abbiamo inviato la tua richiesta all'osteopata.
                        <br/><br/>
                        Riceverai una <strong>email di conferma</strong> non appena l'appuntamento sarà accettato.
                    </p>
                    <div className="pt-4">
                        <Link href="/dashboard" className="block w-full bg-[#546E5F] text-white py-3 rounded-xl font-bold hover:bg-[#455a4e] transition">
                            Vai alla Dashboard
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // --- CONTROLLO LOGIN ---
    if (!user && !loading) {
        return (
            <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4 text-center">
                <ShieldCheck className="w-12 h-12 text-[#546E5F] mb-4" />
                <h2 className="text-xl font-bold text-secondary mb-2">Login Richiesto</h2>
                <p className="text-neutral-600 mb-6 max-w-xs">Per inviare la richiesta devi essere registrato, così potrai gestire i tuoi appuntamenti.</p>
                <Link href="/login" className="bg-[#546E5F] text-white px-8 py-3 rounded-full font-bold shadow-lg">
                    Accedi o Registrati
                </Link>
                <Link href="/booking" className="mt-6 text-sm text-neutral-500 hover:underline">Torna indietro</Link>
            </div>
        );
    }

    // --- FORM PRINCIPALE ---
    const formattedDate = dateParam ? format(parse(dateParam, "yyyy-MM-dd", new Date()), "d MMMM yyyy", { locale: it }) : "";

    return (
        <div className="min-h-screen bg-stone-50 py-8 px-4 md:px-8">
            <div className="max-w-4xl mx-auto">
                <Link href="/booking" className="inline-flex items-center text-sm text-neutral-500 hover:text-secondary mb-6 transition">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Torna al Calendario
                </Link>

                <h1 className="text-3xl font-heading font-bold text-secondary mb-8">Riepilogo e Conferma</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* COLONNA SX: Dettagli Utente */}
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-neutral-200">
                            <h2 className="font-bold text-lg text-secondary mb-4 flex items-center gap-2">
                                <ShieldCheck className="w-5 h-5 text-[#546E5F]" />
                                I tuoi Dati
                            </h2>
                            <form id="confirm-form" onSubmit={handleConfirm} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1">Nome e Cognome</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        className="w-full bg-stone-50 border border-neutral-200 rounded-xl p-3 focus:ring-[#546E5F] focus:border-[#546E5F] outline-none"
                                        placeholder="Mario Rossi"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1">Email (Account)</label>
                                    <input
                                        type="email"
                                        disabled
                                        value={user?.email || ""}
                                        className="w-full bg-stone-100 text-neutral-500 border border-neutral-200 rounded-xl p-3 cursor-not-allowed"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1">Telefono (Opzionale)</label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                        className="w-full bg-stone-50 border border-neutral-200 rounded-xl p-3 focus:ring-[#546E5F] focus:border-[#546E5F] outline-none"
                                        placeholder="+39 333 1234567"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1">Note per l'osteopata</label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                        className="w-full bg-stone-50 border border-neutral-200 rounded-xl p-3 h-24 resize-none focus:ring-[#546E5F] focus:border-[#546E5F] outline-none"
                                        placeholder="Ho mal di schiena da 3 giorni..."
                                    ></textarea>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* COLONNA DX: Card Riepilogo */}
                    <div className="space-y-6">
                        <div className="bg-white p-8 rounded-3xl shadow-lg border border-[#EAE5D9] relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-2 bg-[#546E5F]"></div>

                            <h3 className="text-xl font-heading font-bold text-secondary mb-6">Il tuo Appuntamento</h3>

                            <div className="space-y-6">
                                <div>
                                    <span className="text-sm text-neutral-400 font-bold uppercase tracking-wider">Trattamento</span>
                                    <p className="text-lg font-bold text-[#546E5F]">{serviceName}</p>
                                </div>

                                <div className="flex gap-6">
                                    <div>
                                        <span className="text-sm text-neutral-400 font-bold uppercase tracking-wider block mb-1">Data</span>
                                        <div className="flex items-center gap-2 text-neutral-700">
                                            <Calendar className="w-5 h-5 text-[#546E5F]" />
                                            <span className="font-medium capitalize">{formattedDate}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-sm text-neutral-400 font-bold uppercase tracking-wider block mb-1">Ora</span>
                                        <div className="flex items-center gap-2 text-neutral-700">
                                            <Clock className="w-5 h-5 text-[#546E5F]" />
                                            <span className="font-medium">{timeParam}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-dashed border-neutral-200 flex justify-between items-center">
                                    <span className="text-neutral-500">Pagamento in studio</span>
                                    <span className="text-2xl font-bold text-secondary">€{price}</span>
                                </div>
                            </div>

                            <div className="mt-8">
                                {errorMsg && (
                                    <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                                        {errorMsg}
                                    </div>
                                )}

                                <button
                                    onClick={handleConfirm}
                                    disabled={loading}
                                    className="w-full bg-[#546E5F] text-white py-4 rounded-xl font-bold shadow-lg hover:bg-[#435c4d] hover:-translate-y-1 transition-all disabled:opacity-70 disabled:hover:translate-y-0 flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <>Processing...</>
                                    ) : (
                                        <>
                                            Invia Richiesta
                                            <Mail className="w-5 h-5" />
                                        </>
                                    )}
                                </button>
                                <p className="text-center text-xs text-neutral-400 mt-4">
                                    Cliccando accetti di inviare i tuoi dati per la prenotazione.
                                    Non verrà addebitato nulla online.
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}