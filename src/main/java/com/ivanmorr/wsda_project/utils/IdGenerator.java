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
     * Genera il prossimo ID con prefisso per una tabella (poichè gli id hanno un
     * prefisso che indica il tipo di entita: (C)ustomer, (D)istributor e
     * (T)echnician)
     * 
     * @param tableName    Nome della tabella
     * @param prefix       Prefisso (es. "C", "D", "T")
     * @param idColumnName Nome della colonna ID (di solito "id")
     * @return ID formattato (es. "C001", "D042", "T015")
     */
    public String generateNextId(String tableName, String prefix, String idColumnName) {
        // Query che converte la parte numerica per trovare il massimo
        String query = String.format(
                "SELECT CAST(SUBSTRING(%s, %d) AS UNSIGNED) as num FROM %s WHERE %s LIKE '%s%%' ORDER BY num DESC LIMIT 1",
                idColumnName, prefix.length() + 1, tableName, idColumnName, prefix);

        try {
            Object result = entityManager.createNativeQuery(query).getSingleResult();
            int maxNum = (result != null) ? ((Number) result).intValue() : 0;
            return String.format("%s%03d", prefix, maxNum + 1);
        } catch (Exception e) {
            return String.format("%s%03d", prefix, 1);
        }
    }

}
