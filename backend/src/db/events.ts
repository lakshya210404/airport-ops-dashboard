import { pool } from './pool';
import type { AircraftEvent, EventType, Severity } from '../types';

export async function insertEvent(
  type: EventType,
  severity: Severity,
  message: string,
  entityId: string | null,
): Promise<AircraftEvent> {
  const { rows } = await pool.query<{
    id: number;
    timestamp: Date;
    type: string;
    severity: string;
    message: string;
    entity_id: string | null;
  }>(
    `INSERT INTO events (type, severity, message, entity_id)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [type, severity, message, entityId],
  );
  const row = rows[0];
  return {
    id: row.id,
    timestamp: row.timestamp.toISOString(),
    type: row.type as EventType,
    severity: row.severity as Severity,
    message: row.message,
    entityId: row.entity_id,
  };
}

export async function getRecentEvents(limit = 50): Promise<AircraftEvent[]> {
  const { rows } = await pool.query<{
    id: number;
    timestamp: Date;
    type: string;
    severity: string;
    message: string;
    entity_id: string | null;
  }>(
    `SELECT * FROM events ORDER BY timestamp DESC LIMIT $1`,
    [limit],
  );
  return rows.map((row) => ({
    id: row.id,
    timestamp: row.timestamp.toISOString(),
    type: row.type as EventType,
    severity: row.severity as Severity,
    message: row.message,
    entityId: row.entity_id,
  }));
}
