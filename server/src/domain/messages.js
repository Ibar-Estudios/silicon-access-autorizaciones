// Plantillas de mensaje (v3). Funciones puras: mismos datos -> mismo texto.
// Tono: el de la app (voseo). Sin "hoy"/"mañana". Link corto en lugar del base64 largo.

import { cap } from './dates.js';
import { entryNotesFor, entryNotesText, requirementsText } from './requirements.js';

const join = (blocks) => blocks.filter(Boolean).join('\n\n');

const dateBlock = (w) =>
  w.sameDay ? `📅 Fecha: ${w.dateLong}\n🕘 Horario: ${w.timeRange}` : `📅 ${cap(w.fromTo)}`;

const dateInline = (w) => (w.sameDay ? `📅 Fecha: ${w.inline}` : `📅 ${cap(w.fromTo)}`);

const entry = (config, type) => entryNotesText(entryNotesFor(config, type));

/** A · Carga manual: el residente ya tiene los datos de la persona. */
function manual({ barrio, resident, window: w, links, config }) {
  return {
    kind: 'share',
    text: join([
      `👋 ${resident.name} te invita al barrio privado ${barrio.name} (Unidad ${resident.unit})`,
      dateBlock(w),
      requirementsText(config, 'manual'),
      entry(config, 'manual'),
      `📍 Cómo llegar: tocá el link para abrir el mapa 👇\n${links.map}`,
      'Gracias por tu colaboración 🙏',
    ]),
    guide: 'Tu invitado va a ver la fecha, los requisitos y cómo llegar.',
  };
}

/** B · Link de autoregistro: la persona completa sus propios datos. */
function autoregistro({ barrio, resident, window: w, links, config }) {
  const when = w.sameDay ? `el ${w.startLabel}, ${w.timeRange}.` : `${w.fromTo}.`;
  return {
    kind: 'share',
    text: join([
      `👋 ${resident.name} te invita al barrio privado ${barrio.name} ${when}`,
      `📝 Para agilizar tu ingreso, completá tus datos en este link (te lleva 1 minuto). Vas a necesitar nombre, apellido, DNI y email:\n${links.invite}`,
      requirementsText(config, 'autoregistro'),
      entry(config, 'autoregistro'),
    ]),
    guide: 'Tu invitado va a recibir un link para completar sus datos y agilizar su ingreso.',
    // Vista previa propia del link (hoy es genérica: "Gestión integral de barrios privados")
    linkPreview: {
      domain: new URL(links.invite).host,
      title: `${resident.name} te invita a ${barrio.name}`,
      description: `${cap(w.sameDay ? `${w.startLabel} · ${w.hoursLabel}` : w.fromTo)}`,
    },
  };
}

/** C · Servicio particular: plomero, electricista, instalador. */
function servicioParticular({ barrio, resident, window: w, links, config, serviceName }) {
  return {
    kind: 'share',
    text: join([
      `🔧 ${resident.name} autorizó tu ingreso al barrio privado ${barrio.name} (Unidad ${resident.unit}).`,
      dateInline(w),
      `🛡️ Al llegar a la guardia indicá:\n• Servicio o empresa: ${serviceName}\n• Quién te autoriza: ${resident.name}`,
      requirementsText(config, 'servicio_particular'),
      entry(config, 'servicio_particular'),
      `📍 Cómo llegar: ${links.map}`,
    ]),
    guide: `Enviá este mensaje al servicio. En la guardia tiene que decir "${serviceName}" y tu nombre.`,
  };
}

/** D · Empresa o delivery: nadie recibe un mensaje; se confirma al residente. */
function empresa({ window: w, config, serviceName }) {
  return {
    kind: 'confirmation',
    text: join([
      `✅ Autorización creada para ${serviceName}\n📅 ${cap(w.inline)}. Válida para un único ingreso.`,
      'Cuando llegue, la guardia lo va a identificar por el nombre indicado.',
      entry(config, 'empresa'),
    ]),
    guide: 'No hace falta enviar nada: la guardia lo identifica por el nombre.',
  };
}

const BUILDERS = {
  manual,
  autoregistro,
  servicio_particular: servicioParticular,
  empresa,
};

/**
 * @param {string} type  uno de AUTH_TYPES
 * @param {object} ctx   { barrio, resident, window, links:{map,invite}, config, serviceName }
 */
export function buildMessage(type, ctx) {
  const build = BUILDERS[type];
  if (!build) throw new RangeError(`Tipo de autorización desconocido: ${type}`);
  return { type, ...build(ctx) };
}
