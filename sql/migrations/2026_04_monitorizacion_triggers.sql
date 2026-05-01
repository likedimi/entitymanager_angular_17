-- =============================================
-- Migración: Corrección y creación de triggers de monitorización
-- Fecha: 19/04/2026
-- Descripción: 
--   1. Corrige 12 triggers obsoletos (asistencia, histo_cuotas, histo_cuotas_linea_alumno,
--      histo_cuotas_linea_asegurado, histo_cuotas_linea_socio, horario)
--   2. Crea 2 triggers nuevos (histo_prevision INS + UPD)
-- =============================================

-- =============================================================================
-- 1. ASISTENCIA - INSERT (corregir obsoleto)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_asistencia_ins')
    DROP TRIGGER [dbo].[tg_asistencia_ins];
GO

CREATE TRIGGER [dbo].[tg_asistencia_ins] ON [dbo].[asistencia]
AFTER INSERT AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
        SELECT 
            'asistencia',
            'insert',
            i.id_usr_trans,
            i.id_asistencia,
            'ALTA_ASISTENCIA',
            GETDATE(),
            CONCAT(p.nombre, ' ', p.apellido1, ' - ', m.codigo, ' (', CONVERT(VARCHAR(10), i.fecha, 103), ') - ', CASE WHEN i.asistio = 1 THEN 'Asistió' ELSE 'No asistió' END),
            NULL
        FROM inserted i
        INNER JOIN alumno a ON a.id_alumno = i.id_alumno
        INNER JOIN persona p ON p.id_persona = a.id_alumno
        INNER JOIN materia m ON m.id_materia = i.id_materia;
    END
END
GO

-- =============================================================================
-- 2. ASISTENCIA - UPDATE (corregir obsoleto)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_asistencia_upd')
    DROP TRIGGER [dbo].[tg_asistencia_upd];
GO

CREATE TRIGGER [dbo].[tg_asistencia_upd] ON [dbo].[asistencia]
AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    DECLARE @cambios_json NVARCHAR(MAX);

    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        SELECT @cambios_json = (
            SELECT campo, anterior, nuevo
            FROM (
                SELECT 'ASISTIO' AS campo, 
                       CASE WHEN d.asistio = 1 THEN 'SI' ELSE 'NO' END AS anterior, 
                       CASE WHEN i.asistio = 1 THEN 'SI' ELSE 'NO' END AS nuevo
                FROM inserted i INNER JOIN deleted d ON d.id_asistencia = i.id_asistencia
                WHERE d.asistio != i.asistio

                UNION ALL
                SELECT 'RETRASO', 
                       CAST(d.retraso AS NVARCHAR(10)), 
                       CAST(i.retraso AS NVARCHAR(10))
                FROM inserted i INNER JOIN deleted d ON d.id_asistencia = i.id_asistencia
                WHERE d.retraso != i.retraso

                UNION ALL
                SELECT 'FECHA', 
                       CONVERT(VARCHAR(10), d.fecha, 103), 
                       CONVERT(VARCHAR(10), i.fecha, 103)
                FROM inserted i INNER JOIN deleted d ON d.id_asistencia = i.id_asistencia
                WHERE d.fecha != i.fecha
            ) cambios
            FOR JSON PATH
        );

        IF @cambios_json IS NOT NULL AND @cambios_json != '[]'
        BEGIN
            INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
            SELECT 
                'asistencia',
                'update',
                i.id_usr_trans,
                i.id_asistencia,
                'MODIFICACION_ASISTENCIA',
                GETDATE(),
                CONCAT(p.nombre, ' ', p.apellido1, ' - ', m.codigo, ' (', CONVERT(VARCHAR(10), i.fecha, 103), ')'),
                @cambios_json
            FROM inserted i
            INNER JOIN alumno a ON a.id_alumno = i.id_alumno
            INNER JOIN persona p ON p.id_persona = a.id_alumno
            INNER JOIN materia m ON m.id_materia = i.id_materia;
        END
    END
