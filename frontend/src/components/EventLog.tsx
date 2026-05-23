import { useEffect, useRef, type ReactNode } from 'react';
import type { AircraftEvent, Severity } from '../types';

interface Props {
  events: AircraftEvent[];
}

export function EventLog({ events }: Props) {
  const prevCountRef = useRef(events.length);
  const newCount = events.length - prevCountRef.current;

  useEffect(() => {
    prevCountRef.current = events.length;
  }, [events.length]);

  return (
    <section className="flex flex-col gap-3 min-h-0">
      <SectionTitle>EVENT LOG</SectionTitle>
      <div className="flex-1 overflow-y-auto space-y-1.5 max-h-72 pr-1">
        {events.slice(0, 20).map((ev, idx) => (
          <EventRow key={ev.id} event={ev} isNew={idx < newCount} />
        ))}
        {events.length === 0 && (
          <div className="text-slate-600 text-xs font-mono py-4 text-center">
            Waiting for events...
          </div>
        )}
      </div>
    </section>
  );
}

function EventRow({ event, isNew }: { event: AircraftEvent; isNew: boolean }) {
  const { rowBg, icon, iconColor } = severityStyle(event.severity);
  return (
    <div
      className={`flex gap-2.5 items-start text-xs font-mono p-2 rounded transition-colors ${rowBg} ${
        isNew ? 'animate-slideIn' : ''
      }`}
    >
      <span className={`mt-0.5 shrink-0 ${iconColor}`}>{icon}</span>
      <div className="min-w-0 flex-1">
        <span className="text-slate-500 mr-2">{fmtTime(event.timestamp)}</span>
        <span className="text-slate-300 break-words">{event.message}</span>
      </div>
      {event.entityId && (
        <span className="shrink-0 text-slate-600 text-xs">{event.entityId}</span>
      )}
    </div>
  );
}

function severityStyle(severity: Severity) {
  switch (severity) {
    case 'CRITICAL':
      return {
        rowBg: 'bg-red-500/10 border border-red-500/20',
        icon: '⬟',
        iconColor: 'text-red-400',
      };
    case 'WARNING':
      return {
        rowBg: 'bg-yellow-400/5',
        icon: '▲',
        iconColor: 'text-yellow-400',
      };
    case 'INFO':
    default:
      return {
        rowBg: 'bg-slate-800/40',
        icon: '●',
        iconColor: 'text-sky-500',
      };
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
