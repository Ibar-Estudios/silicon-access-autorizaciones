import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { describeWindow, nextDay, toIso } from '../src/domain/dates.js';
import { BARRIO, DEFAULT_CONFIG, DEMO_RESIDENT } from '../src/domain/defaultConfig.js';
import { renderInvitationEmail } from '../src/domain/emailTemplate.js';
import { buildInvitationView } from '../src/domain/invitation.js';
import { legacyMessage } from '../src/domain/legacy.js';
import { buildMessage } from '../src/domain/messages.js';
import { requirementsText } from '../src/domain/requirements.js';

// 14/11/2026 es sábado
const SAME = describeWindow('2026-11-14T17:30:00-03:00', '2026-11-14T20:45:00-03:00');
const CROSS = describeWindow('2026-11-14T21:07:00-03:00', '2026-11-15T03:07:00-03:00');
const links = { map: 'https://demo.example/g/abc123', invite: 'https://demo.example/i/tok123' };
const base = (window, config = DEFAULT_CONFIG) => ({
  barrio: BARRIO,
  resident: DEMO_RESIDENT,
  window,
  links,
  config,
  serviceName: 'Plomero',
});

describe('fechas', () => {
  it('usa día de la semana y mes escrito, nunca "hoy" ni "mañana"', () => {
    assert.equal(SAME.dateLong, 'Sábado 14 de Noviembre de 2026');
    assert.equal(SAME.timeRange, 'de 17:30 a 20:45 hs');
    assert.equal(SAME.sameDay, true);
  });

  it('cruce de medianoche: escribe las dos fechas completas', () => {
    assert.equal(CROSS.sameDay, false);
    assert.equal(
      CROSS.fromTo,
      'desde el Sábado 14 de Noviembre a las 21:07 hs hasta el Domingo 15 de Noviembre a las 03:07 hs',
    );
  });

  it('interpreta la hora en Buenos Aires aunque llegue en UTC', () => {
    const w = describeWindow('2026-11-14T20:30:00Z', '2026-11-14T23:45:00Z');
    assert.equal(w.timeRange, 'de 17:30 a 20:45 hs');
  });

  it('rechaza ventanas inválidas', () => {
    assert.throws(() => describeWindow('2026-11-14T20:00:00-03:00', '2026-11-14T19:00:00-03:00'), RangeError);
    assert.throws(() => describeWindow('x', 'y'), RangeError);
  });

  it('nextDay y toIso', () => {
    assert.equal(nextDay('2026-11-30'), '2026-12-01');
    assert.equal(toIso('2026-11-14', '17:30'), '2026-11-14T17:30:00-03:00');
  });
});

describe('plantillas', () => {
  it('A: lista requisitos con la aclaración del comprobante y NO lleva indicación de ingreso', () => {
    const { text, kind } = buildMessage('manual', base(SAME));
    assert.equal(kind, 'share');
    assert.match(text, /Fecha: Sábado 14 de Noviembre de 2026/);
    assert.match(text, /✅ DNI/);
    assert.match(text, /el comprobante de pago no es válido/);
    assert.match(text, /\/g\/abc123/);
    assert.doesNotMatch(text, /Alem/);
  });

  it('B: lleva el link de invitación y la indicación de ingreso, sin decir que es obligatorio', () => {
    const { text, guide, linkPreview } = buildMessage('autoregistro', base(SAME));
    assert.match(text, /\/i\/tok123/);
    assert.match(text, /Ingreso: exclusivamente por Leandro N\. Alem 3366\./);
    assert.doesNotMatch(text, /obligatori/i);
    assert.doesNotMatch(guide, /obligatori/i);
    assert.match(linkPreview.title, /Laura Méndez te invita a San Pablo/);
  });

  it('C: pide indicar servicio y quién autoriza y se trata como invitación normal (no es de un solo uso)', () => {
    const { text } = buildMessage('servicio_particular', base(SAME));
    assert.match(text, /Servicio o empresa: Plomero/);
    assert.match(text, /Quién te autoriza: Laura Méndez/);
    assert.doesNotMatch(text, /único ingreso/);
    assert.match(text, /Alem 3366/);
    assert.match(text, /\(Unidad 425\)/);
  });

  it('D: es una confirmación para el residente, sin indicación de ingreso', () => {
    const { text, kind } = buildMessage('empresa', base(SAME));
    assert.equal(kind, 'confirmation');
    assert.match(text, /Autorización creada para Plomero/);
    assert.match(text, /único ingreso/);
    assert.doesNotMatch(text, /Alem/);
  });

  it('cruce de medianoche se refleja en todas las variantes', () => {
    for (const type of ['manual', 'autoregistro', 'servicio_particular', 'empresa']) {
      const { text } = buildMessage(type, base(CROSS));
      assert.match(text, /domingo 15 de noviembre a las 03:07 hs/i, type);
    }
  });

  it('la indicación de ingreso se controla por configuración, sin tocar código', () => {
    const config = structuredClone(DEFAULT_CONFIG);
    config.entryNotes[0].appliesTo = ['manual', 'empresa'];
    assert.match(buildMessage('manual', base(SAME, config)).text, /Alem 3366/);
    assert.match(buildMessage('empresa', base(SAME, config)).text, /Alem 3366/);
    assert.doesNotMatch(buildMessage('autoregistro', base(SAME, config)).text, /Alem/);
    config.entryNotes = [];
    assert.doesNotMatch(buildMessage('servicio_particular', base(SAME, config)).text, /🚪/);
  });

  it('la nota extra de requisitos aparece solo si está cargada', () => {
    assert.doesNotMatch(requirementsText(DEFAULT_CONFIG), /ℹ️/);
    const config = structuredClone(DEFAULT_CONFIG);
    config.requirements.extraNote = 'La guardia puede solicitar documentación adicional.';
    assert.match(requirementsText(config), /ℹ️ La guardia puede solicitar/);
  });

  it('el link largo en base64 se reemplaza por un link corto', () => {
    const legacy = legacyMessage({ type: 'manual', ...base(SAME), baseUrl: 'https://demo.example' });
    assert.match(legacy.text, /goto\?gmp=/);
    assert.doesNotMatch(buildMessage('manual', base(SAME)).text, /gmp=/);
  });
});

