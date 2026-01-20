"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import {
    Clock, Loader2, AlertCircle, CheckCircle2,
    XCircle, Phone, Calendar as CalIcon, LogOut, Paperclip,
    FileText, MapPin, Ban, Lock, Unlock, Eye, X, Mail, Trash2,
    ChevronLeft, ChevronRight, MessageSquare, Trophy,BarChart3, TrendingUp, Users, Euro, Activity
} from "lucide-react";
import Link from "next/link";
import {
    format, isFuture, parseISO, addMinutes, isSameDay,
    startOfWeek, endOfWeek, eachDayOfInterval, addWeeks, subWeeks, startOfMonth, endOfMonth, isWithinInterval
} from "date-fns";
import { it } from "date-fns/locale";

// ⚠️ TUA MAIL ADMIN
const ADMIN_EMAIL = "mattiaborsani@gmail.com";

// CONFIGURAZIONE ORARI
const START_HOUR = 8;
const END_HOUR = 20;
const PIXELS_PER_15_MIN = 20;

const TIME_SLOTS: { label: string; isHour: boolean }[] = [];
for (let h = START_HOUR; h < END_HOUR; h++) {
    for (let m = 0; m < 60; m += 15) {
        TIME_SLOTS.push({
            label: `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`,
            isHour: m === 0
        });
    }
}

type Booking = {
    id: number;
    date: string;
    time: string;
    duration: number;
    service: string;
    status: string;
    user_name: string;
    user_email: string;
    phone?: string;
    user_address?: string;
    price?: string;
    notes?: string;
    attachment_url?: string;
};

