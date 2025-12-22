-- Script per popolare la tabella beverages con bevande di esempio
-- Esegui questo script nel tuo database MySQL

INSERT INTO beverages (id, name, icon, price, dispensing_time) VALUES
('caffe-espresso', 'Caffè Espresso', 'coffee', 1.00, 8000),
('caffe-lungo', 'Caffè Lungo', 'coffee', 1.20, 10000),
('cappuccino', 'Cappuccino', 'coffee', 1.50, 12000),
('latte-macchiato', 'Latte Macchiato', 'milk', 1.80, 10000),
('cioccolata-calda', 'Cioccolata Calda', 'chocolate', 2.00, 15000),
('te-verde', 'Tè Verde', 'coffee', 1.00, 8000)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  icon = VALUES(icon),
  price = VALUES(price),
  dispensing_time = VALUES(dispensing_time);
