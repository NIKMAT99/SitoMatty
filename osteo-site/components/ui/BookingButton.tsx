"use client";

import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";

interface BookingButtonProps {
    serviceName: string;
    price: string | number;
    duration: string | number;
    className?: string;
}

export function BookingButton({ serviceName, price, duration, className }: BookingButtonProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleClick = async () => {
        setLoading(true);

        // 1. Controlla Login
        const { data: { user } } = await supabase.auth.getUser();

        // 2. Costruisci l'URL completo
        const targetUrl = `/booking?service=${encodeURIComponent(serviceName)}&price=${price}&duration=${duration}`;

        if (user) {
            // Se loggato -> Vai al checkout
            router.push(targetUrl);
        } else {
            // Se NON loggato -> Vai al login
            router.push("/login");
        }
    };

    return (
        <button
            onClick={handleClick}
            disabled={loading}
            className={`inline-flex items-center justify-center rounded-full bg-[#546E5F] text-white shadow-sm hover:bg-[#435c4d] hover:-translate-y-0.5 transition-all disabled:opacity-70 ${className}`}
        >
            {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
                <>
                    Prenota
                    <ArrowRight className="ml-2 h-4 w-4" />
                </>
            )}
        </button>
    );
}