-- Migration: Add actual consumption columns to daily_layer_reports
-- Date: 2026-12-27
-- actual_electric_consumption = today's electricity_reading - yesterday's electricity_reading
-- actual_water_consumption = today's water_reading - yesterday's water_reading

ALTER TABLE IF EXISTS daily_layer_reports ADD COLUMN IF NOT EXISTS actual_electric_consumption VARCHAR(50);
ALTER TABLE IF EXISTS daily_layer_reports ADD COLUMN IF NOT EXISTS actual_water_consumption VARCHAR(50);
