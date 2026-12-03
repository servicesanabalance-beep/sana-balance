-- Maderotherapie (Körper): two bookable services. Idempotent (safe to run twice).
INSERT INTO services (name_de, name_en, description_de, duration_minutes, price_eur, is_active)
SELECT 'Maderotherapie Bauch, Beine & Po', 'Maderotherapy – abdomen, legs & buttocks',
       'Maderotherapie mit Holzinstrumenten und Ölen für Bauch, Beine & Po.', 50, 90, true
WHERE NOT EXISTS (SELECT 1 FROM services WHERE name_de = 'Maderotherapie Bauch, Beine & Po');

INSERT INTO services (name_de, name_en, description_de, duration_minutes, price_eur, is_active)
SELECT 'Maderotherapie Ganzkörper', 'Maderotherapy – full body',
       'Maderotherapie mit Holzinstrumenten und Ölen für den ganzen Körper.', 75, 130, true
WHERE NOT EXISTS (SELECT 1 FROM services WHERE name_de = 'Maderotherapie Ganzkörper');
