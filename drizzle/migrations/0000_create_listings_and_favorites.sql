CREATE TABLE public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  price_inr integer NOT NULL CHECK (price_inr >= 0),
  category text NOT NULL,
  city text NOT NULL,
  image_url text,
  seller_name text NOT NULL DEFAULT 'Seller',
  phone text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listings_created_idx ON public.listings (created_at DESC, id);
CREATE INDEX listings_category_idx ON public.listings (category, created_at DESC);
CREATE INDEX listings_user_idx ON public.listings (user_id, created_at DESC);
GRANT SELECT ON public.listings TO anon;
GRANT SELECT, INSERT, DELETE ON public.listings TO authenticated;
GRANT ALL ON public.listings TO service_role;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read listings" ON public.listings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users post own listings" ON public.listings FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Users delete own listings" ON public.listings FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE TABLE public.favorites (
  user_id uuid NOT NULL,
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, listing_id)
);
CREATE INDEX favorites_listing_idx ON public.favorites (listing_id);
GRANT SELECT, INSERT, DELETE ON public.favorites TO authenticated;
GRANT ALL ON public.favorites TO service_role;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own favorites" ON public.favorites FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Users add own favorites" ON public.favorites FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Users remove own favorites" ON public.favorites FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE POLICY "Users upload own listing photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'listing-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Users read own listing photos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'listing-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);

INSERT INTO public.listings (user_id, title, description, price_inr, category, city, image_url, seller_name, created_at) VALUES
('00000000-0000-0000-0000-000000000000','White hatchback, 2019, petrol, 42,000 km','Single owner, all service records, new tyres. Insurance valid till next year.',465000,'cars','Pune','/__l5e/assets-v1/029cddb7-87bb-4fa4-89da-55304ff621ad/ad-car.webp','Sample seller', now() - interval '2 hours'),
('00000000-0000-0000-0000-000000000000','Classic 350cc cruiser, 2021','Well maintained, 18,000 km, single owner. Papers clear.',145000,'bikes','Bengaluru','/__l5e/assets-v1/30338e24-ac66-4487-af43-c0363fd7eec2/ad-bike.webp','Sample seller', now() - interval '5 hours'),
('00000000-0000-0000-0000-000000000000','Smartphone 128 GB with box and charger','8 months old, no scratches, bill available.',21500,'mobiles','Delhi','/__l5e/assets-v1/5e0a0ebb-352f-4e4a-8a65-5511927bbdc3/ad-phone.webp','Sample seller', now() - interval '9 hours'),
('00000000-0000-0000-0000-000000000000','2 BHK furnished flat for sale, 980 sq ft','Third floor with lift, covered parking, close to metro station.',6800000,'properties','Hyderabad','/__l5e/assets-v1/8c242564-b93b-4b39-8165-d31109cbaf64/ad-flat.webp','Sample seller', now() - interval '1 day'),
('00000000-0000-0000-0000-000000000000','Grey 3-seater fabric sofa','Two years old, very comfortable, selling because of relocation.',12000,'furniture','Chennai','/__l5e/assets-v1/64917eda-abbc-4260-87d1-8b2226d0c945/ad-sofa.webp','Sample seller', now() - interval '1 day 4 hours'),
('00000000-0000-0000-0000-000000000000','55 inch 4K smart TV','Excellent picture, remote and wall mount included.',28000,'electronics','Mumbai','/__l5e/assets-v1/bb181913-e069-4206-bb99-05c78f18bda2/ad-tv.webp','Sample seller', now() - interval '2 days'),
('00000000-0000-0000-0000-000000000000','Acoustic guitar with soft case','Barely used, great for beginners. Extra strings included.',4500,'hobbies','Kochi','/__l5e/assets-v1/20a3f4c3-88f7-416f-9344-bf335acb5296/ad-guitar.webp','Sample seller', now() - interval '3 days'),
('00000000-0000-0000-0000-000000000000','3-door wooden wardrobe with mirror','Solid build, good condition. Buyer to arrange transport.',9500,'furniture','Jaipur','/__l5e/assets-v1/1e42756c-166a-4ebf-ac65-e3436bbec5c7/ad-wardrobe.webp','Sample seller', now() - interval '4 days');