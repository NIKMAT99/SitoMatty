import { AuthForm } from "@/components/auth/AuthForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Registrati | Dr. Matteo Rossi",
    description: "Crea un nuovo account cliente.",
};

export default function RegisterPage() {
    return <AuthForm view="register" />;
}