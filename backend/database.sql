-- Run this once against your local Postgres to create the DB + table.
-- Step 1: CREATE DATABASE hcp_crm;
-- Step 2: connect to hcp_crm, then run below:

CREATE TABLE IF NOT EXISTS hcp_interactions (
    id SERIAL PRIMARY KEY,
    hcp_name VARCHAR(150) NOT NULL,
    interaction_type VARCHAR(50),
    interaction_date DATE,
    interaction_time TIME,
    attendees TEXT,
    topics_discussed TEXT,
    materials_shared TEXT,
    samples_distributed TEXT,
    sentiment VARCHAR(20) CHECK (sentiment IN ('Positive','Neutral','Negative')),
    outcomes TEXT,
    follow_up_actions TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);