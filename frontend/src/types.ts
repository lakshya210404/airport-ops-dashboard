export type RunwayStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'CLOSED';
export type GateStatus = 'OCCUPIED' | 'AVAILABLE' | 'BOARDING' | 'MAINTENANCE';
export type AircraftStatus = 'LANDING' | 'DEPARTING' | 'TAXIING' | 'PARKED' | 'HOLDING';
export type EventType =
  | 'RUNWAY_STATUS_CHANGE'
  | 'GATE_UPDATE'
  | 'AIRCRAFT_MOVEMENT'
  | 'ALERT'
  | 'INFO';
export type Severity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface Runway {
  id: string;
  name: string;
  status: RunwayStatus;
  windSpeed: number;
  visibility: number;
  lastUpdated: string;
}

export interface Gate {
  id: string;
  name: string;
  terminal: string;
  status: GateStatus;
  aircraft: string | null;
  scheduledDeparture: string | null;
  lastUpdated: string;
}

export interface Aircraft {
  id: string;
  tailNumber: string;
  airline: string;
  flightNumber: string;
  type: 'B737' | 'A320' | 'B787' | 'E175';
  status: AircraftStatus;
  heading: number;
  altitude: number;
  speed: number;
  lastUpdated: string;
}

export interface AircraftEvent {
  id: number;
  timestamp: string;
  type: EventType;
  severity: Severity;
  message: string;
  entityId: string | null;
}

export interface Stats {
  activeRunways: number;
  occupiedGates: number;
  aircraftCount: number;
  alertCount: number;
}

export type WsMessageType =
  | 'SNAPSHOT'
  | 'RUNWAY_UPDATE'
  | 'GATE_UPDATE'
  | 'AIRCRAFT_UPDATE'
  | 'NEW_EVENT';

export interface WsMessage<T = unknown> {
  type: WsMessageType;
  payload: T;
  timestamp: string;
}

export interface SnapshotPayload {
  runways: Runway[];
  gates: Gate[];
  aircraft: Aircraft[];
  events: AircraftEvent[];
  stats: Stats;
}

export type ConnectionStatus = 'connected' | 'disconnected' | 'reconnecting';
