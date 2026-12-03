import { useState } from 'react';
import { createCondition } from '../services/journalService.js';

export default function ConditionForm({ patientId, practitionerId, onSaved }) {
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    if (!description.trim()) {
      setError('Skriv en diagnos.');
      return;
    }

    setError('');
    setSaving(true);

    try {
      const condition = await createCondition(patientId, practitionerId, description.trim());
      setDescription('');
      onSaved(condition);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Lägg till diagnos</h2>

      <label>
        Diagnos
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={saving}
          required
        />
      </label>

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={saving}>
        {saving ? 'Sparar…' : 'Spara diagnos'}
      </button>
    </form>
  );
}
