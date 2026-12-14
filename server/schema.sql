-- Run automatically on server start (safe to run many times).

CREATE TABLE IF NOT EXISTS members (
  id             SERIAL PRIMARY KEY,
  full_name      TEXT        NOT NULL,
  email          TEXT        NOT NULL UNIQUE,
  password_hash  TEXT        NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One row per counter. Used to generate gap-free sequential Farmer IDs.
CREATE TABLE IF NOT EXISTS counters (
  name   TEXT PRIMARY KEY,
  value  BIGINT NOT NULL
);
INSERT INTO counters (name, value) VALUES ('farmer', 0) ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS farmers (
  id            SERIAL PRIMARY KEY,
  farmer_id     TEXT          NOT NULL UNIQUE,          -- e.g. FRM-000001
  full_name     TEXT          NOT NULL,
  mobile        TEXT          NOT NULL,
  email         TEXT          NOT NULL,
  date_of_birth DATE          NOT NULL,
  gender        TEXT          NOT NULL,
  country       TEXT          NOT NULL,
  state         TEXT          NOT NULL,
  district      TEXT          NOT NULL,
  city          TEXT          NOT NULL,
  taluk         TEXT          NOT NULL,
  village       TEXT          NOT NULL,
  address       TEXT          NOT NULL,
  land_holding  NUMERIC(10,2) NOT NULL CHECK (land_holding >= 0),  -- acres
  primary_crop  TEXT          NOT NULL,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS farmers_state_idx    ON farmers (state);
CREATE INDEX IF NOT EXISTS farmers_district_idx ON farmers (district);
CREATE INDEX IF NOT EXISTS farmers_crop_idx     ON farmers (primary_crop);
