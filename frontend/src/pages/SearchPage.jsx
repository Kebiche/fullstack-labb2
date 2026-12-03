import { useState } from 'react';
import { searchPatients, searchPractitioners, getPractitionerPatients } from '../services/searchService.js';

export default function SearchPage({ onSelectPatient }) {
  const [name, setName] = useState('');
  const [ssNumber, setSsNumber] = useState('');
  const [condition, setCondition] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [date, setDate] = useState('');
  const [patients, setPatients] = useState(null);
  const [doctors, setDoctors] = useState(null);
  const [doctorPatients, setDoctorPatients] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handlePatientSearch(event) {
    event.preventDefault();
    setError('');
    setPatients(null);
    setLoading(true);
    try {
      setPatients(await searchPatients(name.trim(), ssNumber.trim(), condition.trim()));
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDoctorSearch(event) {
    event.preventDefault();
    setError('');
    setDoctors(null);
    setDoctorPatients(null);
    setLoading(true);
    try {
      setDoctors(await searchPractitioners(doctorName.trim()));
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function showDoctorPatients(doctor) {
    setError('');
    setDoctorPatients(null);
    setSelectedDoctor(doctor.name);
    setLoading(true);
    try {
      setDoctorPatients(await getPractitionerPatients(doctor.id, date));
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <h1>Sök</h1>
      <form onSubmit={handlePatientSearch}>
        <h2>Sök patienter</h2>
        <label>Namn<input value={name} onChange={(event) => setName(event.target.value)} disabled={loading} /></label>
        <label>Personnummer<input value={ssNumber} onChange={(event) => setSsNumber(event.target.value)} disabled={loading} /></label>
        <label>Diagnos<input value={condition} onChange={(event) => setCondition(event.target.value)} disabled={loading} /></label>
        <button disabled={loading}>Sök patienter</button>
      </form>
      {patients && patients.length === 0 && <p>Inga patienter matchade sökningen.</p>}
      <ul>
        {patients?.map((patient) => (
          <li key={patient.id}>
            <button type="button" onClick={() => onSelectPatient(patient.id)}>{patient.name} – {patient.ssNumber}</button>
          </li>
        ))}
      </ul>

      <form onSubmit={handleDoctorSearch}>
        <h2>Sök läkare och personal</h2>
        <label>Personalens namn<input value={doctorName} onChange={(event) => setDoctorName(event.target.value)} disabled={loading} /></label>
        <label>Besöksdatum (valfritt)<input type="date" value={date} onChange={(event) => { setDate(event.target.value); setDoctorPatients(null); }} disabled={loading} /></label>
        <button disabled={loading}>Sök personal</button>
      </form>
      {doctors && doctors.length === 0 && <p>Ingen personal matchade sökningen.</p>}
      <ul>
        {doctors?.map((doctor) => (
          <li key={doctor.id}>
            <button type="button" disabled={loading} onClick={() => showDoctorPatients(doctor)}>
              Visa patienter för {doctor.name} – {doctor.title}
            </button>
          </li>
        ))}
      </ul>
      {doctorPatients && <h2>Patienter och besök för {selectedDoctor}</h2>}
      {doctorPatients?.length === 0 && <p>Inga besök hittades för urvalet.</p>}
      <ul>
        {doctorPatients?.map(({ patient, encounters }) => (
          <li key={patient.id}>
            <button type="button" onClick={() => onSelectPatient(patient.id)}>{patient.name}</button>
            <ul>{encounters.map((encounter) => <li key={encounter.id}>{encounter.date} – {encounter.description}</li>)}</ul>
          </li>
        ))}
      </ul>
      {loading && <p role="status">Söker...</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
