-- ========================================
-- Esquema de Base de Datos - Gestor de Archivos
-- ========================================

-- Crear base de datos si no existe
CREATE DATABASE IF NOT EXISTS gestor_archivos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gestor_archivos;

-- ========================================
-- TABLA: usuarios
-- Descripción: Almacena información de usuarios del sistema
-- ========================================
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(20) NULL,
    rol ENUM('admin', 'usuario') NOT NULL DEFAULT 'usuario',
    activo TINYINT(1) NOT NULL DEFAULT 1,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_rol (rol),
    INDEX idx_activo (activo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- TABLA: entidades
-- Descripción: Almacena información de EPS y entidades
-- ========================================
CREATE TABLE IF NOT EXISTS entidades (
    id_entidad INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- TABLA: ambitos_atencion
-- Descripción: Almacena los ámbitos de atención
-- ========================================
CREATE TABLE IF NOT EXISTS ambitos_atencion (
    id_ambito INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    estado TINYINT(1) NOT NULL DEFAULT 1,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- TABLA: tipos_soporte
-- Descripción: Almacena los tipos de soporte disponibles
-- ========================================
CREATE TABLE IF NOT EXISTS tipos_soporte (
    id_tipo INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    estado TINYINT(1) NOT NULL DEFAULT 1,
    INDEX idx_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- TABLA: facturas
-- Descripción: Almacena información de facturas
-- ========================================
CREATE TABLE IF NOT EXISTS facturas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_factura VARCHAR(100) NOT NULL UNIQUE,
    fecha_carga DATETIME NOT NULL,
    estado ENUM('PENDIENTE', 'APROBADA', 'RECHAZADA', 'PROCESADA') NOT NULL DEFAULT 'PENDIENTE',
    usuario_id INT NOT NULL,
    entidad_id INT NOT NULL,
    ambito_id INT NOT NULL,
    archivo_pdf VARCHAR(500) NULL,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_facturas_usuario FOREIGN KEY (usuario_id) 
        REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT fk_facturas_entidad FOREIGN KEY (entidad_id) 
        REFERENCES entidades(id_entidad) ON DELETE CASCADE,
    CONSTRAINT fk_facturas_ambito FOREIGN KEY (ambito_id) 
        REFERENCES ambitos_atencion(id_ambito) ON DELETE CASCADE,
    INDEX idx_numero_factura (numero_factura),
    INDEX idx_estado (estado),
    INDEX idx_usuario (usuario_id),
    INDEX idx_fecha_carga (fecha_carga)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- TABLA: soportes
-- Descripción: Almacena documentos de soporte asociados a facturas
-- ========================================
CREATE TABLE IF NOT EXISTS soportes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_asignado VARCHAR(200) NOT NULL,
    comentario_revision TEXT NULL,
    fecha_subida DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tipo_id INT NOT NULL,
    estado ENUM('PENDIENTE', 'APROBADO', 'RECHAZADO') NOT NULL DEFAULT 'PENDIENTE',
    estado_revision ENUM('PENDIENTE', 'EN_REVISION', 'COMPLETADO') NOT NULL DEFAULT 'PENDIENTE',
    archivo_pdf VARCHAR(500) NULL,
    factura_id INT NULL,
    CONSTRAINT fk_soportes_tipo FOREIGN KEY (tipo_id) 
        REFERENCES tipos_soporte(id_tipo) ON DELETE CASCADE,
    CONSTRAINT fk_soportes_factura FOREIGN KEY (factura_id) 
        REFERENCES facturas(id) ON DELETE SET NULL,
    INDEX idx_estado (estado),
    INDEX idx_estado_revision (estado_revision),
    INDEX idx_factura (factura_id),
    INDEX idx_tipo (tipo_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- DATOS INICIALES - USUARIOS
-- Basado en la estructura real de la base de datos
-- ========================================
INSERT INTO usuarios (id, nombre, apellido, email, password_hash, telefono, rol, activo, fecha_creacion) VALUES
(1, 'Admin', 'Sistema', 'admin@gestorarchivos.com', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa8b8f60d7e8b6c8', NULL, 'admin', 1, '2025-09-17 16:24:16'),
(3, 'Facturador', 'Principal', 'facturador1@empresa.com', '3f4e095e7120a7228ddee7bce191e3ef89b29ef157f4717332f...', NULL, 'usuario', 1, '2025-10-20 15:33:15'),
(4, 'Facturador', 'Secundario', 'facturador2@empresa.com', '3f4e095e7120a7228ddee7bce191e3ef89b29ef157f4717332f...', NULL, 'usuario', 1, '2025-10-20 15:33:15'),
(5, 'Facturador', 'Junior', 'facturador3@empresa.com', '3f4e095e7120a7228ddee7bce191e3ef89b29ef157f4717332f...', NULL, 'usuario', 1, '2025-10-20 15:33:15'),
(6, 'Facturador', 'Senior', 'facturador4@empresa.com', '3f4e095e7120a7228ddee7bce191e3ef89b29ef157f4717332f...', NULL, 'usuario', 1, '2025-10-20 15:33:15'),
(8, 'facturador', '8', 'facturador8@empresa.com', 'facturador8', NULL, 'usuario', 1, '2025-10-23 14:21:49'),
(9, 'Facturador', '777', 'facturador777@empresa.co', 'facturador777', NULL, 'admin', 1, '2025-10-23 16:38:22');

-- ========================================
-- DATOS INICIALES - ENTIDADES
-- ========================================
INSERT INTO entidades (id_entidad, nombre, fecha_creacion) VALUES
(1, 'EPS Sura', '2024-01-01 00:00:00'),
(2, 'Sanitas', '2024-01-01 00:00:00'),
(3, 'Compensar', '2024-01-01 00:00:00');

-- ========================================
-- DATOS INICIALES - ÁMBITOS
-- ========================================
INSERT INTO ambitos_atencion (id_ambito, nombre, estado, fecha_creacion) VALUES
(1, 'Medicina General', 1, '2024-01-01 00:00:00'),
(2, 'Especialidades', 1, '2024-01-01 00:00:00'),
(3, 'Urgencias', 1, '2024-01-01 00:00:00');

-- ========================================
-- DATOS INICIALES - TIPOS DE SOPORTE
-- ========================================
INSERT INTO tipos_soporte (id_tipo, nombre, estado) VALUES
(1, 'Factura', 1),
(2, 'Recibo', 1),
(3, 'Contrato', 1),
(4, 'Certificado', 1),
(5, 'Informe Médico', 1);

-- ========================================
-- Verificar estructuras de tablas
-- ========================================
SHOW TABLES;

-- Mostrar estructura de cada tabla
DESCRIBE usuarios;
DESCRIBE entidades;
DESCRIBE ambitos_atencion;
DESCRIBE tipos_soporte;
DESCRIBE facturas;
DESCRIBE soportes;

