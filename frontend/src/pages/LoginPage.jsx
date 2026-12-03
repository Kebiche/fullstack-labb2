import { useState } from 'react';
import { login } from '../services/authService.js';
import { basicAuthorization } from '../services/imageService.js';

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    setError('');
    setSaving(true);
    try {
      const user = await login(username, password);
      // Bildtjänsten kräver Basic Auth. Uppgifterna behålls bara i appens minne.
      onLogin(user, basicAuthorization(username, password));
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Logga in</h1>
      <label>Användarnamn<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} disabled={saving} required /></label>
      <label>Lösenord<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} disabled={saving} required /></label>
      {error && <p role="alert">{error}</p>}
      <button disabled={saving}>{saving ? 'Loggar in…' : 'Logga in'}</button>
    </form>
  );
}
