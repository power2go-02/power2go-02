CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id BIGINT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  model TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  capacity NUMERIC NOT NULL DEFAULT 0,
  capacity_label TEXT NOT NULL DEFAULT '',
  power TEXT NOT NULL DEFAULT '',
  voltage TEXT NOT NULL DEFAULT '',
  warranty TEXT NOT NULL DEFAULT '',
  price NUMERIC NOT NULL DEFAULT 0,
  price_label TEXT NOT NULL DEFAULT '',
  badge TEXT NOT NULL DEFAULT '',
  features TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT NOT NULL DEFAULT '',
  hover_image_url TEXT NOT NULL DEFAULT '',
  image_data TEXT NOT NULL DEFAULT '',
  hover_image_data TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  what_included TEXT[] NOT NULL DEFAULT '{}',
  warranty_support TEXT[] NOT NULL DEFAULT '{}',
  specifications JSONB NOT NULL DEFAULT '{}',
  detailed_key_features TEXT[] NOT NULL DEFAULT '{}',
  applications TEXT[] NOT NULL DEFAULT '{}',
  has_variants BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.products
  ALTER COLUMN product_id TYPE BIGINT,
  ADD COLUMN IF NOT EXISTS price NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS price_label TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS hover_image_url TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS image_data TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS hover_image_data TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS what_included TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS warranty_support TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS specifications JSONB NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS detailed_key_features TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS applications TEXT[] NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  capacity TEXT NOT NULL DEFAULT '',
  capacity_label TEXT NOT NULL DEFAULT '',
  model TEXT NOT NULL DEFAULT '',
  power TEXT NOT NULL DEFAULT '',
  voltage TEXT NOT NULL DEFAULT '',
  price NUMERIC NOT NULL DEFAULT 0,
  price_label TEXT NOT NULL DEFAULT '',
  features TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL DEFAULT '',
  specifications JSONB NOT NULL DEFAULT '{}',
  key_features TEXT[] NOT NULL DEFAULT '{}',
  applications TEXT[] NOT NULL DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.warranty_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  postal_code TEXT NOT NULL DEFAULT '',
  product_model TEXT NOT NULL DEFAULT '',
  serial_number TEXT NOT NULL DEFAULT '',
  purchase_date TEXT NOT NULL DEFAULT '',
  dealer_name TEXT NOT NULL DEFAULT '',
  dealer_location TEXT NOT NULL DEFAULT '',
  warranty_status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.warranty_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  serial_number TEXT NOT NULL DEFAULT '',
  product_model TEXT NOT NULL DEFAULT '',
  purchase_date TEXT NOT NULL DEFAULT '',
  claim_type TEXT NOT NULL DEFAULT '',
  issue_description TEXT NOT NULL DEFAULT '',
  attachment_urls TEXT[] NOT NULL DEFAULT '{}',
  claim_status TEXT NOT NULL DEFAULT 'open',
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.site_admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.site_content (
  slug TEXT PRIMARY KEY,
  content JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.warranty_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.warranty_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  policy_row RECORD;
BEGIN
  FOR policy_row IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = ANY (ARRAY[
        'products', 'product_variants', 'warranty_registrations',
        'contact_messages', 'warranty_claims', 'site_admins',
        'site_content', 'site_settings'
      ])
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS %I ON %I.%I',
      policy_row.policyname,
      policy_row.schemaname,
      policy_row.tablename
    );
  END LOOP;
END
$$;

CREATE OR REPLACE FUNCTION public.is_site_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.site_admins WHERE user_id = auth.uid()
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_site_admin() TO authenticated;

CREATE POLICY "Public can read products" ON public.products
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage products" ON public.products
  FOR ALL TO authenticated USING (public.is_site_admin())
  WITH CHECK (public.is_site_admin());

CREATE POLICY "Public can read variants" ON public.product_variants
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage variants" ON public.product_variants
  FOR ALL TO authenticated USING (public.is_site_admin())
  WITH CHECK (public.is_site_admin());

CREATE POLICY "Public can submit warranties" ON public.warranty_registrations
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins manage warranties" ON public.warranty_registrations
  FOR ALL TO authenticated USING (public.is_site_admin())
  WITH CHECK (public.is_site_admin());

CREATE POLICY "Public can submit messages" ON public.contact_messages
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins manage messages" ON public.contact_messages
  FOR ALL TO authenticated USING (public.is_site_admin())
  WITH CHECK (public.is_site_admin());

CREATE POLICY "Public can submit claims" ON public.warranty_claims
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins manage claims" ON public.warranty_claims
  FOR ALL TO authenticated USING (public.is_site_admin())
  WITH CHECK (public.is_site_admin());

CREATE POLICY "Users can view own admin status" ON public.site_admins
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Public can read site content" ON public.site_content
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage site content" ON public.site_content
  FOR ALL TO authenticated USING (public.is_site_admin())
  WITH CHECK (public.is_site_admin());
CREATE POLICY "Public can read site settings" ON public.site_settings
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage site settings" ON public.site_settings
  FOR ALL TO authenticated USING (public.is_site_admin())
  WITH CHECK (public.is_site_admin());

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS products_set_updated_at ON public.products;
CREATE TRIGGER products_set_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS site_content_set_updated_at ON public.site_content;
CREATE TRIGGER site_content_set_updated_at
  BEFORE UPDATE ON public.site_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS site_settings_set_updated_at ON public.site_settings;
CREATE TRIGGER site_settings_set_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'products'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'site_content'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.site_content;
    END IF;
  END IF;
END
$$;

GRANT SELECT ON public.products, public.product_variants, public.site_content, public.site_settings
  TO anon, authenticated;
GRANT INSERT ON public.warranty_registrations, public.contact_messages, public.warranty_claims
  TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products, public.product_variants,
  public.warranty_registrations, public.contact_messages, public.warranty_claims,
  public.site_content, public.site_settings TO authenticated;
GRANT SELECT ON public.site_admins TO authenticated;

DO $$
DECLARE
  function_row RECORD;
BEGIN
  FOR function_row IN
    SELECT p.oid::regprocedure AS signature
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND (p.proname LIKE 'admin\_%' ESCAPE '\' OR p.proname = 'verify_admin_credentials')
  LOOP
    EXECUTE format(
      'REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated',
      function_row.signature
    );
  END LOOP;
END
$$;

CREATE OR REPLACE FUNCTION public.public_lookup_warranty_by_serial(p_serial_number TEXT)
RETURNS SETOF public.warranty_registrations
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT *
  FROM public.warranty_registrations
  WHERE serial_number = p_serial_number
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.public_lookup_warranty_by_serial(TEXT) TO anon, authenticated;

INSERT INTO public.site_admins (user_id)
SELECT id
FROM auth.users
WHERE lower(email) = lower('hussain.ali@power2go.energy')
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.site_settings (key, value)
VALUES ('catalog_initialized', '{"initialized": false}'::jsonb)
ON CONFLICT (key) DO NOTHING;