END
GO

-- =============================================================================
-- 3. HISTO_CUOTAS - INSERT (corregir obsoleto)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_histo_cuotas_ins')
    DROP TRIGGER [dbo].[tg_histo_cuotas_ins];
GO

CREATE TRIGGER [dbo].[tg_histo_cuotas_ins] ON [dbo].[histo_cuotas]
AFTER INSERT AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
        SELECT 
            'histo_cuotas',
            'insert',
            i.id_usr_trans,
            i.id_histo_cuota,
            'ALTA_CUOTA',
            GETDATE(),
            CONCAT(tp.codigo, ' - ', p.nombre, ' ', p.apellido1, ' (', ISNULL(CAST(i.anyo AS NVARCHAR(10)), ISNULL(cm.codigo, '')), ')'),
            NULL
        FROM inserted i
        LEFT JOIN tipo_persona tp ON tp.id_tipopersona = i.id_tipopersona
        LEFT JOIN persona p ON p.id_persona = i.id_persona
        LEFT JOIN curso_matricula cm ON cm.id_curso_matricula = i.id_curso_matricula;
    END
END
GO

-- =============================================================================
-- 4. HISTO_CUOTAS - UPDATE (corregir obsoleto)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_histo_cuotas_upd')
    DROP TRIGGER [dbo].[tg_histo_cuotas_upd];
GO

CREATE TRIGGER [dbo].[tg_histo_cuotas_upd] ON [dbo].[histo_cuotas]
AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    DECLARE @cambios_json NVARCHAR(MAX);

    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        SELECT @cambios_json = (
            SELECT campo, anterior, nuevo
            FROM (
                SELECT 'ACTIVO' AS campo, 
                       CASE WHEN d.activo = 1 THEN 'SI' ELSE 'NO' END AS anterior, 
                       CASE WHEN i.activo = 1 THEN 'SI' ELSE 'NO' END AS nuevo
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota = i.id_histo_cuota
                WHERE ISNULL(d.activo, 0) != ISNULL(i.activo, 0)

                UNION ALL
                SELECT 'OBSERVACIONES', 
                       ISNULL(d.observaciones, '-'), 
                       ISNULL(i.observaciones, '-')
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota = i.id_histo_cuota
                WHERE ISNULL(d.observaciones, '') != ISNULL(i.observaciones, '')
            ) cambios
            FOR JSON PATH
        );

        IF @cambios_json IS NOT NULL AND @cambios_json != '[]'
        BEGIN
            INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
            SELECT 
                'histo_cuotas',
                'update',
                i.id_usr_trans,
                i.id_histo_cuota,
                'MODIFICACION_CUOTA',
                GETDATE(),
                CONCAT(tp.codigo, ' - ', p.nombre, ' ', p.apellido1, ' (', ISNULL(CAST(i.anyo AS NVARCHAR(10)), ISNULL(cm.codigo, '')), ')'),
                @cambios_json
            FROM inserted i
            LEFT JOIN tipo_persona tp ON tp.id_tipopersona = i.id_tipopersona
            LEFT JOIN persona p ON p.id_persona = i.id_persona
            LEFT JOIN curso_matricula cm ON cm.id_curso_matricula = i.id_curso_matricula;
        END
    END
END
GO

-- =============================================================================
-- 5. HISTO_CUOTAS_LINEA_ALUMNO - INSERT (corregir obsoleto)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_histo_cuotas_linea_alumno_ins')
    DROP TRIGGER [dbo].[tg_histo_cuotas_linea_alumno_ins];
GO

