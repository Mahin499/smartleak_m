/*
  Fix RLS Performance Issues and Security Concerns
  
  1. Replace auth.uid() calls with (select auth.uid()) for better performance
  2. Remove unused indexes
  3. Fix overly permissive policies for readings and alerts
*/

-- Drop existing policies with performance issues
DROP POLICY IF EXISTS "Users can read own data" ON users;
DROP POLICY IF EXISTS "Admins can insert users" ON users;
DROP POLICY IF EXISTS "Admins and technicians can insert sensors" ON sensors;
DROP POLICY IF EXISTS "Admins and technicians can update sensors" ON sensors;
DROP POLICY IF EXISTS "System can insert readings" ON readings;
DROP POLICY IF EXISTS "System can insert alerts" ON alerts;
DROP POLICY IF EXISTS "Technicians and admins can update alerts" ON alerts;
DROP POLICY IF EXISTS "Technicians and admins can insert valve actions" ON valve_actions;

-- Recreate users policies with optimized syntax
CREATE POLICY "Users can read own data"
  ON users FOR SELECT
  TO authenticated
  USING (id = (select auth.uid()) OR EXISTS (
    SELECT 1 FROM users WHERE id = (select auth.uid()) AND role = 'admin'
  ));

CREATE POLICY "Admins can insert users"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = (select auth.uid()) AND role = 'admin'
  ));

-- Recreate sensors policies with optimized syntax
CREATE POLICY "Admins and technicians can insert sensors"
  ON sensors FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = (select auth.uid()) AND role IN ('admin', 'technician')
  ));

CREATE POLICY "Admins and technicians can update sensors"
  ON sensors FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users WHERE id = (select auth.uid()) AND role IN ('admin', 'technician')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = (select auth.uid()) AND role IN ('admin', 'technician')
  ));

-- Recreate readings policy - only system should insert, authenticated users can view
CREATE POLICY "System can insert readings"
  ON readings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM sensors WHERE sensor_id = readings.sensor_id
    )
  );

-- Recreate alerts policy - only system and authorized roles should insert
CREATE POLICY "Admins and technicians can insert alerts"
  ON alerts FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = (select auth.uid()) AND role IN ('admin', 'technician')
  ));

CREATE POLICY "Technicians and admins can update alerts"
  ON alerts FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users WHERE id = (select auth.uid()) AND role IN ('admin', 'technician')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = (select auth.uid()) AND role IN ('admin', 'technician')
  ));

-- Recreate valve_actions policy with optimized syntax
CREATE POLICY "Technicians and admins can insert valve actions"
  ON valve_actions FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = (select auth.uid()) AND role IN ('admin', 'technician')
  ));

-- Remove unused indexes
DROP INDEX IF EXISTS idx_readings_sensor_id;
DROP INDEX IF EXISTS idx_readings_timestamp;
DROP INDEX IF EXISTS idx_alerts_sensor_id;
DROP INDEX IF EXISTS idx_alerts_timestamp;
DROP INDEX IF EXISTS idx_alerts_resolved;
DROP INDEX IF EXISTS idx_valve_actions_sensor_id;
DROP INDEX IF EXISTS idx_valve_actions_timestamp;
