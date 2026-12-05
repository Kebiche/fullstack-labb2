import { useEffect, useState } from 'react';
import { getImage, uploadImage, listImages } from '../services/imageService.js';
import ImageEditor from '../components/ImageEditor.jsx';

export default function ImagesPage({ user, authorization }) {
    const [images, setImages] = useState([]);
    const [file, setFile] = useState(null);
    const [image, setImage] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const isStaff = user.role === 'DOCTOR' || user.role === 'PRACTITIONER';

    useEffect(() => {
        listImages(authorization).then(setImages).catch(() => {});
    }, [authorization]);

    useEffect(() => {
        return () => { if (image) URL.revokeObjectURL(image.url); };
    }, [image]);

    async function showImage(name) {
        setBusy(true);
        setError('');
        try {
            const blob = await getImage(name, authorization);
            setImage({ filename: name, url: URL.createObjectURL(blob) });
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function handleUpload(event) {
        event.preventDefault();
        if (!file || busy) return;
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const saved = await uploadImage(file, authorization);
            setNotice(`Bilden är sparad som ${saved.filename}.`);
            setImages((current) => [...current, saved.filename]);
            await showImage(saved.filename);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    function imageSaved(saved) {
        setNotice(`Den redigerade bilden är sparad som ${saved.filename}.`);
        setImages((current) => [...current, saved.filename]);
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

            {busy && <p role="status">Hämtar eller sparar bild...</p>}
            {error && <p role="alert">{error}</p>}
            {notice && <p role="status">{notice}</p>}

            <h2>Sparade bilder</h2>
            {images.length === 0 && <p>Inga bilder har laddats upp ännu.</p>}
            <ul>
                {images.map((name) => (
                    <li key={name}>
                        <button type="button" disabled={busy} onClick={() => showImage(name)}>
                            {name}
                        </button>
                    </li>
                ))}
            </ul>

            {image && <p>Öppnad bild: {image.filename}</p>}
            {image && user.role === 'DOCTOR' && (
                <ImageEditor key={image.url} imageUrl={image.url} authorization={authorization} onSaved={imageSaved} />
            )}
            {image && user.role !== 'DOCTOR' && <img className="patient-image" src={image.url} alt="Öppnad journalbild" />}
        </section>
    );
}