CREATE TRIGGER [dbo].[tg_histo_cuotas_linea_alumno_ins] ON [dbo].[histo_cuotas_linea_alumno]
AFTER INSERT AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
        SELECT 
            'histo_cuotas_linea_alumno',
            'insert',
            i.id_usr_trans,
            i.id_histo_cuota_linea_alumno,
            'ALTA_PAGO_ALUMNO',
            GETDATE(),
            CONCAT(p.nombre, ' ', p.apellido1, ' - ', CAST(i.qtt_pagada AS NVARCHAR(20)), '€ (', CONVERT(VARCHAR(10), i.fecha_pago, 103), ')'),
            NULL
        FROM inserted i
        INNER JOIN histo_cuotas hc ON hc.id_histo_cuota = i.id_histo_cuota
        INNER JOIN persona p ON p.id_persona = hc.id_persona;
    END
END
GO

-- =============================================================================
-- 6. HISTO_CUOTAS_LINEA_ALUMNO - UPDATE (corregir obsoleto)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_histo_cuotas_linea_alumno_upd')
    DROP TRIGGER [dbo].[tg_histo_cuotas_linea_alumno_upd];
GO

CREATE TRIGGER [dbo].[tg_histo_cuotas_linea_alumno_upd] ON [dbo].[histo_cuotas_linea_alumno]
AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    DECLARE @cambios_json NVARCHAR(MAX);

    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        SELECT @cambios_json = (
            SELECT campo, anterior, nuevo
            FROM (
                SELECT 'IMPORTE_PAGADO' AS campo, 
                       CAST(d.qtt_pagada AS NVARCHAR(20)) AS anterior, 
                       CAST(i.qtt_pagada AS NVARCHAR(20)) AS nuevo
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_alumno = i.id_histo_cuota_linea_alumno
                WHERE d.qtt_pagada != i.qtt_pagada

                UNION ALL
                SELECT 'FECHA_PAGO', 
                       CONVERT(VARCHAR(10), d.fecha_pago, 103), 
                       CONVERT(VARCHAR(10), i.fecha_pago, 103)
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_alumno = i.id_histo_cuota_linea_alumno
                WHERE d.fecha_pago != i.fecha_pago

                UNION ALL
                SELECT 'OBSERVACIONES', 
                       ISNULL(d.observaciones, '-'), 
                       ISNULL(i.observaciones, '-')
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_alumno = i.id_histo_cuota_linea_alumno
                WHERE ISNULL(d.observaciones, '') != ISNULL(i.observaciones, '')

                UNION ALL
                SELECT 'TIPO_PAGO', 
                       CAST(d.tipopago AS NVARCHAR(10)), 
                       CAST(i.tipopago AS NVARCHAR(10))
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_alumno = i.id_histo_cuota_linea_alumno
                WHERE d.tipopago != i.tipopago
            ) cambios
            FOR JSON PATH
        );

        IF @cambios_json IS NOT NULL AND @cambios_json != '[]'
        BEGIN
            INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
            SELECT 
                'histo_cuotas_linea_alumno',
                'update',
                i.id_usr_trans,
                i.id_histo_cuota_linea_alumno,
                'MODIFICACION_PAGO_ALUMNO',
                GETDATE(),
                CONCAT(p.nombre, ' ', p.apellido1, ' - ', CAST(i.qtt_pagada AS NVARCHAR(20)), '€ (', CONVERT(VARCHAR(10), i.fecha_pago, 103), ')'),
                @cambios_json
            FROM inserted i
            INNER JOIN histo_cuotas hc ON hc.id_histo_cuota = i.id_histo_cuota
            INNER JOIN persona p ON p.id_persona = hc.id_persona;
        END
    END
END
GO

-- =============================================================================
-- 7. HISTO_CUOTAS_LINEA_ASEGURADO - INSERT (corregir obsoleto)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_histo_cuotas_linea_asegurado_ins')
    DROP TRIGGER [dbo].[tg_histo_cuotas_linea_asegurado_ins];
GO

