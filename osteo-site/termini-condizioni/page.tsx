export default function TerminiPage() {
    return (
        <div className="max-w-3xl mx-auto py-12 px-4 space-y-6 text-neutral-700">
            <h1 className="text-3xl font-bold text-secondary">Termini e Condizioni</h1>

            <section>
                <h2 className="text-xl font-bold text-secondary mb-2">Prenotazioni</h2>
                <p>La prenotazione effettuata sul sito è vincolante. Il pagamento avviene in studio al termine della prestazione.</p>
            </section>

            <section>
                <h2 className="text-xl font-bold text-secondary mb-2">Disdette</h2>
                <p>È possibile disdire l'appuntamento fino a <strong>24 ore prima</strong> senza penali. Per disdette tardive ci riserviamo il diritto di... (scrivi la tua regola).</p>
            </section>

            <section>
                <h2 className="text-xl font-bold text-secondary mb-2">Natura della prestazione</h2>
                <p>Le prestazioni erogate sono di natura osteopatica/massoterapica e non sostituiscono il parere di un medico specialista.</p>
            </section>
        </div>
    );
}