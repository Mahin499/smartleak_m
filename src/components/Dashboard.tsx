import { Activity, Droplets, Gauge, AlertTriangle, Zap, TrendingUp } from 'lucide-react';
import { Reading, Sensor, Alert } from '../lib/supabase';
import { useAIAnalysis } from '../hooks/useAIAnalysis';

interface DashboardProps {
  sensors: Sensor[];
  readings: Reading[];
  alerts: Alert[];
}

export default function Dashboard({ sensors, readings, alerts }: DashboardProps) {
  const aiAnalysis = useAIAnalysis(sensors, readings, alerts);
  const totalConsumption = readings.reduce((sum, r) => sum + (r.flow_rate || 0), 0) / 60;
  const avgPressure = readings.length ? readings.reduce((sum, r) => sum + (r.pressure || 0), 0) / readings.length : 0;
  const avgFlow = readings.length ? readings.reduce((sum, r) => sum + (r.flow_rate || 0), 0) / readings.length : 0;
  const activeAlerts = alerts.filter(a => !a.resolved).length;
  const anomalyCount = sensors.filter(s => aiAnalysis.anomalies[s.sensor_id]?.hasAnomaly).length;
  const criticalLeaks = sensors.filter(
    s => aiAnalysis.leakRisks[s.sensor_id]?.riskLevel === 'critical'
  ).length;

  const getLatestReading = (sensorId: string) => {
    return readings
      .filter(r => r.sensor_id === sensorId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900/80 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-sm text-slate-300">System Status: Connected</span>
        </div>
        <div className="flex items-center gap-4 text-sm text-slate-400">
          <span>Sensors: {sensors.length}</span>
          <span>Active Alerts: {activeAlerts}</span>
          <span>Last Update: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          title="Total Consumption"
          value={totalConsumption.toFixed(1)}
          unit="L"
          icon={<Droplets className="w-6 h-6" />}
          color="cyan"
        />
        <MetricCard
          title="Avg Flow Rate"
          value={avgFlow.toFixed(1)}
          unit="L/min"
          icon={<Activity className="w-6 h-6" />}
          color="blue"
        />
        <MetricCard
          title="Avg Pressure"
          value={avgPressure.toFixed(1)}
          unit="psi"
          icon={<Gauge className="w-6 h-6" />}
          color="purple"
        />
        <MetricCard
          title="AI Alerts"
          value={(activeAlerts + anomalyCount + criticalLeaks).toString()}
          unit=""
          icon={<AlertTriangle className="w-6 h-6" />}
          color={activeAlerts > 0 ? 'red' : 'green'}
        />
      </div>

      {/* AI Insights Section */}
      {aiAnalysis.recommendations.length > 0 && (
        <div className="bg-slate-900/80 backdrop-blur-xl border border-amber-500/30 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-semibold text-amber-300">AI Insights & Recommendations</h3>
          </div>
          <div className="space-y-2">
            {aiAnalysis.recommendations.slice(0, 5).map((rec, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="text-amber-400 font-bold mt-0.5">•</span>
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Sensor Status Overview</h3>
          <div className="space-y-3 max-h-64 overflow-auto">
            {sensors.map(sensor => {
              const reading = getLatestReading(sensor.sensor_id);
              return (
                <div
                  key={sensor.id}
                  className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <div>
                      <p className="text-sm font-medium text-white">{sensor.sensor_name}</p>
                      <p className="text-xs text-slate-400">{sensor.sensor_id}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-white font-mono">
                        {reading ? reading.flow_rate.toFixed(1) : '--'} L/min
                      </p>
                      <p className="text-xs text-slate-400">
                        {reading ? reading.pressure.toFixed(1) : '--'} psi
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        sensor.valve_state === 'OPEN'
                          ? 'bg-green-500/20 text-green-400'
                          : sensor.valve_state === 'PARTIAL'
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {sensor.valve_state}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Alerts</h3>
          <div className="space-y-2 max-h-64 overflow-auto">
            {alerts
              .filter(a => !a.resolved)
              .slice(-5)
              .reverse()
              .map(alert => (
                <div
                  key={alert.id}
                  className={`flex items-center justify-between p-3 bg-slate-800/50 rounded-lg ${
                    alert.severity === 'critical'
                      ? 'border-l-4 border-red-500'
                      : alert.severity === 'warning'
                      ? 'border-l-4 border-yellow-500'
                      : 'border-l-4 border-blue-500'
                  }`}
                >
                  <div>
                    <p className="text-sm text-white">{alert.message}</p>
                    <p className="text-xs text-slate-400">{new Date(alert.timestamp).toLocaleString()}</p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium uppercase ${
                      alert.severity === 'critical'
                        ? 'bg-red-500/20 text-red-400'
                        : alert.severity === 'warning'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-blue-500/20 text-blue-400'
                    }`}
                  >
                    {alert.severity}
                  </span>
                </div>
              ))}
            {alerts.filter(a => !a.resolved).length === 0 && (
              <p className="text-slate-400 text-center py-4">No active alerts</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  unit,
  icon,
  color,
}: {
  title: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  color: string;
}) {
  const colorClasses = {
    cyan: 'from-cyan-500 to-blue-600',
    blue: 'from-blue-500 to-indigo-600',
    purple: 'from-purple-500 to-pink-600',
    green: 'from-green-500 to-emerald-600',
    red: 'from-red-500 to-orange-600',
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <p className="text-2xl font-bold text-white font-mono mt-1">
            {value}
            <span className="text-sm text-slate-400 ml-1">{unit}</span>
          </p>
        </div>
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} flex items-center justify-center text-white`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
