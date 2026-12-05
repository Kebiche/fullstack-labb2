import { useEffect, useState } from 'react';
import { getPatients, createPatient } from '../services/patientService.js';

export default function PatientsPage({ onSelectPatient }) {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [name, setName] = useState('');
    const [ssNumber, setSsNumber] = useState('');

    useEffect(() => {
        async function loadPatients() {
            try {
                const patients = await getPatients();
                setPatients(patients);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadPatients();
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            const patient = await createPatient(name, ssNumber);
            setPatients([...patients, patient]);
            setName('');
            setSsNumber('');
        } catch (error) {
            setError(error.message);
        }
    }

    if (loading) {
        return <p>Hämtar patienter...</p>;
    }

    if (error) {
        return <p role="alert">{error}</p>;
    }

    return (
        <section>
            <h1>Patienter</h1>

            <form onSubmit={handleSubmit} style={{ marginBottom: '1rem' }}>
                <input placeholder="Namn" value={name} onChange={(e) => setName(e.target.value)} required />
                <input placeholder="Personnummer" value={ssNumber} onChange={(e) => setSsNumber(e.target.value)} required />
                <button type="submit">Lägg till patient</button>
            </form>

            {patients.length === 0 && <p>Det finns inga patienter.</p>}

            <ul>
                {patients.map((patient) => (
                    <li key={patient.id}>
                        <button type="button" onClick={() => onSelectPatient(patient.id)}>
                            {patient.name} – {patient.ssNumber}
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}