import { useEffect, useState } from 'react';
import { getPatient } from '../services/patientService.js';
import { getObservations, getConditions, getEncounters } from '../services/journalService.js';

import { getPractitioners } from '../services/practitionerService.js';
import ConditionForm from '../components/ConditionForm.jsx';
import EncounterForm from '../components/EncounterForm.jsx';
import ObservationForm from '../components/ObservationForm.jsx';
import LocationForm from '../components/LocationForm.jsx';
import { getLocations } from '../services/locationService.js';

export default function JournalPage({ patientId, userId }) {
  const [journal, setJournal] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setJournal(null);
    setError('');

    async function loadJournal() {
      try {
        const patient = await getPatient(patientId);
        const observations = await getObservations(patientId);
        const conditions = await getConditions(patientId);
        const encounters = await getEncounters(patientId);

        let practitioner = null;
        let locations = [];
        let staffError = '';
        if (userId) {
          try {
            const practitioners = await getPractitioners();
            practitioner = practitioners.find((person) => person.userId === userId);
            locations = await getLocations();
          } catch (error) {
            staffError = error.message;
          }
        }

        if (active) {
          setJournal({ patient, observations, conditions, encounters, practitioner, locations, staffError });
        }
      } catch (error) {
        if (active) {
          setError(error.message);
        }
      }
    }

    loadJournal();
    return () => { active = false; };
  }, [patientId, userId]);

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (!journal || journal.patient.id !== Number(patientId)) {
    return <p>Hämtar journal...</p>;
  }

  return (
    <section>
      <h1>{journal.patient.name}</h1>
      <p>Personnummer: {journal.patient.ssNumber}</p>
      {journal.staffError && <p role="alert">{journal.staffError}</p>}
      {userId && !journal.practitioner && !journal.staffError && (
        <p role="alert">Ditt konto saknar en personalprofil. Du kan läsa journalen men inte registrera nya uppgifter.</p>
      )}

      <h2>Anteckningar</h2>
      {journal.practitioner && (
        <ObservationForm
          patientId={patientId}
          practitionerId={journal.practitioner.id}
          encounters={journal.encounters}
          onSaved={(observation) => setJournal((current) => {
            if (!current || current.patient.id !== Number(patientId)) return current;
            return { ...current, observations: [...current.observations, observation] };
          })}
        />
      )}
      {journal.observations.length === 0 && <p>Inga anteckningar finns.</p>}
      <ul>
        {journal.observations.map((observation) => (
          <li key={observation.id}>
            <p>{observation.date} – {observation.note}</p>
            <p>{observation.practitioner?.name} {observation.practitioner?.title}</p>
          </li>
        ))}
      </ul>

      <h2>Diagnoser</h2>

      {journal.practitioner && (
        <ConditionForm
          patientId={patientId}
          practitionerId={journal.practitioner.id}
          onSaved={(condition) => setJournal((current) => {
            if (!current || current.patient.id !== Number(patientId)) return current;
            return { ...current, conditions: [...current.conditions, condition] };
          })}
        />
      )}
      {journal.conditions.length === 0 && <p>Inga diagnoser finns.</p>}
      <ul>
        {journal.conditions.map((condition) => (
          <li key={condition.id}>
            <p>{condition.description}</p>
            <p>{condition.practitioner?.name} {condition.practitioner?.title}</p>
          </li>
        ))}
      </ul>

      <h2>Besök</h2>
      {journal.practitioner && (
        <LocationForm onSaved={(location) => setJournal((current) => {
          if (!current || current.patient.id !== Number(patientId)) return current;
          return { ...current, locations: [...current.locations, location] };
        })} />
      )}
      {journal.practitioner && (
        <EncounterForm
          patientId={patientId}
          practitionerId={journal.practitioner.id}
          locations={journal.locations}
          onSaved={(encounter) => setJournal((current) => {
            if (!current || current.patient.id !== Number(patientId)) return current;
            return { ...current, encounters: [...current.encounters, encounter] };
          })}
        />
      )}
      {journal.encounters.length === 0 && <p>Inga besök finns.</p>}
      <ul>
        {journal.encounters.map((encounter) => (
          <li key={encounter.id}>
            <p>{encounter.date} – {encounter.description}</p>
            <p>{encounter.practitioner?.name} {encounter.practitioner?.title}</p>
            <p>{encounter.location?.locationName} {encounter.location?.address}</p>
            <p>{encounter.location?.organization?.organizationName}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
