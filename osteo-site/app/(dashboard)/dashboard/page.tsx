"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation"; // Serve per il redirect dopo il logout
import { Clock, MapPin, CalendarDays, Loader2, AlertCircle, CheckCircle2, XCircle, Phone, User, Calendar, LogOut } from "lucide-react";
import Link from "next/link";
import { format, isFuture, parseISO, addMinutes, isToday } from "date-fns";
import { it } from "date-fns/locale";

// ⚠️ INSERISCI QUI LA TUA EMAIL OSTEOPATA
const ADMIN_EMAIL = "mattiaborsani@gmail.com";

type Booking = {
    id: number;
    date: string;
    time: string;
    duration: number;
    service: string;
    status: string; // 'pending' | 'confermato' | 'cancellato'
    user_name: string;
    user_email: string;
    phone?: string;
    price?: string;
    notes?: string;
};

export default function DashboardPage() {
    const router = useRouter();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState("Paziente");
    const [isAdmin, setIsAdmin] = useState(false);

    // --- FUNZIONE DI LOGOUT ---
    const handleLogout = async () => {
        await supabase.auth.signOut(); // Disconnette da Supabase
        router.push("/");              // Porta alla Home
        router.refresh();              // Aggiorna la pagina per resettare la Navbar
    };

    // Caricamento Dati
    useEffect(() => {
        async function fetchData() {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push("/login"); // Se non è loggato, via al login
                return;
            }

            setUserName(user.user_metadata?.full_name || user.email?.split('@')[0] || "Utente");

            // Controllo Admin
            const userIsAdmin = user.email === ADMIN_EMAIL;
            setIsAdmin(userIsAdmin);

            let query = supabase
                .from('bookings')
                .select('*')
                .order('date', { ascending: true })
                .order('time', { ascending: true });

            // Se NON è admin, filtra solo i suoi appuntamenti
            if (!userIsAdmin) {
                query = query.eq('user_email', user.email);
            }

            const { data, error } = await query;
            if (!error) setBookings(data || []);
            setLoading(false);
        }

        fetchData();
    }, [router]);

    const handleStatusUpdate = async (id: number, newStatus: string) => {
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
        await supabase.from('bookings').update({ status: newStatus }).eq('id', id);
    };

    const getTimeRange = (startTime: string, duration: number) => {
        try {
            const start = parseISO(`2000-01-01T${startTime}`);
            const end = addMinutes(start, duration);
            return `${format(start, "HH:mm")} - ${format(end, "HH:mm")}`;
        } catch (e) { return startTime; }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-stone-50"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

    // =========================================================
    // VISTA ADMIN (OSTEOPATA)
    // =========================================================
    if (isAdmin) {
        const pendingBookings = bookings.filter(b => b.status === 'pending' && isFuture(parseISO(b.date)));
        const confirmedBookings = bookings.filter(b => b.status === 'confermato' && isFuture(parseISO(b.date)));

        return (
            <div className="min-h-screen bg-[#F0F4F8] p-4 md:p-8">
                <div className="max-w-6xl mx-auto space-y-8">

                    {/* HEADER ADMIN */}
                    <header className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-3xl shadow-sm gap-4">
                        <div>
                            <h1 className="text-2xl font-heading font-bold text-slate-800">Dashboard Osteopata 👨‍⚕️</h1>
                            <p className="text-slate-500">Pannello di controllo appuntamenti.</p>
                        </div>

                        <div className="flex items-center gap-3">
                <span className="bg-slate-100 px-3 py-1 rounded-full text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Admin Mode
                </span>
                            {/* TASTO LOGOUT ADMIN */}
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-full font-bold hover:bg-red-100 transition"
                            >
                                <LogOut className="w-4 h-4" /> Esci
                            </button>
                        </div>
                    </header>

                    {/* RICHIESTE IN ATTESA */}
                    {pendingBookings.length > 0 && (
                        <section>
                            <h2 className="text-xl font-bold text-amber-600 mb-4 flex items-center gap-2">
                                <AlertCircle className="w-6 h-6" />
                                Richieste ({pendingBookings.length})
                            </h2>
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {pendingBookings.map(booking => (
                                    <div key={booking.id} className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-amber-500">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="font-bold text-lg text-slate-800">{booking.user_name}</h3>
                                                <p className="text-sm text-slate-500">{booking.service}</p>
                                            </div>
                                            <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded">PENDING</span>
                                        </div>

                                        <div className="space-y-2 text-sm text-slate-600 mb-6">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-slate-400" />
                                                <span className="font-medium text-slate-900 capitalize">
                          {format(parseISO(booking.date), "EEEE d MMMM", { locale: it })}
                        </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-4 h-4 text-slate-400" />
                                                <span>{getTimeRange(booking.time, booking.duration)}</span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                onClick={() => handleStatusUpdate(booking.id, 'cancellato')}
                                                className="flex items-center justify-center gap-2 py-2 rounded-xl text-red-600 font-bold bg-red-50 hover:bg-red-100 transition"
                                            >
                                                <XCircle className="w-5 h-5" /> Rifiuta
                                            </button>
                                            <button
                                                onClick={() => handleStatusUpdate(booking.id, 'confermato')}
                                                className="flex items-center justify-center gap-2 py-2 rounded-xl text-white font-bold bg-[#546E5F] hover:bg-[#435c4d] transition shadow-lg hover:-translate-y-1"
                                            >
                                                <CheckCircle2 className="w-5 h-5" /> Accetta
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* AGENDA COMPLETA */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-700 mb-4 flex items-center gap-2">
                            <CalendarDays className="w-6 h-6" />
                            Prossimi Appuntamenti
                        </h2>
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                            {confirmedBookings.length > 0 ? (
                                <div className="divide-y divide-slate-100">
                                    {confirmedBookings.map(booking => (
                                        <div key={booking.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition">
                                            <div className="flex items-center gap-4 min-w-[200px]">
                                                <div className={`text-center p-3 rounded-xl border ${isToday(parseISO(booking.date)) ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                                                    <span className="block text-xl font-bold text-slate-700">{format(parseISO(booking.date), "d")}</span>
                                                    <span className="text-xs uppercase font-bold text-slate-400">{format(parseISO(booking.date), "MMM", { locale: it })}</span>
                                                </div>
                                                <div>
                                                    <span className="block font-bold text-slate-700">{booking.time}</span>
                                                    <span className="text-xs text-slate-500">{booking.duration} min</span>
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-slate-800 flex items-center gap-2">
                                                    {booking.user_name}
                                                    {booking.phone && (
                                                        <a href={`tel:${booking.phone}`} className="text-slate-400 hover:text-green-600">
                                                            <Phone className="w-4 h-4" />
                                                        </a>
                                                    )}
                                                </h4>
                                                <p className="text-sm text-slate-500">{booking.service}</p>
                                            </div>
                                            <button
                                                onClick={() => { if(confirm("Cancellare appuntamento?")) handleStatusUpdate(booking.id, 'cancellato'); }}
                                                className="text-xs font-bold text-slate-400 hover:text-red-600 underline"
                                            >
                                                Cancella
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-10 text-center text-slate-400">Nessun appuntamento futuro.</div>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        );
    }

    // =========================================================
    // VISTA PAZIENTE (STANDARD)
    // =========================================================
    const nextBooking = bookings.find(b => {
        const bookingDate = parseISO(b.date);
        return isFuture(bookingDate) && b.status !== 'cancellato';
    });

    const historyBookings = bookings.filter(b => b.id !== nextBooking?.id);

    return (
        <div className="min-h-screen bg-stone-50 p-4 md:p-8">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* HEADER PAZIENTE */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-neutral-100">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-heading font-bold text-secondary capitalize">Ciao, {userName} 👋</h1>
                        <div className="flex items-center gap-3 mt-1 text-neutral-500 text-sm">
                            <span>Area Personale</span>
                            <span className="w-1 h-1 bg-neutral-300 rounded-full"></span>
                            {/* TASTO LOGOUT PAZIENTE */}
                            <button
                                onClick={handleLogout}
                                className="text-red-500 font-bold hover:underline flex items-center gap-1"
                            >
                                Esci <LogOut className="w-3 h-3" />
                            </button>
                        </div>
                    </div>
                    <Link href="/#servizi" className="w-full md:w-auto text-center bg-[#546E5F] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#435c4d] transition shadow-lg hover:-translate-y-0.5">
                        Nuova Prenotazione
                    </Link>
                </div>

                {/* PROSSIMA VISITA */}
                {nextBooking ? (
                    <div className="bg-white rounded-3xl p-6 md:p-8 shadow-md border border-neutral-200 overflow-hidden relative">
                        <div className={`absolute top-0 right-0 text-white text-xs font-bold px-4 py-2 rounded-bl-2xl uppercase tracking-wider
              ${nextBooking.status === 'pending' ? 'bg-amber-500' : 'bg-[#546E5F]'}`}>
                            {nextBooking.status === 'pending' ? 'IN ATTESA' : 'CONFERMATO'}
                        </div>

                        <h2 className="text-sm font-bold text-neutral-400 uppercase tracking-widest mb-6 pt-2">La tua prossima visita</h2>

                        <div className="flex flex-col md:flex-row gap-6 md:items-center">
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
                                <div className="flex flex-wrap gap-4 text-sm text-neutral-600">
                                    <div className="flex items-center gap-2 bg-neutral-50 px-3 py-1.5 rounded-lg border border-neutral-100">
                                        <Clock className="w-4 h-4 text-[#546E5F]" />
                                        <span className="font-medium">{getTimeRange(nextBooking.time, nextBooking.duration || 60)}</span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-neutral-50 px-3 py-1.5 rounded-lg border border-neutral-100">
                                        <MapPin className="w-4 h-4 text-[#546E5F]" />
                                        <span>Studio Medico</span>
                                    </div>
                                </div>
                                {nextBooking.status === 'pending' && (
                                    <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100 flex items-start gap-2">
                                        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                        In attesa di conferma dall'osteopata.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white p-12 rounded-3xl border border-dashed border-neutral-300 text-center">
                        <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CalendarDays className="w-8 h-8 text-neutral-400" />
                        </div>
                        <h3 className="text-xl font-heading font-medium text-neutral-900">Nessuna visita in programma</h3>
                    </div>
                )}

                {/* STORICO */}
                <div>
                    <h2 className="text-xl font-heading font-bold text-secondary mb-6 ml-2">Storico</h2>
                    <div className="bg-white rounded-3xl shadow-sm border border-neutral-200 overflow-hidden">
                        {historyBookings.length > 0 ? (
                            <div className="divide-y divide-neutral-100">
                                {historyBookings.map((booking) => {
                                    let statusLabel = booking.status;
                                    let statusStyle = "bg-gray-100 text-gray-500";

                                    if (booking.status === 'pending') {
                                        statusLabel = "In Attesa";
                                        statusStyle = "bg-amber-100 text-amber-700 border border-amber-200";
                                    } else if (booking.status === 'confermato') {
                                        statusLabel = "Confermata";
                                        statusStyle = "bg-green-100 text-green-700 border border-green-200";
                                    } else if (booking.status === 'cancellato') {
                                        statusLabel = "Cancellata";
                                        statusStyle = "bg-red-100 text-red-700 border border-red-200";
                                    }

                                    return (
                                        <div key={booking.id} className="p-5 hover:bg-neutral-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                            <div>
                                                <p className="font-bold text-secondary capitalize">
                                                    {format(parseISO(booking.date), "d MMMM yyyy", { locale: it })}
                                                </p>
                                                <p className="text-sm text-neutral-600">{booking.service}</p>
                                            </div>
                                            <span className={`text-xs font-bold px-3 py-1 rounded-full w-fit ${statusStyle}`}>
                        {statusLabel}
                      </span>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="p-10 text-center text-neutral-500">Non ci sono visite passate.</div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}