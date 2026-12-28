CREATE TABLE IF NOT EXISTS metzeler_dues (
    id SERIAL PRIMARY KEY,
    branch_category VARCHAR(255) NOT NULL,
    item VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_by VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_metzeler_dues_branch_category ON metzeler_dues(branch_category);
CREATE INDEX IF NOT EXISTS idx_metzeler_dues_status ON metzeler_dues(status);