CREATE TRIGGER [dbo].[tg_histo_cuotas_linea_asegurado_ins] ON [dbo].[histo_cuotas_linea_asegurado]
AFTER INSERT AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
        SELECT 
            'histo_cuotas_linea_asegurado',
            'insert',
            i.id_usr_trans,
            i.id_histo_cuota_linea_asegurado,
            'ALTA_PAGO_ASEGURADO',
            GETDATE(),
            CONCAT(p.nombre, ' ', p.apellido1, ' - ', CAST(i.qtt_pagada AS NVARCHAR(20)), '€ (', ISNULL(CONVERT(VARCHAR(10), i.fecha_pago, 103), '-'), ')'),
            NULL
        FROM inserted i
        INNER JOIN histo_cuotas hc ON hc.id_histo_cuota = i.id_histo_cuota
        INNER JOIN persona p ON p.id_persona = hc.id_persona;
    END
END
GO

-- =============================================================================
-- 8. HISTO_CUOTAS_LINEA_ASEGURADO - UPDATE (corregir obsoleto)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_histo_cuotas_linea_asegurado_upd')
    DROP TRIGGER [dbo].[tg_histo_cuotas_linea_asegurado_upd];
GO

CREATE TRIGGER [dbo].[tg_histo_cuotas_linea_asegurado_upd] ON [dbo].[histo_cuotas_linea_asegurado]
AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    DECLARE @cambios_json NVARCHAR(MAX);

    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        SELECT @cambios_json = (
            SELECT campo, anterior, nuevo
            FROM (
                SELECT 'IMPORTE_PAGADO' AS campo, 
                       CAST(ISNULL(d.qtt_pagada, 0) AS NVARCHAR(20)) AS anterior, 
                       CAST(ISNULL(i.qtt_pagada, 0) AS NVARCHAR(20)) AS nuevo
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_asegurado = i.id_histo_cuota_linea_asegurado
                WHERE ISNULL(d.qtt_pagada, 0) != ISNULL(i.qtt_pagada, 0)

                UNION ALL
                SELECT 'FECHA_PAGO', 
                       ISNULL(CONVERT(VARCHAR(10), d.fecha_pago, 103), '-'), 
                       ISNULL(CONVERT(VARCHAR(10), i.fecha_pago, 103), '-')
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_asegurado = i.id_histo_cuota_linea_asegurado
                WHERE ISNULL(CONVERT(VARCHAR(10), d.fecha_pago, 120), '') != ISNULL(CONVERT(VARCHAR(10), i.fecha_pago, 120), '')

                UNION ALL
                SELECT 'OBSERVACIONES', 
                       ISNULL(d.observaciones, '-'), 
                       ISNULL(i.observaciones, '-')
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_asegurado = i.id_histo_cuota_linea_asegurado
                WHERE ISNULL(d.observaciones, '') != ISNULL(i.observaciones, '')

                UNION ALL
                SELECT 'TIPO_PAGO', 
                       CAST(d.tipopago AS NVARCHAR(10)), 
                       CAST(i.tipopago AS NVARCHAR(10))
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_asegurado = i.id_histo_cuota_linea_asegurado
                WHERE d.tipopago != i.tipopago
            ) cambios
            FOR JSON PATH
        );

        IF @cambios_json IS NOT NULL AND @cambios_json != '[]'
        BEGIN
            INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
            SELECT 
                'histo_cuotas_linea_asegurado',
                'update',
                i.id_usr_trans,
                i.id_histo_cuota_linea_asegurado,
                'MODIFICACION_PAGO_ASEGURADO',
                GETDATE(),
                CONCAT(p.nombre, ' ', p.apellido1, ' - ', CAST(ISNULL(i.qtt_pagada, 0) AS NVARCHAR(20)), '€ (', ISNULL(CONVERT(VARCHAR(10), i.fecha_pago, 103), '-'), ')'),
                @cambios_json
            FROM inserted i
            INNER JOIN histo_cuotas hc ON hc.id_histo_cuota = i.id_histo_cuota
            INNER JOIN persona p ON p.id_persona = hc.id_persona;
        END
    END
END
GO

-- =============================================================================
-- 9. HISTO_CUOTAS_LINEA_SOCIO - INSERT (corregir obsoleto - era SELECT 1)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_histo_cuotas_linea_socio_ins')
    DROP TRIGGER [dbo].[tg_histo_cuotas_linea_socio_ins];
