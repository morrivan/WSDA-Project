-- Script per popolare la tabella supply_types con i tipi di rifornimento
-- Esegui questo script nel tuo database MySQL
-- NOTA: L'ID è auto-generato, quindi non va specificato
-- NOTA: Le icone sono salvate come nomi testuali e vengono convertite in emoji dal frontend (icon-mapper.js)

INSERT INTO supply_types (name, icon) VALUES
('Caffè', 'coffee'),
('Latte', 'milk'),
('Zucchero', 'sugar'),
('Acqua', 'water'),
('Cioccolato', 'choco'),
('Bicchieri', 'cups');
