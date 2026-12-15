// Orquesta dominio + datos. Las rutas solo validan y delegan acá.

import { BARRIO, DEMO_RESIDENT } from './domain/defaultConfig.js';
import { describeWindow } from './domain/dates.js';
import { buildMessage } from './domain/messages.js';
import { legacyMessage } from './domain/legacy.js';
import { buildInvitationView } from './domain/invitation.js';
import { renderInvitationEmail } from './domain/emailTemplate.js';
import { newCode } from './domain/ids.js';
import { DEMO_TOKEN } from './seed.js';

const MAX_WINDOW_MS = 31 * 24 * 3600 * 1000;

export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export function createService({ store, publicBaseUrl }) {
  const linksFor = ({ token, shortCode }) => ({
    map: `${publicBaseUrl}/g/${shortCode}`,
    invite: `${publicBaseUrl}/i/${token ?? ''}`,
  });

  /** Resuelve la ventana de una entrada validada (la empresa arranca "ahora"). */
  function resolveWindow(input, now = new Date()) {
    if (input.type === 'empresa') {
      return {
        start: now.toISOString(),
        end: new Date(now.getTime() + input.durationHours * 3600 * 1000).toISOString(),
      };
    }
    return { start: new Date(input.start).toISOString(), end: new Date(input.end).toISOString() };
  }

  function assertWindow({ start, end }, { requireFuture }) {
    const s = new Date(start).getTime();
    const e = new Date(end).getTime();
    if (e <= s) throw new HttpError(400, 'Datos inválidos', { end: 'El fin debe ser posterior al inicio' });
    if (e - s > MAX_WINDOW_MS) throw new HttpError(400, 'Datos inválidos', { end: 'La ventana no puede superar los 31 días' });
    if (requireFuture && e <= Date.now()) throw new HttpError(400, 'Datos inválidos', { end: 'El horario ya pasó' });
  }

  function context({ input, auth, config }) {
    const window = describeWindow(auth.start, auth.end);
    return {
      barrio: BARRIO,
      resident: { name: auth.residentName ?? DEMO_RESIDENT.name, unit: auth.unit ?? DEMO_RESIDENT.unit },
      window,
      links: linksFor(auth),
      config,
      serviceName: auth.serviceName ?? input?.serviceName,
    };
  }

  /** Datos que describen la autorización, sin persistir. */
  function draft(input) {
    const win = resolveWindow(input);
    assertWindow(win, { requireFuture: false });
    const auth = {
      type: input.type,
      residentName: DEMO_RESIDENT.name,
      unit: DEMO_RESIDENT.unit,
      ...win,
      shortCode: input.shortCode ?? newCode(7),
    };
    if (input.type === 'autoregistro') auth.token = input.token ?? newCode(10);
    if (input.serviceName) auth.serviceName = input.serviceName;
    if (input.guest) auth.guest = input.guest;
    return auth;
  }

  return {
    HttpError,

    meta() {
      return { barrio: BARRIO.name, resident: DEMO_RESIDENT };
    },

    getConfig: () => store.getConfig(),

    async saveConfig(input) {
      const withIds = {
        requirements: {
          always: input.requirements.always.map((i) => ({ ...i, id: i.id ?? newCode(6) })),
          vehicle: input.requirements.vehicle.map((i) => ({ ...i, id: i.id ?? newCode(6) })),
          extraNote: input.requirements.extraNote,
        },
        entryNotes: input.entryNotes.map((n) => ({ ...n, id: n.id ?? newCode(6) })),
      };
      return store.saveConfig(withIds);
    },

    /** Vista previa pura: devuelve el mensaje propuesto y el actual (reconstruido). */
    async preview(input) {
      const config = await store.getConfig();
      const auth = draft({
        ...input,
        shortCode: input.shortCode ?? 'demoMapa1',
        token: input.token ?? DEMO_TOKEN,
      });
      const ctx = context({ input, auth, config });
      return {
        draft: { token: auth.token, shortCode: auth.shortCode, start: auth.start, end: auth.end },
        message: buildMessage(input.type, ctx),
        legacy: legacyMessage({ type: input.type, ...ctx, baseUrl: publicBaseUrl }),
      };
    },

    async create(input) {
      const config = await store.getConfig();
      const auth = draft(input);
      assertWindow(auth, { requireFuture: true });
      try {
        const saved = await store.createAuthorization(auth);
        const ctx = context({ input, auth: saved, config });
        return { authorization: saved, message: buildMessage(input.type, ctx) };
      } catch (e) {
        if (e.code === 'DUPLICATE') throw new HttpError(409, 'El código ya existe, reintentá');
        throw e;
      }
    },

    list: (limit) => store.list(limit),

    async invitationFor(token) {
      const auth = await store.findByToken(token);
      if (!auth || auth.type !== 'autoregistro') throw new HttpError(404, 'Invitación no encontrada');
      const config = await store.getConfig();
      const ctx = context({ auth, config });
      return { auth, ctx, view: buildInvitationView({ authorization: auth, ...ctx }) };
    },

    async invitationView(token) {
      return (await this.invitationFor(token)).view;
    },

    async register(token, registration) {
      const { auth } = await this.invitationFor(token);
      if (new Date(auth.end) <= new Date()) {
        throw new HttpError(410, 'La invitación ya venció', { _: 'La invitación ya venció' });
      }
      await store.saveRegistration(token, registration);
      return this.invitationView(token);
    },

    async invitationEmail(token) {
      const { ctx, view } = await this.invitationFor(token);
      return renderInvitationEmail(view, { startLabel: ctx.window.startLabel });
    },

    async mapTarget(shortCode) {
      const auth = await store.findByShortCode(shortCode);
      if (!auth) return null;
      return `https://www.google.com/maps/dir/?api=1&destination=${BARRIO.lat},${BARRIO.lng}&travelmode=driving`;
    },
  };
}
