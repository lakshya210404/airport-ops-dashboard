import { AircraftTracking } from './components/AircraftTracking';
import { EventLog } from './components/EventLog';
import { GateStatus } from './components/GateStatus';
import { Header } from './components/Header';
import { RunwayStatus } from './components/RunwayStatus';
import { StatsBar } from './components/StatsBar';
import { useWebSocket } from './hooks/useWebSocket';

export default function App() {
  const { status, data } = useWebSocket();

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 flex flex-col">
      <Header status={status} />
      <StatsBar stats={data.stats} />

      {status === 'disconnected' && (
        <div className="mx-6 mt-4 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-xs font-mono tracking-wider">
          ⚠ Connection lost — displaying last known state. Attempting to reconnect...
        </div>
      )}

      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 p-6 overflow-auto">
        {/* Left: Runways */}
        <div className="md:col-span-1">
          <RunwayStatus runways={data.runways} flashed={data.flashedRunways} />
        </div>

        {/* Middle: Gates */}
        <div className="md:col-span-1">
          <GateStatus gates={data.gates} flashed={data.flashedGates} />
        </div>

        {/* Right: Aircraft + Event Log */}
        <div className="md:col-span-1 flex flex-col gap-6">
          <div className="bg-[#1E293B] border border-slate-700/50 rounded-xl p-4">
            <AircraftTracking aircraft={data.aircraft} flashed={data.flashedAircraft} />
          </div>
          <div className="bg-[#1E293B] border border-slate-700/50 rounded-xl p-4">
            <EventLog events={data.events} />
          </div>
        </div>
      </main>

      <footer className="px-6 py-3 border-t border-slate-800 text-slate-600 text-xs font-mono flex justify-between">
        <span>AIRPORT OPS DASHBOARD — Lakshya Prasad</span>
        <a
          href="https://github.com/lakshya210404"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-sky-400 transition-colors"
        >
          github.com/lakshya210404
        </a>
      </footer>
    </div>
  );
}
