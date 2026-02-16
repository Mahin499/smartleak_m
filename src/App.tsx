import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useData } from './hooks/useData';
import { useAIAnalysis } from './hooks/useAIAnalysis';
import Login from './components/Login';
import Signup from './components/Signup';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Sensors from './components/Sensors';
import Alerts from './components/Alerts';
import Settings from './components/Settings';
import { supabase } from './lib/supabase';
import { hashPassword } from './lib/auth';
import { detectAnomalies } from './lib/ai';

function AppContent() {
  const { user } = useAuth();
  const [view, setView] = useState<'login' | 'signup' | 'dashboard' | 'sensors' | 'alerts' | 'settings'>('login');
  const { sensors, readings, alerts, valveActions, loading, refetch } = useData();

  console.log('📱 AppContent Render:', {
    user: user?.username,
    view,
    loading,
    sensorsCount: sensors.length
  });

  const aiAnalysis = useAIAnalysis(sensors, readings, alerts);

  useEffect(() => {
    console.log('🔄 View Transition Effect:', { user: user?.username });
    if (user) {
      setView('dashboard');
    } else {
      setView('login');
    }
  }, [user]);

  useEffect(() => {
    const initializeApp = async () => {
      const { data: existingUsers } = await supabase.from('users').select('id').limit(1);

      if (!existingUsers || existingUsers.length === 0) {
        const demoUsers = [
          { username: 'admin', password: 'admin123', role: 'admin' },
          { username: 'tech', password: 'tech123', role: 'technician' },
          { username: 'viewer', password: 'viewer123', role: 'viewer' },
        ];

        for (const user of demoUsers) {
          const passwordHash = await hashPassword(user.password);
          await supabase.from('users').insert({
            username: user.username,
            password_hash: passwordHash,
            role: user.role,
          });
        }
      }

      const { data: existingSensors } = await supabase.from('sensors').select('id').limit(1);

      if (!existingSensors || existingSensors.length === 0) {
        const defaultSensors = [
          { name: 'Main Building Inlet', lat: 40.7128, lng: -74.006 },
          { name: 'North Wing Supply', lat: 40.7138, lng: -74.005 },
          { name: 'South Wing Supply', lat: 40.7118, lng: -74.007 },
          { name: 'Basement Pump Station', lat: 40.7125, lng: -74.0055 },
          { name: 'Rooftop Tank', lat: 40.7133, lng: -74.0065 },
        ];

        for (const s of defaultSensors) {
          const sensorId = 'SEN-' + Math.random().toString(36).substr(2, 9).toUpperCase();
          await supabase.from('sensors').insert({
            sensor_id: sensorId,
            sensor_name: s.name,
            latitude: s.lat + (Math.random() - 0.5) * 0.01,
            longitude: s.lng + (Math.random() - 0.5) * 0.01,
            status: 'active',
            valve_state: 'OPEN',
          });
        }

        refetch();
      }
    };

    initializeApp();
  }, []);

  useEffect(() => {
    if (!user || sensors.length === 0) return;

    const interval = setInterval(async () => {
      for (const sensor of sensors) {
        const flowRate = 50 + Math.random() * 30;
        const pressure = 45 + Math.random() * 20;
        const velocity = 1.5 + Math.random() * 1;
        const force = pressure * 0.1 * flowRate * 0.01;
        const ph = 7 + (Math.random() - 0.5) * 0.5;
        const turbidity = 1 + Math.random() * 2;
        const tds = 200 + Math.random() * 150;
        const waterTemp = 18 + Math.random() * 8;

        const reading = {
          id: '',
          sensor_id: sensor.sensor_id,
          flow_rate: Math.round(flowRate * 100) / 100,
          pressure: Math.round(pressure * 100) / 100,
          velocity: Math.round(velocity * 1000) / 1000,
          force: Math.round(force * 100) / 100,
          ph: Math.round(ph * 100) / 100,
          turbidity: Math.round(turbidity * 100) / 100,
          tds: Math.round(tds),
          water_temp: Math.round(waterTemp * 10) / 10,
          has_anomaly: false,
          timestamp: new Date().toISOString(),
        };

        // Analyze with AI to detect anomalies
        const sensorReadings = readings.filter(r => r.sensor_id === sensor.sensor_id);
        const anomalyResult = detectAnomalies(reading, sensorReadings);
        reading.has_anomaly = anomalyResult.hasAnomaly;

        const { data: insertedReading } = await supabase.from('readings').insert(reading).select();

        // Generate alerts for anomalies
        if (anomalyResult.hasAnomaly && anomalyResult.severity !== 'info') {
          await supabase.from('alerts').insert({
            alert_type: anomalyResult.anomalyType === 'none' ? 'WARNING' : 'LEAK',
            severity: anomalyResult.severity,
            sensor_id: sensor.sensor_id,
            message: anomalyResult.details,
            acknowledged: false,
            resolved: false,
          });
        }
      }
      refetch();
    }, 10000);

    return () => clearInterval(interval);
  }, [user, sensors, readings, refetch]);

  if (!user) {
    if (view === 'signup') {
      return <Signup onSwitchToLogin={() => setView('login')} />;
    }
    return <Login onSwitchToSignup={() => setView('signup')} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Navbar currentView={view} onNavigate={(v) => setView(v as any)} alerts={alerts} />
      <div className="p-4">
        {view === 'dashboard' && <Dashboard sensors={sensors} readings={readings} alerts={alerts} />}
        {view === 'sensors' && <Sensors sensors={sensors} readings={readings} onRefetch={refetch} />}
        {view === 'alerts' && <Alerts alerts={alerts} valveActions={valveActions} onRefetch={refetch} />}
        {view === 'settings' && <Settings sensors={sensors} />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
