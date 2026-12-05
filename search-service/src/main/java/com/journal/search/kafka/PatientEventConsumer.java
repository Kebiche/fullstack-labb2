package com.journal.search.kafka;

import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.reactive.messaging.Incoming;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@ApplicationScoped
public class PatientEventConsumer {

    private final List<CachedPatient> cachedPatients = new CopyOnWriteArrayList<>();

    @Incoming("patient-events")
    public void receive(String message) {
        String[] parts = message.split(",", 3);
        if (parts.length == 3) {
            CachedPatient patient = new CachedPatient(
                    Long.parseLong(parts[0]),
                    parts[1],
                    parts[2]
            );
            cachedPatients.add(patient);
            System.out.println("Kafka: Mottog patient - " + patient.name);
        }
    }

    public List<CachedPatient> getCachedPatients() {
        return cachedPatients;
    }

    public static class CachedPatient {
        public Long id;
        public String name;
        public String ssNumber;

        public CachedPatient(Long id, String name, String ssNumber) {
            this.id = id;
            this.name = name;
            this.ssNumber = ssNumber;
        }
    }
}