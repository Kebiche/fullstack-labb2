export async function login(username, password) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    throw new Error('Inloggningen misslyckades. Kontrollera dina uppgifter och försök igen.');
  }

  return response.json();
}

export async function register(username, password, role) {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password, role }),
  });

  if (!response.ok) {
    throw new Error('Registreringen misslyckades. Kontrollera uppgifterna och att användarnamnet är ledigt.');
  }

  return response.json();
}
