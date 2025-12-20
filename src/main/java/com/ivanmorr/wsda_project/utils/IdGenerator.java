package com.ivanmorr.wsda_project.utils;

import org.springframework.stereotype.Component;

import jakarta.persistence.EntityManager;

@Component
public class IdGenerator {
    private final EntityManager entityManager;

    public IdGenerator(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    /**
     * Genera il prossimo ID con prefisso per una tabella
     * 
     * @param tableName    Nome della tabella
     * @param prefix       Prefisso (es. "C", "D", "T")
     * @param idColumnName Nome della colonna ID (di solito "id")
     * @return ID formattato (es. "C001", "D042", "T015")
     */
    public String generateNextId(String tableName, String prefix, String idColumnName) {
        String query = String.format("SELECT MAX(CAST(SUBSTRING(%s, 2) AS UNSIGNED)) FROM %s", idColumnName, tableName);

        try {
            Integer maxId = (Integer) entityManager.createNativeQuery(query).getSingleResult();
            int nextNum = (maxId == null) ? 1 : maxId + 1;
            return String.format("%s%03d", prefix, nextNum);
        } catch (Exception e) {
            // Se la tabella è vuota o non esiste ancora
            return String.format("%s%03d", prefix, 1);
        }
    }

}
