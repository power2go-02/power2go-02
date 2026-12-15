CREATE TABLE IF NOT EXISTS public.product_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('more_file', 'user_manual')),
  capacity_key TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  file_url TEXT NOT NULL,
  file_size_label TEXT NOT NULL DEFAULT '',
  updated_label TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.product_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read product documents" ON public.product_documents;
CREATE POLICY "Public can read product documents"
  ON public.product_documents
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins manage product documents" ON public.product_documents;
CREATE POLICY "Admins manage product documents"
  ON public.product_documents
  FOR ALL
  TO authenticated
  USING (public.is_site_admin())
  WITH CHECK (public.is_site_admin());

GRANT SELECT ON public.product_documents TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_documents TO authenticated;

UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
]
WHERE id = 'site-images';

DROP TRIGGER IF EXISTS product_documents_set_updated_at ON public.product_documents;
CREATE TRIGGER product_documents_set_updated_at
  BEFORE UPDATE ON public.product_documents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1 FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = 'product_documents'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.product_documents;
  END IF;
END
$$;

NOTIFY pgrst, 'reload schema';
