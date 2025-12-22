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

/**
 * Genera il prossimo ID con prefisso per una tabella
 * 
 * @param tableName    Nome della tabella
 * @param prefix       Prefisso (es. "C", "D", "T")
 * @param idColumnName Nome della colonna ID (di solito "id")
 * @return ID formattato (es. "C001", "D042", "T015")
 */
public String generateNextId2(String tableName, String prefix, String idColumnName) {
    // Query per ottenere tutti gli ID con il prefisso specificato
    String query = String.format(
        "SELECT %s FROM %s WHERE %s LIKE '%s%%' ORDER BY %s DESC LIMIT 1", 
        idColumnName, tableName, idColumnName, prefix, idColumnName
    );

    try {
        String lastId = (String) entityManager.createNativeQuery(query).getSingleResult();
        
        if (lastId != null && lastId.startsWith(prefix)) {
            // Estrae la parte numerica dall'ID (es. "C001" -> "001" -> 1)
            String numberPart = lastId.substring(prefix.length());
            int lastNumber = Integer.parseInt(numberPart);
            int nextNumber = lastNumber + 1;
            
            return String.format("%s%03d", prefix, nextNumber);
        }
    } catch (Exception e) {
        // Se non ci sono risultati o errore, inizia da 1
    }
    
    // Prima riga o tabella vuota
    return String.format("%s%03d", prefix, 1);
}

public String generateNextId3(String tableName, String prefix, String idColumnName) {
    // Query che converte la parte numerica per trovare il massimo
    String query = String.format(
        "SELECT CAST(SUBSTRING(%s, %d) AS UNSIGNED) as num FROM %s WHERE %s LIKE '%s%%' ORDER BY num DESC LIMIT 1",
        idColumnName, prefix.length() + 1, tableName, idColumnName, prefix
    );

    try {
        Object result = entityManager.createNativeQuery(query).getSingleResult();
        int maxNum = (result != null) ? ((Number) result).intValue() : 0;
        return String.format("%s%03d", prefix, maxNum + 1);
    } catch (Exception e) {
        return String.format("%s%03d", prefix, 1);
    }
}

}
