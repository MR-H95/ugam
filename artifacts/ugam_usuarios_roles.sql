-- =============================================================================
-- UGAM - Módulo de Gestión de Usuarios, Roles y Permisos
-- Se ejecuta DESPUÉS de ugam_schema.sql
-- =============================================================================

-- =============================================================================
-- 1. TABLAS DE SEGURIDAD (RBAC)
-- =============================================================================

-- ----- Roles del sistema -----
CREATE TABLE rol (
    id_rol                      SMALLSERIAL PRIMARY KEY,
    codigo                      VARCHAR(30) NOT NULL UNIQUE,
    nombre                      VARCHAR(60) NOT NULL,
    descripcion                 TEXT,
    activo                      BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO rol (codigo, nombre, descripcion) VALUES
    ('ADMIN',       'Administrador',        'Acceso total al sistema. Gestión de usuarios, catálogos y todos los contratos.'),
    ('SUPERVISOR',  'Supervisor',           'Revisa y certifica informes. Puede ver todos los contratos y estadísticas.'),
    ('INGENIERO',   'Ingeniero / Contratista', 'Registra visitas, actas, enfoque diferencial e informes de SU contrato.'),
    ('CONSULTA',    'Solo Consulta',        'Solo lectura. Puede ver estadísticas y registros sin modificar.');

-- ----- Permisos (acciones del sistema) -----
CREATE TABLE permiso (
    id_permiso                  SMALLSERIAL PRIMARY KEY,
    codigo                      VARCHAR(50) NOT NULL UNIQUE,
    nombre                      VARCHAR(80) NOT NULL,
    modulo                      VARCHAR(40) NOT NULL,   -- VISITA, ACTA, INFORME, USUARIO, DASHBOARD, CATALOGO...
    descripcion                 TEXT
);

INSERT INTO permiso (codigo, nombre, modulo, descripcion) VALUES
    -- Dashboard
    ('DASHBOARD_VER',           'Ver Dashboard',                    'DASHBOARD', 'Acceso a la página principal y estadísticas'),
    ('DASHBOARD_FILTRAR_TODOS', 'Filtrar todos los contratos',      'DASHBOARD', 'Puede ver datos de todos los ingenieros'),
    
    -- Visitas / Récords
    ('VISITA_CREAR',            'Crear visita',                     'VISITA',    'Registrar nuevas visitas/récords'),
    ('VISITA_EDITAR',           'Editar visita',                    'VISITA',    'Modificar visitas existentes'),
    ('VISITA_ELIMINAR',         'Eliminar visita',                  'VISITA',    'Eliminar visitas'),
    ('VISITA_VER_PROPIAS',      'Ver visitas propias',              'VISITA',    'Ver solo las visitas de sus contratos'),
    ('VISITA_VER_TODAS',        'Ver todas las visitas',            'VISITA',    'Ver visitas de todos los contratos'),
    
    -- Actas
    ('ACTA_CREAR',              'Crear acta',                       'ACTA',      'Registrar actas de visita'),
    ('ACTA_EDITAR',             'Editar acta',                      'ACTA',      'Modificar actas'),
    ('ACTA_VER',                'Ver actas',                        'ACTA',      'Consultar actas'),
    
    -- Enfoque Diferencial
    ('ENFOQUE_CREAR',           'Crear enfoque diferencial',        'ENFOQUE',   'Registrar enfoque diferencial'),
    ('ENFOQUE_EDITAR',          'Editar enfoque diferencial',       'ENFOQUE',   'Modificar enfoque diferencial'),
    ('ENFOQUE_VER',             'Ver enfoque diferencial',          'ENFOQUE',   'Consultar enfoque diferencial'),
    
    -- Informes
    ('INFORME_CREAR',           'Crear informe',                    'INFORME',   'Crear informes mensuales/parciales'),
    ('INFORME_EDITAR',          'Editar informe',                   'INFORME',   'Modificar informes'),
    ('INFORME_CERTIFICAR',      'Certificar informe',               'INFORME',   'Firmar/certificar como supervisor'),
    ('INFORME_VER_PROPIOS',     'Ver informes propios',             'INFORME',   'Ver solo sus informes'),
    ('INFORME_VER_TODOS',       'Ver todos los informes',           'INFORME',   'Ver informes de todos'),
    
    -- Evidencias
    ('EVIDENCIA_SUBIR',         'Subir evidencias',                 'EVIDENCIA', 'Cargar imágenes/archivos'),
    ('EVIDENCIA_VER',           'Ver evidencias',                   'EVIDENCIA', 'Consultar evidencias'),
    ('EVIDENCIA_ELIMINAR',      'Eliminar evidencias',              'EVIDENCIA', 'Eliminar archivos'),
    
    -- Predios
    ('PREDIO_CREAR',            'Crear predio',                     'PREDIO',    'Registrar predios/establecimientos'),
    ('PREDIO_EDITAR',           'Editar predio',                    'PREDIO',    'Modificar predios'),
    ('PREDIO_VER',              'Ver predios',                      'PREDIO',    'Consultar predios'),
    
    -- Usuarios y seguridad
    ('USUARIO_CREAR',           'Crear usuarios',                   'USUARIO',   'Crear nuevos usuarios del sistema'),
    ('USUARIO_EDITAR',          'Editar usuarios',                  'USUARIO',   'Modificar usuarios'),
    ('USUARIO_ELIMINAR',        'Eliminar/desactivar usuarios',     'USUARIO',   'Desactivar usuarios'),
    ('USUARIO_VER',             'Ver usuarios',                     'USUARIO',   'Listar usuarios'),
    ('ROL_GESTIONAR',           'Gestionar roles y permisos',       'USUARIO',   'Asignar roles y permisos'),
    
    -- Catálogos
    ('CATALOGO_GESTIONAR',      'Gestionar catálogos',              'CATALOGO',  'Administrar listas desplegables');

-- ----- Relación Rol ↔ Permiso -----
CREATE TABLE rol_permiso (
    id_rol                      SMALLINT NOT NULL REFERENCES rol(id_rol) ON DELETE CASCADE,
    id_permiso                  SMALLINT NOT NULL REFERENCES permiso(id_permiso) ON DELETE CASCADE,
    PRIMARY KEY (id_rol, id_permiso)
);

-- Asignación de permisos por rol
-- ADMIN: todos los permisos
INSERT INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM rol r CROSS JOIN permiso p
WHERE r.codigo = 'ADMIN';

-- SUPERVISOR
INSERT INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM rol r CROSS JOIN permiso p
WHERE r.codigo = 'SUPERVISOR'
  AND p.codigo IN (
    'DASHBOARD_VER', 'DASHBOARD_FILTRAR_TODOS',
    'VISITA_VER_TODAS', 'VISITA_EDITAR',
    'ACTA_VER', 'ACTA_EDITAR',
    'ENFOQUE_VER', 'ENFOQUE_EDITAR',
    'INFORME_VER_TODOS', 'INFORME_CERTIFICAR', 'INFORME_EDITAR',
    'EVIDENCIA_VER', 'EVIDENCIA_SUBIR',
    'PREDIO_VER', 'PREDIO_EDITAR', 'PREDIO_CREAR'
  );

-- INGENIERO
INSERT INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM rol r CROSS JOIN permiso p
WHERE r.codigo = 'INGENIERO'
  AND p.codigo IN (
    'DASHBOARD_VER',
    'VISITA_CREAR', 'VISITA_EDITAR', 'VISITA_VER_PROPIAS',
    'ACTA_CREAR', 'ACTA_EDITAR', 'ACTA_VER',
    'ENFOQUE_CREAR', 'ENFOQUE_EDITAR', 'ENFOQUE_VER',
    'INFORME_CREAR', 'INFORME_EDITAR', 'INFORME_VER_PROPIOS',
    'EVIDENCIA_SUBIR', 'EVIDENCIA_VER',
    'PREDIO_CREAR', 'PREDIO_EDITAR', 'PREDIO_VER'
  );

-- CONSULTA (solo lectura)
INSERT INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM rol r CROSS JOIN permiso p
WHERE r.codigo = 'CONSULTA'
  AND p.codigo IN (
    'DASHBOARD_VER', 'DASHBOARD_FILTRAR_TODOS',
    'VISITA_VER_TODAS',
    'ACTA_VER',
    'ENFOQUE_VER',
    'INFORME_VER_TODOS',
    'EVIDENCIA_VER',
    'PREDIO_VER'
  );

-- ----- Usuario del sistema -----
CREATE TABLE usuario (
    id_usuario                  SERIAL PRIMARY KEY,
    username                    VARCHAR(50) NOT NULL UNIQUE,
    email                       VARCHAR(120) NOT NULL UNIQUE,
    password_hash               VARCHAR(255) NOT NULL,          -- Guardar siempre hasheado (bcrypt/argon2)
    nombres                     VARCHAR(100) NOT NULL,
    apellidos                   VARCHAR(100) NOT NULL,
    telefono                    VARCHAR(20),
    activo                      BOOLEAN NOT NULL DEFAULT TRUE,
    debe_cambiar_password       BOOLEAN NOT NULL DEFAULT TRUE,
    ultimo_acceso               TIMESTAMPTZ,
    intentos_fallidos           SMALLINT NOT NULL DEFAULT 0,
    bloqueado_hasta             TIMESTAMPTZ,
    fecha_creacion              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Vínculo opcional con las entidades de negocio
    id_ingeniero                INTEGER REFERENCES ingeniero(id_ingeniero),
    id_supervisor               INTEGER REFERENCES supervisor(id_supervisor)
);

COMMENT ON TABLE usuario IS 'Usuarios que inician sesión en el sistema. Se pueden vincular a un Ingeniero o Supervisor.';
CREATE INDEX idx_usuario_username ON usuario(username);
CREATE INDEX idx_usuario_activo ON usuario(activo);

-- ----- Relación Usuario ↔ Rol (un usuario puede tener varios roles) -----
CREATE TABLE usuario_rol (
    id_usuario                  INTEGER NOT NULL REFERENCES usuario(id_usuario) ON DELETE CASCADE,
    id_rol                      SMALLINT NOT NULL REFERENCES rol(id_rol),
    fecha_asignacion            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    asignado_por                INTEGER REFERENCES usuario(id_usuario),
    PRIMARY KEY (id_usuario, id_rol)
);

-- ----- Auditoría de accesos (opcional pero recomendado) -----
CREATE TABLE auditoria_acceso (
    id_auditoria                BIGSERIAL PRIMARY KEY,
    id_usuario                  INTEGER REFERENCES usuario(id_usuario),
    username_intento            VARCHAR(50),
    exito                       BOOLEAN NOT NULL,
    ip_address                  VARCHAR(45),
    user_agent                  TEXT,
    fecha                       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_auditoria_usuario ON auditoria_acceso(id_usuario);
CREATE INDEX idx_auditoria_fecha ON auditoria_acceso(fecha);

-- ----- Auditoría de acciones importantes (opcional) -----
CREATE TABLE auditoria_accion (
    id_auditoria_accion         BIGSERIAL PRIMARY KEY,
    id_usuario                  INTEGER REFERENCES usuario(id_usuario),
    accion                      VARCHAR(60) NOT NULL,           -- CREATE, UPDATE, DELETE, CERTIFICAR...
    tabla_afectada              VARCHAR(60),
    id_registro                 INTEGER,
    datos_anteriores            JSONB,
    datos_nuevos                JSONB,
    ip_address                  VARCHAR(45),
    fecha                       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_auditoria_accion_usuario ON auditoria_accion(id_usuario);
CREATE INDEX idx_auditoria_accion_fecha ON auditoria_accion(fecha);

-- =============================================================================
-- 2. FUNCIONES DE AYUDA PARA PERMISOS
-- =============================================================================

-- Verificar si un usuario tiene un permiso específico
CREATE OR REPLACE FUNCTION fn_usuario_tiene_permiso(
    p_id_usuario INTEGER,
    p_codigo_permiso VARCHAR
) RETURNS BOOLEAN AS $$
DECLARE
    v_tiene BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1
        FROM usuario_rol ur
        JOIN rol_permiso rp ON rp.id_rol = ur.id_rol
        JOIN permiso p ON p.id_permiso = rp.id_permiso
        JOIN rol r ON r.id_rol = ur.id_rol
        WHERE ur.id_usuario = p_id_usuario
          AND p.codigo = p_codigo_permiso
          AND r.activo = TRUE
    ) INTO v_tiene;
    
    RETURN COALESCE(v_tiene, FALSE);
END;
$$ LANGUAGE plpgsql STABLE;

-- Obtener todos los permisos de un usuario
CREATE OR REPLACE FUNCTION fn_permisos_usuario(p_id_usuario INTEGER)
RETURNS TABLE (codigo VARCHAR, nombre VARCHAR, modulo VARCHAR) AS $$
BEGIN
    RETURN QUERY
    SELECT DISTINCT p.codigo, p.nombre, p.modulo
    FROM usuario_rol ur
    JOIN rol_permiso rp ON rp.id_rol = ur.id_rol
    JOIN permiso p ON p.id_permiso = rp.id_permiso
    JOIN rol r ON r.id_rol = ur.id_rol
    WHERE ur.id_usuario = p_id_usuario
      AND r.activo = TRUE
    ORDER BY p.modulo, p.codigo;
END;
$$ LANGUAGE plpgsql STABLE;

-- Obtener los contratos que un usuario puede ver
-- (Ingeniero → solo los suyos; Supervisor/Admin → todos)
CREATE OR REPLACE FUNCTION fn_contratos_visibles(p_id_usuario INTEGER)
RETURNS TABLE (id_contrato INTEGER) AS $$
DECLARE
    v_es_admin_o_supervisor BOOLEAN;
    v_id_ingeniero INTEGER;
BEGIN
    -- ¿Tiene permiso de ver todos?
    SELECT fn_usuario_tiene_permiso(p_id_usuario, 'DASHBOARD_FILTRAR_TODOS')
    INTO v_es_admin_o_supervisor;
    
    IF v_es_admin_o_supervisor THEN
        RETURN QUERY SELECT c.id_contrato FROM contrato c;
    ELSE
        -- Solo los contratos del ingeniero vinculado
        SELECT u.id_ingeniero INTO v_id_ingeniero
        FROM usuario u WHERE u.id_usuario = p_id_usuario;
        
        IF v_id_ingeniero IS NOT NULL THEN
            RETURN QUERY
            SELECT c.id_contrato
            FROM contrato c
            WHERE c.id_ingeniero = v_id_ingeniero;
        END IF;
    END IF;
END;
$$ LANGUAGE plpgsql STABLE;

-- =============================================================================
-- 3. TRIGGER DE TIMESTAMP PARA USUARIO
-- =============================================================================

CREATE TRIGGER trg_usuario_timestamp
    BEFORE UPDATE ON usuario
    FOR EACH ROW EXECUTE FUNCTION fn_actualizar_timestamp();

-- =============================================================================
-- 4. USUARIO ADMINISTRADOR INICIAL
-- =============================================================================
-- Contraseña temporal: Admin123*  (¡cambiar inmediatamente!)
-- Hash generado con bcrypt (cost 12). En producción usar la librería de tu backend.
-- Este hash corresponde a 'Admin123*' – solo para primer acceso.

INSERT INTO usuario (
    username, email, password_hash, nombres, apellidos, 
    activo, debe_cambiar_password
) VALUES (
    'admin',
    'admin@ugam.local',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G2oQ.YHqKzqK.e',  -- Admin123*
    'Administrador',
    'del Sistema',
    TRUE,
    TRUE
);

-- Asignar rol ADMIN al usuario inicial
INSERT INTO usuario_rol (id_usuario, id_rol)
SELECT u.id_usuario, r.id_rol
FROM usuario u CROSS JOIN rol r
WHERE u.username = 'admin' AND r.codigo = 'ADMIN';

-- =============================================================================
-- 5. VISTAS ÚTILES DE SEGURIDAD
-- =============================================================================

CREATE OR REPLACE VIEW vw_usuarios_con_roles AS
SELECT 
    u.id_usuario,
    u.username,
    u.email,
    u.nombres || ' ' || u.apellidos AS nombre_completo,
    u.activo,
    u.ultimo_acceso,
    u.id_ingeniero,
    u.id_supervisor,
    STRING_AGG(r.nombre, ', ' ORDER BY r.nombre) AS roles
FROM usuario u
LEFT JOIN usuario_rol ur ON ur.id_usuario = u.id_usuario
LEFT JOIN rol r ON r.id_rol = ur.id_rol
GROUP BY u.id_usuario, u.username, u.email, u.nombres, u.apellidos, 
         u.activo, u.ultimo_acceso, u.id_ingeniero, u.id_supervisor;

CREATE OR REPLACE VIEW vw_matriz_permisos AS
SELECT 
    r.codigo AS rol,
    r.nombre AS rol_nombre,
    p.modulo,
    p.codigo AS permiso,
    p.nombre AS permiso_nombre
FROM rol r
JOIN rol_permiso rp ON rp.id_rol = r.id_rol
JOIN permiso p ON p.id_permiso = rp.id_permiso
ORDER BY r.codigo, p.modulo, p.codigo;

-- =============================================================================
-- FIN DEL MÓDULO DE USUARIOS Y ROLES
-- =============================================================================
-- Resumen:
--   • 4 roles: ADMIN, SUPERVISOR, INGENIERO, CONSULTA
--   • 30+ permisos granulares por módulo
--   • Usuario puede tener varios roles
--   • Vínculo opcional usuario ↔ ingeniero / supervisor
--   • Funciones para verificar permisos y contratos visibles
--   • Auditoría de accesos y acciones
--   • Usuario admin inicial (cambiar contraseña al primer ingreso)
-- =============================================================================
