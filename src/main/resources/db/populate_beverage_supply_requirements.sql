-- Script per popolare la tabella beverage_supply_requirements
-- Definisce quali rifornimenti vengono consumati per ogni bevanda e in che quantità
-- NOTA: Eseguire DOPO aver popolato beverages e supply_types

-- Esempio per Caffè Espresso (ID 1)
-- Richiede: Caffè, Acqua, Bicchieri
INSERT INTO wsda_application.beverage_supply_requirements (beverage_id, supply_type_id, quantity_to_reduce) VALUES
(1, (SELECT id FROM wsda_application.supply_types WHERE name = 'Caffè'), 3),
(1, (SELECT id FROM wsda_application.supply_types WHERE name = 'Acqua'), 2),
(1, (SELECT id FROM wsda_application.supply_types WHERE name = 'Bicchieri'), 1);

-- Esempio per Caffè Lungo (ID 2)
-- Richiede: Caffè, Acqua, Bicchieri
INSERT INTO wsda_application.beverage_supply_requirements (beverage_id, supply_type_id, quantity_to_reduce) VALUES
(2, (SELECT id FROM wsda_application.supply_types WHERE name = 'Caffè'), 3),
(2, (SELECT id FROM wsda_application.supply_types WHERE name = 'Acqua'), 3),
(2, (SELECT id FROM wsda_application.supply_types WHERE name = 'Bicchieri'), 1);

-- Esempio per Cappuccino (ID 3)
-- Richiede: Caffè, Latte, Acqua, Bicchieri
INSERT INTO wsda_application.beverage_supply_requirements (beverage_id, supply_type_id, quantity_to_reduce) VALUES
(3, (SELECT id FROM wsda_application.supply_types WHERE name = 'Caffè'), 3),
(3, (SELECT id FROM wsda_application.supply_types WHERE name = 'Latte'), 5),
(3, (SELECT id FROM wsda_application.supply_types WHERE name = 'Bicchieri'), 1);

-- Esempio per Latte (ID 4)
-- Richiede: Latte, Acqua, Bicchieri
INSERT INTO wsda_application.beverage_supply_requirements (beverage_id, supply_type_id, quantity_to_reduce) VALUES
(4, (SELECT id FROM wsda_application.supply_types WHERE name = 'Latte'), 8),
(4, (SELECT id FROM wsda_application.supply_types WHERE name = 'Bicchieri'), 1);

-- Esempio per Caffè Latte (ID 5)
-- Richiede: Caffè, Latte, Acqua, Bicchieri
INSERT INTO wsda_application.beverage_supply_requirements (beverage_id, supply_type_id, quantity_to_reduce) VALUES
(5, (SELECT id FROM wsda_application.supply_types WHERE name = 'Caffè'), 3),
(5, (SELECT id FROM wsda_application.supply_types WHERE name = 'Latte'), 3),
(5, (SELECT id FROM wsda_application.supply_types WHERE name = 'Bicchieri'), 1);

-- Esempio per Caffè Macchiato (ID 6)
-- Richiede: Caffè, Latte, Acqua, Bicchieri
INSERT INTO wsda_application.beverage_supply_requirements (beverage_id, supply_type_id, quantity_to_reduce) VALUES
(6, (SELECT id FROM wsda_application.supply_types WHERE name = 'Caffè'), 3),
(6, (SELECT id FROM wsda_application.supply_types WHERE name = 'Latte'), 1),
(6, (SELECT id FROM wsda_application.supply_types WHERE name = 'Acqua'), 3),
(6, (SELECT id FROM wsda_application.supply_types WHERE name = 'Bicchieri'), 1);

-- Esempio per Cioccolata Calda (ID 7)
-- Richiede: Cioccolato, Latte, Acqua, Bicchieri
INSERT INTO wsda_application.beverage_supply_requirements (beverage_id, supply_type_id, quantity_to_reduce) VALUES
(7, (SELECT id FROM wsda_application.supply_types WHERE name = 'Cioccolato'), 5),
(7, (SELECT id FROM wsda_application.supply_types WHERE name = 'Latte'), 3),
(7, (SELECT id FROM wsda_application.supply_types WHERE name = 'Acqua'), 3),
(7, (SELECT id FROM wsda_application.supply_types WHERE name = 'Bicchieri'), 1);

-- Esempio per Caffè con Cioccolata (ID 8)
-- Richiede: Caffè, Cioccolato, Acqua, Bicchieri
INSERT INTO wsda_application.beverage_supply_requirements (beverage_id, supply_type_id, quantity_to_reduce) VALUES
(8, (SELECT id FROM wsda_application.supply_types WHERE name = 'Caffè'), 3),
(8, (SELECT id FROM wsda_application.supply_types WHERE name = 'Cioccolato'), 3),
(8, (SELECT id FROM wsda_application.supply_types WHERE name = 'Acqua'), 3),
(8, (SELECT id FROM wsda_application.supply_types WHERE name = 'Bicchieri'), 1);

-- NOTA: Lo zucchero viene gestito separatamente tramite il parametro sugarAmount
-- Se viene richiesto zucchero, si dovrà aggiungere una riduzione dinamica nel codice