GO

CREATE TRIGGER [dbo].[tg_histo_cuotas_linea_socio_ins] ON [dbo].[histo_cuotas_linea_socio]
AFTER INSERT AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
        SELECT 
            'histo_cuotas_linea_socio',
            'insert',
            i.id_usr_trans,
            i.id_histo_cuota_linea_socio,
            'ALTA_PAGO_SOCIO',
            GETDATE(),
            CONCAT(p.nombre, ' ', p.apellido1, ' - ', CAST(ISNULL(i.qtt_pagada, 0) AS NVARCHAR(20)), '€ (', ISNULL(CONVERT(VARCHAR(10), i.fecha_pago, 103), '-'), ')'),
            NULL
        FROM inserted i
        INNER JOIN histo_cuotas hc ON hc.id_histo_cuota = i.id_histo_cuota
        INNER JOIN persona p ON p.id_persona = hc.id_persona;
    END
END
GO

-- =============================================================================
-- 10. HISTO_CUOTAS_LINEA_SOCIO - UPDATE (corregir obsoleto)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_histo_cuotas_linea_socio_upd')
    DROP TRIGGER [dbo].[tg_histo_cuotas_linea_socio_upd];
GO

CREATE TRIGGER [dbo].[tg_histo_cuotas_linea_socio_upd] ON [dbo].[histo_cuotas_linea_socio]
AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    DECLARE @cambios_json NVARCHAR(MAX);

    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        SELECT @cambios_json = (
            SELECT campo, anterior, nuevo
            FROM (
                SELECT 'IMPORTE_PAGADO' AS campo, 
                       CAST(ISNULL(d.qtt_pagada, 0) AS NVARCHAR(20)) AS anterior, 
                       CAST(ISNULL(i.qtt_pagada, 0) AS NVARCHAR(20)) AS nuevo
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_socio = i.id_histo_cuota_linea_socio
                WHERE ISNULL(d.qtt_pagada, 0) != ISNULL(i.qtt_pagada, 0)

                UNION ALL
                SELECT 'FECHA_PAGO', 
                       ISNULL(CONVERT(VARCHAR(10), d.fecha_pago, 103), '-'), 
                       ISNULL(CONVERT(VARCHAR(10), i.fecha_pago, 103), '-')
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_socio = i.id_histo_cuota_linea_socio
                WHERE ISNULL(CONVERT(VARCHAR(10), d.fecha_pago, 120), '') != ISNULL(CONVERT(VARCHAR(10), i.fecha_pago, 120), '')

                UNION ALL
                SELECT 'MENSUALIDAD', 
                       CAST(ISNULL(d.mensualidad, 0) AS NVARCHAR(10)), 
                       CAST(ISNULL(i.mensualidad, 0) AS NVARCHAR(10))
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_socio = i.id_histo_cuota_linea_socio
                WHERE ISNULL(d.mensualidad, 0) != ISNULL(i.mensualidad, 0)

                UNION ALL
                SELECT 'OBSERVACIONES', 
                       ISNULL(d.observaciones, '-'), 
                       ISNULL(i.observaciones, '-')
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_socio = i.id_histo_cuota_linea_socio
                WHERE ISNULL(d.observaciones, '') != ISNULL(i.observaciones, '')

                UNION ALL
                SELECT 'TIPO_PAGO', 
                       CAST(d.tipopago AS NVARCHAR(10)), 
                       CAST(i.tipopago AS NVARCHAR(10))
                FROM inserted i INNER JOIN deleted d ON d.id_histo_cuota_linea_socio = i.id_histo_cuota_linea_socio
                WHERE d.tipopago != i.tipopago
            ) cambios
            FOR JSON PATH
        );

        IF @cambios_json IS NOT NULL AND @cambios_json != '[]'
        BEGIN
            INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
            SELECT 
                'histo_cuotas_linea_socio',
                'update',
                i.id_usr_trans,
                i.id_histo_cuota_linea_socio,
                'MODIFICACION_PAGO_SOCIO',
                GETDATE(),
                CONCAT(p.nombre, ' ', p.apellido1, ' - ', CAST(ISNULL(i.qtt_pagada, 0) AS NVARCHAR(20)), '€ (', ISNULL(CONVERT(VARCHAR(10), i.fecha_pago, 103), '-'), ')'),
                @cambios_json
            FROM inserted i
            INNER JOIN histo_cuotas hc ON hc.id_histo_cuota = i.id_histo_cuota
            INNER JOIN persona p ON p.id_persona = hc.id_persona;
        END
    END
