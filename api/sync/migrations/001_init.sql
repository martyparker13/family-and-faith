-- Family & Faith optional multi-device sync (Neon).
-- Run once in the Neon SQL editor for your project.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS families (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invite_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES families (id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  label TEXT,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS devices_family_id_idx ON devices (family_id);

CREATE TABLE IF NOT EXISTS family_sync_state (
  family_id UUID PRIMARY KEY REFERENCES families (id) ON DELETE CASCADE,
  revision BIGINT NOT NULL DEFAULT 0,
  backup_version INT NOT NULL DEFAULT 2,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  content_sha256 TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by_device_id UUID REFERENCES devices (id) ON DELETE SET NULL
);