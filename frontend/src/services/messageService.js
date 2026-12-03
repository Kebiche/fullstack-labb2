export async function getMessages(userId) {
  const response = await fetch(`/api/messages/user/${userId}`);

  if (!response.ok) {
    throw new Error('Kunde inte hämta meddelandena.');
  }

  return response.json();
}

export async function sendMessage(senderId, receiverId, content) {
  const response = await fetch('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ senderId, receiverId, content }),
  });

  if (!response.ok) {
    throw new Error('Kunde inte skicka meddelandet.');
  }

  return response.json();
}
