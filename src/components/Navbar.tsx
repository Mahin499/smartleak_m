import { Droplets, LogOut, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../lib/supabase';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  alerts: Alert[];
}

export default function Navbar({ currentView, onNavigate, alerts }: NavbarProps) {
  const { user, logout, hasPermission } = useAuth();
  const alertCount = alerts.filter(a => !a.resolved && !a.acknowledged).length;

  return (
    <nav className="bg-slate-900/80 backdrop-blur-xl border-b border-cyan-500/20 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Smart Leak
            </h1>
            <p className="text-xs text-slate-500">Water Management Inc.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <NavButton
            label="Dashboard"
            active={currentView === 'dashboard'}
            onClick={() => onNavigate('dashboard')}
          />
          <NavButton
            label="Sensors"
            active={currentView === 'sensors'}
            onClick={() => onNavigate('sensors')}
          />
          <NavButton
            label="Alerts"
            active={currentView === 'alerts'}
            onClick={() => onNavigate('alerts')}
            badge={alertCount}
          />
          {hasPermission('configure') && (
            <NavButton
              label="Settings"
              active={currentView === 'settings'}
              onClick={() => onNavigate('settings')}
            />
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-white">{user?.username || 'User'}</p>
            <p className="text-xs text-cyan-400 capitalize">{user?.role || 'viewer'}</p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm transition-all flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

function NavButton({
  label,
  active,
  onClick,
  badge,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative px-3 py-2 rounded-lg text-sm transition-all ${
        active
          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
          : 'text-slate-400 hover:bg-slate-800'
      }`}
    >
      {label}
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 rounded-full text-xs flex items-center justify-center text-white font-semibold">
          {badge}
        </span>
      )}
    </button>
  );
}
