-- =============================================================================
-- UGAM - Script de creación de Base de Datos Relacional
-- Fase II: Diseño lógico → Modelo físico (PostgreSQL)
-- Fecha: Noviembre 2026
-- =============================================================================
-- Instrucciones:
--   1. Crear la base de datos (si aún no existe):
--        CREATE DATABASE ugam_db WITH ENCODING 'UTF8' LC_COLLATE='es_CO.UTF-8' LC_CTYPE='es_CO.UTF-8' TEMPLATE template0;
--   2. Conectarse a ugam_db y ejecutar este script completo.
-- =============================================================================

-- Extensiones útiles
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. CATÁLOGOS / LISTAS DESPLEGABLES
-- =============================================================================

-- Tipo de establecimiento (requerido por el Dashboard)
CREATE TABLE cat_tipo_establecimiento (
    id_tipo_establecimiento     SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(50) NOT NULL UNIQUE,
    activo                      BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO cat_tipo_establecimiento (nombre) VALUES
    ('Lavadero'),
    ('Montallantas'),
    ('Restaurante'),
    ('Otro');

-- Sexo
CREATE TABLE cat_sexo (
    id_sexo                     SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(30) NOT NULL UNIQUE
);

INSERT INTO cat_sexo (nombre) VALUES
    ('Mujer'),
    ('Hombre'),
    ('Intersexual');

-- Identidad de género
CREATE TABLE cat_identidad_genero (
    id_identidad_genero         SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(40) NOT NULL UNIQUE
);

INSERT INTO cat_identidad_genero (nombre) VALUES
    ('Femenino'),
    ('Masculino'),
    ('Mujer trans'),
    ('Hombre trans');

-- Orientación sexual
CREATE TABLE cat_orientacion_sexual (
    id_orientacion_sexual       SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(30) NOT NULL UNIQUE
);

INSERT INTO cat_orientacion_sexual (nombre) VALUES
    ('Lesbiana'),
    ('Gay'),
    ('Bisexual'),
    ('Heterosexual');

-- Zona
CREATE TABLE cat_zona (
    id_zona                     SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(20) NOT NULL UNIQUE
);

INSERT INTO cat_zona (nombre) VALUES
    ('Urbana'),
    ('Rural');

-- Grupo Sisbén
CREATE TABLE cat_grupo_sisben (
    id_grupo_sisben             SMALLSERIAL PRIMARY KEY,
    codigo                      VARCHAR(10) NOT NULL UNIQUE,
    descripcion                 VARCHAR(80) NOT NULL
);

INSERT INTO cat_grupo_sisben (codigo, descripcion) VALUES
    ('A1-A5', 'Pobreza extrema'),
    ('B1-B7', 'Pobreza moderada'),
    ('C1-C18', 'Población vulnerable'),
    ('D1-D21', 'Población no pobre, no vulnerable');

-- Tipo de aseguramiento
CREATE TABLE cat_tipo_aseguramiento (
    id_tipo_aseguramiento       SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(30) NOT NULL UNIQUE
);

INSERT INTO cat_tipo_aseguramiento (nombre) VALUES
    ('Subsidiado'),
    ('Contributivo');

-- Pueblo Indígena
CREATE TABLE cat_pueblo_indigena (
    id_pueblo_indigena          SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO cat_pueblo_indigena (nombre) VALUES
    ('Sikuani'),
    ('Betoy'),
    ('Makaguam'),
    ('Hitnu'),
    ('Uwa'),
    ('Inga'),
    ('Quitchua'),
    ('Otro');

-- Comunidad Indígena
CREATE TABLE cat_comunidad_indigena (
    id_comunidad_indigena       SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(60) NOT NULL UNIQUE
);

INSERT INTO cat_comunidad_indigena (nombre) VALUES
    ('Genarero'),
    ('Roqueros'),
    ('Julieros'),
    ('Velasqueros'),
    ('Parreros'),
    ('Cuiloto II'),
    ('Puyeros'),
    ('Macarieros'),
    ('Escuela Nueva'),
    ('Escuela Azul'),
    ('Laguna Tranquila'),
    ('Curipao'),
    ('Angosturas'),
    ('Esperanza'),
    ('Palma Real'),
    ('Cerro Cristal'),
    ('Kaliwirinare'),
    ('Antioqueñita');

-- Identidad Cultural
CREATE TABLE cat_identidad_cultural (
    id_identidad_cultural       SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO cat_identidad_cultural (nombre) VALUES
    ('Población Afrodescendiente'),
    ('Comunidades Negras'),
    ('Comunidades Palenqueras'),
    ('Población Raizal'),
    ('Pueblo Rrom - Gitano');

-- Hecho Victimizante
CREATE TABLE cat_hecho_victimizante (
    id_hecho_victimizante       SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(80) NOT NULL UNIQUE
);

INSERT INTO cat_hecho_victimizante (nombre) VALUES
    ('Acto Terrorista'),
    ('Amenaza'),
    ('Delitos contra la libertad y la integridad sexual'),
    ('Desaparición Forzada'),
    ('Desplazamiento Forzado'),
    ('Homicidio-Masacre'),
    ('Minas Antipersonales'),
    ('Secuestro'),
    ('Tortura'),
    ('Vinculación de NNA'),
    ('Despojo forzado de tierras'),
    ('Otro');

-- Estatus Migratorio
CREATE TABLE cat_estatus_migratorio (
    id_estatus_migratorio       SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(20) NOT NULL UNIQUE
);

INSERT INTO cat_estatus_migratorio (nombre) VALUES
    ('Regular'),
    ('Irregular'),
    ('Retornado');

-- Tipo de Discapacidad
CREATE TABLE cat_tipo_discapacidad (
    id_tipo_discapacidad        SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(40) NOT NULL UNIQUE
);

INSERT INTO cat_tipo_discapacidad (nombre) VALUES
    ('Psicosocial'),
    ('Intelectual'),
    ('Sordo Ceguera'),
    ('Talla Baja'),
    ('Auditiva'),
    ('Múltiple'),
    ('Física'),
    ('Visual o Baja Visión'),
    ('Cognitiva');

-- Estado de contrato / punto crítico
CREATE TABLE cat_estado (
    id_estado                   SMALLSERIAL PRIMARY KEY,
    nombre                      VARCHAR(30) NOT NULL UNIQUE
);

INSERT INTO cat_estado (nombre) VALUES
    ('Activo'),
    ('Finalizado'),
    ('Suspendido'),
    ('Identificado'),
    ('En seguimiento'),
    ('Atendido'),
    ('Cerrado');

-- =============================================================================
-- 2. ENTIDADES PRINCIPALES
-- =============================================================================

-- ----- Ingeniero / Contratista -----
CREATE TABLE ingeniero (
    id_ingeniero                SERIAL PRIMARY KEY,
    documento                   VARCHAR(20) NOT NULL UNIQUE,
    nombres                     VARCHAR(100) NOT NULL,
    apellidos                   VARCHAR(100) NOT NULL,
    telefono                    VARCHAR(20),
    email                       VARCHAR(120),
    profesion                   VARCHAR(80),
    activo                      BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE ingeniero IS 'Profesional contratado que realiza las visitas e informes';

-- ----- Supervisor de contrato -----
CREATE TABLE supervisor (
    id_supervisor               SERIAL PRIMARY KEY,
    documento                   VARCHAR(20) NOT NULL UNIQUE,
    nombres                     VARCHAR(100) NOT NULL,
    apellidos                   VARCHAR(100) NOT NULL,
    cargo                       VARCHAR(100),
    telefono                    VARCHAR(20),
    email                       VARCHAR(120),
    activo                      BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE supervisor IS 'Persona que revisa y certifica los informes mensuales';

-- ----- Contrato -----
CREATE TABLE contrato (
    id_contrato                 SERIAL PRIMARY KEY,
    id_ingeniero                INTEGER NOT NULL REFERENCES ingeniero(id_ingeniero),
    id_supervisor               INTEGER REFERENCES supervisor(id_supervisor),
    numero_contrato             VARCHAR(50) NOT NULL UNIQUE,
    objeto                      TEXT,
    fecha_inicio                DATE NOT NULL,
    fecha_fin                   DATE NOT NULL,
    id_estado                   SMALLINT NOT NULL DEFAULT 1 REFERENCES cat_estado(id_estado),
    valor_contrato              NUMERIC(15,2),
    observaciones               TEXT,
    fecha_creacion              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_fechas_contrato CHECK (fecha_fin >= fecha_inicio)
);

COMMENT ON TABLE contrato IS 'Contrato de aproximadamente 10 meses de cada ingeniero';
CREATE INDEX idx_contrato_ingeniero ON contrato(id_ingeniero);
CREATE INDEX idx_contrato_estado ON contrato(id_estado);

-- ----- Ubicación geográfica (normalizada) -----
CREATE TABLE ubicacion (
    id_ubicacion                SERIAL PRIMARY KEY,
    departamento                VARCHAR(60) NOT NULL,
    municipio                   VARCHAR(80) NOT NULL,
    vereda_zona                 VARCHAR(100),
    area_punto_afectado         VARCHAR(150),
    UNIQUE (departamento, municipio, vereda_zona, area_punto_afectado)
);

COMMENT ON TABLE ubicacion IS 'Ubicación geográfica normalizada (Departamento → Municipio → Vereda/Zona)';

-- ----- Predio / Establecimiento -----
CREATE TABLE predio (
    id_predio                   SERIAL PRIMARY KEY,
    nombre                      VARCHAR(150) NOT NULL,
    id_tipo_establecimiento     SMALLINT NOT NULL REFERENCES cat_tipo_establecimiento(id_tipo_establecimiento),
    id_ubicacion                INTEGER REFERENCES ubicacion(id_ubicacion),
    direccion                   VARCHAR(200),
    latitud                     NUMERIC(10,7),
    longitud                    NUMERIC(10,7),
    telefono                    VARCHAR(20),
    activo                      BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE predio IS 'Lugar físico visitado: lavadero, montallantas, restaurante u otro';
CREATE INDEX idx_predio_tipo ON predio(id_tipo_establecimiento);
CREATE INDEX idx_predio_ubicacion ON predio(id_ubicacion);

-- ----- Visita / Récord (entidad central) -----
CREATE TABLE visita (
    id_visita                   SERIAL PRIMARY KEY,
    id_contrato                 INTEGER NOT NULL REFERENCES contrato(id_contrato),
    id_predio                   INTEGER REFERENCES predio(id_predio),
    id_ubicacion                INTEGER REFERENCES ubicacion(id_ubicacion),
    fecha_visita                DATE NOT NULL,
    hora_visita                 TIME,
    objeto_actividad            VARCHAR(255),
    lugar                       VARCHAR(150),
    latitud                     NUMERIC(10,7),
    longitud                    NUMERIC(10,7),
    descripcion_actividades     TEXT,
    recomendaciones_compromisos TEXT,
    nombre_beneficiario         VARCHAR(150),
    observaciones               TEXT,
    fecha_creacion              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE visita IS 'Récord de visita/inspección – entidad central del sistema';
CREATE INDEX idx_visita_contrato ON visita(id_contrato);
CREATE INDEX idx_visita_predio ON visita(id_predio);
CREATE INDEX idx_visita_fecha ON visita(fecha_visita);
CREATE INDEX idx_visita_coords ON visita(latitud, longitud);

-- ----- Acta de Visita -----
CREATE TABLE acta (
    id_acta                     SERIAL PRIMARY KEY,
    id_visita                   INTEGER NOT NULL REFERENCES visita(id_visita) ON DELETE CASCADE,
    numero_acta                 VARCHAR(50),
    fecha_acta                  DATE NOT NULL,
    observaciones               TEXT,
    fecha_creacion              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE acta IS 'Acta asociada a una visita. Puede tener varias personas';
CREATE INDEX idx_acta_visita ON acta(id_visita);

-- ----- Personas que participan en el acta -----
CREATE TABLE persona_participante (
    id_persona                  SERIAL PRIMARY KEY,
    documento                   VARCHAR(20),
    tipo_documento              VARCHAR(10) DEFAULT 'CC',
    nombres                     VARCHAR(100) NOT NULL,
    apellidos                   VARCHAR(100),
    telefono                    VARCHAR(20),
    email                       VARCHAR(120),
    entidad_comunidad           VARCHAR(150),
    fecha_creacion              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE persona_participante IS 'Personas que participan en las actas';

-- Tabla intermedia N:M Acta ↔ Persona
CREATE TABLE acta_persona (
    id_acta                     INTEGER NOT NULL REFERENCES acta(id_acta) ON DELETE CASCADE,
    id_persona                  INTEGER NOT NULL REFERENCES persona_participante(id_persona),
    rol_en_acta                 VARCHAR(50),          -- Técnico, Beneficiario, Representante, etc.
    PRIMARY KEY (id_acta, id_persona)
);

-- ----- Enfoque Diferencial (opcional por visita) -----
CREATE TABLE enfoque_diferencial (
    id_enfoque                  SERIAL PRIMARY KEY,
    id_visita                   INTEGER NOT NULL UNIQUE REFERENCES visita(id_visita) ON DELETE CASCADE,
    
    -- Datos básicos de la persona/establecimiento atendido
    tipo_actividad              VARCHAR(100),
    fecha                       DATE,
    hora                        TIME,
    tipo_documento              VARCHAR(10),
    numero_documento            VARCHAR(20),
    nombres                     VARCHAR(100),
    apellidos                   VARCHAR(100),
    edad                        SMALLINT CHECK (edad IS NULL OR (edad >= 0 AND edad <= 120)),
    
    -- Variables demográficas
    id_sexo                     SMALLINT REFERENCES cat_sexo(id_sexo),
    id_identidad_genero         SMALLINT REFERENCES cat_identidad_genero(id_identidad_genero),
    id_orientacion_sexual       SMALLINT REFERENCES cat_orientacion_sexual(id_orientacion_sexual),
    id_zona                     SMALLINT REFERENCES cat_zona(id_zona),
    id_grupo_sisben             SMALLINT REFERENCES cat_grupo_sisben(id_grupo_sisben),
    id_tipo_aseguramiento       SMALLINT REFERENCES cat_tipo_aseguramiento(id_tipo_aseguramiento),
    eps                         VARCHAR(100),
    
    -- Etnia
    id_pueblo_indigena          SMALLINT REFERENCES cat_pueblo_indigena(id_pueblo_indigena),
    id_comunidad_indigena       SMALLINT REFERENCES cat_comunidad_indigena(id_comunidad_indigena),
    id_identidad_cultural       SMALLINT REFERENCES cat_identidad_cultural(id_identidad_cultural),
    
    -- Condiciones especiales de protección
    gestante                    BOOLEAN DEFAULT FALSE,
    id_hecho_victimizante       SMALLINT REFERENCES cat_hecho_victimizante(id_hecho_victimizante),
    madre_padre_cabeza_familia  BOOLEAN DEFAULT FALSE,
    id_estatus_migratorio       SMALLINT REFERENCES cat_estatus_migratorio(id_estatus_migratorio),
    habitante_calle             BOOLEAN DEFAULT FALSE,
    mujer_lactante              BOOLEAN DEFAULT FALSE,
    id_tipo_discapacidad        SMALLINT REFERENCES cat_tipo_discapacidad(id_tipo_discapacidad),
    
    -- Contacto
    direccion                   VARCHAR(200),
    telefono_celular            VARCHAR(20),
    
    observaciones               TEXT,
    fecha_creacion              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE enfoque_diferencial IS 'Registro opcional de enfoque diferencial y condiciones especiales por visita';
CREATE INDEX idx_enfoque_visita ON enfoque_diferencial(id_visita);

-- ----- Informe Mensual -----
CREATE TABLE informe_mensual (
    id_informe_mensual          SERIAL PRIMARY KEY,
    id_contrato                 INTEGER NOT NULL REFERENCES contrato(id_contrato),
    anio                        SMALLINT NOT NULL,
    mes                         SMALLINT NOT NULL CHECK (mes BETWEEN 1 AND 12),
    actividades_realizadas      TEXT,
    declaraciones_contratista   TEXT,
    certificacion_supervisor    TEXT,
    observaciones               TEXT,
    fecha_creacion              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id_contrato, anio, mes)
);

COMMENT ON TABLE informe_mensual IS 'Informe obligatorio mensual por contrato';
CREATE INDEX idx_informe_mensual_contrato ON informe_mensual(id_contrato);

-- Relación Informe Mensual ↔ Visitas del período (opcional pero útil)
CREATE TABLE informe_mensual_visita (
    id_informe_mensual          INTEGER NOT NULL REFERENCES informe_mensual(id_informe_mensual) ON DELETE CASCADE,
    id_visita                   INTEGER NOT NULL REFERENCES visita(id_visita),
    PRIMARY KEY (id_informe_mensual, id_visita)
);

-- ----- Informe Parcial -----
CREATE TABLE informe_parcial (
    id_informe_parcial          SERIAL PRIMARY KEY,
    id_contrato                 INTEGER NOT NULL REFERENCES contrato(id_contrato),
    id_informe_mensual          INTEGER REFERENCES informe_mensual(id_informe_mensual),
    titulo                      VARCHAR(150),
    periodo_descripcion         VARCHAR(100),
    observaciones               TEXT,
    fecha_creacion              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE informe_parcial IS 'Complemento del informe mensual con énfasis en evidencias fotográficas';
CREATE INDEX idx_informe_parcial_contrato ON informe_parcial(id_contrato);

-- ----- Evidencia (imágenes / archivos) -----
CREATE TABLE evidencia (
    id_evidencia                SERIAL PRIMARY KEY,
    -- Puede asociarse a una o varias entidades (se usa la más específica)
    id_visita                   INTEGER REFERENCES visita(id_visita) ON DELETE SET NULL,
    id_acta                     INTEGER REFERENCES acta(id_acta) ON DELETE SET NULL,
    id_informe_parcial          INTEGER REFERENCES informe_parcial(id_informe_parcial) ON DELETE SET NULL,
    id_informe_mensual          INTEGER REFERENCES informe_mensual(id_informe_mensual) ON DELETE SET NULL,
    
    nombre_archivo              VARCHAR(255) NOT NULL,
    ruta_archivo                VARCHAR(500) NOT NULL,          -- Ruta o URL del archivo
    tipo_mime                   VARCHAR(100),
    tamanio_bytes               BIGINT,
    descripcion                 VARCHAR(255),
    fecha_toma                  DATE,
    fecha_carga                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT chk_evidencia_asociada CHECK (
        id_visita IS NOT NULL OR id_acta IS NOT NULL OR 
        id_informe_parcial IS NOT NULL OR id_informe_mensual IS NOT NULL
    )
);

COMMENT ON TABLE evidencia IS 'Archivos fotográficos u otros evidencias asociados a visitas, actas o informes';
CREATE INDEX idx_evidencia_visita ON evidencia(id_visita);
CREATE INDEX idx_evidencia_acta ON evidencia(id_acta);
CREATE INDEX idx_evidencia_informe_parcial ON evidencia(id_informe_parcial);

-- =============================================================================
-- 3. VISTAS ÚTILES PARA EL DASHBOARD
-- =============================================================================

-- Resumen de visitas por contrato y mes
CREATE OR REPLACE VIEW vw_visitas_por_contrato_mes AS
SELECT 
    c.id_contrato,
    c.numero_contrato,
    i.nombres || ' ' || i.apellidos AS ingeniero,
    EXTRACT(YEAR FROM v.fecha_visita)::INT AS anio,
    EXTRACT(MONTH FROM v.fecha_visita)::INT AS mes,
    COUNT(*) AS total_visitas
FROM visita v
JOIN contrato c ON c.id_contrato = v.id_contrato
JOIN ingeniero i ON i.id_ingeniero = c.id_ingeniero
GROUP BY c.id_contrato, c.numero_contrato, i.nombres, i.apellidos, 
         EXTRACT(YEAR FROM v.fecha_visita), EXTRACT(MONTH FROM v.fecha_visita);

-- Conteo por tipo de establecimiento
CREATE OR REPLACE VIEW vw_visitas_por_tipo_establecimiento AS
SELECT 
    te.nombre AS tipo_establecimiento,
    COUNT(v.id_visita) AS total_visitas
FROM visita v
LEFT JOIN predio p ON p.id_predio = v.id_predio
LEFT JOIN cat_tipo_establecimiento te ON te.id_tipo_establecimiento = p.id_tipo_establecimiento
GROUP BY te.nombre
ORDER BY total_visitas DESC;

-- Puntos geográficos para el mapa
CREATE OR REPLACE VIEW vw_puntos_mapa AS
SELECT 
    v.id_visita,
    v.fecha_visita,
    COALESCE(v.latitud, p.latitud) AS latitud,
    COALESCE(v.longitud, p.longitud) AS longitud,
    COALESCE(p.nombre, v.nombre_beneficiario, v.lugar) AS etiqueta,
    te.nombre AS tipo_establecimiento,
    c.numero_contrato,
    i.nombres || ' ' || i.apellidos AS ingeniero
FROM visita v
JOIN contrato c ON c.id_contrato = v.id_contrato
JOIN ingeniero i ON i.id_ingeniero = c.id_ingeniero
LEFT JOIN predio p ON p.id_predio = v.id_predio
LEFT JOIN cat_tipo_establecimiento te ON te.id_tipo_establecimiento = p.id_tipo_establecimiento
WHERE COALESCE(v.latitud, p.latitud) IS NOT NULL
  AND COALESCE(v.longitud, p.longitud) IS NOT NULL;

-- Informe detallado: una fila por visita (filtrar por fecha o por mes)
CREATE OR REPLACE VIEW vw_informe_visitas AS
SELECT
    v.id_visita,
    v.fecha_visita,
    EXTRACT(YEAR FROM v.fecha_visita)::INT  AS anio,
    EXTRACT(MONTH FROM v.fecha_visita)::INT AS mes,
    TO_CHAR(v.fecha_visita, 'YYYY-MM')      AS anio_mes,
    v.hora_visita,
    v.objeto_actividad,
    v.lugar,
    v.nombre_beneficiario,
    v.descripcion_actividades,
    v.recomendaciones_compromisos,
    COALESCE(v.latitud, p.latitud)   AS latitud,
    COALESCE(v.longitud, p.longitud) AS longitud,
    p.nombre AS predio,
    te.nombre AS tipo_establecimiento,
    u.departamento,
    u.municipio,
    u.vereda_zona,
    c.id_contrato,
    c.numero_contrato,
    i.nombres || ' ' || i.apellidos AS ingeniero,
    (SELECT COUNT(*) FROM evidencia e WHERE e.id_visita = v.id_visita) AS cantidad_fotos
FROM visita v
JOIN contrato c ON c.id_contrato = v.id_contrato
JOIN ingeniero i ON i.id_ingeniero = c.id_ingeniero
LEFT JOIN predio p ON p.id_predio = v.id_predio
LEFT JOIN cat_tipo_establecimiento te ON te.id_tipo_establecimiento = p.id_tipo_establecimiento
LEFT JOIN ubicacion u ON u.id_ubicacion = COALESCE(v.id_ubicacion, p.id_ubicacion);

-- Totales por día
CREATE OR REPLACE VIEW vw_informe_por_fecha AS
SELECT
    fecha_visita,
    anio,
    mes,
    id_contrato,
    numero_contrato,
    ingeniero,
    COUNT(*) AS total_visitas,
    COUNT(*) FILTER (WHERE tipo_establecimiento = 'Lavadero')      AS lavaderos,
    COUNT(*) FILTER (WHERE tipo_establecimiento = 'Montallantas')  AS montallantas,
    COUNT(*) FILTER (WHERE tipo_establecimiento = 'Restaurante')   AS restaurantes,
    COUNT(*) FILTER (WHERE tipo_establecimiento IS DISTINCT FROM 'Lavadero'
                       AND tipo_establecimiento IS DISTINCT FROM 'Montallantas'
                       AND tipo_establecimiento IS DISTINCT FROM 'Restaurante') AS otros,
    SUM(cantidad_fotos) AS total_fotos
FROM vw_informe_visitas
GROUP BY fecha_visita, anio, mes, id_contrato, numero_contrato, ingeniero;

-- Totales por mes
CREATE OR REPLACE VIEW vw_informe_por_mes AS
SELECT
    anio,
    mes,
    anio_mes,
    id_contrato,
    numero_contrato,
    ingeniero,
    COUNT(*) AS total_visitas,
    COUNT(*) FILTER (WHERE tipo_establecimiento = 'Lavadero')      AS lavaderos,
    COUNT(*) FILTER (WHERE tipo_establecimiento = 'Montallantas')  AS montallantas,
    COUNT(*) FILTER (WHERE tipo_establecimiento = 'Restaurante')   AS restaurantes,
    COUNT(*) FILTER (WHERE tipo_establecimiento IS DISTINCT FROM 'Lavadero'
                       AND tipo_establecimiento IS DISTINCT FROM 'Montallantas'
                       AND tipo_establecimiento IS DISTINCT FROM 'Restaurante') AS otros,
    SUM(cantidad_fotos) AS total_fotos
FROM vw_informe_visitas
GROUP BY anio, mes, anio_mes, id_contrato, numero_contrato, ingeniero;

-- Ejemplos:
--   SELECT * FROM vw_informe_visitas WHERE fecha_visita = DATE '2026-03-15';
--   SELECT * FROM vw_informe_por_fecha WHERE fecha_visita BETWEEN DATE '2026-03-01' AND DATE '2026-03-31';
--   SELECT * FROM vw_informe_por_mes WHERE anio = 2026 AND mes = 3;
--   SELECT * FROM vw_informe_por_mes WHERE id_contrato = 1 ORDER BY anio, mes;

-- =============================================================================
-- 4. FUNCIÓN DE ACTUALIZACIÓN DE TIMESTAMP
-- =============================================================================

CREATE OR REPLACE FUNCTION fn_actualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_actualizacion = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_ingeniero_timestamp
    BEFORE UPDATE ON ingeniero
    FOR EACH ROW EXECUTE FUNCTION fn_actualizar_timestamp();

CREATE TRIGGER trg_contrato_timestamp
    BEFORE UPDATE ON contrato
    FOR EACH ROW EXECUTE FUNCTION fn_actualizar_timestamp();

CREATE TRIGGER trg_predio_timestamp
    BEFORE UPDATE ON predio
    FOR EACH ROW EXECUTE FUNCTION fn_actualizar_timestamp();

CREATE TRIGGER trg_visita_timestamp
    BEFORE UPDATE ON visita
    FOR EACH ROW EXECUTE FUNCTION fn_actualizar_timestamp();

CREATE TRIGGER trg_informe_mensual_timestamp
    BEFORE UPDATE ON informe_mensual
    FOR EACH ROW EXECUTE FUNCTION fn_actualizar_timestamp();

-- =============================================================================
-- FIN DEL SCRIPT
-- =============================================================================
-- Resumen de tablas creadas:
--   Catálogos + entidades de negocio + evidencias (fotos)
--   Sin puntos críticos ni campos de firma
--   Vistas: por contrato/mes, por tipo, mapa, informe por fecha e informe por mes
-- =============================================================================
