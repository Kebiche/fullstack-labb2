import { useEffect, useRef, useState } from 'react';
import { uploadImage } from '../services/imageService.js';

export default function ImageEditor({ imageUrl, authorization, onSaved }) {
  const canvasRef = useRef(null);
  const originalRef = useRef(null);
  const drawing = useRef(false);
  const [tool, setTool] = useState('draw');
  const [color, setColor] = useState('#b91c1c');
  const [text, setText] = useState('');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setReady(false);
    setError('');
    const image = new Image();
    image.onload = () => {
      if (!active) return;
      const canvas = canvasRef.current;
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext('2d').drawImage(image, 0, 0);
      originalRef.current = image;
      setReady(true);
    };
    image.onerror = () => { if (active) setError('Bilden kunde inte visas.'); };
    image.src = imageUrl;
    return () => { active = false; drawing.current = false; };
  }, [imageUrl]);

  function point(event) {
    const canvas = canvasRef.current;
    const bounds = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * canvas.width / bounds.width,
      y: (event.clientY - bounds.top) * canvas.height / bounds.height,
    };
  }

  function startDrawing(event) {
    if (!ready || saving) return;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const { x, y } = point(event);
    context.fillStyle = color;
    context.strokeStyle = color;
    if (tool === 'text') {
      if (!text.trim()) { setError('Skriv en text innan du klickar på bilden.'); return; }
      context.font = '24px sans-serif';
      context.fillText(text, x, y);
    } else {
      canvas.setPointerCapture(event.pointerId);
      context.lineWidth = 3;
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(x, y);
      drawing.current = true;
    }
    setError('');
  }

  function draw(event) {
    if (!drawing.current || saving) return;
    const { x, y } = point(event);
    const context = canvasRef.current.getContext('2d');
    context.lineTo(x, y);
    context.stroke();
  }

  function reset() {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(originalRef.current, 0, 0);
  }

  async function saveImage() {
    if (saving || !ready) return;
    setSaving(true);
    setError('');
    try {
      const blob = await new Promise((resolve) => canvasRef.current.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Kunde inte skapa en bildfil.');
      const file = new File([blob], 'redigerad-bild.png', { type: 'image/png' });
      const saved = await uploadImage(file, authorization);
      onSaved(saved);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <h2>Redigera bild</h2>
      <p>Rita genom att dra över bilden. Välj Text och klicka där texten ska placeras.</p>
      <div className="toolbar">
        <label>Verktyg<select value={tool} onChange={(event) => setTool(event.target.value)} disabled={saving}>
          <option value="draw">Rita</option><option value="text">Text</option>
        </select></label>
        <label>Färg<input type="color" value={color} onChange={(event) => setColor(event.target.value)} disabled={saving} /></label>
        {tool === 'text' && <label>Text i bilden<input value={text} onChange={(event) => setText(event.target.value)} disabled={saving} /></label>}
      </div>
      <canvas
        ref={canvasRef}
        className="image-canvas"
        aria-label="Bild att rita och skriva på"
        onPointerDown={startDrawing}
        onPointerMove={draw}
        onPointerUp={() => { drawing.current = false; }}
        onPointerCancel={() => { drawing.current = false; }}
      />
      <div className="actions">
        <button type="button" className="secondary" onClick={reset} disabled={!ready || saving}>Återställ laddad bild</button>
        <button type="button" onClick={saveImage} disabled={!ready || saving}>{saving ? 'Sparar…' : 'Spara redigerad kopia'}</button>
      </div>
      <p>En redigerad kopia får ett nytt filnamn. Den tidigare bilden finns kvar.</p>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
