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
                heading: ["var(--font-heading)", "serif"],
                body: ["var(--font-body)", "sans-serif"],
            },
            colors: {
                primary: {
                    DEFAULT: "#4a6741",
                    hover: "#3a5233",
                    light: "#e8ede6",
                },
                secondary: {
                    DEFAULT: "#2d2a26",
                },
                accent: {
                    DEFAULT: "#d6c0a0",
                },
                neutral: {
                    50: "#fafaf9",
                    100: "#f5f5f4",
                    200: "#e7e5e4",
                    600: "#57534e",
                    900: "#1c1917",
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