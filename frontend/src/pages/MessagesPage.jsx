import { useEffect, useState } from 'react';
import { getMessages, sendMessage } from '../services/messageService.js';
import { getPractitioners } from '../services/practitionerService.js';
import { getPatients } from '../services/patientService.js';

export default function MessagesPage({ user }) {
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [receiverId, setReceiverId] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setMessages([]);
    setContacts([]);

    async function loadMessages() {
      try {
        const messages = await getMessages(user.id);
        const contacts = user.role === 'PATIENT'
          ? await getPractitioners()
          : await getPatients();

        if (active) {
          setMessages(messages);
          setContacts(contacts.filter((person) => person.userId && person.userId !== user.id));
        }
      } catch (error) {
        if (active) setError(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMessages();
    return () => { active = false; };
  }, [user.id, user.role, reload]);

  function contactName(userId) {
    const contact = contacts.find((person) => person.userId === userId);
    return contact ? contact.name : `Användare ${userId}`;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    if (!receiverId || !content.trim()) {
      setError('Välj en mottagare och skriv ett meddelande.');
      return;
    }

    setError('');
    setSaving(true);

    try {
      const message = await sendMessage(user.id, Number(receiverId), content.trim());
      setMessages((current) => [...current, message]);
      setContent('');
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Hämtar meddelanden...</p>;

  return (
    <section>
      <h1>Meddelanden</h1>
      <button type="button" className="secondary" disabled={saving} onClick={() => setReload(reload + 1)}>Uppdatera meddelanden</button>
      {error && <p role="alert">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>
          Mottagare
          <select
            value={receiverId}
            onChange={(event) => setReceiverId(event.target.value)}
            disabled={saving}
            required
          >
            <option value="">Välj mottagare</option>
            {receiverId && !contacts.some((person) => person.userId === Number(receiverId)) && (
              <option value={receiverId}>{contactName(Number(receiverId))}</option>
            )}
            {contacts.map((person) => (
              <option key={person.id} value={person.userId}>
                {person.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Meddelande
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            disabled={saving}
            required
          />
        </label>

        <button type="submit" disabled={saving}>
          {saving ? 'Skickar…' : 'Skicka meddelande'}
        </button>
      </form>

      {!error && messages.length === 0 && <p>Du har inga meddelanden.</p>}
      <ul>
        {[...messages].sort((a, b) => b.id - a.id).map((message) => (
          <li key={message.id}>
            <p>
              {message.date} – {message.senderId === user.id
                ? `Till ${contactName(message.receiverId)}`
                : `Från ${contactName(message.senderId)}`}
            </p>
            <p>{message.content}</p>
            {message.receiverId === user.id && (
              <button
                type="button"
                disabled={saving}
                onClick={() => setReceiverId(String(message.senderId))}
              >
                Svara
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
