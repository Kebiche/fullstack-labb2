import { useState } from 'react';
import { searchPatients, searchPractitioners, searchKafkaPatients } from '../services/searchService.js';

export default function SearchPage({ onSelectPatient }) {
    const [query, setQuery] = useState('');
    const [patients, setPatients] = useState(null);
    const [practitioners, setPractitioners] = useState(null);
    const [kafkaPatients, setKafkaPatients] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSearch(event) {
        event.preventDefault();
        setError('');
        setLoading(true);
        setPatients(null);
        setPractitioners(null);
        setKafkaPatients(null);

        try {
            const [p, pr, kp] = await Promise.allSettled([
                searchPatients(query.trim()),
                searchPractitioners(query.trim()),
                searchKafkaPatients(query.trim()),
            ]);
            setPatients(p.status === 'fulfilled' ? p.value : []);
            setPractitioners(pr.status === 'fulfilled' ? pr.value : []);
            setKafkaPatients(kp.status === 'fulfilled' ? kp.value : []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const hasResults = patients?.length > 0 || practitioners?.length > 0 || kafkaPatients?.length > 0;
    const searched = patients !== null;

    return (
        <section>
            <h1>Sök</h1>

            <form onSubmit={handleSearch}>
                <label>
                    Sökord
                    <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Skriv ett namn..."
                        disabled={loading}
                    />
                </label>
                <button disabled={loading}>Sök</button>
            </form>

            {loading && <p role="status">Söker...</p>}
            {error && <p role="alert">{error}</p>}
            {searched && !hasResults && !error && <p>Inga resultat hittades.</p>}

            {patients?.length > 0 && (
                <>
                    <h2>Patienter</h2>
                    <ul>
                        {patients.map((patient) => (
                            <li key={patient.id}>
                                <button type="button" onClick={() => onSelectPatient(patient.id)}>
                                    {patient.name} – {patient.ssNumber}
                                </button>
                            </li>
                        ))}
                    </ul>
                </>
            )}

            {practitioners?.length > 0 && (
                <>
                    <h2>Personal</h2>
                    <ul>
                        {practitioners.map((pr) => (
                            <li key={pr.id}>{pr.name} – {pr.title}</li>
                        ))}
                    </ul>
                </>
            )}

            {kafkaPatients?.length > 0 && (
                <>
                    <h2>Kafka-cache (VG)</h2>
                    <ul>
                        {kafkaPatients.map((kp) => (
                            <li key={kp.id}>
                                <button type="button" onClick={() => onSelectPatient(kp.id)}>
                                    {kp.name} – {kp.ssNumber}
                                </button>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}