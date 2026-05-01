-- =============================================================================
-- Migración reCAPTCHA v3 (+ fallback a v2)
-- =============================================================================
-- Para cada BD de tenant ejecutar este script una sola vez.
-- Renombra captch_token -> captch_token_v2, añade captch_token_v3 y captch_site_key_v3.
-- SQL Server / T-SQL.
-- =============================================================================

SET NOCOUNT ON;

-- 1) Renombrar captch_token -> captch_token_v2 (si aún existe la antigua)
IF EXISTS (
  SELECT 1 FROM sys.columns
  WHERE object_id = OBJECT_ID(N'dbo.system') AND name = N'captch_token'
)
AND NOT EXISTS (
  SELECT 1 FROM sys.columns
  WHERE object_id = OBJECT_ID(N'dbo.system') AND name = N'captch_token_v2'
)
BEGIN
  EXEC sp_rename N'dbo.system.captch_token', N'captch_token_v2', N'COLUMN';
END
GO

-- 2) Añadir captch_token_v3 si no existe
IF NOT EXISTS (
  SELECT 1 FROM sys.columns
  WHERE object_id = OBJECT_ID(N'dbo.system') AND name = N'captch_token_v3'
)
BEGIN
  ALTER TABLE dbo.system ADD captch_token_v3 NVARCHAR(MAX) NULL;
END
GO

-- 3) Añadir captch_site_key_v3 si no existe
IF NOT EXISTS (
  SELECT 1 FROM sys.columns
  WHERE object_id = OBJECT_ID(N'dbo.system') AND name = N'captch_site_key_v3'
)
BEGIN
  ALTER TABLE dbo.system ADD captch_site_key_v3 NVARCHAR(MAX) NULL;
END
GO

-- 4) (Opcional) Insertar claves v3 para la BD actual.
-- Descomenta y sustituye los valores por los tuyos antes de ejecutar.
--
-- UPDATE dbo.system
--   SET captch_site_key_v3 = N'<SITE_KEY_V3_PUBLICA>',
--       captch_token_v3    = N'<SECRET_V3>';
-- GO
