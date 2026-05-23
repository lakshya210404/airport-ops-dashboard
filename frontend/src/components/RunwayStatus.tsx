import type { ReactNode } from 'react';
import type { Runway, RunwayStatus } from '../types';

interface Props {
  runways: Runway[];
  flashed: Set<string>;
}

export function RunwayStatus({ runways, flashed }: Props) {
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>RUNWAY STATUS</SectionTitle>
      {runways.map((r) => (
        <RunwayCard key={r.id} runway={r} flashing={flashed.has(r.id)} />
      ))}
    </section>
  );
}

function RunwayCard({ runway, flashing }: { runway: Runway; flashing: boolean }) {
  const { bg, text, dot } = statusColors(runway.status);
  return (
    <div
      className={`bg-[#1E293B] border border-slate-700/50 rounded-lg p-4 transition-all duration-300 ${
        flashing ? 'animate-flash border-sky-500/60' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono font-bold text-2xl text-white tracking-widest">
          {runway.name}
        </span>
        <span
          className={`flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 py-1 rounded ${bg} ${text}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
          {runway.status}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <Metric label="WIND" value={`${runway.windSpeed} kt`} />
        <Metric label="VISIBILITY" value={`${runway.visibility} mi`} />
      </div>
      <div className="mt-2 text-slate-600 text-xs font-mono">
        {fmtTime(runway.lastUpdated)}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#0F172A] rounded px-3 py-2">
      <div className="text-slate-500 text-xs mb-0.5">{label}</div>
      <div className="font-mono font-semibold text-slate-200">{value}</div>
    </div>
  );
}

function statusColors(status: RunwayStatus) {
  switch (status) {
    case 'ACTIVE':
      return { bg: 'bg-emerald-400/10', text: 'text-emerald-400', dot: 'bg-emerald-400' };
    case 'INACTIVE':
      return { bg: 'bg-slate-700/50', text: 'text-slate-400', dot: 'bg-slate-500' };
    case 'MAINTENANCE':
      return { bg: 'bg-yellow-400/10', text: 'text-yellow-400', dot: 'bg-yellow-400' };
    case 'CLOSED':
      return { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-500' };
  }
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-CA', { hour12: false });
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-xs font-mono font-bold text-slate-500 tracking-widest uppercase border-b border-slate-700/50 pb-2">
      {children}
    </h2>
  );
}
