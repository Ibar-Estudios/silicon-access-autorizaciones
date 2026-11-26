import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { ZodError } from 'zod';
import { HttpError, createService } from './service.js';
import { authorizationInput, configInput, fieldErrors, registrationInput } from './schemas.js';
import { DEMO_TOKEN, sampleWindows } from './seed.js';

const here = path.dirname(fileURLToPath(import.meta.url));

export function createApp({ store, publicBaseUrl = 'https://demo.silicon-access.example', corsOrigin = true }) {
  const service = createService({ store, publicBaseUrl });
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: '50kb' }));

  const api = express.Router();

  api.get('/health', (_req, res) => res.json({ ok: true, store: store.kind }));

  api.get('/meta', (_req, res) =>
    res.json({ ...service.meta(), demoToken: DEMO_TOKEN, sampleWindows: sampleWindows(), store: store.kind }),
  );

  api.get('/config', async (_req, res) => res.json(await service.getConfig()));

  api.put('/config', async (req, res) => res.json(await service.saveConfig(configInput.parse(req.body))));

  api.post('/authorizations/preview', async (req, res) =>
    res.json(await service.preview(authorizationInput.parse(req.body))),
  );

  api.post('/authorizations', async (req, res) =>
    res.status(201).json(await service.create(authorizationInput.parse(req.body))),
  );

  api.get('/authorizations', async (_req, res) => res.json(await service.list(50)));

  api.get('/invitations/:token', async (req, res) => res.json(await service.invitationView(req.params.token)));

  api.post('/invitations/:token/register', async (req, res) =>
    res.json(await service.register(req.params.token, registrationInput.parse(req.body))),
  );

  api.get('/invitations/:token/email', async (req, res) => res.json(await service.invitationEmail(req.params.token)));

  api.use((_req, _res, next) => next(new HttpError(404, 'No encontrado')));
  app.use('/api', api);

  // Link corto "Cómo llegar": reemplaza al /goto?gmp=<base64 largo>
  app.get('/g/:code', async (req, res) => {
    const target = await service.mapTarget(req.params.code);
    if (!target) return res.status(404).send('Link no encontrado');
    return res.redirect(302, target);
  });

  // Producción: sirve el cliente compilado
  const dist = path.resolve(here, '../../client/dist');
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.get(/^\/(?!api\/|g\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err instanceof ZodError) return res.status(400).json({ error: 'Datos inválidos', fields: fieldErrors(err) });
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, fields: err.fields });
    if (err instanceof RangeError) return res.status(400).json({ error: err.message });
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido' });
    console.error(err);
    return res.status(500).json({ error: 'Error interno' });
  });

  return app;
}
