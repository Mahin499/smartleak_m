import { useState, useEffect } from 'react';
import { supabase, Sensor, Reading, Alert, ValveAction } from '../lib/supabase';

export function useData() {
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [valveActions, setValveActions] = useState<ValveAction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    console.log('📥 useData: Fetching data...');
    try {
      const [sensorsResult, readingsResult, alertsResult, actionsResult] = await Promise.all([
        supabase.from('sensors').select('*').order('created_at', { ascending: false }),
        supabase.from('readings').select('*').order('timestamp', { ascending: false }).limit(500),
        supabase.from('alerts').select('*').order('timestamp', { ascending: false }),
        supabase.from('valve_actions').select('*').order('timestamp', { ascending: false }).limit(100),
      ]);

      if (sensorsResult.error) console.error('❌ Error fetching sensors:', sensorsResult.error);
      if (readingsResult.error) console.error('❌ Error fetching readings:', readingsResult.error);

      if (sensorsResult.data) setSensors(sensorsResult.data);
      if (readingsResult.data) setReadings(readingsResult.data);
      if (alertsResult.data) setAlerts(alertsResult.data);
      if (actionsResult.data) setValveActions(actionsResult.data);

      console.log('✅ useData: Data fetched', {
        sensors: sensorsResult.data?.length,
        readings: readingsResult.data?.length
      });
    } catch (err) {
      console.error('❌ useData: Unexpected error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const sensorsChannel = supabase
      .channel('sensors-channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sensors' }, () => fetchData())
      .subscribe();

    const readingsChannel = supabase
      .channel('readings-channel')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'readings' }, () => fetchData())
      .subscribe();

    const alertsChannel = supabase
      .channel('alerts-channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, () => fetchData())
      .subscribe();

    return () => {
      sensorsChannel.unsubscribe();
      readingsChannel.unsubscribe();
      alertsChannel.unsubscribe();
    };
  }, []);

  return { sensors, readings, alerts, valveActions, loading, refetch: fetchData };
}
