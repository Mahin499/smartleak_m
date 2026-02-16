import { useState } from 'react';

interface SettingsProps {
  sensors: any[];
}

export default function Settings({ sensors }: SettingsProps) {
  const [thresholds, setThresholds] = useState({
    pressureLow: 20,
    pressureHigh: 80,
    flowRateHigh: 150,
    phLow: 6.5,
    phHigh: 8.5,
    turbidityHigh: 5,
    tdsHigh: 500,
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('smartleak_thresholds', JSON.stringify(thresholds));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white mb-4">System Settings</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Detection Thresholds</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1">Low Pressure Warning (psi)</label>
              <input
                type="number"
                value={thresholds.pressureLow}
                onChange={(e) =>
                  setThresholds({ ...thresholds, pressureLow: parseFloat(e.target.value) })
                }
                className="w-full px-3 py-2 rounded bg-slate-800/60 border border-cyan-500/30 text-white focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">High Pressure Warning (psi)</label>
              <input
                type="number"
                value={thresholds.pressureHigh}
                onChange={(e) =>
                  setThresholds({ ...thresholds, pressureHigh: parseFloat(e.target.value) })
                }
                className="w-full px-3 py-2 rounded bg-slate-800/60 border border-cyan-500/30 text-white focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">High Flow Rate Warning (L/min)</label>
              <input
                type="number"
                value={thresholds.flowRateHigh}
                onChange={(e) =>
                  setThresholds({ ...thresholds, flowRateHigh: parseFloat(e.target.value) })
                }
                className="w-full px-3 py-2 rounded bg-slate-800/60 border border-cyan-500/30 text-white focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>
            <button
              onClick={handleSave}
              className="w-full py-2 rounded-lg font-medium text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 transition-all"
            >
              {saved ? 'Saved!' : 'Save Thresholds'}
            </button>
          </div>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Water Quality Limits</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-300 mb-1">pH Min</label>
                <input
                  type="number"
                  step="0.1"
                  value={thresholds.phLow}
                  onChange={(e) =>
                    setThresholds({ ...thresholds, phLow: parseFloat(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded bg-slate-800/60 border border-cyan-500/30 text-white focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">pH Max</label>
                <input
                  type="number"
                  step="0.1"
                  value={thresholds.phHigh}
                  onChange={(e) =>
                    setThresholds({ ...thresholds, phHigh: parseFloat(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded bg-slate-800/60 border border-cyan-500/30 text-white focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Max Turbidity (NTU)</label>
              <input
                type="number"
                step="0.1"
                value={thresholds.turbidityHigh}
                onChange={(e) =>
                  setThresholds({ ...thresholds, turbidityHigh: parseFloat(e.target.value) })
                }
                className="w-full px-3 py-2 rounded bg-slate-800/60 border border-cyan-500/30 text-white focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">Max TDS (ppm)</label>
              <input
                type="number"
                value={thresholds.tdsHigh}
                onChange={(e) =>
                  setThresholds({ ...thresholds, tdsHigh: parseFloat(e.target.value) })
                }
                className="w-full px-3 py-2 rounded bg-slate-800/60 border border-cyan-500/30 text-white focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>
            <button
              onClick={handleSave}
              className="w-full py-2 rounded-lg font-medium text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 transition-all"
            >
              {saved ? 'Saved!' : 'Save Quality Limits'}
            </button>
          </div>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-4">
          <h3 className="text-lg font-semibold text-white mb-4">System Information</h3>
          <div className="space-y-3">
            <div className="flex justify-between p-3 bg-slate-800/50 rounded-lg">
              <span className="text-slate-400">Total Sensors</span>
              <span className="text-white font-semibold">{sensors.length}</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-800/50 rounded-lg">
              <span className="text-slate-400">Active Sensors</span>
              <span className="text-white font-semibold">
                {sensors.filter(s => s.status === 'active').length}
              </span>
            </div>
            <div className="flex justify-between p-3 bg-slate-800/50 rounded-lg">
              <span className="text-slate-400">System Version</span>
              <span className="text-white font-semibold">v1.0.0</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-800/50 rounded-lg">
              <span className="text-slate-400">Database</span>
              <span className="text-green-400 font-semibold">Connected</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
