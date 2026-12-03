import { useState } from 'react';
import { createEncounter } from '../services/journalService.js';

export default function EncounterForm({ patientId, practitionerId, locations, onSaved }) {
  const [description, setDescription] = useState('');
  const [locationId, setLocationId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    if (!description.trim() || !locationId) {
      setError('Skriv en besöksbeskrivning och välj en plats.');
      return;
    }

    setError('');
    setSaving(true);

    try {
      const encounter = await createEncounter(
        patientId, practitionerId, Number(locationId), description.trim()
      );
      setDescription('');
      setLocationId('');
      onSaved(encounter);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Lägg till besök</h2>

      <label>
        Besöksbeskrivning
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={saving}
          required
        />
      </label>

      <label>
        Plats
        <select
          value={locationId}
          onChange={(event) => setLocationId(event.target.value)}
          disabled={saving}
          required
        >
          <option value="">Välj plats</option>
          {locations.map((location) => (
            <option key={location.id} value={location.id}>
              {location.locationName} – {location.address}
            </option>
          ))}
        </select>
      </label>

      {locations.length === 0 && <p>En plats behöver skapas innan ett besök kan sparas.</p>}
      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={saving || locations.length === 0}>
        {saving ? 'Sparar…' : 'Spara besök'}
      </button>
    </form>
  );
}
