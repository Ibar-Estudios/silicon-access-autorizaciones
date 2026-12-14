// Fuente única de requisitos e indicaciones de ingreso.
// Todas las piezas (mensaje, formulario, confirmación, email) leen de acá.

const withNote = (item) => (item.note ? `${item.text} (${item.note})` : item.text);
const endWithPeriod = (s) => (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);
const appliesToType = (item, type) =>
  !type || !item.appliesTo?.length || item.appliesTo.includes(type);

/** Estructura neutral de requisitos para renderizar en cualquier formato. */
export function requirementsModel(config, type) {          // ← recibe type
  const { always = [], vehicle = [], extraNote = '' } = config.requirements ?? {};
  const pick = (list) => list.filter((i) => appliesToType(i, type)).map(withNote);
  return { always: pick(always), vehicle: pick(vehicle), extraNote: extraNote.trim() };
}

/** Bloque de texto plano (chat). */
export function requirementsText(config, type, { heading = 'Qué te van a pedir en la guardia:' } = {}) {
  const m = requirementsModel(config, type);  // ← pasa el tipo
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
