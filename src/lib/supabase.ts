import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables! Check your .env file.');
}

// Fallback to empty strings to avoid crash, createClient will throw a more manageable error if called,
// or we can expect createClient to handle empty strings by not working but not crashing module load.
// Actually createClient throws if URL is missing. So we must provide something or wrap it.
// Let's provide a dummy URL if missing to let the app load, then let requests fail or AuthContext handle it.
// Providing invalid URL might cause createClient to throw.
// Better: Conditional export? No, exports must be static.
// We will rely on the previous check. Logic below:
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

export interface User {
  id: string;
  username: string;
  password_hash: string;
  role: 'admin' | 'technician' | 'viewer';
  created_at: string;
}

export interface Sensor {
  id: string;
  sensor_id: string;
  sensor_name: string;
  latitude: number;
  longitude: number;
  status: 'active' | 'inactive' | 'maintenance';
  valve_state: 'OPEN' | 'PARTIAL' | 'CLOSED';
  created_at: string;
}

export interface Reading {
  id: string;
  sensor_id: string;
  flow_rate: number;
  pressure: number;
  velocity: number;
  force: number;
  ph: number;
  turbidity: number;
  tds: number;
  water_temp: number;
  has_anomaly: boolean;
  timestamp: string;
}

export interface Alert {
  id: string;
  alert_type: 'LEAK' | 'WARNING' | 'INFO';
  severity: 'critical' | 'warning' | 'info';
  sensor_id: string;
  message: string;
  acknowledged: boolean;
  resolved: boolean;
  timestamp: string;
}

export interface ValveAction {
  id: string;
  sensor_id: string;
  action: string;
  reason: string;
  performed_by: string;
  timestamp: string;
}
