CREATE TABLE public.weather_preferences (
 user_id uuid PRIMARY KEY,
 unit text NOT NULL DEFAULT 'c' CHECK (unit IN ('c','f')),
 theme text NOT NULL DEFAULT 'light' CHECK (theme IN ('light','dark')),
 favorites jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(favorites) = 'array' AND jsonb_array_length(favorites) <= 30),
 recent jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(recent) = 'array' AND jsonb_array_length(recent) <= 8)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.weather_preferences TO authenticated;
GRANT ALL ON public.weather_preferences TO service_role;
ALTER TABLE public.weather_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own weather preferences" ON public.weather_preferences FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Create own weather preferences" ON public.weather_preferences FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Update own weather preferences" ON public.weather_preferences FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Delete own weather preferences" ON public.weather_preferences FOR DELETE TO authenticated USING (user_id = (select auth.uid()));