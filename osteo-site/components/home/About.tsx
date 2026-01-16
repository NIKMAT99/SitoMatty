import { CheckCircle2 } from "lucide-react";

export function About() {
    return (
        <section id="chi-sono" className="py-24 bg-white scroll-mt-20">
            <div className="container mx-auto px-4 md:px-8">
                <div className="flex flex-col lg:flex-row items-center gap-16">

                    {/* COLONNA SINISTRA: Immagine e Badge */}
                    <div className="lg:w-1/2 relative">
                        <div className="relative rounded-[2rem] overflow-hidden shadow-2xl">
                            {/* Immagine del dottore (sostituibile) */}
                            <img
                                src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                                alt="Dr. Matteo Rossi"
                                className="w-full h-auto object-cover min-h-[500px]"
                            />
                        </div>

                        {/* Badge "15+ Anni" fluttuante (angolo in basso a destra come foto) */}
                        <div className="absolute -bottom-6 -right-6 bg-[#546E5F] text-white p-8 rounded-[2rem] shadow-xl text-center max-w-[180px]">
                            <span className="block text-4xl font-bold mb-1">6+</span>
                            <span className="text-sm font-medium opacity-90">Anni di esperienza</span>
                        </div>
                    </div>

                    {/* COLONNA DESTRA: Testo e Certificazioni */}
                    <div className="lg:w-1/2 space-y-8">
                        <div>
              <span className="text-[#d6c0a0] font-bold tracking-widest text-sm uppercase mb-2 block">
                Chi Sono
              </span>
                            <h2 className="text-4xl lg:text-5xl font-heading font-bold text-secondary mb-6">
                                Dr. Mattia Borsani
                            </h2>
                            <div className="space-y-6 text-neutral-600 leading-relaxed text-lg">
                                <p>
                                    Da oltre 6 anni mi dedico con passione alla cura del corpo e al benessere dei miei pazienti.
                                    Il mio approccio combina le tecniche tradizionali della massofisioterapia con i principi
                                    dell'osteopatia, per offrire trattamenti personalizzati e completi.
                                </p>
                                <p>
                                    Credo fermamente che ogni paziente sia unico e meriti un percorso terapeutico su misura.
                                    Il mio obiettivo è non solo alleviare il dolore immediato, ma anche educare i pazienti
                                    a prendersi cura del proprio corpo nel lungo termine.
                                </p>
                            </div>
                        </div>

                        {/* Box Certificazioni (Stile beige chiaro come nell'immagine) */}
                        <div className="bg-[#F9F7F2] p-8 rounded-3xl mt-8 border border-[#EAE5D9]">
                            <h3 className="font-heading font-bold text-xl text-secondary mb-6">
                                Formazione e Certificazioni
                            </h3>
                            <ul className="grid sm:grid-cols-2 gap-4">
                                {[
                                    "Laurea in Massoterapia",
                                    "Diploma in Osteopatia (D.O.)",
                                    "tape",
                                    "drenaggio linfatico",
                                    "manipolazioni"
                                ].map((item, index) => (
                                    <li key={index} className="flex items-center gap-3 text-neutral-700 font-medium">
                                        <CheckCircle2 className="w-5 h-5 text-[#546E5F] flex-shrink-0" />
                                        <span className="text-sm">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                    </div>
                </div>
            </div>
        </section>
    );
}