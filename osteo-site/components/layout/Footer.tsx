import { Phone, Mail, MapPin } from "lucide-react";
import Link from "next/link";

export function Footer() {
    return (
        <footer className="bg-[#1A2F2B] text-neutral-200 pt-16 pb-8"> {/* Colore verde scuro custom simile alla foto */}
            <div className="container mx-auto px-4 md:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">

                    {/* Colonna 1: Contatti */}
                    <div className="space-y-4">
                        <h3 className="text-white text-lg font-heading font-bold mb-4">Contatti</h3>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-center gap-3">
                                <Phone className="w-4 h-4 text-primary" />
                                <span>+39 340 123 4567</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Mail className="w-4 h-4 text-primary" />
                                <span>info@drmatteorossi.it</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <MapPin className="w-4 h-4 text-primary" />
                                <span>Via Roma 123, Milano</span>
                            </li>
                        </ul>
                    </div>

                    {/* Colonna 2: Orari */}
                    <div className="space-y-4">
                        <h3 className="text-white text-lg font-heading font-bold mb-4">Orari</h3>
                        <ul className="space-y-3 text-sm">
                            <li className="flex justify-between max-w-[200px]">
                                <span>Lunedì - Venerdì:</span>
                                <span className="font-medium text-white">9:00 - 19:00</span>
                            </li>
                            <li className="flex justify-between max-w-[200px]">
                                <span>Sabato:</span>
                                <span className="font-medium text-white">9:00 - 13:00</span>
                            </li>
                            <li className="flex justify-between max-w-[200px]">
                                <span>Domenica:</span>
                                <span className="text-primary">Chiuso</span>
                            </li>
                        </ul>
                    </div>

                    {/* Colonna 3: Studio */}
                    <div className="space-y-4">
                        <h3 className="text-white text-lg font-heading font-bold mb-4">Studio</h3>
                        <p className="text-sm leading-relaxed max-w-xs text-neutral-400">
                            Trattamenti personalizzati di massoterapia e osteopatia per il tuo benessere fisico.
                            Ritrova l'equilibrio naturale del tuo corpo.
                        </p>
                    </div>

                </div>

                {/* Copyright Bar */}
                <div className="text-sm text-neutral-500 mt-4">
                    <p>© {new Date().getFullYear()} Dr. Mattia Borsani - Osteopata P.IVA: 12345678901 (Inserisci la tua reale) C.F.: BRSMTT... (Inserisci il tuo codice fiscale) Iscrizione ROI / Albo: (Se applicabile)</p>
                    <div className="flex gap-4 mt-2">
                        <Link href="/privacy-policy" className="underline hover:text-secondary">Privacy Policy</Link>
                        <Link href="/termini-condizioni" className="underline hover:text-secondary">Termini e Condizioni</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}