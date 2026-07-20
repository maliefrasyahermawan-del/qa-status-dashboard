-- QA Dashboard schema (local PostgreSQL)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'qa_lead', 'reviewer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_no TEXT UNIQUE NOT NULL,
  product TEXT NOT NULL,
  product_type TEXT NOT NULL,
  division TEXT NOT NULL,
  department TEXT NOT NULL,
  reviewer TEXT,
  status_mutu TEXT NOT NULL DEFAULT 'Pending'
    CHECK (status_mutu IN ('Pending', 'Release', 'Reject', 'Karantina')),
  release_date DATE NOT NULL,
  close_dev_date DATE,
  duration_days INT,
  reject_type TEXT,
  quarantine_type TEXT,
  description TEXT,
  created_by UUID REFERENCES users(id),
  decided_by UUID REFERENCES users(id),
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_batches_status ON batches (status_mutu);
CREATE INDEX IF NOT EXISTS idx_batches_division ON batches (division);
CREATE INDEX IF NOT EXISTS idx_batches_department ON batches (department);
CREATE INDEX IF NOT EXISTS idx_batches_release_date ON batches (release_date);
CREATE INDEX IF NOT EXISTS idx_audit_log_batch ON audit_log (batch_id);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_batches_updated_at ON batches;
CREATE TRIGGER trg_batches_updated_at
  BEFORE UPDATE ON batches
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
