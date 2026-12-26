CREATE TABLE IF NOT EXISTS consultation_bookings (
  id BIGSERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  mobile VARCHAR(30) NOT NULL,
  email VARCHAR(254) NOT NULL,
  consultation_topic VARCHAR(100) NOT NULL,
  preferred_date DATE NOT NULL,
  transaction_id VARCHAR(100) NOT NULL,
  payment_screenshot BYTEA NOT NULL,
  screenshot_mime VARCHAR(50) NOT NULL,
  screenshot_name VARCHAR(180) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);