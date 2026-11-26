// La app asume horario de Buenos Aires: los inputs son "hora del barrio".
export const TZ = 'America/Argentina/Buenos_Aires';

/** ISO con offset -> valor de <input type="datetime-local"> */
export const toLocalInput = (iso) => (iso ? iso.slice(0, 16) : '');

/** valor de datetime-local -> ISO con offset de Argentina */
export const fromLocalInput = (v) => (v ? `${v}:00-03:00` : '');

const dayFmt = new Intl.DateTimeFormat('es-AR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Sábado 14 de Noviembre": día y mes con mayúscula inicial. */
function dayLabel(date) {
  const p = Object.fromEntries(dayFmt.formatToParts(date).map((x) => [x.type, x.value]));
  return `${cap(p.weekday)} ${p.day} de ${cap(p.month)}`;
}
const timeFmt = new Intl.DateTimeFormat('es-AR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export function windowLabel(startIso, endIso) {
  const s = new Date(startIso);
  const e = new Date(endIso);
  const sameDay = dayLabel(s) === dayLabel(e);
  return sameDay
    ? `${dayLabel(s)} · ${timeFmt.format(s)} a ${timeFmt.format(e)} hs`
    : `${dayLabel(s)} ${timeFmt.format(s)} hs → ${dayLabel(e)} ${timeFmt.format(e)} hs`;
}

export const isActive = (startIso, endIso, now = Date.now()) => new Date(endIso).getTime() > now;

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Abre el menú nativo de compartir si existe; si no, copia al portapapeles. */
export async function shareText(text) {
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled';
    }
  }
  return (await copyText(text)) ? 'copied' : 'failed';
}
