export async function getPractitioners() {
  const response = await fetch('/api/practitioners');

  if (!response.ok) {
    throw new Error('Kunde inte hämta personalen.');
  }

  return response.json();
}

export async function createPractitioner(name, title, userId) {
  const response = await fetch('/api/practitioners', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, title, userId }),
  });

  if (!response.ok) {
    throw new Error('Kunde inte skapa personalprofilen.');
  }

  return response.json();
}
