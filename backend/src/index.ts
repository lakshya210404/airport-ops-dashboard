import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import { initDb } from './db/pool';
import { getRecentEvents } from './db/events';
import { prependEvent } from './state';
import routes from './routes/index';
import { setupWebSocket } from './websocket';

function log(msg: string) {
  console.log(`[${new Date().toISOString()}] [SERVER] ${msg}`);
}

const PORT = parseInt(process.env.PORT ?? '3001', 10);

async function main() {
  // Init DB (with retry for Docker startup ordering)
  let retries = 10;
  while (retries > 0) {
    try {
      await initDb();
      break;
    } catch (err) {
      retries--;
      const msg = err instanceof Error ? err.message : String(err);
      log(`DB not ready, retrying in 3s... (${retries} left): ${msg}`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  if (retries === 0) {
    log('Could not connect to database after retries — continuing without DB');
  }

  // Load recent events into in-memory state
  try {
    const recent = await getRecentEvents(50);
    recent.forEach((e) => prependEvent(e));
    log(`Loaded ${recent.length} historical events into memory`);
  } catch {
    log('Could not load historical events from DB');
  }

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api', routes);

  const server = http.createServer(app);

  const wss = new WebSocketServer({ server, path: '/ws' });
  setupWebSocket(wss);

  server.listen(PORT, () => {
    log(`HTTP + WS server listening on port ${PORT}`);
  });
}

main().catch((err) => {
  console.error(`[${new Date().toISOString()}] [FATAL]`, err);
  process.exit(1);
});
