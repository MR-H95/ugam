-- =============================================================================
-- PASO 1 en pgAdmin
-- 1. Clic derecho en Databases -> Query Tool  (conectado a la base "postgres")
-- 2. Pega este archivo y pulsa Ejecutar (F5)
-- 3. Clic derecho en Databases -> Refresh. Debe aparecer ugam_db
-- =============================================================================

CREATE DATABASE ugam_db
    WITH ENCODING 'UTF8'
    TEMPLATE template0;
