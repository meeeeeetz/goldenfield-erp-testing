CREATE TABLE IF NOT EXISTS mass_vaccinations (
    id SERIAL PRIMARY KEY,
    building_id VARCHAR(20) NOT NULL REFERENCES layer_buildings(building_id) ON DELETE CASCADE,
    building_name VARCHAR(100) NOT NULL,
    date DATE NOT NULL,
    vaccine VARCHAR(100),
    vaccine_qty VARCHAR(50),
    vaccine_unit VARCHAR(50),
    water VARCHAR(50),
    blue_pcs VARCHAR(50),
    time_finish_mixing VARCHAR(50),
    time_at_the_end VARCHAR(50),
    time_empty VARCHAR(50),
    created_by VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE mass_vaccinations ADD COLUMN IF NOT EXISTS vaccine_qty VARCHAR(50);
ALTER TABLE mass_vaccinations ADD COLUMN IF NOT EXISTS vaccine_unit VARCHAR(50);
ALTER TABLE mass_vaccinations ADD COLUMN IF NOT EXISTS blue_pcs VARCHAR(50);
ALTER TABLE mass_vaccinations ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_mass_vaccinations_building ON mass_vaccinations(building_id);
CREATE INDEX IF NOT EXISTS idx_mass_vaccinations_date ON mass_vaccinations(date);
