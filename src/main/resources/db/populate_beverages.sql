-- Script per popolare la tabella beverages con bevande di esempio
-- Esegui questo script nel tuo database MySQL
-- NOTA: L'ID è auto-generato, quindi non va specificato

INSERT INTO beverages (name, icon, price, dispensing_time) VALUES
('Caffè Espresso', 'coffee', 0.40, 10000),
('Caffè Lungo', 'coffee', 0.40, 15000),
('Cappuccino', 'coffee', 0.60, 15000),
('Latte', 'milk', 0.30, 10000),
('Caffè Latte', 'milk', 0.60, 12000),
('Caffè Macchiato', 'coffee', 0.60, 12000),
('Cioccolata Calda', 'choco', 0.50, 10000),
('Caffè con Cioccolata', 'choco', 0.60, 15000);
