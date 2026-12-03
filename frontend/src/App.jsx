import { useState } from 'react';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import PatientsPage from './pages/PatientsPage.jsx';
import JournalPage from './pages/JournalPage.jsx';
import MyJournalPage from './pages/MyJournalPage.jsx';
import MessagesPage from './pages/MessagesPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import ImagesPage from './pages/ImagesPage.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [authorization, setAuthorization] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [page, setPage] = useState('journal');
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const isStaff = user?.role === 'DOCTOR' || user?.role === 'PRACTITIONER';

  function handleLogin(user, imageAuthorization) {
    setUser(user);
    setAuthorization(imageAuthorization);
    setPage('journal');
    setSelectedPatientId(null);
  }

  function logout() {
    setUser(null);
    setAuthorization('');
    setSelectedPatientId(null);
    setPage('journal');
  }

  function openPatient(patientId) {
    setSelectedPatientId(patientId);
    setPage('journal');
  }

  if (!user) {
    return (
      <main className="auth-shell">
        <p className="brand">Journal</p>
        <p>Patientjournal och kontakt med vården</p>
        {showRegister ? <RegisterPage onRegistered={() => setShowRegister(false)} /> : <LoginPage onLogin={handleLogin} />}
        <button type="button" className="secondary" onClick={() => setShowRegister(!showRegister)}>
          {showRegister ? 'Till inloggning' : 'Skapa konto'}
        </button>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div><p className="brand">Journal</p><p>Inloggad som {user.username}</p></div>
        <button type="button" className="secondary" onClick={logout}>Logga ut</button>
      </header>
      <nav aria-label="Huvudmeny">
        <button type="button" aria-current={page === 'journal' ? 'page' : undefined} onClick={() => setPage('journal')}>
          {isStaff ? 'Patientjournaler' : 'Min journal'}
        </button>
        <button type="button" aria-current={page === 'messages' ? 'page' : undefined} onClick={() => setPage('messages')}>Meddelanden</button>
        {isStaff && <button type="button" aria-current={page === 'search' ? 'page' : undefined} onClick={() => setPage('search')}>Sök</button>}
        <button type="button" aria-current={page === 'images' ? 'page' : undefined} onClick={() => setPage('images')}>Bilder</button>
      </nav>

      {page === 'messages' && <MessagesPage key={user.id} user={user} />}
      {page === 'search' && isStaff && <SearchPage onSelectPatient={openPatient} />}
      {page === 'images' && <ImagesPage key={user.id} user={user} authorization={authorization} />}
      {page === 'journal' && user.role === 'PATIENT' && <MyJournalPage userId={user.id} />}
      {page === 'journal' && isStaff && !selectedPatientId && <PatientsPage onSelectPatient={openPatient} />}
      {page === 'journal' && isStaff && selectedPatientId && (
        <>
          <button type="button" className="secondary back-button" onClick={() => setSelectedPatientId(null)}>Till patientlistan</button>
          <JournalPage key={`${user.id}-${selectedPatientId}`} patientId={selectedPatientId} userId={user.id} />
        </>
      )}
    </main>
  );
}
