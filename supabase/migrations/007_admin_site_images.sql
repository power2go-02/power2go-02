INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'site-images',
  'site-images',
  true,
  52428800,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can read managed site images" ON storage.objects;
CREATE POLICY "Public can read managed site images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'site-images');

DROP POLICY IF EXISTS "Admins can upload managed site images" ON storage.objects;
CREATE POLICY "Admins can upload managed site images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'site-images' AND public.is_site_admin());

DROP POLICY IF EXISTS "Admins can update managed site images" ON storage.objects;
CREATE POLICY "Admins can update managed site images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'site-images' AND public.is_site_admin())
  WITH CHECK (bucket_id = 'site-images' AND public.is_site_admin());

DROP POLICY IF EXISTS "Admins can delete managed site images" ON storage.objects;
CREATE POLICY "Admins can delete managed site images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'site-images' AND public.is_site_admin());

NOTIFY pgrst, 'reload schema';