describe('autoregistro: formulario, confirmación y email salen de la misma fuente', () => {
  const view = buildInvitationView({
    authorization: { registration: { email: 'visita@example.com' } },
    barrio: BARRIO,
    resident: DEMO_RESIDENT,
    window: SAME,
    config: DEFAULT_CONFIG,
    links,
  });

  it('el horario es el mismo en formulario, confirmación y email', () => {
    const { html } = renderInvitationEmail(view, { startLabel: SAME.startLabel });
    assert.match(view.form.subtitle, /17:30 a 20:45 hs/);
    assert.ok(view.confirmation.summary.some((s) => s.value === '17:30 a 20:45 hs'));
    assert.ok(view.confirmation.summary.some((s) => s.label === 'Unidad'));
    assert.match(html, /17:30 a 20:45 hs/);
    assert.doesNotMatch(html, /Todo el día/);
  });

  it('los requisitos y la indicación de ingreso aparecen en las tres piezas', () => {
    const { html, subject } = renderInvitationEmail(view, { startLabel: SAME.startLabel });
    assert.equal(view.requirements.always[0], 'DNI');
    assert.equal(view.entryNotes[0].text, 'exclusivamente por Leandro N. Alem 3366');
    assert.match(html, /Alem 3366/);
    assert.match(html, /Tu DNI es tu código de acceso/);
    assert.match(html, /administración de San Pablo/);
    assert.match(subject, /Laura Méndez te invita a San Pablo · Sábado 14 de Noviembre/);
  });

  it('escapa HTML en datos que escribe el usuario', () => {
    const evil = buildInvitationView({
      authorization: {},
      barrio: BARRIO,
      resident: { name: '<script>alert(1)</script>', unit: '1' },
      window: SAME,
      config: DEFAULT_CONFIG,
      links,
    });
    const { html } = renderInvitationEmail(evil, { startLabel: SAME.startLabel });
    assert.doesNotMatch(html, /<script>alert/);
    assert.match(html, /&lt;script&gt;/);
  });

  it('el seguro de vida solo se pide en servicio particular', () => {
    assert.match(buildMessage('servicio_particular', base(SAME)).text, /Seguro de vida/);
    assert.doesNotMatch(buildMessage('manual', base(SAME)).text, /Seguro de vida/);
  });
  it('el servicio particular no muestra requisitos de otros tipos', () => {
    const config = structuredClone(DEFAULT_CONFIG);
    config.requirements.always.push({
      id: 'prueba', text: 'Requisito solo de visitas', note: '', appliesTo: ['manual'],
    });
    assert.match(buildMessage('manual', base(SAME, config)).text, /Requisito solo de visitas/);
    assert.doesNotMatch(buildMessage('servicio_particular', base(SAME, config)).text, /Requisito solo de visitas/);
  });
});
