export async function getLocations() {
  const response = await fetch('/api/locations');

  if (!response.ok) {
    throw new Error('Kunde inte hämta platserna.');
  }

  return response.json();
}

export async function createLocation(locationName, address) {
  const response = await fetch('/api/locations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ locationName, address }),
  });
  if (!response.ok) throw new Error('Kunde inte spara platsen.');
  return response.json();
}
