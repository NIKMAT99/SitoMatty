import { Hero } from "@/components/home/Hero";
import { Services } from "@/components/home/Services";
import { About } from "@/components/home/About";

export default function Home() {
    return (
        <main className="flex min-h-screen flex-col">
            <Hero />
            <About/>
            <Services />
        </main>
    );
}