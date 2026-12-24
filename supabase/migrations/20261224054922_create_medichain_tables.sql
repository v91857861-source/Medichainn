/*
# MediChain schema: batches, custody transfers, validation proofs

1. New Tables
- `batches`: medicine batches registered by manufacturers.
  - `id` (uuid, primary key)
  - `batch_code` (text, unique, human-readable code printed on QR label)
  - `medicine_name`, `dosage`, `manufacturer` (text, not null)
  - `manufacture_date`, `expiry_date` (date, not null)
  - `quantity` (integer, not null, number of tablet sheets / units)
  - `current_holder` (text, not null, defaults to manufacturer)
  - `created_at` (timestamp)
- `transfers`: custody handoffs between supply-chain parties.
  - `id` (uuid, primary key)
  - `batch_id` (uuid, references batches, cascade delete)
  - `from_party`, `to_party` (text, not null)
  - `note` (text, optional shipment note)
  - `created_at` (timestamp)
- `validation_proofs`: photo/document/file evidence attached to a batch as proof of validation.
  - `id` (uuid, primary key)
  - `batch_id` (uuid, references batches, cascade delete)
  - `title` (text, not null, description of the proof)
  - `proof_type` (text, not null: photo | document | file)
  - `file_name` (text, not null, original file name)
  - `file_size` (integer, not null, bytes)
  - `mime_type` (text, not null)
  - `file_url` (text, not null, Supabase Storage URL)
  - `storage_path` (text, not null, path inside the validation-proofs bucket)
  - `created_at` (timestamp)
2. Security
- Enable RLS on all three tables.
- Grant SELECT/INSERT/DELETE to anon + authenticated (single-tenant app, no sign-in; data intentionally shared across the supply chain).
- Policies allow shared read/write of batches and transfers; proofs are insert/select/delete but never modified after upload (evidence integrity).
*/

CREATE TABLE IF NOT EXISTS batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_code text UNIQUE NOT NULL,
  medicine_name text NOT NULL,
  dosage text NOT NULL,
  manufacturer text NOT NULL,
  manufacture_date date NOT NULL,
  expiry_date date NOT NULL,
  quantity integer NOT NULL,
  current_holder text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  from_party text NOT NULL,
  to_party text NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS validation_proofs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  title text NOT NULL,
  proof_type text NOT NULL CHECK (proof_type IN ('photo', 'document', 'file')),
  file_name text NOT NULL,
  file_size integer NOT NULL,
  mime_type text NOT NULL,
  file_url text NOT NULL,
  storage_path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transfers_batch ON transfers(batch_id);
CREATE INDEX IF NOT EXISTS idx_proofs_batch ON validation_proofs(batch_id);

ALTER TABLE batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE validation_proofs ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON batches TO anon, authenticated;
GRANT SELECT, INSERT ON transfers TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON validation_proofs TO anon, authenticated;

DROP POLICY IF EXISTS "Shared read access to batches" ON batches;
CREATE POLICY "Shared read access to batches" ON batches FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can register batches" ON batches;
CREATE POLICY "Anyone can register batches" ON batches FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Shared read access to transfers" ON transfers;
CREATE POLICY "Shared read access to transfers" ON transfers FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can record transfers" ON transfers;
CREATE POLICY "Anyone can record transfers" ON transfers FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Shared read access to proofs" ON validation_proofs;
CREATE POLICY "Shared read access to proofs" ON validation_proofs FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can add proofs" ON validation_proofs;
CREATE POLICY "Anyone can add proofs" ON validation_proofs FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can remove proofs" ON validation_proofs;
CREATE POLICY "Anyone can remove proofs" ON validation_proofs FOR DELETE TO anon, authenticated USING (true);
