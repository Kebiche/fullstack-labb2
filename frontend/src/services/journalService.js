export async function getObservations(patientId) {
  const response = await fetch(`/api/patients/${patientId}/observations`);

  if (!response.ok) {
    throw new Error('Kunde inte hämta anteckningarna.');
  }

  return response.json();
}

export async function getConditions(patientId) {
  const response = await fetch(`/api/patients/${patientId}/conditions`);

  if (!response.ok) {
    throw new Error('Kunde inte hämta diagnoserna.');
  }

  return response.json();
}

export async function getEncounters(patientId) {
  const response = await fetch(`/api/patients/${patientId}/encounters`);

  if (!response.ok) {
    throw new Error('Kunde inte hämta besöken.');
  }

  return response.json();
}

export async function createObservation(patientId, practitionerId, encounterId, note) {
  const response = await fetch(`/api/patients/${patientId}/observations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ practitionerId, encounterId, note }),
  });

  if (!response.ok) {
    throw new Error('Kunde inte spara anteckningen.');
  }

  return response.json();
}

export async function createCondition(patientId, practitionerId, description) {
  const response = await fetch(`/api/patients/${patientId}/conditions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ practitionerId, description }),
  });

  if (!response.ok) {
    throw new Error('Kunde inte spara diagnosen.');
  }

  return response.json();
}

export async function createEncounter(patientId, practitionerId, locationId, description) {
  const response = await fetch(`/api/patients/${patientId}/encounters`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ practitionerId, locationId, description }),
  });

  if (!response.ok) {
    throw new Error('Kunde inte spara besöket.');
  }

  return response.json();
}
