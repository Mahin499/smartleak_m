/*
  Smart Leak Water Monitoring System - Database Schema
  
  Creates tables for users, sensors, readings, alerts, and valve actions
  with comprehensive Row Level Security policies.
*/

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'technician', 'viewer')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own data"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Admins can insert users"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
  ));

-- Sensors table
CREATE TABLE IF NOT EXISTS sensors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sensor_id text UNIQUE NOT NULL,
  sensor_name text NOT NULL,
  latitude numeric,
  longitude numeric,
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  valve_state text DEFAULT 'OPEN' CHECK (valve_state IN ('OPEN', 'PARTIAL', 'CLOSED')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE sensors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view sensors"
  ON sensors FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins and technicians can insert sensors"
  ON sensors FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'technician')
  ));

CREATE POLICY "Admins and technicians can update sensors"
  ON sensors FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'technician')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'technician')
  ));

-- Readings table
CREATE TABLE IF NOT EXISTS readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sensor_id text NOT NULL,
  flow_rate numeric NOT NULL DEFAULT 0,
  pressure numeric NOT NULL DEFAULT 0,
  velocity numeric NOT NULL DEFAULT 0,
  force numeric DEFAULT 0,
  ph numeric DEFAULT 7,
  turbidity numeric DEFAULT 0,
  tds integer DEFAULT 0,
  water_temp numeric DEFAULT 20,
  has_anomaly boolean DEFAULT false,
  timestamp timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_readings_sensor_id ON readings(sensor_id);
CREATE INDEX IF NOT EXISTS idx_readings_timestamp ON readings(timestamp DESC);

ALTER TABLE readings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view readings"
  ON readings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert readings"
  ON readings FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_type text NOT NULL CHECK (alert_type IN ('LEAK', 'WARNING', 'INFO')),
  severity text NOT NULL CHECK (severity IN ('critical', 'warning', 'info')),
  sensor_id text NOT NULL,
  message text NOT NULL,
  acknowledged boolean DEFAULT false,
  resolved boolean DEFAULT false,
  timestamp timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_alerts_sensor_id ON alerts(sensor_id);
CREATE INDEX IF NOT EXISTS idx_alerts_timestamp ON alerts(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_resolved ON alerts(resolved);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view alerts"
  ON alerts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert alerts"
  ON alerts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Technicians and admins can update alerts"
  ON alerts FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'technician')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'technician')
  ));

-- Valve actions table
CREATE TABLE IF NOT EXISTS valve_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sensor_id text NOT NULL,
  action text NOT NULL,
  reason text NOT NULL,
  performed_by text NOT NULL,
  timestamp timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_valve_actions_sensor_id ON valve_actions(sensor_id);
CREATE INDEX IF NOT EXISTS idx_valve_actions_timestamp ON valve_actions(timestamp DESC);

ALTER TABLE valve_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view valve actions"
  ON valve_actions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Technicians and admins can insert valve actions"
  ON valve_actions FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'technician')
  ));
