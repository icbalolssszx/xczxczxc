
CREATE TABLE public.payment_methods (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  link TEXT,
  instructions TEXT,
  enabled BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.payment_methods TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payment_methods TO authenticated;
GRANT ALL ON public.payment_methods TO service_role;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read payment methods" ON public.payment_methods FOR SELECT USING (true);
CREATE POLICY "Anyone can manage payment methods" ON public.payment_methods FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_type TEXT NOT NULL DEFAULT 'crypto';
