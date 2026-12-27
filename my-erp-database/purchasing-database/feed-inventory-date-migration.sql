-- Add date column to feed_inventory for Recording of Feeds Consumed and Order Feeds
ALTER TABLE feed_inventory ADD COLUMN IF NOT EXISTS date DATE;

CREATE INDEX IF NOT EXISTS idx_feed_inventory_date ON feed_inventory(date);
