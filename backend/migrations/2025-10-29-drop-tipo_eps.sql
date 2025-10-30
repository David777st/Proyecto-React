-- Eliminar columna tipo_eps de la tabla entidades y su índice si existe
USE gestor_archivos;

-- Eliminar índice si existe
SET @idx_exists := (
  SELECT COUNT(1)
  FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'entidades'
    AND INDEX_NAME = 'idx_tipo'
);

SET @drop_index_sql := IF(@idx_exists > 0, 'ALTER TABLE entidades DROP INDEX idx_tipo;', 'SELECT 1;');
PREPARE stmt FROM @drop_index_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Eliminar columna si existe
SET @col_exists := (
  SELECT COUNT(1)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'entidades'
    AND COLUMN_NAME = 'tipo_eps'
);

SET @drop_col_sql := IF(@col_exists > 0, 'ALTER TABLE entidades DROP COLUMN tipo_eps;', 'SELECT 1;');
PREPARE stmt2 FROM @drop_col_sql;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;


