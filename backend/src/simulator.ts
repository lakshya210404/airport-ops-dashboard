import type {
  Aircraft,
  AircraftStatus,
  Gate,
  GateStatus,
  Runway,
  RunwayStatus,
} from './types';

const RUNWAY_NAMES = ['04L', '04R', '22L', '22R'] as const;
const AIRLINES = ['Air Canada', 'WestJet', 'Porter', 'Flair', 'Swoop'];
const AIRLINE_CODES = ['AC', 'WJ', 'PD', 'F8', 'WO'];
const AIRCRAFT_TYPES = ['B737', 'A320', 'B787', 'E175'] as const;
const AIRCRAFT_STATUSES: AircraftStatus[] = [
  'LANDING', 'DEPARTING', 'TAXIING', 'PARKED', 'HOLDING',
];
const RUNWAY_STATUSES: RunwayStatus[] = ['ACTIVE', 'INACTIVE', 'MAINTENANCE', 'CLOSED'];
const GATE_STATUSES: GateStatus[] = ['OCCUPIED', 'AVAILABLE', 'BOARDING', 'MAINTENANCE'];

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function now() {
  return new Date().toISOString();
}
function tailNumber() {
  const letters = ['A','B','C','D','E','F','G','H','J','K','L','M','N','P','Q','R','S','T','U','V','W','X','Y','Z'];
  return `C-${pick(letters)}${pick(letters)}${pick(letters)}${pick(letters)}`;
}
function departureTime() {
  const d = new Date();
  d.setMinutes(d.getMinutes() + rand(10, 120));
  return d.toISOString();
}

export function buildInitialRunways(): Runway[] {
  return RUNWAY_NAMES.map((name) => ({
    id: name,
    name,
    status: rand(0, 3) === 0 ? 'INACTIVE' : 'ACTIVE',
    windSpeed: rand(3, 28),
    visibility: parseFloat((rand(15, 100) / 10).toFixed(1)),
    lastUpdated: now(),
  }));
}

export function buildInitialGates(): Gate[] {
  const gates: Gate[] = [];
  for (const terminal of ['A', 'B', 'C']) {
    for (let i = 1; i <= 4; i++) {
      const status = pick(GATE_STATUSES);
      const occupied = status === 'OCCUPIED' || status === 'BOARDING';
      gates.push({
        id: `${terminal}${i}`,
        name: `${terminal}${i}`,
        terminal,
        status,
        aircraft: occupied ? tailNumber() : null,
        scheduledDeparture: status === 'BOARDING' ? departureTime() : null,
        lastUpdated: now(),
      });
    }
  }
  return gates;
}

export function buildInitialAircraft(): Aircraft[] {
  const count = rand(6, 10);
  const aircraft: Aircraft[] = [];
  for (let i = 0; i < count; i++) {
    const idx = rand(0, AIRLINES.length - 1);
    const status = pick(AIRCRAFT_STATUSES);
    aircraft.push({
      id: `ac-${i + 1}`,
      tailNumber: tailNumber(),
      airline: AIRLINES[idx],
      flightNumber: `${AIRLINE_CODES[idx]}${rand(100, 999)}`,
      type: pick(AIRCRAFT_TYPES),
      status,
      heading: rand(0, 359),
      altitude: status === 'PARKED' || status === 'TAXIING' ? 0 : rand(1500, 35000),
      speed: status === 'PARKED' ? 0 : rand(0, 580),
      lastUpdated: now(),
    });
  }
  return aircraft;
}

// Mutation helpers — return the changed item or null if nothing changed

export function mutateRunway(runway: Runway): Runway | null {
  if (Math.random() > 0.15) return null;
  const updates: Partial<Runway> = { lastUpdated: now() };

  if (Math.random() > 0.6) {
    updates.status = pick(RUNWAY_STATUSES);
  }
  updates.windSpeed = Math.max(0, runway.windSpeed + rand(-3, 3));
  updates.visibility = parseFloat(
    Math.min(10, Math.max(0.5, runway.visibility + (Math.random() - 0.5))).toFixed(1),
  );

  if (updates.status === runway.status && updates.windSpeed === runway.windSpeed) {
    return null;
  }
  return { ...runway, ...updates };
}

export function mutateGate(gate: Gate): Gate | null {
  if (Math.random() > 0.12) return null;
  const newStatus = pick(GATE_STATUSES);
  const occupied = newStatus === 'OCCUPIED' || newStatus === 'BOARDING';
  return {
    ...gate,
    status: newStatus,
    aircraft: occupied ? (gate.aircraft ?? tailNumber()) : null,
    scheduledDeparture: newStatus === 'BOARDING' ? departureTime() : null,
    lastUpdated: now(),
  };
}

export function mutateAircraft(ac: Aircraft): Aircraft | null {
  if (Math.random() > 0.2) return null;
  const newStatus = pick(AIRCRAFT_STATUSES);
  return {
    ...ac,
    status: newStatus,
    heading: (ac.heading + rand(-20, 20) + 360) % 360,
    altitude: newStatus === 'PARKED' || newStatus === 'TAXIING' ? 0 : rand(1500, 35000),
    speed: newStatus === 'PARKED' ? 0 : rand(0, 580),
    lastUpdated: now(),
  };
}
