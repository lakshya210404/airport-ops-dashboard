import type { ReactNode } from 'react';
import type { Aircraft, AircraftStatus } from '../types';

interface Props {
  aircraft: Aircraft[];
  flashed: Set<string>;
}

export function AircraftTracking({ aircraft, flashed }: Props) {
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>AIRCRAFT TRACKING</SectionTitle>
      <div className="overflow-x-auto">
        <table className="w-full text-xs font-mono">
          <thead>
            <tr className="text-slate-500 border-b border-slate-700/50">
              <th className="text-left py-2 pr-3 font-normal tracking-wider">TAIL</th>
              <th className="text-left py-2 pr-3 font-normal tracking-wider">FLIGHT</th>
              <th className="text-left py-2 pr-3 font-normal tracking-wider hidden sm:table-cell">TYPE</th>
              <th className="text-left py-2 pr-3 font-normal tracking-wider hidden md:table-cell">ALT</th>
              <th className="text-left py-2 font-normal tracking-wider">STATUS</th>
            </tr>
          </thead>
          <tbody>
            {aircraft.map((ac) => (
              <AircraftRow key={ac.id} aircraft={ac} flashing={flashed.has(ac.id)} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function AircraftRow({ aircraft: ac, flashing }: { aircraft: Aircraft; flashing: boolean }) {
  const { text, bg } = statusColors(ac.status);
  return (
    <tr
      className={`border-b border-slate-800 transition-all duration-300 ${
        flashing ? 'bg-sky-500/5 animate-flash' : 'hover:bg-slate-800/30'
      }`}
    >
      <td className="py-2 pr-3 text-sky-300 font-semibold">{ac.tailNumber}</td>
      <td className="py-2 pr-3 text-white">{ac.flightNumber}</td>
      <td className="py-2 pr-3 text-slate-400 hidden sm:table-cell">{ac.type}</td>
      <td className="py-2 pr-3 text-slate-400 hidden md:table-cell">
        {ac.altitude > 0 ? `${ac.altitude.toLocaleString()} ft` : 'GND'}
      </td>
      <td className="py-2">
        <span
          className={`inline-block text-xs font-semibold px-2 py-0.5 rounded ${bg} ${text}`}
        >
          {ac.status}
        </span>
      </td>
    </tr>
  );
}

function statusColors(status: AircraftStatus) {
  switch (status) {
    case 'LANDING':
      return { text: 'text-orange-400', bg: 'bg-orange-400/10' };
    case 'DEPARTING':
      return { text: 'text-sky-400', bg: 'bg-sky-400/10' };
    case 'TAXIING':
      return { text: 'text-yellow-400', bg: 'bg-yellow-400/10' };
    case 'PARKED':
      return { text: 'text-slate-400', bg: 'bg-slate-700/50' };
    case 'HOLDING':
      return { text: 'text-purple-400', bg: 'bg-purple-400/10' };
  }
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-xs font-mono font-bold text-slate-500 tracking-widest uppercase border-b border-slate-700/50 pb-2">
      {children}
    </h2>
  );
}
