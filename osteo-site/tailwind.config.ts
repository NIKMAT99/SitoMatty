import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                // Definiamo i nuovi font
                heading: ["var(--font-heading)", "serif"],
                body: ["var(--font-body)", "sans-serif"],
            },
            colors: {
                // Palette "Holistic Health"
                primary: {
                    DEFAULT: "#4a6741", // Verde Salvia scuro (bottoni, icone)
                    hover: "#3a5233",   // Verde più scuro per hover
                    light: "#e8ede6",   // Verde chiarissimo per sfondi box
                },
                secondary: {
                    DEFAULT: "#2d2a26", // Grigio caldo scuro (testi principali)
                },
                accent: {
                    DEFAULT: "#d6c0a0", // Color Sabbia/Oro (dettagli)
                },
                neutral: {
                    50: "#fafaf9",  // Stone 50 (Sfondo pagina molto caldo)
                    100: "#f5f5f4", // Stone 100
                    200: "#e7e5e4", // Stone 200 (Bordi)
                    600: "#57534e", // Stone 600 (Testi secondari)
                    900: "#1c1917", // Stone 900
                }
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
            },
        },
    },
    plugins: [],
};
export default config;