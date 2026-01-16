import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Questa funzione ci permette di unire classi Tailwind senza conflitti
// Esempio: cn("bg-red-500", condition && "bg-blue-500") -> vince blue se true
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}