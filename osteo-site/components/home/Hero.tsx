import Link from "next/link";
import { ArrowRight, Award, Clock, Users } from "lucide-react";

export function Hero() {
    return (
        <section className="bg-[#F8F5F0] py-16 lg:py-24 overflow-hidden relative">
            <div className="container mx-auto px-4 md:px-8">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

                    {/* COLONNA SINISTRA: Testi */}
                    <div className="lg:w-1/2 space-y-8 animate-in slide-in-from-left duration-700">

                        {/* Badge in alto */}
                        <div className="inline-block bg-[#EAE5D9] text-[#5A5A5A] text-sm font-bold py-2 px-4 rounded-full tracking-wide">
                            MCB & Osteopata
                        </div>

                        {/* Titolo Principale */}
                        <h1 className="text-4xl lg:text-6xl font-heading font-bold text-[#2C3E36] leading-[1.1]">
                            Il tuo benessere,<br />
                            <span className="text-[#546E5F]">la mia missione</span>
                        </h1>

                        {/* Descrizione */}
                        <p className="text-lg text-[#5A5A5A] leading-relaxed max-w-lg">
                            Trattamenti personalizzati per alleviare il dolore, recuperare la mobilità e migliorare la qualità della tua vita. Approccio olistico basato su anni di esperienza.
                        </p>

                        {/* Bottoni */}
                        <div className="flex flex-wrap gap-4 pt-2">
                            <Link
                                href="/#servizi" // Scorre alla sezione servizi come richiesto
                                className="inline-flex items-center bg-[#546E5F] text-white font-medium py-4 px-8 rounded-full shadow-lg hover:bg-[#455a4e] hover:-translate-y-1 transition-all duration-300"
                            >
                                Prenota Appuntamento
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </Link>

                            <Link
                                href="/#chi-sono" // Puoi creare una sezione chi sono o puntare altrove
                                className="inline-flex items-center bg-white text-[#5A5A5A] font-medium py-4 px-8 rounded-full border border-gray-200 hover:border-[#546E5F] hover:text-[#546E5F] transition-all duration-300"
                            >
                                Scopri di più
                            </Link>
                        </div>

                        {/* Statistiche */}
                        <div className="grid grid-cols-3 gap-8 pt-8 border-t border-gray-200/60 mt-8">
                            <div className="text-center lg:text-left">
                                <div className="flex items-center justify-center lg:justify-start gap-2 text-[#2C3E36] mb-1">
                                    <Users className="w-5 h-5 opacity-70" />
                                    <span className="text-3xl font-bold">200+</span>
                                </div>
                                <div className="text-sm text-[#5A5A5A] font-medium">Pazienti</div>
                            </div>

                            <div className="text-center lg:text-left">
                                <div className="flex items-center justify-center lg:justify-start gap-2 text-[#2C3E36] mb-1">
                                    <Award className="w-5 h-5 opacity-70" />
                                    <span className="text-3xl font-bold">6</span>
                                </div>
                                <div className="text-sm text-[#5A5A5A] font-medium">Anni esp.</div>
                            </div>

                            <div className="text-center lg:text-left">
                                <div className="flex items-center justify-center lg:justify-start gap-2 text-[#2C3E36] mb-1">
                                    <Clock className="w-5 h-5 opacity-70" />
                                    <span className="text-3xl font-bold">24h</span>
                                </div>
                                <div className="text-sm text-[#5A5A5A] font-medium">Risposta</div>
                            </div>
                        </div>
                    </div>

                    {/* COLONNA DESTRA: Immagine */}
                    <div className="lg:w-1/2 relative animate-in slide-in-from-right duration-700 delay-200">
                        <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl">
                            {/* Immagine presa da Unsplash simile a quella del riferimento */}
                            <img
                                src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                                alt="Trattamento Osteopatico"
                                className="w-full h-auto object-cover min-h-[500px]"
                            />

                            {/* Overlay gradiente leggero */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                        </div>

                        {/* Badge Certificato Fluttuante */}
                        <div className="absolute -bottom-6 -left-6 md:bottom-8 md:-left-12 bg-white p-5 rounded-2xl shadow-xl max-w-xs flex items-center gap-4 animate-bounce-slow border border-gray-50">
                            <div className="bg-[#F4F1EA] p-3 rounded-full flex-shrink-0">
                                <Award className="w-8 h-8 text-[#546E5F]" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-[#2C3E36] leading-tight">Certificato</h3>
                                <p className="text-xs text-[#5A5A5A] uppercase tracking-wider font-bold mb-1">Professionista</p>
                                <p className="text-xs text-neutral-400 leading-tight">
                                    MCB e osteopata
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}