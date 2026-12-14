// Modelo de contenido del autoregistro (formulario, confirmación y email).
// Una sola construcción => las tres piezas nunca se contradicen.

import { cap } from './dates.js';
import { entryNotesFor, requirementsModel } from './requirements.js';

export function buildInvitationView({ authorization, barrio, resident, window: w, config, links }) {
  const req = requirementsModel(config, 'autoregistro');  
  const notes = entryNotesFor(config, 'autoregistro').map((n) => ({ title: n.title, text: n.text }));

  return {
    barrio: barrio.name,
    inviter: resident.name,
    unit: resident.unit,
    registered: Boolean(authorization.registration),
    form: {
      title: `${resident.name} te invita a registrarte`,
      subtitle: cap(w.sameDay ? `invitación para el ${w.startLabel}, ${w.timeRange}` : `invitación ${w.fromTo}`),
      support: 'Completá tus datos para agilizar tu ingreso en la guardia. Te lleva 1 minuto.',
      submitLabel: 'Confirmar mis datos',
    },
    window: {
      dateLabel: w.dateLabel,
      hoursLabel: w.hoursLabel,
      sameDay: w.sameDay,
      inline: w.inline,
    },
    requirements: {
      title: 'Qué tenés que presentar al llegar',
      always: req.always,
      vehicleTitle: 'Si venís en vehículo',
      vehicle: req.vehicle,
      extraNote: req.extraNote,
    },
    entryNotes: notes,
    mapLink: links.map,
    confirmation: {
      title: '¡Listo! Tus datos fueron registrados.',
      summary: [
        { label: 'Fecha', value: w.dateLabel },
        { label: 'Horario', value: w.hoursLabel },
        { label: 'Barrio', value: barrio.name },
        { label: 'Unidad', value: resident.unit },
      ],
      cta: 'Cómo llegar',
      emailNote: authorization.registration?.email
        ? `También te enviamos estos datos a ${authorization.registration.email}. Si no lo recibís, revisá tu carpeta de Spam.`
        : 'También te enviamos estos datos por email. Si no lo recibís, revisá tu carpeta de Spam.',
    },
  };
}
