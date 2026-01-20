"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { format, parse } from "date-fns";
import { it } from "date-fns/locale";
import { ArrowLeft, Calendar, Clock, Send, User, Paperclip, FileText, Loader2, MapPin, Home } from "lucide-react";
import Link from "next/link";

function CheckoutContent() {
    const [privacyAccepted, setPrivacyAccepted] = useState(false);
    const searchParams = useSearchParams();

    // Dati URL
    const dateParam = searchParams.get("date");
    const timeParam = searchParams.get("time");
    const serviceName = searchParams.get("service");
    const price = searchParams.get("price");
    const duration = searchParams.get("duration");

    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [checkingAuth, setCheckingAuth] = useState(true);

    // STATO PER IL FORM
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        address: "", // NUOVO CAMPO
        notes: ""
    });

    const [file, setFile] = useState<File | null>(null);

    useEffect(() => {
        async function getUser() {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                setFormData(prev => ({
                    ...prev,
                    name: user.user_metadata?.full_name || user.email?.split('@')[0] || ""
                }));
            }
            setCheckingAuth(false);
        }
        getUser();
    }, []);

    const handleConfirm = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg("");

        // --- VALIDAZIONE ---
        if (!privacyAccepted) {
            setErrorMsg("Devi accettare la Privacy Policy per inviare dati sanitari.");
            setLoading(false);
            return;
        }
        if (!formData.phone || formData.phone.trim().length < 5) {
            setErrorMsg("Il numero di telefono è obbligatorio.");
            setLoading(false); return;
        }
        if (!formData.address || formData.address.trim().length < 5) {
            setErrorMsg("L'indirizzo è obbligatorio.");
            setLoading(false); return;
        }

        if (!user) {
            setErrorMsg("Devi essere loggato per confermare.");
            setLoading(false); return;
        }

        // 1. CARICAMENTO FILE
        let uploadedFileUrl = null;
        if (file) {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
            const filePath = `${user.id}/${fileName}`;

            const { error: uploadError } = await supabase.storage.from('attachments').upload(filePath, file);
            if (uploadError) {
                console.error("Upload error:", uploadError);
                setErrorMsg("Errore nel caricamento del file.");
                setLoading(false); return;
            }
            const { data: { publicUrl } } = supabase.storage.from('attachments').getPublicUrl(filePath);
            uploadedFileUrl = publicUrl;
        }

        // 2. CONTROLLO DISPONIBILITÀ
        const { data: existing } = await supabase
            .from('bookings')
            .select('*')
            .eq('date', dateParam)
            .eq('time', timeParam)
            .neq('status', 'cancellato')
            .single();

        if (existing) {
            setErrorMsg("Orario non più disponibile.");
            setLoading(false); return;
        }

        // 3. SALVATAGGIO
        const { error } = await supabase.from('bookings').insert({
            date: dateParam,
            time: timeParam,
            duration: parseInt(duration || "60"),
            service: serviceName,
            price: price,
            user_email: user.email,
            user_name: formData.name,
            notes: formData.notes,
            phone: formData.phone,
            user_address: formData.address, // SALVIAMO L'INDIRIZZO
            attachment_url: uploadedFileUrl,
            status: 'pending'
        });

        if (error) {
            setErrorMsg("Errore nel salvataggio. Riprova.");
            setLoading(false);
        } else {
            setSuccess(true);
            setLoading(false);
        }
    };

    if (checkingAuth) return <div className="min-h-screen flex items-center justify-center bg-stone-50"><Loader2 className="w-8 h-8 animate-spin text-[#546E5F]" /></div>;

    if (success) {
        return (
            <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center space-y-6 animate-in zoom-in duration-300">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                        <Send className="w-10 h-10 text-green-600" />
                    </div>
                    <h1 className="text-2xl font-heading font-bold text-secondary">Richiesta Inviata!</h1>
                    <p className="text-neutral-600">Grazie {formData.name}, abbiamo ricevuto i tuoi dati e il tuo indirizzo. Ti confermeremo l'appuntamento a breve.</p>
                    <div className="pt-4">
                        <Link href="/dashboard" className="block w-full bg-[#546E5F] text-white py-3 rounded-xl font-bold hover:bg-[#455a4e] transition">Vai alla Dashboard</Link>
                    </div>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4 text-center">
                <Link href="/login" className="bg-[#546E5F] text-white px-8 py-3 rounded-full font-bold shadow-lg">Accedi per continuare</Link>
            </div>
        );
    }

    const formattedDate = dateParam ? format(parse(dateParam, "yyyy-MM-dd", new Date()), "d MMMM yyyy", { locale: it }) : "";

    return (
        <div className="min-h-screen bg-stone-50 py-8 px-4 md:px-8">
            <div className="max-w-4xl mx-auto">
                <Link href="/booking" className="inline-flex items-center text-sm text-neutral-500 hover:text-secondary mb-6">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Torna al Calendario
                </Link>
                <h1 className="text-3xl font-heading font-bold text-secondary mb-8">Completa la richiesta</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* COLONNA SINISTRA: FORM DATI */}
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-neutral-200">
                            <h2 className="font-bold text-lg text-secondary mb-4 flex items-center gap-2">
                                <User className="w-5 h-5 text-[#546E5F]" /> I tuoi Dati
                            </h2>
                            <form onSubmit={handleConfirm} className="space-y-4">

                                {/* Nome */}
                                <div>
                                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1">Nome e Cognome</label>
                                    <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-stone-50 border border-neutral-200 rounded-xl p-3 outline-none focus:border-[#546E5F]" />
                                </div>

                                {/* Telefono */}
                                <div>
                                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1">Telefono (Obbligatorio)</label>
                                    <input type="tel" required value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full bg-stone-50 border border-neutral-200 rounded-xl p-3 outline-none focus:border-[#546E5F]" placeholder="Es: 333 1234567" />
                                </div>

                                {/* Indirizzo */}
                                <div>
                                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1">Indirizzo di residenza (Obbligatorio)</label>
                                    <input type="text" required value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full bg-stone-50 border border-neutral-200 rounded-xl p-3 outline-none focus:border-[#546E5F]" placeholder="Via Roma 10, Milano" />
                                </div>

                                {/* Note */}
                                <div>
                                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1">Descrizione Problema (Opzionale)</label>
                                    <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} className="w-full bg-stone-50 border border-neutral-200 rounded-xl p-3 h-24 resize-none outline-none focus:border-[#546E5F]" placeholder="Descrivi qui il motivo della visita..." ></textarea>
                                </div>

                                {/* Upload */}
                                <div>
                                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1">Allega Referto (Opzionale)</label>
                                    <div className="relative border border-dashed border-neutral-300 bg-stone-50 rounded-xl p-4 hover:bg-stone-100 transition cursor-pointer">
                                        <input type="file" accept="image/*,application/pdf" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                                        <div className="flex flex-col items-center justify-center text-neutral-500 gap-2">
                                            {file ? <><FileText className="w-6 h-6 text-[#546E5F]" /><span className="text-sm font-medium text-[#546E5F]">{file.name}</span></> : <><Paperclip className="w-6 h-6" /><span className="text-xs">Carica PDF o Foto</span></>}
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* COLONNA DESTRA: RIEPILOGO (Senza input note) */}
                    <div className="space-y-6">
                        <div className="bg-white p-8 rounded-3xl shadow-lg border border-[#EAE5D9] relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-2 bg-[#546E5F]"></div>
                            <h3 className="text-xl font-heading font-bold text-secondary mb-6">Riepilogo</h3>
                            <div className="space-y-6">
                                <div><span className="text-xs text-neutral-400 font-bold uppercase">Trattamento</span><p className="text-lg font-bold text-[#546E5F]">{serviceName}</p></div>
                                <div className="flex gap-6">
                                    <div><span className="text-xs text-neutral-400 font-bold uppercase">Data</span><div className="flex items-center gap-2 font-medium capitalize"><Calendar className="w-4 h-4 text-[#546E5F]" />{formattedDate}</div></div>
                                    <div><span className="text-xs text-neutral-400 font-bold uppercase">Ora</span><div className="flex items-center gap-2 font-medium"><Clock className="w-4 h-4 text-[#546E5F]" />{timeParam}</div></div>
                                </div>
                                <div className="pt-6 border-t border-dashed border-neutral-200 flex justify-between items-center"><span className="text-sm text-neutral-500">In studio</span><span className="text-2xl font-bold text-secondary">€{price}</span></div>
                            </div>

                            <div className="mt-8">
                                {errorMsg && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{errorMsg}</div>}
                                <div className="flex items-start gap-3 py-4">
                                    <input
                                        type="checkbox"
                                        id="privacy"
                                        checked={privacyAccepted}
                                        onChange={(e) => setPrivacyAccepted(e.target.checked)}
                                        className="mt-1 w-4 h-4 text-[#546E5F] rounded border-gray-300 focus:ring-[#546E5F]"
                                    />
                                    <label htmlFor="privacy" className="text-xs text-neutral-500">
                                        Dichiaro di aver letto la <Link href="/privacy-policy" target="_blank" className="underline text-[#546E5F]">Privacy Policy</Link> e acconsento al trattamento dei miei dati personali e sanitari (art. 9 GDPR) per la gestione della prenotazione.
                                    </label>
                                </div>
                                <button onClick={handleConfirm} disabled={loading} className="w-full bg-[#546E5F] text-white py-4 rounded-xl font-bold shadow-lg hover:bg-[#435c4d] hover:-translate-y-1 transition-all disabled:opacity-70 flex items-center justify-center gap-2">
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Conferma e Invia <Send className="w-5 h-5" /></>}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function CheckoutPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>}>
            <CheckoutContent />
        </Suspense>
    );
}