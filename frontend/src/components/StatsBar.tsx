import type { Stats } from '../types';

interface Props {
  stats: Stats;
}

export function StatsBar({ stats }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-6 py-4 bg-[#1E293B]/60 border-b border-slate-700/50">
      <StatCard label="Active Runways" value={stats.activeRunways} total={4} />
      <StatCard label="Occupied Gates" value={stats.occupiedGates} total={12} />
      <StatCard label="Aircraft Tracked" value={stats.aircraftCount} />
      <StatCard label="Active Alerts" value={stats.alertCount} alert={stats.alertCount > 0} />
    </div>
  );
}

function StatCard({
  label,
  value,
  total,
  alert,
}: {
  label: string;
  value: number;
  total?: number;
  alert?: boolean;
}) {
  return (
    <div className="bg-[#0F172A] border border-slate-700/50 rounded-lg px-4 py-3">
      <div className="text-slate-500 text-xs tracking-wider mb-1">{label}</div>
      <div className={`font-mono font-bold text-2xl ${alert ? 'text-red-400' : 'text-white'}`}>
        {value}
        {total !== undefined && (
          <span className="text-slate-600 text-base font-normal"> / {total}</span>
        )}
      </div>
    </div>
  );
}
