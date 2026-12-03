import { useState } from 'react';
import { createObservation } from '../services/journalService.js';

export default function ObservationForm({ patientId, practitionerId, encounters, onSaved }) {
  const [note, setNote] = useState('');
  const [encounterId, setEncounterId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    if (!note.trim() || !encounterId) {
      setError('Skriv en anteckning och välj ett besök.');
      return;
    }

    setError('');
    setSaving(true);

    try {
      const observation = await createObservation(
        patientId, practitionerId, Number(encounterId), note.trim()
      );
      setNote('');
      setEncounterId('');
      onSaved(observation);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Lägg till anteckning</h2>

      <label>
        Anteckning
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          disabled={saving}
          required
        />
      </label>

      <label>
        Besök
        <select
          value={encounterId}
          onChange={(event) => setEncounterId(event.target.value)}
          disabled={saving}
          required
        >
          <option value="">Välj besök</option>
          {encounters.map((encounter) => (
            <option key={encounter.id} value={encounter.id}>
              {encounter.date} – {encounter.description}
            </option>
          ))}
        </select>
      </label>

      {encounters.length === 0 && <p>Skapa ett besök innan du lägger till en anteckning.</p>}
      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={saving || encounters.length === 0}>
        {saving ? 'Sparar…' : 'Spara anteckning'}
      </button>
    </form>
  );
}
