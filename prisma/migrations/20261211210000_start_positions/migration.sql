-- Rozszerzenie listy startów (kabury + pozycje gotowości). Enum w SQLite to TEXT,
-- więc schemat się nie zmienia; przemapowujemy tylko stare wartości.
UPDATE "Result" SET "holster" = 'IWB_HIP' WHERE "holster" = 'IWB';
UPDATE "Result" SET "holster" = 'LOW_READY' WHERE "holster" = 'READY';
