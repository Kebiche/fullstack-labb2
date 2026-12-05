export async function searchPatients(name) {
    const query = new URLSearchParams({ name });
    const response = await fetch(`/api/search/patients?${query}`);
    if (!response.ok) throw new Error('Kunde inte söka efter patienter.');
    return response.json();
}

export async function searchPractitioners(name) {
    const query = new URLSearchParams({ name });
    const response = await fetch(`/api/search/practitioners?${query}`);
    if (!response.ok) throw new Error('Kunde inte söka efter personal.');
    return response.json();
}

export async function searchKafkaPatients(name) {
    const query = new URLSearchParams({ name });
    const response = await fetch(`/api/search/patients/kafka?${query}`);
    if (!response.ok) throw new Error('Kunde inte söka i Kafka-cachen.');
    return response.json();
}