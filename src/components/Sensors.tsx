import { useState } from 'react';
import { Sensor, Reading, supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useAIAnalysis } from '../hooks/useAIAnalysis';
import { AlertTriangle, Zap, TrendingDown } from 'lucide-react';

interface SensorsProps {
  sensors: Sensor[];
  readings: Reading[];
  onRefetch: () => void;
}

export default function Sensors({ sensors, readings, onRefetch }: SensorsProps) {
  const { hasPermission, user } = useAuth();
  const [expandedSensorId, setExpandedSensorId] = useState<string | null>(null);
  const aiAnalysis = useAIAnalysis(sensors, readings, []);

  const getLatestReading = (sensorId: string) => {
    return readings
      .filter(r => r.sensor_id === sensorId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
  };

  const handleValveChange = async (sensor: Sensor, newState: 'OPEN' | 'PARTIAL' | 'CLOSED') => {
    if (!hasPermission('control')) return;

    await supabase
      .from('sensors')
      .update({ valve_state: newState })
      .eq('id', sensor.id);

    await supabase.from('valve_actions').insert({
      sensor_id: sensor.sensor_id,
      action: `${sensor.valve_state} → ${newState}`,
      reason: 'Manual override',
      performed_by: user?.username || 'Unknown',
    });

    onRefetch();
  };

  const calculateWaterQuality = (reading: Reading) => {
    let score = 100;

    if (reading.ph < 6.5 || reading.ph > 8.5) score -= 30;
    else if (reading.ph < 6.8 || reading.ph > 8.2) score -= 10;

    if (reading.turbidity > 5) score -= 25;
    else if (reading.turbidity > 3) score -= 10;

    if (reading.tds > 500) score -= 25;
    else if (reading.tds > 400) score -= 10;

    if (reading.water_temp < 5 || reading.water_temp > 35) score -= 20;

    score = Math.max(0, score);
    const status = score >= 80 ? 'safe' : score >= 50 ? 'caution' : 'unsafe';

    return { score, status };
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Sensor Management</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {sensors.map(sensor => {
          const reading = getLatestReading(sensor.sensor_id);
          const quality = reading ? calculateWaterQuality(reading) : { score: 0, status: 'unknown' };
          const anomaly = aiAnalysis.anomalies[sensor.sensor_id];
          const leakRisk = aiAnalysis.leakRisks[sensor.sensor_id];
          const maintenance = aiAnalysis.maintenanceNeeds[sensor.sensor_id];
          const isExpanded = expandedSensorId === sensor.id;

          return (
            <div
              key={sensor.id}
              className="bg-slate-900/80 backdrop-blur-xl border border-cyan-500/20 rounded-xl overflow-hidden"
            >
              <div
                onClick={() => setExpandedSensorId(isExpanded ? null : sensor.id)}
                className="p-4 cursor-pointer hover:bg-slate-800/50 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{sensor.sensor_name}</h3>
                    <p className="text-xs text-slate-400 font-mono">{sensor.sensor_id}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {anomaly?.hasAnomaly && (
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          anomaly.severity === 'critical'
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}
                      >
                        {anomaly.anomalyType.toUpperCase()}
                      </span>
                    )}
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        reading && reading.has_anomaly
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-green-500/20 text-green-400'
                      }`}
                    >
                      {reading && reading.has_anomaly ? 'ANOMALY' : 'NORMAL'}
                    </span>
                  </div>
                </div>

                {/* AI Risk Indicators */}
                {(leakRisk.riskLevel !== 'low' || maintenance.maintenanceUrgency !== 'normal') && (
                  <div className="mb-3 flex gap-2 flex-wrap">
                    {leakRisk.riskLevel !== 'low' && (
                      <div
                        className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                          leakRisk.riskLevel === 'critical'
                            ? 'bg-red-500/20 text-red-400'
                            : leakRisk.riskLevel === 'high'
                            ? 'bg-orange-500/20 text-orange-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}
                      >
                        <AlertTriangle className="w-3 h-3" />
                        Leak Risk: {leakRisk.riskLevel}
                      </div>
                    )}
                    {maintenance.maintenanceUrgency !== 'normal' && (
                      <div
                        className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                          maintenance.maintenanceUrgency === 'critical'
                            ? 'bg-red-500/20 text-red-400'
                            : maintenance.maintenanceUrgency === 'urgent'
                            ? 'bg-orange-500/20 text-orange-400'
                            : 'bg-blue-500/20 text-blue-400'
                        }`}
                      >
                        <Zap className="w-3 h-3" />
                        Maintenance: {maintenance.maintenanceUrgency}
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-4 gap-1 text-xs">
                  <div className="text-center p-2 bg-slate-800/50 rounded">
                    <p className="text-slate-400">Flow</p>
                    <p className="text-sm font-mono text-cyan-400">
                      {reading ? reading.flow_rate.toFixed(1) : '--'} L/min
                    </p>
                  </div>
                  <div className="text-center p-2 bg-slate-800/50 rounded">
                    <p className="text-slate-400">Press</p>
                    <p className="text-sm font-mono text-blue-400">
                      {reading ? reading.pressure.toFixed(1) : '--'} psi
                    </p>
                  </div>
                  <div className="text-center p-2 bg-slate-800/50 rounded">
                    <p className="text-slate-400">Temp</p>
                    <p className="text-sm font-mono text-green-400">
                      {reading ? reading.water_temp.toFixed(0) : '--'}°C
                    </p>
                  </div>
                  <div className="text-center p-2 bg-slate-800/50 rounded">
                    <p className="text-slate-400">Quality</p>
                    <p className="text-sm font-mono text-purple-400">{quality.score}%</p>
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="border-t border-slate-700/50 p-4 bg-slate-800/30 space-y-4">
                  {/* Leak Risk Analysis */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-white text-sm">
                      <AlertTriangle className="w-4 h-4" />
                      Leak Risk Analysis
                    </div>
                    <div className="space-y-1 text-xs text-slate-300">
                      <p>
                        <span className="text-slate-400">Probability:</span>{' '}
                        <span className={
                          leakRisk.leakProbability > 0.7 ? 'text-red-400' :
                          leakRisk.leakProbability > 0.4 ? 'text-yellow-400' : 'text-green-400'
                        }>
                          {(leakRisk.leakProbability * 100).toFixed(0)}%
                        </span>
                      </p>
                      <p className="text-slate-400">{leakRisk.recommendedAction}</p>
                    </div>
                  </div>

                  {/* Maintenance Needs */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-white text-sm">
                      <Zap className="w-4 h-4" />
                      Maintenance Recommended
                    </div>
                    <div className="space-y-1 text-xs">
                      {maintenance.recommendations.map((rec, idx) => (
                        <div key={idx} className="flex gap-2">
                          <span className="text-cyan-400 mt-0.5">•</span>
                          <span className="text-slate-300">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Full Specs */}
                  <div className="space-y-2">
                    <p className="font-semibold text-white text-sm">Full Specifications</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 bg-slate-700/50 rounded">
                        <span className="text-slate-400">Velocity</span>
                        <p className="text-white font-mono">{reading ? reading.velocity.toFixed(2) : '--'} m/s</p>
                      </div>
                      <div className="p-2 bg-slate-700/50 rounded">
                        <span className="text-slate-400">Force</span>
                        <p className="text-white font-mono">{reading ? reading.force?.toFixed(2) : '--'} N</p>
                      </div>
                      <div className="p-2 bg-slate-700/50 rounded">
                        <span className="text-slate-400">pH</span>
                        <p className="text-white font-mono">{reading ? reading.ph.toFixed(1) : '--'}</p>
                      </div>
                      <div className="p-2 bg-slate-700/50 rounded">
                        <span className="text-slate-400">Turbidity</span>
                        <p className="text-white font-mono">{reading ? reading.turbidity.toFixed(1) : '--'} NTU</p>
                      </div>
                      <div className="p-2 bg-slate-700/50 rounded">
                        <span className="text-slate-400">TDS</span>
                        <p className="text-white font-mono">{reading ? reading.tds : '--'} mg/L</p>
                      </div>
                      <div className="p-2 bg-slate-700/50 rounded">
                        <span className="text-slate-400">Last Update</span>
                        <p className="text-white text-xs">{reading ? new Date(reading.timestamp).toLocaleTimeString() : '--'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Valve Control */}
                  <div className="space-y-2 pt-2 border-t border-slate-700/50">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">Valve State: {sensor.valve_state}</span>
                      {hasPermission('control') && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleValveChange(sensor, 'OPEN')}
                            className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                              sensor.valve_state === 'OPEN'
                                ? 'bg-green-500 text-white'
                                : 'bg-slate-700 text-slate-300 hover:bg-green-500/50'
                            }`}
                          >
                            Open
                          </button>
                          <button
                            onClick={() => handleValveChange(sensor, 'PARTIAL')}
                            className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                              sensor.valve_state === 'PARTIAL'
                                ? 'bg-yellow-500 text-white'
                                : 'bg-slate-700 text-slate-300 hover:bg-yellow-500/50'
                            }`}
                          >
                            Partial
                          </button>
                          <button
                            onClick={() => handleValveChange(sensor, 'CLOSED')}
                            className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                              sensor.valve_state === 'CLOSED'
                                ? 'bg-red-500 text-white'
                                : 'bg-slate-700 text-slate-300 hover:bg-red-500/50'
                            }`}
                          >
                            Close
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
