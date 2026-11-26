import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { createStore } from '../src/data/index.js';
import { DEMO_TOKEN, sampleWindows, seedDemo } from '../src/seed.js';

let server;
let base;

const call = async (method, path, body) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  });
  const type = res.headers.get('content-type') ?? '';
  return { status: res.status, headers: res.headers, body: type.includes('json') ? await res.json() : await res.text() };
};

before(async () => {
  const store = await createStore({});
  await seedDemo(store);
  server = createApp({ store, publicBaseUrl: 'http://demo.test' }).listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

describe('API', () => {
  const { sameDay, crossMidnight } = sampleWindows();

  it('health y meta', async () => {
    assert.equal((await call('GET', '/api/health')).body.ok, true);
    const meta = (await call('GET', '/api/meta')).body;
    assert.equal(meta.demoToken, DEMO_TOKEN);
    assert.ok(meta.sampleWindows.crossMidnight.end);
  });

  it('preview devuelve mensaje propuesto, el actual reconstruido y códigos del borrador', async () => {
    const { status, body } = await call('POST', '/api/authorizations/preview', { type: 'autoregistro', ...sameDay });
    assert.equal(status, 200);
    assert.match(body.message.text, /Laura Méndez te invita al barrio privado San Pablo/);
    assert.match(body.message.text, new RegExp(`/i/${body.draft.token}`));
    assert.equal(body.legacy.linkPreview.description, 'Gestión integral de barrios privados.');
  });

  it('crear A y D, y el link corto redirige al mapa', async () => {
    const a = await call('POST', '/api/authorizations', {
      type: 'manual',
      ...crossMidnight,
      guest: { firstName: 'Ana', lastName: 'Ruiz', dni: '30.123.456' },
    });
    assert.equal(a.status, 201);
    assert.equal(a.body.authorization.guest.dni, '30123456');
    assert.match(a.body.message.text, /Desde el \S+ \d+ de \S+ a las 21:07 hs hasta el \S+ \d+ de \S+ a las 03:07 hs/);

    const code = a.body.authorization.shortCode;
    const r = await call('GET', `/g/${code}`);
    assert.equal(r.status, 302);
    assert.match(r.headers.get('location'), /google\.com\/maps\/dir\/.*-34\.47/);

    const d = await call('POST', '/api/authorizations', { type: 'empresa', serviceName: 'Frávega', durationHours: 3 });
    assert.equal(d.status, 201);
    assert.equal(d.body.message.kind, 'confirmation');
  });

  it('valida entradas con mensajes por campo', async () => {
    const bad = await call('POST', '/api/authorizations', {
      type: 'manual',
      ...sameDay,
      guest: { firstName: 'A', lastName: '', dni: '12' },
    });
    assert.equal(bad.status, 400);
    assert.ok(bad.body.fields['guest.firstName']);
    assert.match(bad.body.fields['guest.dni'], /7 u 8 números/);

    const inverted = await call('POST', '/api/authorizations', {
      type: 'autoregistro',
      start: sameDay.end,
      end: sameDay.start,
    });
    assert.equal(inverted.status, 400);
    assert.match(inverted.body.fields.end, /posterior/);

    const past = await call('POST', '/api/authorizations', {
      type: 'autoregistro',
      start: '2020-01-01T10:00:00-03:00',
      end: '2020-01-01T12:00:00-03:00',
    });
    assert.equal(past.status, 400);
  });

  it('flujo de autoregistro: vista, registro y email coherentes', async () => {
    const view = (await call('GET', `/api/invitations/${DEMO_TOKEN}`)).body;
    assert.equal(view.registered, false);
    assert.equal(view.entryNotes[0].text, 'exclusivamente por Leandro N. Alem 3366');

    const bad = await call('POST', `/api/invitations/${DEMO_TOKEN}/register`, {
      firstName: 'Pablo', lastName: 'Demo', dni: '99', email: 'no-es-email',
    });
    assert.equal(bad.status, 400);
    assert.ok(bad.body.fields.email && bad.body.fields.dni);

    const ok = await call('POST', `/api/invitations/${DEMO_TOKEN}/register`, {
      firstName: 'Pablo', lastName: 'Demo', dni: '12.345.678', email: 'Pablo@Example.com',
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.registered, true);
    assert.match(ok.body.confirmation.emailNote, /pablo@example\.com/);

    const email = (await call('GET', `/api/invitations/${DEMO_TOKEN}/email`)).body;
    assert.match(email.subject, /te invita a San Pablo/);
    assert.match(email.html, /17:30 a 20:45 hs/);
  });

  it('invitación inexistente o de otro tipo da 404', async () => {
    assert.equal((await call('GET', '/api/invitations/noexiste1')).status, 404);
  });

  it('config: editar requisitos e indicaciones cambia los mensajes sin tocar código', async () => {
    const config = (await call('GET', '/api/config')).body;
    config.requirements.extraNote = 'Podemos pedir documentación adicional.';
    config.entryNotes[0].appliesTo = ['manual'];
    const saved = await call('PUT', '/api/config', config);
    assert.equal(saved.status, 200);

    const a = await call('POST', '/api/authorizations/preview', {
      type: 'manual', ...sameDay, guest: { firstName: 'Ana', lastName: 'Ruiz', dni: '30123456' },
    });
    assert.match(a.body.message.text, /Podemos pedir documentación adicional/);
    assert.match(a.body.message.text, /Alem 3366/);
    const b = await call('POST', '/api/authorizations/preview', { type: 'autoregistro', ...sameDay });
    assert.doesNotMatch(b.body.message.text, /Alem/);
  });

  it('config inválida se rechaza', async () => {
    const res = await call('PUT', '/api/config', {
      requirements: { always: [{ text: '' }], vehicle: [], extraNote: '' },
      entryNotes: [{ text: 'x', appliesTo: ['inexistente'] }],
    });
    assert.equal(res.status, 400);
  });

  it('JSON roto da 400 y rutas desconocidas 404', async () => {
    const res = await fetch(`${base}/api/authorizations`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
    assert.equal(res.status, 400);
    assert.equal((await call('GET', '/api/nada')).status, 404);
  });
});
