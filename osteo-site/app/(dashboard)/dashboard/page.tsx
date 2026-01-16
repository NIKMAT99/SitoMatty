"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Clock, MapPin, Download, CalendarDays, Loader2, User } from "lucide-react";
import Link from "next/link";
import { format, isFuture, parseISO, parse, addMinutes } from "date-fns";
import { it } from "date-fns/locale";

type Booking = {
    id: number;
    date: string;
    time: string;
    duration: number; // Ora leggiamo anche la durata
    service: string;
    status: string;
    price?: string; // Opzionale se lo hai salvato
};

export default function DashboardPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState("Paziente");

    useEffect(() => {
        async function fetchData() {
            // 1. Recupera utente
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                setLoading(false);
                return;
            }

            // Imposta nome (dalla mail o metadata)
            setUserName(user.email?.split('@')[0] || "Paziente");

            // 2. Scarica prenotazioni dell'utente
            const { data, error } = await supabase
                .from('bookings')
                .select('*')
                .eq('user_email', user.email)
                .order('date', { ascending: true });

            if (error) {
                console.error("Errore caricamento:", error);
            } else {
                setBookings(data || []);
            }
            setLoading(false);
        }

        fetchData();
    }, []);

    // Funzione helper per calcolare orario fine (es. 10:00 + 60min = 11:00)
    const getTimeRange = (startTime: string, duration: number) => {
        try {
            // Data fittizia per calcolare l'orario
            const start = parse(startTime, "HH:mm", new Date());
            const end = addMinutes(start, duration);
            return `${format(start, "HH:mm")} - ${format(end, "HH:mm")}`;
        } catch (e) {
            return startTime;
        }
    };

    const now = new Date();

    // Trova la prossima visita futura
    const nextBooking = bookings.find(b => {
        const bookingDate = parseISO(b.date);
        // È futura se la data è dopo oggi OPPURE è oggi ma l'orario non è ancora passato
        // Per semplicità qui controlliamo solo la data o usiamo isFuture di date-fns
        return isFuture(bookingDate) && b.status !== 'cancellato';
    });

    const historyBookings = bookings.filter(b => b.id !== nextBooking?.id);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-stone-50">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-stone-50 p-4 md:p-8">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-neutral-100">
                    <div>
                        <h1 className="text-3xl font-heading font-bold text-secondary capitalize">Ciao, {userName} 👋</h1>
                        <p className="text-neutral-600 mt-1">
                            Benvenuto nella tua area personale.
                        </p>
                    </div>
                    <Link href="/booking" className="bg-[#546E5F] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#435c4d] transition shadow-lg hover:-translate-y-0.5">
                        Nuova Prenotazione
                    </Link>
                </div>

                {/* Card Prossima Visita */}
                {nextBooking ? (
                    <div className="bg-white rounded-3xl p-8 shadow-md border border-neutral-200 overflow-hidden relative">
                        <div className="absolute top-0 right-0 bg-[#546E5F] text-white text-xs font-bold px-4 py-2 rounded-bl-2xl uppercase tracking-wider">
                            IN PROGRAMMA
                        </div>

                        <h2 className="text-sm font-bold text-neutral-400 uppercase tracking-widest mb-6">La tua prossima visita</h2>

                        <div className="flex flex-col md:flex-row gap-8 md:items-center">
                            {/* Box Data */}
                            <div className="bg-[#F8F5F0] p-6 rounded-2xl text-center min-w-[120px] border border-[#EAE5D9]">
                <span className="block text-4xl font-heading font-bold text-[#546E5F]">
                  {format(parseISO(nextBooking.date), "d")}
                </span>
                                <span className="text-sm font-bold text-neutral-500 uppercase">
                  {format(parseISO(nextBooking.date), "MMMM", { locale: it })}
                </span>
                            </div>

                            <div className="space-y-3 flex-1">
                                <h3 className="text-2xl font-heading font-bold text-secondary">{nextBooking.service}</h3>

                                <div className="flex flex-wrap gap-6 text-sm text-neutral-600">
                                    <div className="flex items-center gap-2 bg-neutral-50 px-3 py-1.5 rounded-lg border border-neutral-100">
                                        <Clock className="w-4 h-4 text-[#546E5F]" />
                                        <span className="font-medium">
                      {getTimeRange(nextBooking.time, nextBooking.duration || 60)}
                    </span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-neutral-50 px-3 py-1.5 rounded-lg border border-neutral-100">
                                        <MapPin className="w-4 h-4 text-[#546E5F]" />
                                        <span>Studio Medico (Via Roma 123)</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button className="text-neutral-400 hover:text-red-500 text-sm font-medium transition px-4 py-2 hover:bg-red-50 rounded-lg">
                                    Disdici
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white p-12 rounded-3xl border border-dashed border-neutral-300 text-center">
                        <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CalendarDays className="w-8 h-8 text-neutral-400" />
                        </div>
                        <h3 className="text-xl font-heading font-medium text-neutral-900">Nessuna visita in programma</h3>
                        <p className="text-neutral-500 mt-2 max-w-sm mx-auto">
                            Non hai appuntamenti futuri. Prenditi cura di te prenotando un trattamento oggi stesso.
                        </p>
                    </div>
                )}

                {/* Storico Visite */}
                <div>
                    <h2 className="text-xl font-heading font-bold text-secondary mb-6 ml-2">Storico Appuntamenti</h2>
                    <div className="bg-white rounded-3xl shadow-sm border border-neutral-200 overflow-hidden">
                        {historyBookings.length > 0 ? (
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#F8F5F0] text-neutral-500 border-b border-neutral-100">
                                <tr>
                                    <th className="p-5 font-bold tracking-wide">Data</th>
                                    <th className="p-5 font-bold tracking-wide">Trattamento</th>
                                    <th className="p-5 font-bold tracking-wide hidden sm:table-cell">Orario</th>
                                    <th className="p-5 font-bold tracking-wide text-right">Ricevuta</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-100">
                                {historyBookings.map((booking) => (
                                    <tr key={booking.id} className="hover:bg-neutral-50/80 transition">
                                        <td className="p-5 text-secondary font-medium capitalize">
                                            {format(parseISO(booking.date), "d MMM yyyy", { locale: it })}
                                        </td>
                                        <td className="p-5 text-neutral-600 font-medium">{booking.service}</td>
                                        <td className="p-5 text-neutral-500 hidden sm:table-cell">
                                            {getTimeRange(booking.time, booking.duration || 60)}
                                        </td>
                                        <td className="p-5 text-right">
                                            <button className="inline-flex items-center gap-2 text-[#546E5F] hover:text-[#3d5244] font-bold text-xs border border-[#546E5F]/20 px-3 py-1.5 rounded-lg hover:bg-[#546E5F]/5 transition">
                                                <Download className="w-3 h-3" />
                                                Scarica
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="p-10 text-center text-neutral-500">
                                Non ci sono visite passate da mostrare.
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}