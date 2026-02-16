import { Alert, ValveAction, supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

interface AlertsProps {
  alerts: Alert[];
  valveActions: ValveAction[];
  onRefetch: () => void;
}

export default function Alerts({ alerts, valveActions, onRefetch }: AlertsProps) {
  const { hasPermission } = useAuth();
  const activeAlerts = alerts.filter(a => !a.resolved);
  const resolvedAlerts = alerts.filter(a => a.resolved);

  const handleAcknowledge = async (alert: Alert) => {
    if (!hasPermission('control')) return;

    await supabase
      .from('alerts')
      .update({ acknowledged: true })
      .eq('id', alert.id);

    onRefetch();
  };

  const handleResolve = async (alert: Alert) => {
    if (!hasPermission('control')) return;

    await supabase
      .from('alerts')
      .update({ resolved: true })
      .eq('id', alert.id);

    onRefetch();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Alerts & Events</h2>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-sm">
            {activeAlerts.length} Active
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-500/20 text-slate-400 text-sm">
            {resolvedAlerts.length} Resolved
          </span>
        </div>
      </div>

      <div className="bg-slate-900/80 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-4 mb-4">
        <h3 className="text-lg font-semibold text-white mb-4">Active Alerts</h3>
        <div className="space-y-3 max-h-96 overflow-auto">
          {activeAlerts.length ? (
            activeAlerts
              .slice()
              .reverse()
              .map(alert => (
                <div
                  key={alert.id}
                  className={`flex items-start justify-between p-4 bg-slate-800/50 rounded-lg ${
                    alert.severity === 'critical'
                      ? 'border-l-4 border-red-500'
                      : alert.severity === 'warning'
                      ? 'border-l-4 border-yellow-500'
                      : 'border-l-4 border-blue-500'
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium uppercase ${
                          alert.severity === 'critical'
                            ? 'bg-red-500/20 text-red-400'
                            : alert.severity === 'warning'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-blue-500/20 text-blue-400'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-xs text-slate-500">{alert.sensor_id}</span>
                    </div>
                    <p className="text-sm text-white">{alert.message}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(alert.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    {!alert.acknowledged && hasPermission('control') && (
                      <button
                        onClick={() => handleAcknowledge(alert)}
                        className="px-3 py-1.5 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 rounded text-xs font-medium transition-all"
                      >
                        Acknowledge
                      </button>
                    )}
                    {alert.acknowledged && (
                      <span className="text-xs text-slate-500">Acknowledged</span>
                    )}
                    {hasPermission('control') && (
                      <button
                        onClick={() => handleResolve(alert)}
                        className="px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded text-xs font-medium transition-all"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                </div>
              ))
          ) : (
            <p className="text-slate-400 text-center py-8">No active alerts - all systems operational</p>
          )}
        </div>
      </div>

      <div className="bg-slate-900/80 backdrop-blur-xl border border-cyan-500/20 rounded-xl p-4">
        <h3 className="text-lg font-semibold text-white mb-4">Valve Action Log</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-400 border-b border-slate-700">
                <th className="pb-2 pr-4">Timestamp</th>
                <th className="pb-2 pr-4">Sensor</th>
                <th className="pb-2 pr-4">Action</th>
                <th className="pb-2 pr-4">Reason</th>
                <th className="pb-2">Performed By</th>
              </tr>
            </thead>
            <tbody>
              {valveActions.slice(-20).reverse().map(action => (
                <tr key={action.id} className="border-b border-slate-800">
                  <td className="py-2 pr-4 text-slate-300">
                    {new Date(action.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2 pr-4 text-slate-300 font-mono text-xs">{action.sensor_id}</td>
                  <td className="py-2 pr-4">
                    <span className="px-2 py-1 rounded text-xs font-medium bg-cyan-500/20 text-cyan-400">
                      {action.action}
                    </span>
                  </td>
                  <td className="py-2 pr-4 text-slate-300">{action.reason}</td>
                  <td className="py-2 text-slate-300">{action.performed_by}</td>
                </tr>
              ))}
              {valveActions.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-slate-400">
                    No valve actions recorded
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
