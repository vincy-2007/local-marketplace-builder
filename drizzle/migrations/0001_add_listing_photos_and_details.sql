ALTER TABLE public.listings
  ADD COLUMN image_urls text[] NOT NULL DEFAULT '{}' CHECK (cardinality(image_urls) <= 8),
  ADD COLUMN condition text CHECK (condition IN ('new','like_new','good','fair')),
  ADD COLUMN brand text CHECK (char_length(brand) <= 60),
  ADD COLUMN model text CHECK (char_length(model) <= 60),
  ADD COLUMN year integer CHECK (year BETWEEN 1950 AND 2100);