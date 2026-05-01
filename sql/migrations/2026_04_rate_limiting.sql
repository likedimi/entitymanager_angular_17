-- =============================================================================
-- Migración Rate Limiting (protección contra fuerza bruta / credential stuffing)
-- =============================================================================
-- Para cada BD de tenant ejecutar este script una sola vez.
-- Crea la tabla login_attempt y añade columnas de bloqueo en persona.
-- SQL Server / T-SQL.
-- =============================================================================

SET NOCOUNT ON;

-- =============================================================================
-- 1) Crear tabla login_attempt
-- =============================================================================
IF NOT EXISTS (
  SELECT 1 FROM sys.objects
  WHERE object_id = OBJECT_ID(N'dbo.login_attempt') AND type = N'U'
)
BEGIN
  CREATE TABLE dbo.login_attempt (
    id_login_attempt  INT IDENTITY(1,1) NOT NULL,
    email             NVARCHAR(255)     NOT NULL,
    ip_address        VARCHAR(45)       NOT NULL,
    attempted_at      DATETIME2(3)      NOT NULL CONSTRAINT DF_login_attempt_attempted_at DEFAULT GETDATE(),
    success           BIT               NOT NULL CONSTRAINT DF_login_attempt_success DEFAULT 0,
    attempt_type      VARCHAR(20)       NOT NULL CONSTRAINT DF_login_attempt_type DEFAULT 'login',
    CONSTRAINT PK_login_attempt PRIMARY KEY CLUSTERED (id_login_attempt)
  );

  -- Índice para consultas de rate limiting por email + ventana de tiempo
  CREATE NONCLUSTERED INDEX IX_login_attempt_email_attempted
    ON dbo.login_attempt (email, attempted_at)
    INCLUDE (success, attempt_type);

  -- Índice para consultas de rate limiting por IP + ventana de tiempo
  CREATE NONCLUSTERED INDEX IX_login_attempt_ip_attempted
    ON dbo.login_attempt (ip_address, attempted_at)
    INCLUDE (success, attempt_type);

  -- Índice para limpieza periódica de registros antiguos
  CREATE NONCLUSTERED INDEX IX_login_attempt_attempted_at
    ON dbo.login_attempt (attempted_at);
END
GO

-- =============================================================================
-- 2) Añadir columna account_locked_until en persona (bloqueo temporal)
-- =============================================================================
IF NOT EXISTS (
  SELECT 1 FROM sys.columns
  WHERE object_id = OBJECT_ID(N'dbo.persona') AND name = N'account_locked_until'
)
BEGIN
  ALTER TABLE dbo.persona ADD account_locked_until DATETIME2(3) NULL;
END
GO

-- =============================================================================
-- 3) Añadir columna failed_login_count en persona (contador acumulado)
-- =============================================================================
IF NOT EXISTS (
  SELECT 1 FROM sys.columns
  WHERE object_id = OBJECT_ID(N'dbo.persona') AND name = N'failed_login_count'
)
BEGIN
  ALTER TABLE dbo.persona ADD failed_login_count INT NOT NULL CONSTRAINT DF_persona_failed_login_count DEFAULT 0;
END
GO
