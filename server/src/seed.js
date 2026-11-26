// Datos de demostración (ficticios) y ventanas de ejemplo calculadas en hora de Buenos Aires.

import { isoDay, nextDay, toIso } from './domain/dates.js';
import { DEMO_RESIDENT } from './domain/defaultConfig.js';

export const DEMO_TOKEN = 'demo-invitacion';

export function sampleWindows(now = new Date()) {
  const d1 = nextDay(isoDay(now));
  const d2 = nextDay(d1);
  return {
    sameDay: { start: toIso(d1, '17:30'), end: toIso(d1, '20:45') },
    crossMidnight: { start: toIso(d1, '21:07'), end: toIso(d2, '03:07') },
  };
}

export async function seedDemo(store, now = new Date()) {
  const { sameDay, crossMidnight } = sampleWindows(now);
  const base = { residentName: DEMO_RESIDENT.name, unit: DEMO_RESIDENT.unit };

  // La invitación de la demo siempre queda vigente: si ya existe, se corren las fechas.
  const existing = await store.findByToken(DEMO_TOKEN);
  if (existing) {
    await store.updateDates(DEMO_TOKEN, sameDay);
    return;
  }

  await store.createAuthorization({
    ...base,
    type: 'autoregistro',
    token: DEMO_TOKEN,
    shortCode: 'demoMapa1',
    ...sameDay,
  });

  if ((await store.list(1)).length > 1) return;

  await store.createAuthorization({
    ...base,
    type: 'manual',
    shortCode: 'demoMapa2',
    guest: { firstName: 'Martín', lastName: 'Acosta', dni: '30123456' },
    ...crossMidnight,
  });
  await store.createAuthorization({
    ...base,
    type: 'servicio_particular',
    shortCode: 'demoMapa3',
    serviceName: 'Electricista',
    start: sameDay.start.replace('17:30', '09:00'),
    end: sameDay.start.replace('17:30', '12:00'),
  });
  await store.createAuthorization({
    ...base,
    type: 'empresa',
    shortCode: 'demoMapa4',
    serviceName: 'Pedidos Ya',
    start: new Date(now.getTime() - 3600_000).toISOString(),
    end: new Date(now.getTime() + 2 * 3600_000).toISOString(),
  });
}
