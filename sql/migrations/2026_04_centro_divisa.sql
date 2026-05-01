-- =============================================
-- Migración: Añadir columna divisa a la tabla centro
-- Fecha: 2026-04-20
-- Descripción: Permite configurar la moneda del centro (ISO 4217).
--              Por defecto EUR (Euro).
-- =============================================

ALTER TABLE centro
  ADD COLUMN IF NOT EXISTS divisa VARCHAR(3) NOT NULL DEFAULT 'EUR'
  COMMENT 'Código ISO 4217 de la moneda configurada (EUR, USD, GBP, ...)';
