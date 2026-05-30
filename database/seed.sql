USE bidvault;

INSERT INTO usuarios (name, email, password, document_number, phone, role, category, admitted)
VALUES ('Martina Aguila', 'demo@bidvault.com', '123456', '30123456', '+54 11 5555-1818', 'CLIENTE', 'ORO', 1)
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO subastas (title, description, date, time, status, category, location, capacity, has_deposit, own_security, cover_image_url)
VALUES
('Joyeria Rosa', 'Piezas verificadas con documentacion y seguro activo.', CURRENT_DATE + INTERVAL 14 DAY, '18:30:00', 'ABIERTA', 'ORO', 'Av. Santa Fe 1860, CABA', 80, 1, 1, 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80'),
('Obras de arte', 'Catalogo de pintura argentina y objetos de coleccion.', CURRENT_DATE + INTERVAL 20 DAY, '19:00:00', 'ABIERTA', 'PLATA', 'Calle 1345, Rosario', 80, 1, 1, 'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1200&q=80'),
('Automotores', 'Vehiculos clasicos y deportivos con revision tecnica.', CURRENT_DATE + INTERVAL 28 DAY, '16:00:00', 'ABIERTA', 'PLATINO', 'Ruta 8 Km 44, Pilar', 100, 1, 1, 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1200&q=80');

INSERT INTO productos (auction_id, title, description, base_price, commission, available, sold, image_url, documentation_url)
SELECT s.id, 'Anillo Oval cut', 'Anillo de oro blanco con piedra central corte oval y certificado de autenticidad.', 5400.00, 540.00, 1, 0, 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1200&q=80', 'https://example.com/catalogo/anillo.pdf'
FROM subastas s WHERE s.title = 'Joyeria Rosa'
UNION ALL
SELECT s.id, 'Reloj de lujo Acero y Oro', 'Reloj automatico con caja mixta, excelente estado y estuche original.', 203400.00, 1800.00, 1, 0, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1200&q=80', 'https://example.com/catalogo/reloj.pdf'
FROM subastas s WHERE s.title = 'Joyeria Rosa'
UNION ALL
SELECT s.id, 'Oleo clasico de jardin', 'Oleo sobre tela con marco original y peritaje incluido.', 18200.00, 950.00, 1, 0, 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80', 'https://example.com/catalogo/oleo.pdf'
FROM subastas s WHERE s.title = 'Obras de arte'
UNION ALL
SELECT s.id, 'Coupe deportiva 1972', 'Unidad restaurada, verificacion mecanica aprobada y seguro vigente.', 75100.00, 2500.00, 1, 0, 'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80', 'https://example.com/catalogo/coupe.pdf'
FROM subastas s WHERE s.title = 'Automotores';
