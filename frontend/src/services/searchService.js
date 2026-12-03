import { getEncounters } from './journalService.js';

export async function searchPatients(name, ssNumber, condition) {
  const query = new URLSearchParams({ name });
  const response = await fetch(`/api/search/patients?${query}`);
  if (!response.ok) throw new Error('Kunde inte söka efter patienter.');

  const patients = await response.json();
  const results = [];
  for (const patient of patients) {
    if (ssNumber && !patient.ssNumber?.includes(ssNumber)) continue;
    if (condition) {
      const response = await fetch(`/api/search/patients/${patient.id}/conditions`);
      if (!response.ok) throw new Error('Kunde inte hämta diagnoser för sökningen.');
      const conditions = await response.json();
      if (!conditions.some((item) => item.description?.toLowerCase().includes(condition.toLowerCase()))) continue;
    }
    results.push(patient);
  }
  return results;
}

export async function searchPractitioners(name) {
  const query = new URLSearchParams({ name });
  const response = await fetch(`/api/search/practitioners?${query}`);
  if (!response.ok) throw new Error('Kunde inte söka efter personal.');
  return response.json();
}

export async function getPractitionerPatients(practitionerId, date) {
  const patients = await searchPatients('', '', '');
  const results = [];
  for (const patient of patients) {
    // Journal-svaret innehåller personal-ID som söktjänstens besökssvar saknar.
    const encounters = await getEncounters(patient.id);
    const ownEncounters = encounters.filter((encounter) => encounter.practitioner?.id === practitionerId);
    const dayEncounters = ownEncounters.filter((encounter) => !date || encounter.date === date);
    if (dayEncounters.length > 0) results.push({ patient, encounters: dayEncounters });
  }
  return results;
}
