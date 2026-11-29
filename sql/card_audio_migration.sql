-- Card audio storage bucket (public read, owner write under <uid>/...)
INSERT INTO storage.buckets (id, name, public)
VALUES ('card-audio', 'card-audio', true)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'card-audio: owner read-write'
  ) THEN
    CREATE POLICY "card-audio: owner read-write"
      ON storage.objects FOR ALL TO authenticated
      USING  (bucket_id = 'card-audio' AND (storage.foldername(name))[1] = auth.uid()::text)
      WITH CHECK (bucket_id = 'card-audio' AND (storage.foldername(name))[1] = auth.uid()::text);
  END IF;
END;
$$;
