import { Pool, PoolClient } from 'pg';

export const pool = new Pool({
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  database: process.env.DB_NAME ?? 'airportops',
  user: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  log(`Postgres pool error: ${err.message}`);
});

function log(msg: string) {
  console.log(`[${new Date().toISOString()}] [DB] ${msg}`);
}

export async function initDb(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS events (
        id        SERIAL PRIMARY KEY,
        timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        type      VARCHAR(64)  NOT NULL,
        severity  VARCHAR(16)  NOT NULL,
        message   TEXT         NOT NULL,
        entity_id VARCHAR(64)
      )
    `);

    const { rows } = await client.query('SELECT COUNT(*) FROM events');
    if (parseInt(rows[0].count, 10) === 0) {
      await seedEvents(client);
    }

    log('Database initialised');
  } finally {
    client.release();
  }
}

async function seedEvents(client: PoolClient): Promise<void> {
  const seeds = [
    ['RUNWAY_STATUS_CHANGE', 'INFO',     'Runway 04L activated for morning operations',    '04L'],
    ['RUNWAY_STATUS_CHANGE', 'WARNING',  'Runway 22R closed for scheduled maintenance',     '22R'],
    ['GATE_UPDATE',          'INFO',     'Gate A1 assigned to AC891',                       'A1'],
    ['AIRCRAFT_MOVEMENT',    'INFO',     'C-GABC cleared for takeoff runway 04L',           'C-GABC'],
    ['ALERT',                'CRITICAL', 'Wind shear alert issued for runway 22L approach', '22L'],
    ['GATE_UPDATE',          'INFO',     'Gate B3 now available',                           'B3'],
    ['AIRCRAFT_MOVEMENT',    'INFO',     'C-FXYZ taxiing to gate C2',                       'C-FXYZ'],
    ['INFO',                 'INFO',     'Shift handover completed at 06:00 local',          null],
    ['RUNWAY_STATUS_CHANGE', 'INFO',     'Runway 04R activated',                            '04R'],
    ['GATE_UPDATE',          'WARNING',  'Gate A3 placed under maintenance inspection',     'A3'],
    ['AIRCRAFT_MOVEMENT',    'INFO',     'WJ451 holding short runway 04L',                  'C-GHIJ'],
    ['ALERT',                'WARNING',  'Low visibility warning: RVR below 1200m',         null],
    ['GATE_UPDATE',          'INFO',     'Gate C4 boarding commenced for AC102',            'C4'],
    ['AIRCRAFT_MOVEMENT',    'INFO',     'AC891 departed runway 04L',                       'C-GABC'],
    ['INFO',                 'INFO',     'ATIS updated: winds 040 at 12 knots',             null],
    ['RUNWAY_STATUS_CHANGE', 'INFO',     'Runway 22L inspection complete, reopened',        '22L'],
    ['GATE_UPDATE',          'INFO',     'Gate B1 assigned to WJ202',                       'B1'],
    ['AIRCRAFT_MOVEMENT',    'WARNING',  'C-GUVW declared fuel emergency, priority landing','C-GUVW'],
    ['ALERT',                'CRITICAL', 'Bird strike reported on runway 04R',              '04R'],
    ['INFO',                 'INFO',     'All systems nominal as of 08:00',                 null],
  ];

  for (const [type, severity, message, entityId] of seeds) {
    await client.query(
      `INSERT INTO events (timestamp, type, severity, message, entity_id)
       VALUES (NOW() - (random() * interval '6 hours'), $1, $2, $3, $4)`,
      [type, severity, message, entityId],
    );
  }
}
