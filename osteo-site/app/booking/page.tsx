"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { format, addMinutes, parse, isBefore, startOfDay } from "date-fns";
import { it } from "date-fns/locale";
import { Calendar } from "@/components/ui/Calendar";
import { Clock, FileText, Check, AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

// --- FUNZIONE GENERATRICE ORARI (15 min) ---
// Questa funzione crea la lista dinamica: 09:00, 09:15, 09:30... fino alle 19:00
function generateTimeSlots() {
    const slots = [];
    let currentTime = parse("09:00", "HH:mm", new Date());
    const endTime = parse("19:00", "HH:mm", new Date());

    // Continua finché non arriviamo all'orario di chiusura
    while (isBefore(currentTime, endTime)) {
        slots.push(format(currentTime, "HH:mm"));
        currentTime = addMinutes(currentTime, 15);
    }
    return slots;
}

// Creiamo la lista una volta sola
const allTimeSlots = generateTimeSlots();

function BookingContent() {
    const searchParams = useSearchParams();
    const serviceName = searchParams.get("service") || "Trattamento Generale";
    const servicePrice = searchParams.get("price") || "70";

    // Durata servizio + 15 min pausa
    const serviceDuration = parseInt(searchParams.get("duration") || "60");
    const bufferTime = 15;
    const totalDurationNeeded = serviceDuration + bufferTime;

    const [date, setDate] = useState<Date | undefined>(new Date());
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    // Qui salviamo gli intervalli occupati (Start -> End)
    const [busyIntervals, setBusyIntervals] = useState<{start: Date, end: Date}[]>([]);
    const [isLoadingSlots, setIsLoadingSlots] = useState(false);

    // 1. Scarica prenotazioni e calcola occupazione
    useEffect(() => {
        async function fetchBusySlots() {
            if (!date) return;

            setIsLoadingSlots(true);
            setBusyIntervals([]);
            setSelectedTime(null);

            const dateStr = format(date, "yyyy-MM-dd");

            const { data, error } = await supabase
                .from('bookings')
                .select('time, duration')
                .eq('date', dateStr)
                .neq('status', 'cancellato');

            if (!error && data) {
                const intervals = data.map(booking => {
                    const duration = booking.duration || 60;
                    const startTime = parse(`${dateStr} ${booking.time}`, "yyyy-MM-dd HH:mm", new Date());
                    const endTime = addMinutes(startTime, duration + bufferTime);
                    return { start: startTime, end: endTime };
                });
                setBusyIntervals(intervals);
            }
            setIsLoadingSlots(false);
        }

        fetchBusySlots();
    }, [date]);

    // 2. Controlla se uno slot specifico è libero
    const isSlotAvailable = (timeStr: string) => {
        if (!date) return false;

        const dateStr = format(date, "yyyy-MM-dd");
        const potentialStart = parse(`${dateStr} ${timeStr}`, "yyyy-MM-dd HH:mm", new Date());
        const potentialEnd = addMinutes(potentialStart, totalDurationNeeded);

        for (const interval of busyIntervals) {
            // Logica sovrapposizione: (StartA < EndB) e (EndA > StartB)
            if (potentialStart < interval.end && potentialEnd > interval.start) {
                return false; // Occupato
            }
        }
        return true; // Libero
    };

    const dateStrForUrl = date ? format(date, "yyyy-MM-dd") : "";

    return (
        <div className="max-w-6xl mx-auto">
            <div className="mb-8">
                <Link href="/#servizi" className="inline-flex items-center text-sm text-neutral-500 hover:text-secondary mb-4 transition">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Cambia Servizio
                </Link>
                <h1 className="font-heading text-3xl font-bold text-secondary">
                    Prenota: <span className="text-primary">{serviceName}</span>
                </h1>
                <p className="text-neutral-600">
                    Durata trattamento: <strong>{serviceDuration} min</strong> (+15 min pausa tecnica)
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* COLONNA SINISTRA */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Selezione Data */}
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-neutral-200">
                        <h2 className="text-lg font-heading font-bold text-secondary mb-4 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-primary" />
                            1. Scegli una Data
                        </h2>
                        <div className="flex justify-center bg-stone-50 rounded-2xl p-4">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={setDate}
                                disabled={(date) => date < startOfDay(new Date())}
                                className="rounded-md border bg-white"
                            />
                        </div>
                    </div>

                    {/* Selezione Orario (SCROLLABLE e FITTO) */}
                    <div className={`bg-white p-6 rounded-3xl shadow-sm border border-neutral-200 transition-all ${!date ? 'opacity-50 pointer-events-none' : ''}`}>
                        <h2 className="text-lg font-heading font-bold text-secondary mb-4 flex items-center gap-2">
                            2. Scegli un Orario di Inizio
                            {isLoadingSlots && <span className="text-xs text-primary animate-pulse ml-2">Calcolo disponibilità...</span>}
                        </h2>

                        {/* Griglia più fitta e con scroll per gestire tanti orari */}
                        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                            {allTimeSlots.map((time) => {
                                const available = isSlotAvailable(time);

                                return (
                                    <button
                                        key={time}
                                        disabled={!available}
                                        onClick={() => setSelectedTime(time)}
                                        className={`py-2 px-1 rounded-lg text-xs font-bold border transition-all text-center
                        ${!available
                                            ? "bg-neutral-100 text-neutral-300 border-neutral-100 cursor-not-allowed decoration-slice line-through"
                                            : selectedTime === time
                                                ? "bg-primary text-white border-primary shadow-md transform scale-105"
                                                : "bg-white text-neutral-600 border-neutral-200 hover:border-primary hover:text-primary"
                                        }
                      `}
                                    >
                                        {time}
                                    </button>
                                );
                            })}
                        </div>
                        <div className="mt-4 text-xs text-neutral-500 bg-stone-50 p-3 rounded-xl border border-stone-100">
                            * Il sistema mostra solo gli orari in cui c'è spazio sufficiente per l'intero trattamento ({serviceDuration} min).
                        </div>
                    </div>

                    {/* Note */}
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-neutral-200">
                        <h2 className="text-lg font-heading font-bold text-secondary mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-primary" />
                            3. Note (Opzionale)
                        </h2>
                        <div className="space-y-4">
                <textarea
                    className="w-full rounded-xl border border-neutral-200 p-3 text-sm focus:border-primary focus:ring-primary outline-none min-h-[100px] bg-stone-50"
                    placeholder="Hai dolori specifici? Scrivilo qui..."
                ></textarea>
                        </div>
                    </div>
                </div>

                {/* COLONNA DESTRA: Riepilogo */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24 bg-white p-6 rounded-3xl shadow-lg border border-neutral-100">
                        <h3 className="text-xl font-heading font-bold text-secondary mb-6">Riepilogo</h3>

                        <div className="space-y-4 mb-8 border-b border-neutral-100 pb-8">
                            <div className="flex justify-between items-center">
                                <span className="text-neutral-500 text-sm">Servizio</span>
                                <span className="font-bold text-primary text-right w-1/2">{serviceName}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-neutral-500 text-sm">Durata</span>
                                <span className="font-medium text-neutral-900">{serviceDuration} min</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-neutral-500 text-sm">Prezzo</span>
                                <span className="font-medium text-neutral-900">€{servicePrice},00</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-neutral-500 text-sm">Data</span>
                                <span className="font-medium text-neutral-900">
                    {date ? format(date, "d MMM", { locale: it }) : "-"}
                  </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-neutral-500 text-sm">Orario</span>
                                <span className="font-medium text-neutral-900">
                    {selectedTime || "-"}
                  </span>
                            </div>
                        </div>

                        {(!date || !selectedTime) ? (
                            <div className="flex items-center p-3 text-sm text-amber-700 bg-amber-50 rounded-xl mb-4">
                                <AlertCircle className="w-4 h-4 mr-2" />
                                Seleziona orario.
                            </div>
                        ) : (
                            <div className="flex items-center p-3 text-sm text-green-700 bg-green-50 rounded-xl mb-4">
                                <Check className="w-4 h-4 mr-2" />
                                Slot disponibile!
                            </div>
                        )}

                        <Link
                            href={selectedTime && date
                                ? `/booking/checkout?date=${dateStrForUrl}&time=${selectedTime}&service=${encodeURIComponent(serviceName)}&price=${servicePrice}&duration=${serviceDuration}`
                                : "#"
                            }
                            className={`w-full flex items-center justify-center rounded-full py-4 font-bold text-white transition-all
                  ${selectedTime
                                ? "bg-primary hover:bg-primary-hover shadow-lg hover:-translate-y-1"
                                : "bg-neutral-300 cursor-not-allowed"}
                `}
                        >
                            Vai al Pagamento
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Export predefinito con Suspense per evitare errori di build
export default function BookingPage() {
    return (
        <div className="min-h-screen bg-stone-50 py-12 px-4 sm:px-6 lg:px-8">
            <Suspense fallback={<div>Caricamento...</div>}>
                <BookingContent />
            </Suspense>
        </div>
    );
}