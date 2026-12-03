export async function getPatients() {
  const response = await fetch('/api/patients');

  if (!response.ok) {
    throw new Error('Kunde inte hämta patienterna.');
  }

  return response.json();
}

export async function getPatient(id) {
  const response = await fetch(`/api/patients/${id}`);

  if (!response.ok) {
    throw new Error('Kunde inte hämta patienten.');
  }

  return response.json();
}

export async function createPatient(name, ssNumber, userId) {
  const response = await fetch('/api/patients', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, ssNumber, userId }),
  });

  if (!response.ok) {
    throw new Error('Kunde inte skapa patientprofilen.');
  }

  return response.json();
}
