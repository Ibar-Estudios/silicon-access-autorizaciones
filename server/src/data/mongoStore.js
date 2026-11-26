// Almacenamiento en MongoDB (Mongoose). Mismo contrato que memoryStore.

import mongoose from 'mongoose';
import { AuthorizationModel, ConfigModel } from './models.js';

const SLUG = 'san-pablo';

function toPlainAuth(doc) {
  if (!doc) return null;
  const o = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const out = {
    id: String(o._id),
    type: o.type,
    residentName: o.residentName,
    unit: o.unit,
    start: new Date(o.start).toISOString(),
    end: new Date(o.end).toISOString(),
    createdAt: new Date(o.createdAt).toISOString(),
  };
  if (o.serviceName) out.serviceName = o.serviceName;
  if (o.guest?.firstName) out.guest = { firstName: o.guest.firstName, lastName: o.guest.lastName, dni: o.guest.dni };
  if (o.token) out.token = o.token;
  if (o.shortCode) out.shortCode = o.shortCode;
  if (o.registration?.email) {
    out.registration = { ...o.registration, at: new Date(o.registration.at).toISOString() };
  }
  return out;
}

function toPlainConfig(doc) {
  const o = doc.toObject();
  return {
    requirements: {
      always: o.requirements.always ?? [],
      vehicle: o.requirements.vehicle ?? [],
      extraNote: o.requirements.extraNote ?? '',
    },
    entryNotes: o.entryNotes ?? [],
    updatedAt: new Date(o.updatedAt).toISOString(),
  };
}

export async function createMongoStore(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await Promise.all([ConfigModel.init(), AuthorizationModel.init()]); // crea índices únicos

  const dupError = (e) => {
    if (e?.code !== 11000) return e;
    const field = Object.keys(e.keyPattern ?? {})[0] ?? 'unknown';
    return Object.assign(new Error(`Duplicado: ${field}`), { code: 'DUPLICATE', field });
  };

  return {
    kind: 'mongo',

    async init(defaultConfig) {
      await ConfigModel.updateOne({ slug: SLUG }, { $setOnInsert: { slug: SLUG, ...defaultConfig } }, { upsert: true });
    },

    async getConfig() {
      return toPlainConfig(await ConfigModel.findOne({ slug: SLUG }));
    },

    async saveConfig(next) {
      const doc = await ConfigModel.findOneAndUpdate(
        { slug: SLUG },
        { $set: { requirements: next.requirements, entryNotes: next.entryNotes } },
        { new: true, upsert: true },
      );
      return toPlainConfig(doc);
    },

    async createAuthorization(data) {
      try {
        const doc = await AuthorizationModel.create(data);
        return toPlainAuth(doc);
      } catch (e) {
        throw dupError(e);
      }
    },

    async findByToken(token) {
      return toPlainAuth(await AuthorizationModel.findOne({ token }));
    },

    async findByShortCode(code) {
      return toPlainAuth(await AuthorizationModel.findOne({ shortCode: code }));
    },

    async list(limit = 50) {
      const docs = await AuthorizationModel.find().sort({ createdAt: -1 }).limit(limit);
      return docs.map(toPlainAuth);
    },

    async saveRegistration(token, registration) {
      const doc = await AuthorizationModel.findOneAndUpdate(
        { token },
        { $set: { registration: { ...registration, at: new Date() } } },
        { new: true },
      );
      return toPlainAuth(doc);
    },

    async updateDates(token, { start, end }) {
      const doc = await AuthorizationModel.findOneAndUpdate(
        { token },
        { $set: { start: new Date(start), end: new Date(end) } },
        { new: true },
      );
      return toPlainAuth(doc);
    },
  };
}
