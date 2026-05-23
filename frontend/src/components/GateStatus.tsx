import type { ReactNode } from 'react';
import type { Gate, GateStatus } from '../types';

interface Props {
  gates: Gate[];
  flashed: Set<string>;
}

export function GateStatus({ gates, flashed }: Props) {
  const terminals = ['A', 'B', 'C'];
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>GATE STATUS</SectionTitle>
      {terminals.map((t) => (
        <div key={t}>
          <div className="text-xs text-slate-500 font-mono tracking-widest mb-2">
            TERMINAL {t}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {gates
              .filter((g) => g.terminal === t)
              .map((g) => (
                <GateCard key={g.id} gate={g} flashing={flashed.has(g.id)} />
              ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function GateCard({ gate, flashing }: { gate: Gate; flashing: boolean }) {
  const { bg, border, text } = gateColors(gate.status);
  const boarding = gate.status === 'BOARDING';

  return (
    <div
      className={`rounded-lg p-3 border transition-all duration-300 ${bg} ${border} ${
        flashing ? 'animate-flash' : ''
      } ${boarding ? 'animate-pulse-slow' : ''}`}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="font-mono font-bold text-base text-white">{gate.name}</span>
        <span className={`text-xs font-mono font-semibold ${text}`}>{gate.status}</span>
      </div>
      {gate.aircraft && (
        <div className="text-xs font-mono text-sky-300 truncate">{gate.aircraft}</div>
      )}
      {gate.scheduledDeparture && (
        <div className="text-xs text-slate-500 font-mono mt-0.5">
          DEP {fmtTime(gate.scheduledDeparture)}
        </div>
      )}
    </div>
  );
}

function gateColors(status: GateStatus) {
  switch (status) {
    case 'OCCUPIED':
      return {
        bg: 'bg-sky-500/10',
        border: 'border-sky-500/30',
        text: 'text-sky-400',
      };
    case 'AVAILABLE':
      return {
        bg: 'bg-slate-800',
        border: 'border-slate-700/50',
        text: 'text-slate-500',
      };
    case 'BOARDING':
      return {
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/30',
        text: 'text-emerald-400',
      };
    case 'MAINTENANCE':
      return {
        bg: 'bg-yellow-400/10',
        border: 'border-yellow-400/30',
        text: 'text-yellow-400',
      };
  }
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-CA', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-xs font-mono font-bold text-slate-500 tracking-widest uppercase border-b border-slate-700/50 pb-2">
      {children}
    </h2>
  );
}
