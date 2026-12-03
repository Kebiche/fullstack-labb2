import { useState } from 'react';
import { register } from '../services/authService.js';
import { createPatient } from '../services/patientService.js';
import { createPractitioner } from '../services/practitionerService.js';

export default function RegisterPage({ onRegistered }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('PATIENT');
  const [name, setName] = useState('');
  const [ssNumber, setSsNumber] = useState('');
  const [title, setTitle] = useState('');
  const [registeredUser, setRegisteredUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    setError('');
    setSaving(true);
    let user = registeredUser;

    try {
      if (!user) {
        user = await register(username, password, role);
        setRegisteredUser(user);
      }

      if (user.role === 'PATIENT') {
        await createPatient(name, ssNumber, user.id);
      } else {
        await createPractitioner(name, title, user.id);
      }

      onRegistered();
    } catch (error) {
      setError(user
        ? 'Kontot är skapat, men profilen kunde inte sparas. Kontrollera uppgifterna och försök igen här.'
        : error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Skapa konto</h1>

      <label>
        Användarnamn
        <input
          type="text"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          disabled={saving || registeredUser !== null}
          required
        />
      </label>

      <label>
        Lösenord
        <input
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={saving || registeredUser !== null}
          required
        />
      </label>

      <label>
        Roll
        <select
          value={role}
          onChange={(event) => setRole(event.target.value)}
          disabled={saving || registeredUser !== null}
        >
          <option value="PATIENT">Patient</option>
          <option value="DOCTOR">Läkare</option>
          <option value="PRACTITIONER">Övrig personal</option>
        </select>
      </label>

      <label>
        Namn
        <input
          type="text"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={saving}
          required
        />
      </label>

      {role === 'PATIENT' ? (
        <label>
          Personnummer
          <input
            type="text"
            value={ssNumber}
            onChange={(event) => setSsNumber(event.target.value)}
            disabled={saving}
            required
          />
        </label>
      ) : (
        <label>
          Yrkestitel
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            disabled={saving}
            required
          />
        </label>
      )}

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={saving}>
        {saving ? 'Sparar…' : registeredUser ? 'Spara profil' : 'Skapa konto'}
      </button>
    </form>
  );
}
