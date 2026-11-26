import 'dotenv/config';
import { createApp } from './app.js';
import { createStore } from './data/index.js';
import { seedDemo } from './seed.js';

const port = Number(process.env.PORT ?? 4000);
const mongoUri = process.env.MONGODB_URI;

const store = await createStore({ mongoUri });
await seedDemo(store);

if (store.kind === 'memory') {
  console.warn('[server] MONGODB_URI no definido: usando almacenamiento en memoria (se pierde al reiniciar).');
}

const app = createApp({
  store,
  publicBaseUrl: process.env.PUBLIC_BASE_URL ?? `http://localhost:${process.env.CLIENT_PORT ?? 5173}`,
  corsOrigin: process.env.CORS_ORIGIN ?? true,
});

app.listen(port, () => console.log(`[server] API lista en http://localhost:${port} (${store.kind})`));
