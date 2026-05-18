-- ═══════════════════════════════════════════════════════════════
-- NEXUS — Supabase Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query → Run
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Platform Credentials (AES-256 encrypted before insert) ──────
CREATE TABLE IF NOT EXISTS platform_credentials (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform      TEXT NOT NULL CHECK (platform IN ('linkedin','facebook','instagram','fiverr','upwork','freelancer')),
  encrypted_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, platform)
);

-- ── Generation Logs (analytics) ─────────────────────────────────
CREATE TABLE IF NOT EXISTS generation_logs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_title TEXT,
  domain        TEXT,
  platforms     TEXT[] NOT NULL DEFAULT '{}',
  variants      TEXT[] NOT NULL DEFAULT '{}',
  content_count INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── File Upload Logs (analytics) ────────────────────────────────
CREATE TABLE IF NOT EXISTS file_uploads (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name        TEXT NOT NULL,
  file_type        TEXT NOT NULL,
  file_size        INT NOT NULL,
  extracted_length INT NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Row Level Security — users can only see their own rows ───────
ALTER TABLE platform_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE generation_logs      ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_uploads         ENABLE ROW LEVEL SECURITY;

-- platform_credentials policies
CREATE POLICY "Users read own credentials"
  ON platform_credentials FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own credentials"
  ON platform_credentials FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own credentials"
  ON platform_credentials FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete own credentials"
  ON platform_credentials FOR DELETE
  USING (auth.uid() = user_id);

-- generation_logs policies
CREATE POLICY "Users read own logs"
  ON generation_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own logs"
  ON generation_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- file_uploads policies
CREATE POLICY "Users read own uploads"
  ON file_uploads FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own uploads"
  ON file_uploads FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ── Indexes for query performance ────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_credentials_user    ON platform_credentials(user_id);
CREATE INDEX IF NOT EXISTS idx_gen_logs_user       ON generation_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_gen_logs_created    ON generation_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_uploads_user        ON file_uploads(user_id);

-- ── Auto-update updated_at timestamp ────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_credentials_updated_at
  BEFORE UPDATE ON platform_credentials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
