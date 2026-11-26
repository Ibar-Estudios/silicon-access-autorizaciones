// Formato de fechas legible para mensajes de ingreso.
// Día y mes van con mayúscula inicial ("Sábado 14 de Noviembre"). Regla de producto: nunca "hoy" / "mañana". Siempre día de la semana + fecha,
// porque el mensaje se lee días después de haberse enviado.

export const TZ = 'America/Argentina/Buenos_Aires';
export const TZ_OFFSET = '-03:00'; // Argentina no usa horario de verano

const make = (locale, opts) => new Intl.DateTimeFormat(locale, { timeZone: TZ, ...opts });

const F = {
  weekday: make('es-AR', { weekday: 'long' }),
  day: make('es-AR', { day: 'numeric' }),
  month: make('es-AR', { month: 'long' }),
  year: make('es-AR', { year: 'numeric' }),
  time: make('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  dmy: make('es-AR', { year: 'numeric', month: '2-digit', day: '2-digit' }), // 14/11/2026
  iso: make('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }), // 2026-11-14
};

export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

const pieces = (d) => ({
  weekday: cap(F.weekday.format(d)),
  day: F.day.format(d),
  month: cap(F.month.format(d)),
  year: F.year.format(d),
  time: F.time.format(d),
  dmy: F.dmy.format(d),
});

/**
 * Describe una ventana de acceso con todas las variantes de texto que usan
 * los mensajes, el formulario, la confirmación y el email.
 */
export function describeWindow(startIso, endIso) {
  const s = new Date(startIso);
  const e = new Date(endIso);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
    throw new RangeError('Fechas inválidas');
  }
  if (e <= s) throw new RangeError('El fin debe ser posterior al inicio');

  const a = pieces(s);
  const b = pieces(e);
  const sameDay = a.dmy === b.dmy;

  const startLabel = `${a.weekday} ${a.day} de ${a.month}`; // sábado 14 de noviembre
  const endLabel = `${b.weekday} ${b.day} de ${b.month}`;
  const timeRange = `de ${a.time} a ${b.time} hs`;
  const fromTo = `desde el ${startLabel} a las ${a.time} hs hasta el ${endLabel} a las ${b.time} hs`;

  return {
    sameDay,
    startLabel,
    endLabel,
    startTime: a.time,
    endTime: b.time,
    year: a.year,
    dateLong: `${startLabel} de ${a.year}`, // sábado 14 de noviembre de 2026
    timeRange, // de 21:07 a 03:07 hs
    fromTo, // desde el sábado ... hasta el domingo ...
    // "sábado 14 de noviembre, de 17:30 a 20:45 hs"  |  "desde el ... hasta el ..."
    inline: sameDay ? `${startLabel}, ${timeRange}` : fromTo,
    // Etiquetas para tarjetas (email, resumen)
    dateLabel: sameDay ? startLabel : `${startLabel} al ${endLabel}`,
    hoursLabel: `${a.time} a ${b.time} hs`,
    legacy: {
      startDate: a.dmy,
      endDate: b.dmy,
      startTime: `${a.time}hs`,
      endTime: `${b.time}hs`,
    },
  };
}

/** 'YYYY-MM-DD' (hora de Buenos Aires) de un instante dado. */
export const isoDay = (date) => F.iso.format(date);

/** Une día 'YYYY-MM-DD' y hora 'HH:mm' en un ISO con offset de Argentina. */
export const toIso = (day, hhmm) => `${day}T${hhmm}:00${TZ_OFFSET}`;

/** Día siguiente a 'YYYY-MM-DD' (aritmética en UTC, sin DST involucrado). */
export function nextDay(day) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
