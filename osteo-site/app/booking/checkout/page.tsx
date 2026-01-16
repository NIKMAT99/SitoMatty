"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation"; // Serve per leggere l'URL
import Link from "next/link";
import { CreditCard, Gift, ShieldCheck, ArrowLeft, CheckCircle, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase"; // Importiamo il nostro client

// Componente interno che usa useSearchParams
function CheckoutForm() {
    const searchParams = useSearchParams();
    const durationParam = searchParams.get("duration") || "60";
    const dateParam = searchParams.get("date");
    const timeParam = searchParams.get("time");

    // 1. RECUPERA SERVIZIO E PREZZO DINAMICI
    const serviceName = searchParams.get("service") || "Trattamento Standard";
    const servicePriceRaw = searchParams.get("price") || "70";
    const basePrice = parseInt(servicePriceRaw); // Converte "60" in numero 60

    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const [giftCode, setGiftCode] = useState("");
    const [discount, setDiscount] = useState(0);

    const total = basePrice - discount;

    const handleApplyGift = () => {
        if (giftCode.toUpperCase() === "BENVENUTO") setDiscount(10);
        else setDiscount(0);
    };

    const handlePayment = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsProcessing(true);
        setErrorMsg("");

        // 1. Check Login
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            setErrorMsg("Devi aver effettuato il login per confermare.");
            setIsProcessing(false);
            return;
        }

        // --- NUOVO STEP DI SICUREZZA ---
        // 2. Controllo finale: lo slot è ANCORA libero?
        const { data: existingBooking } = await supabase
            .from('bookings')
            .select('*')
            .eq('date', dateParam)
            .eq('time', timeParam)
            .neq('status', 'cancellato')
            .single();

        if (existingBooking) {
            setErrorMsg("Ci dispiace, questo orario è stato appena prenotato. Scegline un altro.");
            setIsProcessing(false);
            return;
        }
        // --------------------------------

        // 3. Se è libero, procedi con l'inserimento (come prima)
        const { error: bookingError } = await supabase.from('bookings').insert({
            date: dateParam,
            time: timeParam,
            duration: parseInt(durationParam),
            service: serviceName,
            user_name: user.email?.split('@')[0],
            user_email: user.email,
            notes: `Pagato €${total} (Prezzo base: €${basePrice})`,
            status: 'confermato'
        });

        if (bookingError) {
            console.error(bookingError);
            setErrorMsg("Errore database.");
            setIsProcessing(false);
        } else {
            setTimeout(() => {
                setIsProcessing(false);
                setIsSuccess(true);
            }, 1500);
        }
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-4">
                <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center border border-neutral-200">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-secondary mb-2">Prenotazione Salvata!</h2>
                    <p className="text-neutral-600 mb-8">
                        I dati sono stati salvati correttamente nel database Supabase.
                    </p>
                    <Link
                        href="/dashboard"
                        className="block w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-hover transition"
                    >
                        Vai alla tua Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto">
            <Link href="/booking" className="inline-flex items-center text-sm text-neutral-500 hover:text-secondary mb-8 transition">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Torna alla scelta data
            </Link>

            <h1 className="text-3xl font-bold text-secondary mb-8">Riepilogo e Pagamento</h1>

            {errorMsg && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 border border-red-100">
                    {errorMsg}
                </div>
            )}

            <div className="grid lg:grid-cols-3 gap-8">
                {/* COLONNA SINISTRA: Form Carta */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200">
                        <h2 className="text-lg font-semibold text-secondary mb-6 flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-primary" />
                            Dati di Pagamento
                        </h2>

                        <form onSubmit={handlePayment} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">Intestatario Carta</label>
                                <input type="text" placeholder="Mario Rossi" className="w-full p-3 rounded-lg border border-neutral-200 outline-none bg-neutral-50" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">Numero Carta</label>
                                <input type="text" placeholder="0000 0000 0000 0000" className="w-full p-3 rounded-lg border border-neutral-200 outline-none bg-neutral-50" required />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Scadenza</label>
                                    <input type="text" placeholder="MM/YY" className="w-full p-3 rounded-lg border border-neutral-200 outline-none bg-neutral-50" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">CVC</label>
                                    <input type="text" placeholder="123" className="w-full p-3 rounded-lg border border-neutral-200 outline-none bg-neutral-50" required />
                                </div>
                            </div>

                            <div className="pt-4 flex items-center text-sm text-neutral-500 gap-2">
                                <ShieldCheck className="w-4 h-4 text-green-600" />
                                Pagamento sicuro crittografato SSL
                            </div>

                            <button
                                type="submit"
                                disabled={isProcessing}
                                className="lg:hidden w-full bg-primary text-white font-bold py-4 rounded-xl mt-6 hover:bg-primary-hover disabled:opacity-70 transition"
                            >
                                {isProcessing ? "Elaborazione..." : `Paga €${total},00`}
                            </button>
                        </form>
                    </div>
                </div>

                {/* COLONNA DESTRA:*/}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-6 rounded-3xl shadow-lg border border-neutral-100">
                        <h3 className="font-heading font-bold text-secondary text-lg mb-4">Il tuo ordine</h3>
                        <div className="space-y-3 text-sm border-b border-neutral-100 pb-4 mb-4">

                            {/* MOSTRA IL SERVIZIO SCELTO */}
                            <div className="flex justify-between">
                                <span className="text-neutral-500">Servizio</span>
                                <span className="font-bold text-primary text-right w-1/2">{serviceName}</span>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-neutral-500">Data</span>
                                <span className="font-medium">
                     {dateParam ? new Date(dateParam).toLocaleDateString('it-IT') : '-'}
                   </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-neutral-500">Ora</span>
                                <span className="font-medium">{timeParam || '-'}</span>
                            </div>

                            {/* MOSTRA IL PREZZO CORRETTO */}
                            <div className="flex justify-between">
                                <span className="text-neutral-500">Prezzo</span>
                                <span className="font-medium">€{basePrice},00</span>
                            </div>

                            {discount > 0 && (
                                <div className="flex justify-between text-green-600">
                                    <span>Sconto Gift Card</span>
                                    <span>-€{discount},00</span>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-between items-center text-xl font-bold text-secondary mb-6">
                            <span>Totale</span>
                            <span>€{total},00</span>
                        </div>

                        <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 mb-6">
                            <div className="flex items-center gap-2 mb-2 text-sm font-medium text-secondary">
                                <Gift className="w-4 h-4 text-primary" />
                                Hai una Gift Card?
                            </div>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Codice"
                                    value={giftCode}
                                    onChange={(e) => setGiftCode(e.target.value)}
                                    className="w-full p-2 text-sm rounded-lg border border-neutral-200 uppercase outline-none"
                                />
                                <button onClick={handleApplyGift} type="button" className="bg-neutral-800 text-white px-3 py-2 rounded-lg text-sm hover:bg-black transition">Applica</button>
                            </div>
                        </div>

                        <button
                            onClick={handlePayment}
                            disabled={isProcessing}
                            className="hidden lg:flex w-full bg-primary text-white font-bold py-4 rounded-xl hover:bg-primary-hover disabled:opacity-70 transition shadow-lg items-center justify-center"
                        >
                            {isProcessing ? <Loader2 className="animate-spin" /> : "Conferma e Paga"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Pagina Principale che avvolge il form in Suspense (necessario per useSearchParams in Next.js)
export default function CheckoutPage() {
    return (
        <div className="min-h-screen bg-neutral-50 py-12 px-4">
            <Suspense fallback={<div className="text-center p-10">Caricamento...</div>}>
                <CheckoutForm />
            </Suspense>
        </div>
    );
}