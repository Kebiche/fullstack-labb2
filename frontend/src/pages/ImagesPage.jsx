import { useEffect, useState } from 'react';
import { getImage, uploadImage } from '../services/imageService.js';
import ImageEditor from '../components/ImageEditor.jsx';

export default function ImagesPage({ user, authorization }) {
  const [filename, setFilename] = useState('');
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const isStaff = user.role === 'DOCTOR' || user.role === 'PRACTITIONER';

  useEffect(() => {
    return () => { if (image) URL.revokeObjectURL(image.url); };
  }, [image]);

  async function showImage(name) {
    const blob = await getImage(name, authorization);
    setImage({ filename: name, url: URL.createObjectURL(blob) });
  }

  async function handleUpload(event) {
    event.preventDefault();
    if (!file || busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const saved = await uploadImage(file, authorization);
      setFilename(saved.filename);
      setNotice(`Bilden är sparad som ${saved.filename}.`);
      await showImage(saved.filename);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleOpen(event) {
    event.preventDefault();
    if (!filename.trim() || busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await showImage(filename.trim());
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  function imageSaved(saved) {
    setFilename(saved.filename);
    setNotice(`Den redigerade bilden är sparad som ${saved.filename}.`);
  }

  return (
    <section>
      <h1>Bilder</h1>
      {isStaff && <form onSubmit={handleUpload}>
        <h2>Ladda upp bild</h2>
        <label>Bildfil (PNG, JPEG eller WebP, högst 10 MB)
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setFile(event.target.files[0] || null)} disabled={busy} required />
        </label>
        <button disabled={busy || !file}>Ladda upp bild</button>
      </form>}
      <form onSubmit={handleOpen}>
        <h2>Öppna sparad bild</h2>
        <label>Bildens filnamn<input value={filename} onChange={(event) => setFilename(event.target.value)} disabled={busy} required /></label>
        <button disabled={busy}>Öppna bild</button>
      </form>
      <p>Spara filnamnet för att kunna öppna bilden igen.</p>
      {busy && <p role="status">Hämtar eller sparar bild...</p>}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {image && <p>Öppnad bild: {image.filename}</p>}
      {image && user.role === 'DOCTOR' && (
        <ImageEditor key={image.url} imageUrl={image.url} authorization={authorization} onSaved={imageSaved} />
      )}
      {image && user.role !== 'DOCTOR' && <img className="patient-image" src={image.url} alt="Öppnad journalbild" />}
    </section>
  );
}
