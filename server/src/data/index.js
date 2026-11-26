import { DEFAULT_CONFIG } from '../domain/defaultConfig.js';
import { createMemoryStore } from './memoryStore.js';

/** Si hay MONGODB_URI usa MongoDB; si no, memoria (la demo funciona sin base de datos). */
export async function createStore({ mongoUri } = {}) {
  let store;
  if (mongoUri) {
    const { createMongoStore } = await import('./mongoStore.js');
    store = await createMongoStore(mongoUri);
  } else {
    store = createMemoryStore();
  }
  await store.init(DEFAULT_CONFIG);
  return store;
}
