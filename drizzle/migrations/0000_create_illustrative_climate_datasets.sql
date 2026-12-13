CREATE TABLE public.neighbourhood_cells (
  id text PRIMARY KEY,
  name text NOT NULL,
  data_status text NOT NULL DEFAULT 'illustrative' CHECK (data_status = 'illustrative'),
  cover text NOT NULL CHECK (cover IN ('asphalt', 'rooftop', 'concrete', 'park', 'water', 'residential')),
  base_temp double precision NOT NULL,
  population integer NOT NULL CHECK (population >= 0),
  built_up_density double precision NOT NULL CHECK (built_up_density BETWEEN 0 AND 100),
  impervious_coverage double precision NOT NULL CHECK (impervious_coverage BETWEEN 0 AND 100),
  tree_canopy double precision NOT NULL CHECK (tree_canopy BETWEEN 0 AND 100),
  cool_roof_coverage double precision NOT NULL CHECK (cool_roof_coverage BETWEEN 0 AND 100),
  concrete_volume_m3 double precision NOT NULL CHECK (concrete_volume_m3 >= 0),
  steel_mass_kg double precision NOT NULL CHECK (steel_mass_kg >= 0)
);
GRANT SELECT ON public.neighbourhood_cells TO anon, authenticated;
GRANT ALL ON public.neighbourhood_cells TO service_role;
ALTER TABLE public.neighbourhood_cells ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read illustrative neighbourhood cells"
ON public.neighbourhood_cells FOR SELECT TO anon, authenticated
USING (true);

CREATE TABLE public.material_factors (
  id text PRIMARY KEY,
  material text NOT NULL,
  data_status text NOT NULL DEFAULT 'illustrative' CHECK (data_status = 'illustrative'),
  placeholder boolean NOT NULL DEFAULT true CHECK (placeholder = true),
  emission_factor double precision NOT NULL CHECK (emission_factor >= 0),
  unit text NOT NULL,
  source text NOT NULL,
  geography text NOT NULL,
  lifecycle_boundary text NOT NULL,
  verification_status text NOT NULL DEFAULT 'unverified' CHECK (verification_status = 'unverified')
);
GRANT SELECT ON public.material_factors TO anon, authenticated;
GRANT ALL ON public.material_factors TO service_role;
ALTER TABLE public.material_factors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read illustrative material factors"
ON public.material_factors FOR SELECT TO anon, authenticated
USING (true);

INSERT INTO public.neighbourhood_cells (
  id, name, cover, base_temp, population, built_up_density,
  impervious_coverage, tree_canopy, cool_roof_coverage,
  concrete_volume_m3, steel_mass_kg
) VALUES
  ('A1', 'Market Square', 'concrete', 41.2, 3200, 86, 91, 8, 12, 18400, 2260000),
  ('A2', 'Transit Hub', 'asphalt', 43.8, 5400, 72, 96, 5, 7, 12650, 1840000),
  ('A3', 'Old Town Homes', 'residential', 38.6, 6100, 78, 74, 18, 22, 21900, 1950000),
  ('B1', 'Riverside Park', 'park', 31.4, 900, 12, 22, 64, 5, 1800, 85000),
  ('B2', 'Business District', 'rooftop', 44.5, 7800, 92, 89, 6, 31, 32400, 4860000),
  ('B3', 'Factory Row', 'rooftop', 45.1, 2300, 68, 93, 4, 9, 15750, 3120000),
  ('C1', 'Lake Edge', 'water', 28.9, 400, 8, 14, 42, 0, 650, 24000),
  ('C2', 'Highway Junction', 'asphalt', 46.0, 1500, 48, 98, 3, 2, 8400, 760000),
  ('C3', 'School Campus', 'concrete', 40.3, 2800, 54, 67, 26, 18, 9800, 1120000);

INSERT INTO public.material_factors (
  id, material, emission_factor, unit, source, geography,
  lifecycle_boundary
) VALUES
  ('concrete-placeholder', 'Concrete', 320, 'kg CO2e/m3', 'Illustrative placeholder; no external source used', 'Generic placeholder; not location-specific', 'Cradle-to-gate placeholder (A1-A3); unverified'),
  ('steel-placeholder', 'Steel', 1.9, 'kg CO2e/kg', 'Illustrative placeholder; no external source used', 'Generic placeholder; not location-specific', 'Cradle-to-gate placeholder (A1-A3); unverified');