END
GO

-- =============================================================================
-- 11. HORARIO - INSERT (corregir obsoleto)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_horario_ins')
    DROP TRIGGER [dbo].[tg_horario_ins];
GO

CREATE TRIGGER [dbo].[tg_horario_ins] ON [dbo].[horario]
AFTER INSERT AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
        SELECT 
            'horario',
            'insert',
            i.id_usr_trans,
            i.id_horario,
            'ALTA_HORARIO',
            GETDATE(),
            CONCAT(i.desde, ' - ', i.hasta),
            NULL
        FROM inserted i;
    END
END
GO

-- =============================================================================
-- 12. HORARIO - UPDATE (corregir obsoleto)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_horario_upd')
    DROP TRIGGER [dbo].[tg_horario_upd];
GO

CREATE TRIGGER [dbo].[tg_horario_upd] ON [dbo].[horario]
AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    DECLARE @cambios_json NVARCHAR(MAX);

    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        SELECT @cambios_json = (
            SELECT campo, anterior, nuevo
            FROM (
                SELECT 'HORA_DESDE' AS campo, 
                       d.desde AS anterior, 
                       i.desde AS nuevo
                FROM inserted i INNER JOIN deleted d ON d.id_horario = i.id_horario
                WHERE ISNULL(d.desde, '') != ISNULL(i.desde, '')

                UNION ALL
                SELECT 'HORA_HASTA', 
                       d.hasta, 
                       i.hasta
                FROM inserted i INNER JOIN deleted d ON d.id_horario = i.id_horario
                WHERE ISNULL(d.hasta, '') != ISNULL(i.hasta, '')

                UNION ALL
                SELECT 'HORARIO_VERANO', 
                       CASE WHEN d.horario_verano = 1 THEN 'SI' ELSE 'NO' END, 
                       CASE WHEN i.horario_verano = 1 THEN 'SI' ELSE 'NO' END
                FROM inserted i INNER JOIN deleted d ON d.id_horario = i.id_horario
                WHERE d.horario_verano != i.horario_verano

                UNION ALL
                SELECT 'ACTIVO', 
                       CASE WHEN d.activo = 1 THEN 'SI' ELSE 'NO' END, 
                       CASE WHEN i.activo = 1 THEN 'SI' ELSE 'NO' END
                FROM inserted i INNER JOIN deleted d ON d.id_horario = i.id_horario
                WHERE ISNULL(d.activo, 0) != ISNULL(i.activo, 0)
            ) cambios
            FOR JSON PATH
        );

        IF @cambios_json IS NOT NULL AND @cambios_json != '[]'
        BEGIN
            INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
            SELECT 
                'horario',
                'update',
                i.id_usr_trans,
                i.id_horario,
                'MODIFICACION_HORARIO',
                GETDATE(),
                CONCAT(i.desde, ' - ', i.hasta),
                @cambios_json
            FROM inserted i;
        END
    END
END
GO

-- =============================================================================
-- 13. HISTO_PREVISION - INSERT (nuevo)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_histo_prevision_ins')
    DROP TRIGGER [dbo].[tg_histo_prevision_ins];
GO

