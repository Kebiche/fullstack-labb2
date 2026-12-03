import { useState } from 'react';
import { createLocation } from '../services/locationService.js';

export default function LocationForm({ onSaved }) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    if (!name.trim() || !address.trim()) {
      setError('Fyll i namn och adress.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const location = await createLocation(name.trim(), address.trim());
      setName('');
      setAddress('');
      onSaved(location);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <details>
      <summary>Lägg till en besöksplats</summary>
      <form onSubmit={handleSubmit}>
        <label>Platsens namn<input value={name} onChange={(event) => setName(event.target.value)} disabled={saving} required /></label>
        <label>Adress<input value={address} onChange={(event) => setAddress(event.target.value)} disabled={saving} required /></label>
        {error && <p role="alert">{error}</p>}
        <button disabled={saving}>{saving ? 'Sparar…' : 'Spara plats'}</button>
      </form>
    </details>
  );
}