export default function DashboardPage() {
    const router = useRouter();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState("Paziente");
    const [isAdmin, setIsAdmin] = useState(false);

    // STATI VISTA ADMIN
    const [adminView, setAdminView] = useState<'list' | 'calendar' | 'stats'>('list');
    const [currentWeekStart, setCurrentWeekStart] = useState<Date>(startOfWeek(new Date(), { weekStartsOn: 1 }));
    const [selectedBookingDetails, setSelectedBookingDetails] = useState<Booking | null>(null);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/");
        router.refresh();
    };

    const fetchData = async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { router.push("/login"); return; }

        setUserName(user.user_metadata?.full_name || user.email?.split('@')[0] || "Utente");
        const userIsAdmin = user.email === ADMIN_EMAIL;
        setIsAdmin(userIsAdmin);

        let query = supabase.from('bookings').select('*').order('date', { ascending: true }).order('time', { ascending: true });
        if (!userIsAdmin) query = query.eq('user_email', user.email);

        const { data, error } = await query;
        if (!error) setBookings(data || []);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [router]);

    // --- AZIONI ---
    const handleStatusUpdate = async (id: number, newStatus: string) => {
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
        await supabase.from('bookings').update({ status: newStatus }).eq('id', id);
        if (selectedBookingDetails?.id === id) {
            if(newStatus === 'cancellato') setSelectedBookingDetails(null);
            else setSelectedBookingDetails(prev => prev ? {...prev, status: newStatus} : null);
        }
    };

    const handleDelete = async (id: number) => {
        await supabase.from('bookings').delete().eq('id', id);
        setBookings(prev => prev.filter(b => b.id !== id));
        if (selectedBookingDetails?.id === id) setSelectedBookingDetails(null);
    };

    // --- LOGICA BLOCCO ---
    const handleBlockSlot = async (date: Date, time: string) => {
        if (!confirm(`Vuoi bloccare l'orario ${time} del ${format(date, 'd MMM')}?`)) return;
        const dateStr = format(date, 'yyyy-MM-dd');
        const { data, error } = await supabase.from('bookings').insert({
            date: dateStr, time: time, duration: 60, service: "NON DISPONIBILE",
            status: "blocked", user_email: ADMIN_EMAIL, user_name: "Admin", notes: "Blocco manuale"
        }).select().single();
        if (!error && data) setBookings(prev => [...prev, data]);
    };

    const handleBlockWholeDay = async (date: Date) => {
        if (!confirm(`Sei sicuro di voler bloccare TUTTO il giorno ${format(date, 'd MMMM')}?`)) return;
        setLoading(true);
        const dateStr = format(date, 'yyyy-MM-dd');
        const promises = [];
        for (let h = START_HOUR; h < END_HOUR; h++) {
            const time = `${h.toString().padStart(2, '0')}:00`;
            const isOccupied = bookings.some(b => b.date === dateStr && b.time === time && b.status !== 'cancellato');
            if (!isOccupied) {
                promises.push(supabase.from('bookings').insert({
                    date: dateStr, time: time, duration: 60, service: "Chiusura",
                    status: "blocked", user_email: ADMIN_EMAIL, user_name: "Chiusura", notes: "Blocco giornata intera"
                }).select().single());
            }
        }
        const results = await Promise.all(promises);
        const newBlocks = results.filter(r => r && r.data).map(r => r!.data);
        setBookings(prev => [...prev, ...newBlocks]);
        setLoading(false);
    };

    const getVerticalPosition = (time: string) => {
        const [hours, minutes] = time.split(':').map(Number);
        return ((hours - START_HOUR) * 60 + minutes) / 15 * PIXELS_PER_15_MIN;
    };

    const getHeight = (duration: number) => (duration / 15) * PIXELS_PER_15_MIN;

    const getTimeRange = (startTime: string, duration: number) => {
        try {
            const start = parseISO(`2000-01-01T${startTime}`);
            const end = addMinutes(start, duration);
            return `${format(start, "HH:mm")} - ${format(end, "HH:mm")}`;
        } catch (e) { return startTime; }
    };
    const stats = useMemo(() => {
        const confirmed = bookings.filter(b => b.status === 'confermato');
        const now = new Date();
        const thisMonthBookings = confirmed.filter(b => isWithinInterval(parseISO(b.date), { start: startOfMonth(now), end: endOfMonth(now) }));

        // Calcolo Fatturato
        const totalRevenue = confirmed.reduce((acc, curr) => acc + (parseFloat(curr.price || "0") || 0), 0);

        // Calcolo Servizi Popolari
        const serviceCounts: Record<string, number> = {};
        confirmed.forEach(b => { serviceCounts[b.service] = (serviceCounts[b.service] || 0) + 1; });
        const topServices = Object.entries(serviceCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 4);

        // Calcolo Pazienti Unici
        const uniquePatients = new Set(confirmed.map(b => b.user_email)).size;

        return {
            totalBookings: confirmed.length,
            totalRevenue,
            thisMonthCount: thisMonthBookings.length,
            uniquePatients,
            topServices,
            recent: confirmed.slice(-5).reverse() // Ultimi 5 confermati
        };
    }, [bookings]);

    const weekDays = eachDayOfInterval({
        start: currentWeekStart,
        end: endOfWeek(currentWeekStart, { weekStartsOn: 1 })
    });

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-stone-50"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

    // =====================================================================================
    //  VISTA ADMIN
    // =====================================================================================
    if (isAdmin) {
        const pendingBookings = bookings.filter(b => b.status === 'pending' && isFuture(parseISO(b.date)));
        // Calcoli Statistici
        const totalBookings = bookings.filter(b => b.status === 'confermato').length;
        const totalRevenue = bookings
            .filter(b => b.status === 'confermato')
            .reduce((acc, curr) => acc + (Number(curr.price) || 0), 0);
        const uniquePatients = new Set(bookings.map(b => b.user_email)).size;
        const bookingsThisMonth = bookings.filter(b =>
            b.status === 'confermato' &&
            new Date(b.date).getMonth() === new Date().getMonth()
        ).length;

        return (
            <div className="min-h-screen bg-[#F0F4F8] p-4 md:p-8 relative">
                <div className="max-w-[1600px] mx-auto space-y-6">
                    <header className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-3xl shadow-sm gap-4">
                        <div><h1 className="text-2xl font-heading font-bold text-slate-800">Dashboard Osteopata 👨‍⚕️</h1></div>
                        <div className="flex items-center gap-3">
                            <div className="bg-slate-100 p-1.5 rounded-full flex text-sm font-bold shadow-inner">
                                <button onClick={() => setAdminView('list')} className={`px-4 py-2 rounded-full transition-all duration-300 flex items-center gap-2 ${adminView === 'list' ? 'bg-white shadow-md text-[#546E5F] scale-105' : 'text-slate-500 hover:text-slate-700'}`}>
                                    <AlertCircle className="w-4 h-4" /> Lista
                                </button>
                                <button onClick={() => setAdminView('calendar')} className={`px-4 py-2 rounded-full transition-all duration-300 flex items-center gap-2 ${adminView === 'calendar' ? 'bg-white shadow-md text-[#546E5F] scale-105' : 'text-slate-500 hover:text-slate-700'}`}>
                                    <CalIcon className="w-4 h-4" /> Agenda
                                </button>
                                <button onClick={() => setAdminView('stats')} className={`px-4 py-2 rounded-full transition-all duration-300 flex items-center gap-2 ${adminView === 'stats' ? 'bg-white shadow-md text-[#546E5F] scale-105' : 'text-slate-500 hover:text-slate-700'}`}>
                                    <BarChart3 className="w-4 h-4" /> Statistiche
                                </button>
                            </div>
                            <button onClick={handleLogout} className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-full font-bold hover:bg-red-100 ml-4"><LogOut className="w-4 h-4" /> Esci</button>
                        </div>
                    </header>

                    {adminView === 'list' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                            <section>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                                        <p className="text-xs font-bold text-slate-400 uppercase">Fatturato Totale</p>
                                        <p className="text-2xl font-bold text-[#546E5F]">€{totalRevenue}</p>
                                    </div>
                                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                                        <p className="text-xs font-bold text-slate-400 uppercase">Appuntamenti</p>
                                        <p className="text-2xl font-bold text-slate-700">{totalBookings}</p>
                                    </div>
                                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                                        <p className="text-xs font-bold text-slate-400 uppercase">Pazienti Unici</p>
                                        <p className="text-2xl font-bold text-slate-700">{uniquePatients}</p>
                                    </div>
                                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                                        <p className="text-xs font-bold text-slate-400 uppercase">Appuntamenti Questo Mese</p>
                                        <p className="text-2xl font-bold text-slate-700">{bookingsThisMonth}</p>
                                    </div>
                                </div>
                                <h2 className="text-xl font-bold text-slate-700 mb-4 flex items-center gap-2">{pendingBookings.length > 0 ? <AlertCircle className="w-6 h-6 text-amber-500" /> : <CheckCircle2 className="w-6 h-6 text-green-500" />} Richieste in attesa ({pendingBookings.length})</h2>
                                {pendingBookings.length === 0 ? <div className="bg-white p-8 rounded-3xl border border-dashed border-slate-200 text-center text-slate-400">Nessuna nuova richiesta.</div> : (
                                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {pendingBookings.map(booking => (
                                            <div key={booking.id} className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-amber-500 flex flex-col h-full">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div><h3 className="font-bold text-lg text-slate-800">{booking.user_name}</h3><p className="text-sm text-slate-500">{booking.service}</p></div>
                                                    <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded">PENDING</span>
                                                </div>
                                                <div className="space-y-3 text-sm text-slate-600 mb-6 flex-1">
                                                    <div className="flex items-center gap-2"><CalIcon className="w-4 h-4 text-slate-400" /><span className="font-medium capitalize">{format(parseISO(booking.date), "EEE d MMMM", { locale: it })}</span></div>
                                                    <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-slate-400" /><span>{getTimeRange(booking.time, booking.duration)}</span></div>
                                                    {booking.phone && <div className="flex items-center gap-2 pt-2 border-t border-slate-100 mt-2"><Phone className="w-4 h-4 text-green-600" /><a href={`tel:${booking.phone}`} className="font-bold hover:underline">{booking.phone}</a></div>}
                                                </div>
                                                <div className="grid grid-cols-2 gap-3 mt-auto">
                                                    <button onClick={() => handleStatusUpdate(booking.id, 'cancellato')} className="py-2 rounded-xl text-red-600 font-bold bg-red-50 hover:bg-red-100">Rifiuta</button>
                                                    <button onClick={() => handleStatusUpdate(booking.id, 'confermato')} className="py-2 rounded-xl text-white font-bold bg-[#546E5F] hover:bg-[#435c4d]">Accetta</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </div>
                    )}

                    {adminView === 'calendar' && (
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[800px] animate-in fade-in">
                            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                <div className="flex items-center gap-4">
                                    <button onClick={() => setCurrentWeekStart(subWeeks(currentWeekStart, 1))} className="p-2 hover:bg-white rounded-full border border-transparent hover:border-slate-200 transition"><ChevronLeft className="w-5 h-5 text-slate-600" /></button>
                                    <h2 className="text-xl font-bold text-slate-800 capitalize">{format(currentWeekStart, 'MMMM yyyy', { locale: it })}</h2>
                                    <button onClick={() => setCurrentWeekStart(addWeeks(currentWeekStart, 1))} className="p-2 hover:bg-white rounded-full border border-transparent hover:border-slate-200 transition"><ChevronRight className="w-5 h-5 text-slate-600" /></button>
                                </div>
                                <button onClick={() => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))} className="text-sm font-bold text-[#546E5F] hover:underline">Torna a Oggi</button>
                            </div>
                            <div className="flex flex-1 overflow-y-auto overflow-x-auto">
                                <div className="sticky left-0 z-20 bg-white border-r border-slate-100 w-16 flex-shrink-0">
                                    <div className="h-12 border-b border-slate-100 bg-slate-50"></div>
                                    <div className="relative" style={{ height: `${TIME_SLOTS.length * PIXELS_PER_15_MIN}px` }}>
                                        {TIME_SLOTS.map((slot, i) => (
                                            <div key={i} className="absolute right-2 text-[10px] text-slate-400 font-medium" style={{ top: `${i * PIXELS_PER_15_MIN - 6}px` }}>{slot.isHour ? <span className="text-slate-800 font-bold text-xs">{slot.label}</span> : slot.label.split(':')[1]}</div>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex min-w-[1000px] flex-1">
                                    {weekDays.map((day) => {
                                        const dateStr = format(day, 'yyyy-MM-dd');
                                        const isTodayDate = isSameDay(day, new Date());
                                        const dayBookings = bookings.filter(b => b.date === dateStr && b.status !== 'cancellato');
                                        return (
                                            <div key={dateStr} className={`flex-1 min-w-[140px] border-r border-slate-100 flex flex-col relative ${isTodayDate ? 'bg-slate-50/30' : ''}`}>
                                                <div className={`sticky top-0 z-10 h-12 border-b border-slate-100 flex justify-between items-center px-2 bg-white ${isTodayDate ? 'bg-[#546E5F]/5' : ''}`}>
                                                    <div className="text-center">
                                                        <div className="text-xs text-slate-500 uppercase font-bold">{format(day, 'EEE', { locale: it })}</div>
                                                        <div className={`text-lg font-bold leading-none ${isTodayDate ? 'text-[#546E5F]' : 'text-slate-800'}`}>{format(day, 'd')}</div>
                                                    </div>
                                                    <button onClick={() => handleBlockWholeDay(day)} className="p-1.5 hover:bg-red-50 text-slate-300 hover:text-red-500 rounded transition" title="Blocca intera giornata"><Ban className="w-4 h-4" /></button>
                                                </div>
                                                <div className="relative flex-1" style={{ height: `${TIME_SLOTS.length * PIXELS_PER_15_MIN}px` }}>
                                                    {TIME_SLOTS.map((slot, i) => (
                                                        <div key={i} className={`absolute w-full border-t ${slot.isHour ? 'border-slate-200' : 'border-slate-100 border-dashed'}`} style={{ top: `${i * PIXELS_PER_15_MIN}px` }}>
                                                            <div className="absolute inset-0 h-[20px] -top-[10px] z-0 hover:bg-red-50/50 cursor-pointer group opacity-0 hover:opacity-100 transition" onClick={() => handleBlockSlot(day, slot.label)} title={`Blocca ${slot.label}`}><Lock className="w-3 h-3 text-red-400 absolute right-1 top-1" /></div>
                                                        </div>
                                                    ))}
                                                    {dayBookings.map((booking) => {
                                                        const top = getVerticalPosition(booking.time);
                                                        const height = getHeight(booking.duration);
                                                        const isBlocked = booking.status === 'blocked';
                                                        return (
                                                            <div key={booking.id} onClick={(e) => { e.stopPropagation(); if(!isBlocked) setSelectedBookingDetails(booking); }} className={`absolute left-1 right-1 rounded-md border p-1 text-[10px] leading-tight overflow-hidden cursor-pointer hover:z-20 hover:scale-[1.02] transition shadow-sm ${isBlocked ? 'bg-red-100 border-red-200 text-red-800' : booking.status === 'pending' ? 'bg-amber-100 border-amber-300 text-amber-900' : 'bg-[#546E5F] border-[#3e5246] text-white'}`} style={{ top: `${top}px`, height: `${height}px` }}>
                                                                {isBlocked ? (<div className="flex justify-between h-full"><span className="writing-vertical font-bold opacity-50">BLOCCATO</span><button onClick={(e) => {e.stopPropagation(); handleDelete(booking.id)}} className="hover:bg-red-200 p-0.5 rounded"><Unlock className="w-3 h-3" /></button></div>) : (<><div className="font-bold truncate">{booking.user_name}</div><div className="opacity-80">{booking.time}</div></>)}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* === VISTA 3: STATISTICHE === */}
                    {adminView === 'stats' && (
                        <div className="animate-in fade-in zoom-in-95 duration-300 space-y-6">

                            {/* CARD KPI */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between group hover:border-[#546E5F]/30 transition">
                                    <div><p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fatturato Totale</p><p className="text-3xl font-heading font-bold text-[#546E5F] mt-1">€{stats.totalRevenue}</p></div>
                                    <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-[#546E5F] group-hover:scale-110 transition"><Euro className="w-6 h-6" /></div>
                                </div>
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between group hover:border-blue-200 transition">
                                    <div><p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Visite Totali</p><p className="text-3xl font-heading font-bold text-slate-700 mt-1">{stats.totalBookings}</p></div>
                                    <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-500 group-hover:scale-110 transition"><Activity className="w-6 h-6" /></div>
                                </div>
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between group hover:border-purple-200 transition">
                                    <div><p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pazienti Unici</p><p className="text-3xl font-heading font-bold text-slate-700 mt-1">{stats.uniquePatients}</p></div>
                                    <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-500 group-hover:scale-110 transition"><Users className="w-6 h-6" /></div>
                                </div>
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between group hover:border-amber-200 transition">
                                    <div><p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Questo Mese</p><p className="text-3xl font-heading font-bold text-slate-700 mt-1">{stats.thisMonthCount}</p></div>
                                    <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-500 group-hover:scale-110 transition"><TrendingUp className="w-6 h-6" /></div>
                                </div>
                            </div>

                            {/* DETTAGLI GRIGLIA */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                {/* TOP SERVIZI */}
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-2">
                                    <h3 className="text-lg font-bold text-slate-700 mb-6 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-[#546E5F]" /> Trattamenti più richiesti</h3>
                                    <div className="space-y-4">
                                        {stats.topServices.length > 0 ? stats.topServices.map(([service, count], index) => (
                                            <div key={service} className="relative">
                                                <div className="flex justify-between text-sm font-bold text-slate-700 mb-1 z-10 relative"><span>{index + 1}. {service}</span><span>{count} visite</span></div>
                                                <div className="w-full h-3 bg-slate-50 rounded-full overflow-hidden"><div className="h-full bg-[#546E5F] rounded-full opacity-80" style={{ width: `${(count / stats.topServices[0][1]) * 100}%` }}></div></div>
                                            </div>
                                        )) : <p className="text-slate-400 italic">Dati insufficienti.</p>}
                                    </div>
                                </div>

                                {/* ULTIMI APPUNTAMENTI */}
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                                    <h3 className="text-lg font-bold text-slate-700 mb-6 flex items-center gap-2"><Clock className="w-5 h-5 text-blue-500" /> Ultime Conferme</h3>
                                    <div className="space-y-4">
                                        {stats.recent.length > 0 ? stats.recent.map(booking => (
                                            <div key={booking.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-sm font-bold text-[#546E5F] shadow-sm border border-slate-100">{booking.user_name.charAt(0)}</div>
                                                <div className="overflow-hidden"><p className="font-bold text-slate-800 text-sm truncate">{booking.user_name}</p><p className="text-xs text-slate-500 truncate">{booking.service}</p></div>
                                            </div>
                                        )) : <p className="text-slate-400 italic">Nessun dato.</p>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {selectedBookingDetails && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden">
                            <div className="bg-[#546E5F] p-6 text-white flex justify-between items-start">
                                <div><h2 className="text-2xl font-bold font-heading">{selectedBookingDetails.user_name}</h2><p className="opacity-90">{selectedBookingDetails.service}</p></div>
                                <button onClick={() => setSelectedBookingDetails(null)} className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition"><X className="w-5 h-5" /></button>
                            </div>
                            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                                <div className="flex gap-4">
                                    <div className="flex-1 bg-slate-50 p-4 rounded-xl border border-slate-100"><span className="text-xs font-bold text-slate-400 uppercase">Data</span><div className="flex items-center gap-2 font-bold text-slate-700 mt-1 capitalize"><CalIcon className="w-4 h-4" /> {format(parseISO(selectedBookingDetails.date), "d MMM yyyy", { locale: it })}</div></div>
                                    <div className="flex-1 bg-slate-50 p-4 rounded-xl border border-slate-100"><span className="text-xs font-bold text-slate-400 uppercase">Orario</span><div className="flex items-center gap-2 font-bold text-slate-700 mt-1"><Clock className="w-4 h-4" /> {selectedBookingDetails.time} ({selectedBookingDetails.duration} min)</div></div>
                                </div>
                                <div className="space-y-4">
                                    <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2">Contatti</h3>
                                    <div className="flex items-center gap-3"><Phone className="w-4 h-4 text-green-600" />{selectedBookingDetails.phone ? <a href={`tel:${selectedBookingDetails.phone}`} className="font-medium text-slate-700 hover:text-green-600 underline">{selectedBookingDetails.phone}</a> : "N/A"}</div>
                                    <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-blue-600" /><a href={`mailto:${selectedBookingDetails.user_email}`} className="font-medium text-slate-700 hover:text-blue-600">{selectedBookingDetails.user_email}</a></div>
                                    <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-purple-600" /><span>{selectedBookingDetails.user_address || "N/A"}</span></div>
                                </div>
                                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100"><span className="text-xs font-bold text-amber-600 uppercase mb-2 block">Note</span><p className="text-sm text-slate-700 italic">{selectedBookingDetails.notes || "Nessuna nota."}</p></div>
                                {selectedBookingDetails.attachment_url && <a href={selectedBookingDetails.attachment_url} target="_blank" className="flex items-center justify-center gap-2 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-bold transition border border-slate-200"><Paperclip className="w-4 h-4" /> Scarica Allegato</a>}
                            </div>
                            <div className="p-6 bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-4">
                                <button onClick={() => { if(confirm("Cancellare definitivamente?")) handleDelete(selectedBookingDetails.id) }} className="flex items-center justify-center gap-2 py-3 rounded-xl text-red-600 font-bold bg-white border border-red-100 hover:bg-red-50"><Trash2 className="w-5 h-5" /> Cancella</button>
                                <button onClick={() => setSelectedBookingDetails(null)} className="py-3 rounded-xl text-slate-600 font-bold bg-white border border-slate-200 hover:bg-slate-100">Chiudi</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // =====================================================================================
    //  VISTA PAZIENTE AGGIORNATA
    // =====================================================================================

    // Dividiamo le prenotazioni in:
    // 1. Future (non cancellate) -> ordinate per data
    // 2. Passate (confermate) -> per lo storico e i progressi
    const futureBookings = bookings.filter(b => isFuture(parseISO(b.date)) && b.status !== 'cancellato');
    const pastConfirmedBookings = bookings.filter(b => !isFuture(parseISO(b.date)) && b.status === 'confermato');

    const nextBooking = futureBookings[0]; // La prima futura
    const otherFutureBookings = futureBookings.slice(1); // Le altre future

    return (
        <div className="min-h-screen bg-stone-50">

            {/* Header Verde Curvo */}
            <div className="bg-[#546E5F] pb-32 pt-12 px-4 md:px-8 rounded-b-[2.5rem]">
                <div className="max-w-6xl mx-auto flex justify-between items-start text-white">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-heading font-bold">Ciao, {userName}</h1>
                        <p className="opacity-90 mt-2 text-sm md:text-base max-w-lg">
                            Siamo qui per supportare il tuo percorso verso una salute migliore.
                        </p>
                    </div>
                    <button onClick={handleLogout} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full backdrop-blur-sm transition text-sm font-medium">
                        <LogOut className="w-4 h-4" /> Esci
                    </button>
                </div>
            </div>

            {/* Contenuto Principale */}
            <div className="max-w-6xl mx-auto px-4 md:px-8 -mt-20 pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* COLONNA SINISTRA: MAIN */}
                    <div className="lg:col-span-2 space-y-8">

                        {nextBooking ? (
                            <>
                                {/* Card Principale (Prossimo Appuntamento) */}
                                <div className="bg-white rounded-3xl p-8 shadow-sm border border-neutral-100 animate-in fade-in slide-in-from-bottom-4">
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                        <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${nextBooking.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-[#546E5F]'}`}>
                                            {nextBooking.status === 'pending' ? 'In Attesa di Conferma' : 'Confermata'}
                                        </span>
                                            <h2 className="text-2xl font-bold text-slate-800 mt-3">Prossimo Appuntamento</h2>
                                        </div>
                                        <div className="bg-[#F8F5F0] p-4 rounded-2xl text-center min-w-[80px] border border-[#EAE5D9]">
                                            <span className="block text-3xl font-bold text-[#546E5F]">{format(parseISO(nextBooking.date), "d")}</span>
                                            <span className="text-xs font-bold text-neutral-500 uppercase">{format(parseISO(nextBooking.date), "MMM", { locale: it })}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-4 mb-8">
                                        <h3 className="text-xl font-heading font-bold text-slate-700">{nextBooking.service}</h3>
                                        <div className="flex flex-wrap gap-4 text-sm text-neutral-600">
                                            <div className="flex items-center gap-2 bg-neutral-50 px-3 py-2 rounded-lg border border-neutral-100">
                                                <Clock className="w-4 h-4 text-[#546E5F]" />
                                                <span className="font-medium capitalize">{format(parseISO(nextBooking.date), "EEEE", { locale: it })} • {getTimeRange(nextBooking.time, nextBooking.duration || 60)}</span>
                                            </div>
                                            {/* FIX: Mostra l'indirizzo dell'utente invece di Studio Medico fisso */}
                                            <div className="flex items-center gap-2 bg-neutral-50 px-3 py-2 rounded-lg border border-neutral-100 max-w-full">
                                                <MapPin className="w-4 h-4 text-[#546E5F] flex-shrink-0" />
                                                <span className="truncate" title={nextBooking.user_address}>{nextBooking.user_address || "Studio Medico"}</span>
                                            </div>
                                        </div>
                                        {nextBooking.status === 'pending' && (
                                            <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100 flex items-start gap-2">
                                                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                                In attesa che l'osteopata confermi l'orario.
                                            </p>
                                        )}
                                    </div>

                                    <Link href="/#servizi" className="w-full block text-center bg-[#546E5F] text-white font-bold py-4 rounded-xl hover:bg-[#435c4d] transition shadow-md">
                                        Prenota un'altra visita
                                    </Link>
                                </div>

                                {/* Altri Appuntamenti Futuri (Lista) */}
                                {otherFutureBookings.length > 0 && (
                                    <div className="space-y-4">
                                        <h3 className="font-bold text-slate-700 ml-1">Altri appuntamenti in programma</h3>
                                        {otherFutureBookings.map(booking => (
                                            <div key={booking.id} className="bg-white p-5 rounded-2xl shadow-sm border border-neutral-100 flex justify-between items-center">
                                                <div>
                                                    <p className="font-bold text-slate-800 capitalize">{format(parseISO(booking.date), "d MMMM yyyy", { locale: it })}</p>
                                                    <p className="text-sm text-neutral-500">{booking.service}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-bold text-[#546E5F]">{booking.time}</p>
                                                    <span className={`text-[10px] font-bold uppercase ${booking.status === 'pending' ? 'text-amber-500' : 'text-green-600'}`}>
                                                    {booking.status === 'pending' ? 'In Attesa' : 'Confermata'}
                                                </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-neutral-100 flex flex-col items-center justify-center min-h-[400px]">
                                <div className="w-20 h-20 bg-[#F0F4F8] rounded-full flex items-center justify-center mb-6">
                                    <CalIcon className="w-8 h-8 text-[#546E5F]" />
                                </div>
                                <h2 className="text-2xl font-heading font-bold text-slate-800 mb-2">Benvenuto nel tuo percorso</h2>
                                <p className="text-neutral-500 max-w-md mx-auto mb-8">Prenota il tuo primo appuntamento per iniziare il cammino verso una salute migliore.</p>
                                <Link href="/#servizi" className="bg-[#546E5F] text-white font-bold px-8 py-3 rounded-full hover:bg-[#435c4d] transition shadow-lg hover:-translate-y-0.5">Prenota Appuntamento</Link>
                            </div>
                        )}

                        {/* Storico Visite (Semmpre visibile se ci sono visite passate) */}
                        {pastConfirmedBookings.length > 0 && (
                            <div className="pt-8 border-t border-neutral-200">
                                <h3 className="font-bold text-slate-700 mb-4 ml-1">Storico Visite</h3>
                                <div className="bg-white rounded-3xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden">
                                    {pastConfirmedBookings.map(booking => (
                                        <div key={booking.id} className="p-5 flex justify-between items-center hover:bg-neutral-50 transition">
                                            <div>
                                                <p className="font-bold text-slate-700 capitalize">{format(parseISO(booking.date), "d MMMM yyyy", { locale: it })}</p>
                                                <p className="text-sm text-neutral-500">{booking.service}</p>
                                            </div>
                                            <span className="bg-gray-100 text-gray-500 text-xs font-bold px-3 py-1 rounded-full">Completata</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                    </div>

                    {/* COLONNA DESTRA: SIDEBAR */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Assistenza */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-neutral-100">
                            <h3 className="font-bold text-slate-700 mb-6">Hai bisogno di aiuto?</h3>
                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-[#F0F4F8] flex items-center justify-center flex-shrink-0"><Phone className="w-5 h-5 text-[#546E5F]" /></div>
                                    <div><p className="font-bold text-slate-800 text-sm">Chiama lo studio</p><p className="text-xs text-neutral-500">Lun-Ven, 9:00-18:00</p><a href="tel:+393331234567" className="text-xs font-bold text-[#546E5F] mt-1 block hover:underline">+39 333 123 4567</a></div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-[#F0F4F8] flex items-center justify-center flex-shrink-0"><MessageSquare className="w-5 h-5 text-[#546E5F]" /></div>
                                    <div><p className="font-bold text-slate-800 text-sm">Invia un messaggio</p><p className="text-xs text-neutral-500">Rispondiamo entro 24h</p><a href="mailto:info@drrossi.it" className="text-xs font-bold text-[#546E5F] mt-1 block hover:underline">info@drrossi.it</a></div>
                                </div>
                            </div>
                        </div>

                        {/* Progressi (Conta solo le visite passate e confermate) */}
                        <div className="bg-[#8fa398] rounded-3xl p-8 text-white relative overflow-hidden">
                            <div className="relative z-10">
                                <h3 className="font-medium opacity-90 mb-6">I tuoi Progressi</h3>
                                <div className="mb-2"><span className="text-5xl font-heading font-bold">{pastConfirmedBookings.length}</span></div>
                                <p className="text-sm opacity-90 pb-6 border-b border-white/20">Sessioni completate</p>
                                <p className="text-xs opacity-80 mt-6 leading-relaxed">Continua così! La costanza è la chiave per il tuo benessere.</p>
                            </div>
                            <Trophy className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10 rotate-12" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}