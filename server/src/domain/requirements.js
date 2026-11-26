// Fuente única de requisitos e indicaciones de ingreso.
// Todas las piezas (mensaje, formulario, confirmación, email) leen de acá.

const withNote = (item) => (item.note ? `${item.text} (${item.note})` : item.text);
const endWithPeriod = (s) => (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/** Estructura neutral de requisitos para renderizar en cualquier formato. */
export function requirementsModel(config) {
  const { always = [], vehicle = [], extraNote = '' } = config.requirements ?? {};
  return {
    always: always.map(withNote),
    vehicle: vehicle.map(withNote),
    extraNote: extraNote.trim(),
  };
}

/** Bloque de texto plano (chat). */
export function requirementsText(config, { heading = 'Qué te van a pedir en la guardia:' } = {}) {
  const m = requirementsModel(config);
  const lines = [`📋 ${heading}`, ...m.always.map((t) => `✅ ${t}`)];
  if (m.vehicle.length) {
    lines.push('🚗 En caso de asistir en vehículo:', ...m.vehicle.map((t) => `✅ ${t}`));
  }
  if (m.extraNote) lines.push(`ℹ️ ${m.extraNote}`);
  return lines.join('\n');
}

/** Indicaciones de ingreso que aplican a un tipo de autorización. */
export function entryNotesFor(config, type) {
  return (config.entryNotes ?? []).filter((n) => n.appliesTo?.includes(type));
}

export function entryNotesText(notes) {
  return notes
    .map((n) => (n.title ? `🚪 ${n.title}: ${endWithPeriod(n.text)}` : `🚪 ${endWithPeriod(n.text)}`))
    .join('\n');
}
