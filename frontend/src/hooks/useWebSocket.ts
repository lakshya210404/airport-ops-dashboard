import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  Aircraft,
  AircraftEvent,
  ConnectionStatus,
  Gate,
  Runway,
  SnapshotPayload,
  Stats,
  WsMessage,
} from '../types';

export interface DashboardState {
  runways: Runway[];
  gates: Gate[];
  aircraft: Aircraft[];
  events: AircraftEvent[];
  stats: Stats;
  flashedRunways: Set<string>;
  flashedGates: Set<string>;
  flashedAircraft: Set<string>;
}

const EMPTY_STATE: DashboardState = {
  runways: [],
  gates: [],
  aircraft: [],
  events: [],
  stats: { activeRunways: 0, occupiedGates: 0, aircraftCount: 0, alertCount: 0 },
  flashedRunways: new Set(),
  flashedGates: new Set(),
  flashedAircraft: new Set(),
};

// Use the same host:port the page was served from so that the
// Vite dev-server proxy and the nginx Docker proxy both work.
const WS_URL =
  typeof window !== 'undefined'
    ? `ws://${window.location.host}/ws`
    : 'ws://localhost:3001/ws';

const BASE_DELAY = 3000;
const MAX_DELAY = 30000;

export function useWebSocket() {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [data, setData] = useState<DashboardState>(EMPTY_STATE);
  const wsRef = useRef<WebSocket | null>(null);
  const attemptRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const clearFlash = useCallback((type: 'runway' | 'gate' | 'aircraft', id: string) => {
    setTimeout(() => {
      if (!mountedRef.current) return;
      setData((prev) => {
        const next = { ...prev };
        if (type === 'runway') {
          next.flashedRunways = new Set(prev.flashedRunways);
          next.flashedRunways.delete(id);
        } else if (type === 'gate') {
          next.flashedGates = new Set(prev.flashedGates);
          next.flashedGates.delete(id);
        } else {
          next.flashedAircraft = new Set(prev.flashedAircraft);
          next.flashedAircraft.delete(id);
        }
        return next;
      });
    }, 1200);
  }, []);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;
    setStatus('reconnecting');

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) return;
      attemptRef.current = 0;
      setStatus('connected');
    };

    ws.onmessage = (ev) => {
      if (!mountedRef.current) return;
      let msg: WsMessage;
      try {
        msg = JSON.parse(ev.data as string) as WsMessage;
      } catch {
        return;
      }

      setData((prev) => {
        switch (msg.type) {
          case 'SNAPSHOT': {
            const snap = msg.payload as SnapshotPayload;
            return {
              ...prev,
              runways: snap.runways,
              gates: snap.gates,
              aircraft: snap.aircraft,
              events: snap.events,
              stats: snap.stats,
              flashedRunways: new Set(),
              flashedGates: new Set(),
              flashedAircraft: new Set(),
            };
          }
          case 'RUNWAY_UPDATE': {
            const updated = msg.payload as Runway;
            const next = prev.runways.map((r) => (r.id === updated.id ? updated : r));
            const flashed = new Set(prev.flashedRunways);
            flashed.add(updated.id);
            clearFlash('runway', updated.id);
            return {
              ...prev,
              runways: next,
              flashedRunways: flashed,
              stats: recomputeStats(next, prev.gates, prev.aircraft, prev.events),
            };
          }
          case 'GATE_UPDATE': {
            const updated = msg.payload as Gate;
            const next = prev.gates.map((g) => (g.id === updated.id ? updated : g));
            const flashed = new Set(prev.flashedGates);
            flashed.add(updated.id);
            clearFlash('gate', updated.id);
            return {
              ...prev,
              gates: next,
              flashedGates: flashed,
              stats: recomputeStats(prev.runways, next, prev.aircraft, prev.events),
            };
          }
          case 'AIRCRAFT_UPDATE': {
            const updated = msg.payload as Aircraft;
            const next = prev.aircraft.map((a) => (a.id === updated.id ? updated : a));
            const flashed = new Set(prev.flashedAircraft);
            flashed.add(updated.id);
            clearFlash('aircraft', updated.id);
            return {
              ...prev,
              aircraft: next,
              flashedAircraft: flashed,
              stats: recomputeStats(prev.runways, prev.gates, next, prev.events),
            };
          }
          case 'NEW_EVENT': {
            const event = msg.payload as AircraftEvent;
            const events = [event, ...prev.events].slice(0, 100);
            return {
              ...prev,
              events,
              stats: recomputeStats(prev.runways, prev.gates, prev.aircraft, events),
            };
          }
          default:
            return prev;
        }
      });
    };

    ws.onerror = () => {
      // onclose will fire next and handle reconnect
    };

    ws.onclose = () => {
      if (!mountedRef.current) return;
      setStatus('disconnected');
      wsRef.current = null;
      attemptRef.current += 1;
      const delay = Math.min(BASE_DELAY * Math.pow(1.5, attemptRef.current - 1), MAX_DELAY);
      setStatus('reconnecting');
      timeoutRef.current = setTimeout(connect, delay);
    };
  }, [clearFlash]);

  useEffect(() => {
    mountedRef.current = true;
    connect();
    return () => {
      mountedRef.current = false;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, [connect]);

  return { status, data };
}

function recomputeStats(
  runways: Runway[],
  gates: Gate[],
  aircraft: Aircraft[],
  events: AircraftEvent[],
): import('../types').Stats {
  return {
    activeRunways: runways.filter((r) => r.status === 'ACTIVE').length,
    occupiedGates: gates.filter((g) => g.status === 'OCCUPIED' || g.status === 'BOARDING').length,
    aircraftCount: aircraft.length,
    alertCount: events
      .slice(0, 20)
      .filter((e) => e.severity === 'CRITICAL' || e.severity === 'WARNING').length,
  };
}
