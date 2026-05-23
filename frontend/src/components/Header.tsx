import { useEffect, useState } from 'react';
import type { ConnectionStatus } from '../types';

interface Props {
  status: ConnectionStatus;
}

export function Header({ status }: Props) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString('en-CA', { hour12: false });
  const dateStr = now.toLocaleDateString('en-CA', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-[#1E293B] border-b border-slate-700/50">
      {/* Left: branding */}
      <div className="flex items-center gap-3">
        <svg
          className="w-7 h-7 text-sky-400"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0 0 11.5 2a1.5 1.5 0 0 0-1.5 1.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
        </svg>
        <div>
          <div className="text-sky-400 font-bold text-lg tracking-widest font-mono">
            AIRPORT OPS
          </div>
          <div className="text-slate-500 text-xs tracking-wider">Remote Operations Center</div>
        </div>
      </div>

      {/* Center: clock */}
      <div className="text-center hidden sm:block">
        <div className="text-2xl font-mono font-bold text-white tracking-widest">{timeStr}</div>
        <div className="text-slate-400 text-xs tracking-wider mt-0.5">{dateStr}</div>
      </div>

      {/* Right: connection status */}
      <div className="flex items-center gap-3">
        <StatusDot status={status} />
        {status === 'connected' && (
          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 px-2 py-0.5 rounded tracking-widest animate-pulse-slow">
            LIVE
          </span>
        )}
        {status === 'reconnecting' && (
          <span className="text-xs font-mono font-bold text-yellow-400 bg-yellow-400/10 border border-yellow-400/30 px-2 py-0.5 rounded tracking-widest">
            RECONNECTING
          </span>
        )}
        {status === 'disconnected' && (
          <span className="text-xs font-mono font-bold text-red-400 bg-red-400/10 border border-red-400/30 px-2 py-0.5 rounded tracking-widest">
            OFFLINE
          </span>
        )}
      </div>
    </header>
  );
}

function StatusDot({ status }: { status: ConnectionStatus }) {
  const color =
    status === 'connected'
      ? 'bg-emerald-400 shadow-emerald-400/50'
      : status === 'reconnecting'
      ? 'bg-yellow-400 shadow-yellow-400/50'
      : 'bg-red-500 shadow-red-500/50';

  return (
    <span
      className={`inline-block w-2.5 h-2.5 rounded-full ${color} shadow-[0_0_8px_2px] ${
        status === 'connected' ? 'animate-pulse-slow' : ''
      }`}
    />
  );
}
