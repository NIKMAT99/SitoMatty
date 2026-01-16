import { ArrowRight, Heart, Activity, Sparkles } from "lucide-react";
import Link from "next/link";

// Dati aggiornati basati sulle tue immagini
const services = [
    {
        category: "Massoterapia",
        title: "Massaggio Decontratturante",
        description: "Trattamento mirato per sciogliere le tensioni muscolari e contratture, ideale per chi soffre di dolori cervicali e lombari.",
        priceDisplay: "€70",
        priceValue: "70",
        duration: "60 min",
        durationValue: 60,
        image: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        icon: Heart,
    },
    {
        category: "Massoterapia",
        title: "Massaggio Sportivo",
        description: "Massaggio specifico per atleti, pre o post allenamento. Migliora la performance, previene infortuni e accelera il recupero.",
        priceDisplay: "€75",
        priceValue: "75",
        duration: "60 min",
        durationValue: 60,
        image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        icon: Heart,
    },
    {
        category: "Osteopatia",
        title: "Trattamento Osteopatico",
        description: "Approccio olistico per riequilibrare il sistema muscolo-scheletrico. Efficace per mal di schiena, cefalee e problemi posturali.",
        priceDisplay: "€90",
        priceValue: "90",
        duration: "60 min",
        durationValue: 60,
        image: "https://images.unsplash.com/photo-1579126038374-6064e9370f0f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        icon: Activity,
    },
    {
        category: "Osteopatia",
        title: "Osteopatia Cranio-Sacrale",
        description: "Tecnica delicata che lavora sul ritmo cranio-sacrale per trattare cefalee, emicranie, stress e tensioni profonde.",
        priceDisplay: "€85",
        priceValue: "85",
        duration: "45 min",
        durationValue: 45,
        image: "https://images.unsplash.com/photo-1583416750470-965b2707b355?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        icon: Activity,
    },
    {
        category: "Trattamento Combinato",
        title: "Trattamento Combinato",
        description: "Combinazione di tecniche osteopatiche e massoterapiche per un approccio completo. Ideale per benessere totale.",
        priceDisplay: "€110",
        priceValue: "110",
        duration: "90 min",
        durationValue: 90,
        image: "https://images.unsplash.com/photo-1600334129128-685c5582fd35?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        icon: Sparkles,
    },
    {
        category: "Massoterapia",
        title: "Linfodrenaggio Manuale",
        description: "Massaggio specifico per stimolare il sistema linfatico, ridurre gonfiori e ritenzione idrica. Ottimo per gambe pesanti.",
        priceDisplay: "€80",
        priceValue: "80",
        duration: "60 min",
        durationValue: 60,
        image: "https://images.unsplash.com/photo-1591343395082-e21b10d5725d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        icon: Heart,
    },
];

export function Services() {
    return (
        <section id="servizi" className="py-24 bg-[#F8F5F0] scroll-mt-20">
            <div className="container mx-auto px-4 md:px-8">

                {/* Header Sezione */}
                <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[#d6c0a0] font-bold tracking-widest text-sm uppercase mb-2 block">
            Servizi
          </span>
                    <h2 className="font-heading text-4xl lg:text-5xl font-bold text-[#2C3E36] mb-6">
                        I Miei Trattamenti
                    </h2>
                    <p className="text-[#5A5A5A] leading-relaxed">
                        Offro una gamma completa di trattamenti per ogni esigenza, dal sollievo dal dolore al miglioramento della postura e della mobilità.
                    </p>
                </div>

                {/* Griglia Card */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                    {services.map((service, index) => (
                        <Link
                            href={`/booking?service=${encodeURIComponent(service.title)}&price=${service.priceValue}&duration=${service.durationValue}`} // <--- AGGIUNTO DURATION
                            key={index}
                            className="group block h-full"
                        >
                            <div className="h-full bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1">

                                {/* Immagine con Badge */}
                                <div className="relative h-64 overflow-hidden">
                                    <img
                                        src={service.image}
                                        alt={service.title}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                    {/* Badge Categoria */}
                                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-[#5A5A5A] shadow-sm">
                                        {service.category}
                                    </div>
                                </div>

                                {/* Contenuto Card */}
                                <div className="p-8 flex flex-col flex-1">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-heading text-xl font-bold text-[#2C3E36] group-hover:text-[#546E5F] transition-colors">
                                            {service.title}
                                        </h3>
                                        <service.icon className="w-5 h-5 text-[#d6c0a0]" />
                                    </div>

                                    <p className="text-[#5A5A5A] text-sm leading-relaxed mb-8 flex-1">
                                        {service.description}
                                    </p>

                                    <div className="flex items-end justify-between border-t border-gray-100 pt-6 mt-auto">
                                        <div>
                      <span className="block text-2xl font-bold text-[#546E5F]">
                        {service.priceDisplay}
                      </span>
                                            <span className="text-xs text-neutral-400 font-medium">
                        {service.duration}
                      </span>
                                        </div>

                                        <div className="flex items-center text-sm font-bold text-[#5A5A5A] group-hover:text-[#546E5F] transition-colors">
                                            Prenota
                                            <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </Link>
                    ))}
                </div>

                {/* Bottone Finale */}
                <div className="text-center">
                    <Link
                        href="/#contatti" // O una pagina dedicata ai servizi se ne hai una
                        className="inline-flex items-center bg-[#546E5F] text-white font-medium py-4 px-8 rounded-full shadow-lg hover:bg-[#455a4e] hover:-translate-y-1 transition-all duration-300"
                    >
                        Vedi Tutti i Trattamenti
                        <ArrowRight className="w-5 h-5 ml-2" />
                    </Link>
                </div>

            </div>
        </section>
    );
}