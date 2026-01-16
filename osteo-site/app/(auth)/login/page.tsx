import { AuthForm } from "@/components/auth/AuthForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Accedi | Dr. Matteo Rossi",
    description: "Accedi alla tua area riservata.",
};

export default function LoginPage() {
    return <AuthForm view="login" />;
}