CREATE TRIGGER [dbo].[tg_histo_prevision_ins] ON [dbo].[histo_prevision]
AFTER INSERT AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
        SELECT 
            'histo_prevision',
            'insert',
            i.id_usr_trans,
            i.id_histo_prevision,
            'ALTA_PREVISION',
            GETDATE(),
            CONCAT(ISNULL(i.nombre, ISNULL(p.nombre + ' ' + p.apellido1, '-')), ' - ', tcg.concepto, ' (', CAST(i.qtt_pagar AS NVARCHAR(20)), '€)'),
            NULL
        FROM inserted i
        LEFT JOIN persona p ON p.id_persona = i.id_persona
        LEFT JOIN tipo_concepto_gasto tcg ON tcg.id_tipo_concepto_gasto = i.id_tipo_concepto_gasto;
    END
END
GO

-- =============================================================================
-- 14. HISTO_PREVISION - UPDATE (nuevo)
-- =============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'tg_histo_prevision_upd')
    DROP TRIGGER [dbo].[tg_histo_prevision_upd];
GO

CREATE TRIGGER [dbo].[tg_histo_prevision_upd] ON [dbo].[histo_prevision]
AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @id_usr_trans INT;
    DECLARE @cambios_json NVARCHAR(MAX);

    SELECT @id_usr_trans = id_usr_trans FROM inserted;

    IF @id_usr_trans IS NOT NULL AND @id_usr_trans != -1
    BEGIN
        SELECT @cambios_json = (
            SELECT campo, anterior, nuevo
            FROM (
                SELECT 'NOMBRE' AS campo, 
                       ISNULL(d.nombre, '-') AS anterior, 
                       ISNULL(i.nombre, '-') AS nuevo
                FROM inserted i INNER JOIN deleted d ON d.id_histo_prevision = i.id_histo_prevision
                WHERE ISNULL(d.nombre, '') != ISNULL(i.nombre, '')

                UNION ALL
                SELECT 'IMPORTE', 
                       CAST(d.qtt_pagar AS NVARCHAR(20)), 
                       CAST(i.qtt_pagar AS NVARCHAR(20))
                FROM inserted i INNER JOIN deleted d ON d.id_histo_prevision = i.id_histo_prevision
                WHERE d.qtt_pagar != i.qtt_pagar

                UNION ALL
                SELECT 'DESCRIPCION', 
                       ISNULL(d.descripcion, '-'), 
                       ISNULL(i.descripcion, '-')
                FROM inserted i INNER JOIN deleted d ON d.id_histo_prevision = i.id_histo_prevision
                WHERE ISNULL(d.descripcion, '') != ISNULL(i.descripcion, '')

                UNION ALL
                SELECT 'ANYO_FIN', 
                       ISNULL(CAST(d.anyo_fin AS NVARCHAR(10)), '-'), 
                       ISNULL(CAST(i.anyo_fin AS NVARCHAR(10)), '-')
                FROM inserted i INNER JOIN deleted d ON d.id_histo_prevision = i.id_histo_prevision
                WHERE ISNULL(d.anyo_fin, 0) != ISNULL(i.anyo_fin, 0)
            ) cambios
            FOR JSON PATH
        );

        IF @cambios_json IS NOT NULL AND @cambios_json != '[]'
        BEGIN
            INSERT INTO monitorizacion(tabori, operation_type, id_usr_trans, table_id, concepto, fecha, info_registro, cambios_json)
            SELECT 
                'histo_prevision',
                'update',
                i.id_usr_trans,
                i.id_histo_prevision,
                'MODIFICACION_PREVISION',
                GETDATE(),
                CONCAT(ISNULL(i.nombre, ISNULL(p.nombre + ' ' + p.apellido1, '-')), ' - ', tcg.concepto, ' (', CAST(i.qtt_pagar AS NVARCHAR(20)), '€)'),
                @cambios_json
            FROM inserted i
            LEFT JOIN persona p ON p.id_persona = i.id_persona
            LEFT JOIN tipo_concepto_gasto tcg ON tcg.id_tipo_concepto_gasto = i.id_tipo_concepto_gasto;
        END
    END
END
GO
