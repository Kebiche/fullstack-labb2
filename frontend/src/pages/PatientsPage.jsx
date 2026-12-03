import { useEffect, useState } from 'react';
import { getPatients } from '../services/patientService.js';

export default function PatientsPage({ onSelectPatient }) {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  if (loading) {
    return <p>Hämtar patienter...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <section>
      <h1>Patienter</h1>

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
