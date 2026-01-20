export default function PrivacyPage() {
    return (
        <div className="max-w-3xl mx-auto py-12 px-4 space-y-6 text-neutral-700">
            <h1 className="text-3xl font-bold text-secondary">Privacy Policy</h1>
            <p>Ultimo aggiornamento: {new Date().toLocaleDateString()}</p>

            <section>
                <h2 className="text-xl font-bold text-secondary mb-2">1. Titolare del Trattamento</h2>
                <p>Dr. Mattia Borsani - Indirizzo Studio - Email: tua@email.it</p>
            </section>

            <section>
                <h2 className="text-xl font-bold text-secondary mb-2">2. Dati Raccolti</h2>
                <p>Raccogliamo: Nome, Cognome, Email, Telefono, Indirizzo e <strong>Dati relativi alla salute</strong> (descrizione sintomi, allegati medici) forniti volontariamente per l'esecuzione del servizio professionale.</p>
            </section>

            <section>
                <h2 className="text-xl font-bold text-secondary mb-2">3. Scopo e Base Giuridica</h2>
                <p>I dati servono per: Gestire l'appuntamento, Fatturazione, Comunicazioni di servizio. La base giuridica è l'esecuzione del contratto e il consenso per i dati sanitari.</p>
            </section>

            <section>
                <h2 className="text-xl font-bold text-secondary mb-2">4. Dove salviamo i dati (Terze Parti)</h2>
                <ul className="list-disc pl-5">
                    <li><strong>Supabase:</strong> Database e Storage (Server in EU/US - verifica conformità Privacy Shield).</li>
                    <li><strong>Vercel:</strong> Hosting del sito.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold text-secondary mb-2">5. Diritti dell'utente</h2>
                <p>Puoi chiedere la cancellazione o modifica dei tuoi dati in qualsiasi momento scrivendo a tua@email.it.</p>
            </section>
        </div>
    );
}