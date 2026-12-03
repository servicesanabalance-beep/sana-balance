-- 1) Column for a service photo
ALTER TABLE services ADD COLUMN IF NOT EXISTS image_url text;

-- 2) Public storage bucket for service photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('service-images', 'service-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 3) Policies: anyone can view, only logged-in admins can upload/change/delete
DROP POLICY IF EXISTS "service-images public read" ON storage.objects;
CREATE POLICY "service-images public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'service-images');

DROP POLICY IF EXISTS "service-images admin insert" ON storage.objects;
CREATE POLICY "service-images admin insert" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'service-images');

DROP POLICY IF EXISTS "service-images admin update" ON storage.objects;
CREATE POLICY "service-images admin update" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'service-images');

DROP POLICY IF EXISTS "service-images admin delete" ON storage.objects;
CREATE POLICY "service-images admin delete" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'service-images');

-- 4) Maderotherapie services (with photos already on the website). Safe to run twice.
INSERT INTO services (name_de, name_en, description_de, duration_minutes, price_eur, is_active, image_url)
SELECT 'Maderotherapie Bauch, Beine & Po', 'Maderotherapy – abdomen, legs & buttocks',
       'Maderotherapie mit Holzinstrumenten und Ölen für Bauch, Beine & Po.', 50, 90, true,
       'https://sanabalance.ch/maderotherapie/maderotherapie-bauch-beine-po.jpg'
WHERE NOT EXISTS (SELECT 1 FROM services WHERE name_de = 'Maderotherapie Bauch, Beine & Po');

INSERT INTO services (name_de, name_en, description_de, duration_minutes, price_eur, is_active, image_url)
SELECT 'Maderotherapie Ganzkörper', 'Maderotherapy – full body',
       'Maderotherapie mit Holzinstrumenten und Ölen für den ganzen Körper.', 75, 130, true,
       'https://sanabalance.ch/maderotherapie/maderotherapie-ganzkoerper.jpg'
WHERE NOT EXISTS (SELECT 1 FROM services WHERE name_de = 'Maderotherapie Ganzkörper');
