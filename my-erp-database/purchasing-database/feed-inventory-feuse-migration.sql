-- FeUseID migration for feed_inventory
--
-- Already applied on the live Neon database (neondb) on 2026-12-19.
-- This file documents the change and the rollback path.
--
-- Behaviour:
--   - feed_inventory.feed_use_id keeps its existing FeConID-n values (orders and consumptions).
--   - feed_inventory.feuse_id is a new nullable column for consumptions only.
--   - Existing consumption rows 39-43 are backfilled to FeUseID-1..5 (ordered by id).
--   - feuse_id_seq starts at 6, so new consumptions receive FeUseID-6 onwards.
--   - Order rows always have feuse_id = NULL and keep using the shared feed_inventory_feed_use_id_seq.

BEGIN;

CREATE TABLE IF NOT EXISTS feed_inventory_feuse_backup AS
SELECT id, feed_use_id, source_type, quantity, created_at
FROM feed_inventory
WHERE id BETWEEN 39 AND 43;

ALTER TABLE feed_inventory ADD COLUMN IF NOT EXISTS feuse_id VARCHAR(50);

CREATE SEQUENCE IF NOT EXISTS feuse_id_seq START WITH 6 INCREMENT BY 1 CACHE 1;

UPDATE feed_inventory
SET feuse_id = 'FeUseID-' || (id - 38)
WHERE id BETWEEN 39 AND 43
  AND source_type = 'consumption'
  AND feuse_id IS NULL;

SELECT setval('feuse_id_seq', 5, true);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'feed_inventory'::regclass
          AND conname = 'feed_inventory_feuse_id_key'
    ) THEN
        ALTER TABLE feed_inventory
            ADD CONSTRAINT feed_inventory_feuse_id_key UNIQUE (feuse_id);
    END IF;
END $$;

COMMIT;

-- Run after the backend is deployed so new inserts always provide feuse_id.
ALTER TABLE feed_inventory
    ADD CONSTRAINT feed_inventory_feuse_id_source_check
    CHECK (
        (source_type = 'consumption' AND feuse_id IS NOT NULL)
        OR (source_type = 'order' AND feuse_id IS NULL)
    );

-- Rollback (reverse order):
-- BEGIN;
-- ALTER TABLE feed_inventory DROP CONSTRAINT IF EXISTS feed_inventory_feuse_id_source_check;
-- ALTER TABLE feed_inventory DROP CONSTRAINT IF EXISTS feed_inventory_feuse_id_key;
-- ALTER TABLE feed_inventory DROP COLUMN IF EXISTS feuse_id;
-- DROP SEQUENCE IF EXISTS feuse_id_seq;
-- COMMIT;
-- Old feed_use_id values were never modified, so no restore is required.
-- If feuse_id values were changed manually, restore them from feed_inventory_feuse_backup.