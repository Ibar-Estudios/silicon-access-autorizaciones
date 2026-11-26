// Almacenamiento en memoria: permite correr la demo sin MongoDB.
// Implementa el mismo contrato que mongoStore (ver test/store.contract.test.js).

import { randomUUID } from 'node:crypto';

const clone = (v) => (v == null ? v : structuredClone(v));

export function createMemoryStore() {
  let config = null;
  const auths = new Map();

  const dup = (field) => Object.assign(new Error(`Duplicado: ${field}`), { code: 'DUPLICATE', field });
  const findBy = (field, value) => [...auths.values()].find((a) => a[field] === value);

  return {
    kind: 'memory',

    async init(defaultConfig) {
      if (!config) config = clone(defaultConfig);
    },

    async getConfig() {
      return clone(config);
    },

    async saveConfig(next) {
      config = { ...clone(next), updatedAt: new Date().toISOString() };
      return clone(config);
    },

    async createAuthorization(doc) {
      if (doc.token && findBy('token', doc.token)) throw dup('token');
      if (doc.shortCode && findBy('shortCode', doc.shortCode)) throw dup('shortCode');
      const saved = { ...clone(doc), id: randomUUID(), createdAt: new Date().toISOString() };
      auths.set(saved.id, saved);
      return clone(saved);
    },

    async findByToken(token) {
      return clone(findBy('token', token) ?? null);
    },

    async findByShortCode(code) {
      return clone(findBy('shortCode', code) ?? null);
    },

    async list(limit = 50) {
      return [...auths.values()]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit)
        .map(clone);
    },

    async saveRegistration(token, registration) {
      const found = findBy('token', token);
      if (!found) return null;
      found.registration = { ...registration, at: new Date().toISOString() };
      return clone(found);
    },

    async updateDates(token, { start, end }) {
      const found = findBy('token', token);
      if (!found) return null;
      Object.assign(found, { start, end });
      return clone(found);
    },
  };
}
