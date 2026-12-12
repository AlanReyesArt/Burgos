-- =============================================================================
-- DATOS SEMILLA: seeders.sql
-- EMPRESA: BURGOS & GUTIÉRREZ S.A.C.
-- =============================================================================

USE db_burgos_gutierrez;

-- 1. Insertar Roles
INSERT INTO roles (id_rol, nombre_rol, descripcion) VALUES
(1, 'ADMIN', 'Administrador con acceso integral a inventario, usuarios y reportes'),
(2, 'VENDEDOR', 'Personal de ventas con acceso a cotizaciones y catálogo')
ON DUPLICATE KEY UPDATE nombre_rol=VALUES(nombre_rol);

-- 2. Insertar Usuarios Iniciales
-- Contraseña por defecto para pruebas: 'Admin123*' (hash bcrypt generado con 10 salt rounds)
INSERT INTO usuarios (id_usuario, id_rol, nombre, email, password_hash, telefono, estado) VALUES
(1, 1, 'Ubaldo Burgos (Administrador)', 'admin@burgosygutierrez.com', '$2a$10$BtVAi2aPGTBpUUYipraR3u7aZzdFEbGpGAnmKa7n/EyRkcJ21l.7y', '944112233', 1),
(2, 2, 'Carlos Vendedor (Ventas)', 'ventas@burgosygutierrez.com', '$2a$10$BtVAi2aPGTBpUUYipraR3u7aZzdFEbGpGAnmKa7n/EyRkcJ21l.7y', '944998877', 1)
ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash), nombre=VALUES(nombre);

-- 3. Insertar Categorías
INSERT INTO categorias (id_categoria, nombre_categoria, descripcion) VALUES
(1, 'Abarrotes y Granos', 'Arroz, azúcar, menestras y cereales en saco y bolsa'),
(2, 'Aceites y Grasas', 'Aceites vegetales, mantecas y margarinas'),
(3, 'Lácteos y Derivados', 'Leche evaporada, condensada, quesos y yogurt'),
(4, 'Conservas y Enlatados', 'Atún, sardinas, duraznos al jugo y verduras en lata'),
(5, 'Bebidas e Infusiones', 'Gaseosas, aguas, café, té e infusiones')
ON DUPLICATE KEY UPDATE nombre_categoria=VALUES(nombre_categoria);

-- 4. Insertar Productos con Precios Duales (Mayorista vs Minorista)
INSERT INTO productos (codigo, id_categoria, nombre, unidad_medida, stock_actual, stock_minimo, precio_costo, precio_minorista, precio_mayorista) VALUES
('AB-001', 1, 'Arroz Extra Costeño Saco 50kg', 'SACO', 45, 10, 160.00, 185.00, 172.00),
('AB-002', 1, 'Azúcar Rubia Cartavio Bolsa 50kg', 'BOLSA', 30, 8, 140.00, 165.00, 152.00),
('AB-003', 1, 'Fideos Don Vittorio Spaguetti 500g (Caja 20 und)', 'CAJA', 25, 5, 42.00, 52.00, 46.50),
('AC-001', 2, 'Aceite Primor Clásico 900ml (Caja 12 und)', 'CAJA', 50, 12, 84.00, 99.00, 91.00),
('AC-002', 2, 'Aceite Cil Vegetal 1 Litro (Caja 12 und)', 'CAJA', 4, 10, 72.00, 85.00, 78.00), -- Alerta de stock bajo!
('LA-001', 3, 'Leche Gloria Azul 400g (Plancha 24 und)', 'PLANCHA', 60, 15, 88.00, 104.00, 95.00),
('LA-002', 3, 'Leche Gloria Roja 400g (Plancha 24 und)', 'PLANCHA', 3, 10, 89.00, 105.00, 96.00), -- Alerta de stock bajo!
('CO-001', 4, 'Filete de Atún Campomar 170g (Caja 48 und)', 'CAJA', 18, 5, 210.00, 245.00, 228.00),
('CO-002', 4, 'Trozo de Atún Florida 170g (Caja 48 und)', 'CAJA', 20, 5, 180.00, 215.00, 198.00),
('BE-001', 5, 'Café Altomayo Clásico Frasco 180g (Caja 12 und)', 'CAJA', 15, 5, 145.00, 175.00, 160.00)
ON DUPLICATE KEY UPDATE nombre=VALUES(nombre);

-- 5. Insertar Clientes (Minorista y Mayorista)
INSERT INTO clientes (tipo_documento, numero_documento, razon_social, direccion, telefono, email, tipo_cliente) VALUES
('DNI', '45892147', 'Juan Pérez Mendoza (Bodega La Esquina)', 'Av. España 1240, Trujillo', '944882211', 'bodegaesquina@gmail.com', 'MAYORISTA'),
('RUC', '20481235671', 'Comercial Distribuidora Norte S.A.C.', 'Av. Mansiche 820, Trujillo', '944556677', 'ventas@distribuidoranorte.pe', 'MAYORISTA'),
('DNI', '72341908', 'María Carmen Rodríguez', 'Urb. Primavera Mz. C Lote 4, Trujillo', '966332211', 'mariacarmen@gmail.com', 'MINORISTA')
ON DUPLICATE KEY UPDATE razon_social=VALUES(razon_social);

-- 6. Insertar Cotizaciones de ejemplo para el Dashboard Analítico
INSERT INTO cotizaciones (id_cotizacion, codigo_cotizacion, id_usuario, id_cliente, tipo_tarifa, subtotal, igv, total, estado) VALUES
(1, 'COT-2026-001', 1, 1, 'MAYORISTA', 2487.29, 447.71, 2935.00, 'APROBADA'),
(2, 'COT-2026-002', 2, 2, 'MAYORISTA', 1423.73, 256.27, 1680.00, 'FACTURADA'),
(3, 'COT-2026-003', 2, 3, 'MINORISTA', 440.68, 79.32, 520.00, 'PENDIENTE')
ON DUPLICATE KEY UPDATE total=VALUES(total);

INSERT INTO detalle_cotizacion (id_cotizacion, id_producto, cantidad, precio_unitario, subtotal_linea) VALUES
(1, 1, 10, 172.00, 1720.00),
(1, 4, 5, 91.00, 455.00),
(1, 6, 8, 95.00, 760.00),
(2, 2, 6, 152.00, 912.00),
(2, 8, 3, 228.00, 684.00),
(3, 1, 2, 185.00, 370.00),
(3, 10, 1, 175.00, 175.00);
