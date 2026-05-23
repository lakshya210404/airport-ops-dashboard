import { IncomingMessage } from 'http';
import { WebSocket, WebSocketServer } from 'ws';
import { insertEvent } from './db/events';
import { mutateAircraft, mutateGate, mutateRunway } from './simulator';
import { computeStats, prependEvent, state } from './state';
import type {
  AircraftEvent,
  EventType,
  Severity,
  SnapshotPayload,
  WsMessage,
} from './types';

function log(msg: string) {
  console.log(`[${new Date().toISOString()}] [WS] ${msg}`);
}

function send<T>(ws: WebSocket, msg: WsMessage<T>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

function broadcast<T>(wss: WebSocketServer, msg: WsMessage<T>) {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(msg));
    }
  });
}

function ts() {
  return new Date().toISOString();
}

async function emitEvent(
  wss: WebSocketServer,
  type: EventType,
  severity: Severity,
  message: string,
  entityId: string | null,
): Promise<AircraftEvent> {
  let event: AircraftEvent;
  try {
    event = await insertEvent(type, severity, message, entityId);
  } catch {
    // If DB write fails, create an in-memory event so the UI still updates
    event = {
      id: Date.now(),
      timestamp: ts(),
      type,
      severity,
      message,
      entityId,
    };
  }
  prependEvent(event);
  broadcast(wss, { type: 'NEW_EVENT', payload: event, timestamp: ts() });
  return event;
}

function sendSnapshot(ws: WebSocket) {
  const payload: SnapshotPayload = {
    runways: state.runways,
    gates: state.gates,
    aircraft: state.aircraft,
    events: state.events.slice(0, 50),
    stats: computeStats(),
  };
  send(ws, { type: 'SNAPSHOT', payload, timestamp: ts() });
}

export function setupWebSocket(wss: WebSocketServer): void {
  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
    const ip = req.socket.remoteAddress ?? 'unknown';
    log(`Client connected: ${ip} (total: ${wss.clients.size})`);

    sendSnapshot(ws);

    ws.on('error', (err) => {
      log(`Client error [${ip}]: ${err.message}`);
    });

    ws.on('close', () => {
      log(`Client disconnected: ${ip} (total: ${wss.clients.size})`);
    });
  });

  // Simulation tick every 3 seconds
  setInterval(() => tick(wss), 3000);
}

async function tick(wss: WebSocketServer): Promise<void> {
  if (wss.clients.size === 0) return;

  // Mutate runways
  for (let i = 0; i < state.runways.length; i++) {
    const updated = mutateRunway(state.runways[i]);
    if (updated) {
      const prev = state.runways[i];
      state.runways[i] = updated;
      broadcast(wss, { type: 'RUNWAY_UPDATE', payload: updated, timestamp: ts() });

      if (prev.status !== updated.status) {
        const severity: Severity = updated.status === 'CLOSED' ? 'CRITICAL'
          : updated.status === 'MAINTENANCE' ? 'WARNING'
          : 'INFO';
        await emitEvent(
          wss,
          'RUNWAY_STATUS_CHANGE',
          severity,
          `Runway ${updated.name} status changed: ${prev.status} → ${updated.status}`,
          updated.id,
        );
      }
    }
  }

  // Mutate gates
  for (let i = 0; i < state.gates.length; i++) {
    const updated = mutateGate(state.gates[i]);
    if (updated) {
      const prev = state.gates[i];
      state.gates[i] = updated;
      broadcast(wss, { type: 'GATE_UPDATE', payload: updated, timestamp: ts() });

      if (prev.status !== updated.status) {
        const severity: Severity = updated.status === 'MAINTENANCE' ? 'WARNING' : 'INFO';
        await emitEvent(
          wss,
          'GATE_UPDATE',
          severity,
          `Gate ${updated.name} status changed: ${prev.status} → ${updated.status}`,
          updated.id,
        );
      }
    }
  }

  // Mutate aircraft
  for (let i = 0; i < state.aircraft.length; i++) {
    const updated = mutateAircraft(state.aircraft[i]);
    if (updated) {
      const prev = state.aircraft[i];
      state.aircraft[i] = updated;
      broadcast(wss, { type: 'AIRCRAFT_UPDATE', payload: updated, timestamp: ts() });

      if (prev.status !== updated.status) {
        const severity: Severity =
          updated.status === 'LANDING' || updated.status === 'HOLDING' ? 'WARNING' : 'INFO';
        await emitEvent(
          wss,
          'AIRCRAFT_MOVEMENT',
          severity,
          `${updated.tailNumber} (${updated.flightNumber}) ${updated.status.toLowerCase()}`,
          updated.id,
        );
      }
    }
  }
}
