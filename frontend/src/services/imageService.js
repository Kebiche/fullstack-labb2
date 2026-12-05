export function basicAuthorization(username, password) {
    const bytes = new TextEncoder().encode(`${username}:${password}`);
    return `Basic ${btoa(String.fromCharCode(...bytes))}`;
}

export async function uploadImage(file, authorization) {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        throw new Error('Välj en PNG-, JPEG- eller WebP-bild.');
    }
    if (file.size > 10 * 1024 * 1024) throw new Error('Bilden får vara högst 10 MB.');

    const data = new FormData();
    data.append('image', file);
    const response = await fetch('/api/images', {
        method: 'POST',
        headers: { Authorization: authorization },
        body: data,
    });
    if (!response.ok) throw new Error('Kunde inte spara bilden. Kontrollera att bildtjänsten är startad.');
    return response.json();
}

export async function listImages(authorization) {
    const response = await fetch('/api/images', {
        headers: { Authorization: authorization },
    });
    if (!response.ok) throw new Error('Kunde inte hämta bildlistan.');
    return response.json();
}

export async function getImage(filename, authorization) {
    const response = await fetch(`/api/images/${encodeURIComponent(filename)}`, {
        headers: { Authorization: authorization },
    });
    if (!response.ok) throw new Error('Kunde inte öppna bilden. Kontrollera filnamnet och bildtjänsten.');
    return response.blob();
}