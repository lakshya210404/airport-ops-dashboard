import type { Aircraft, AircraftEvent, Gate, Runway, Stats } from './types';
import {
  buildInitialAircraft,
  buildInitialGates,
  buildInitialRunways,
} from './simulator';

export interface State {
  runways: Runway[];
  gates: Gate[];
  aircraft: Aircraft[];
  events: AircraftEvent[];
}

export const state: State = {
  runways: buildInitialRunways(),
  gates: buildInitialGates(),
  aircraft: buildInitialAircraft(),
  events: [],
};

export function computeStats(): Stats {
  return {
    activeRunways: state.runways.filter((r) => r.status === 'ACTIVE').length,
    occupiedGates: state.gates.filter(
      (g) => g.status === 'OCCUPIED' || g.status === 'BOARDING',
    ).length,
    aircraftCount: state.aircraft.length,
    alertCount: state.events
      .slice(0, 20)
      .filter((e) => e.severity === 'CRITICAL' || e.severity === 'WARNING').length,
  };
}

export function prependEvent(event: AircraftEvent): void {
  state.events.unshift(event);
  if (state.events.length > 200) state.events.length = 200;
}
