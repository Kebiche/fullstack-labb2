package com.journal.journal.kafka;

import com.journal.journal.entity.Patient;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class PatientEventProducer {

    private final KafkaTemplate<String, String> kafkaTemplate;

    public PatientEventProducer(KafkaTemplate<String, String> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void sendPatientCreated(Patient patient) {
        String message = patient.getId() + "," + patient.getName() + "," + patient.getSsNumber();
        kafkaTemplate.send("patient-events", message);
    }
}