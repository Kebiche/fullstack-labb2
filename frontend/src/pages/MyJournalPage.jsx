import { useEffect, useState } from 'react';
import { getPatients } from '../services/patientService.js';
import JournalPage from './JournalPage.jsx';

export default function MyJournalPage({ userId }) {
  const [patient, setPatient] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setPatient(null);
    setError('');

    async function loadPatient() {
      try {
        const patients = await getPatients();
        const ownPatient = patients.find((patient) => patient.userId === userId);

        if (!ownPatient) {
          throw new Error('Ditt konto saknar en patientprofil i journal-tjänsten.');
        }
        if (active) {
          setPatient(ownPatient);
        }
      } catch (error) {
        if (active) {
          setError(error.message);
        }
      }
    }

    loadPatient();
    return () => { active = false; };
  }, [userId]);

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (!patient || patient.userId !== userId) {
    return <p>Hämtar din patientprofil...</p>;
  }

  return <JournalPage patientId={patient.id} />;
}
