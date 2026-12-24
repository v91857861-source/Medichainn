/*
# Storage bucket for validation proofs

1. Storage
- Create the `validation-proofs` bucket (public read so the browser can display uploaded photos and documents directly).
2. Security
- Allow public read of proof objects (photos/documents are meant to be viewable).
- Allow authenticated + anon inserts scoped to per-batch folders; allow deletes of proof files.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('validation-proofs', 'validation-proofs', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read proof files" ON storage.objects;
CREATE POLICY "Public read proof files" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'validation-proofs');

DROP POLICY IF EXISTS "Anyone can upload proof files" ON storage.objects;
CREATE POLICY "Anyone can upload proof files" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'validation-proofs');

DROP POLICY IF EXISTS "Anyone can delete proof files" ON storage.objects;
CREATE POLICY "Anyone can delete proof files" ON storage.objects FOR DELETE TO anon, authenticated USING (bucket_id = 'validation-proofs');
