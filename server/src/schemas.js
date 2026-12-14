import { z } from 'zod';
import { AUTH_TYPES } from './domain/types.js';
import { CODE_PATTERN } from './domain/ids.js';

const iso = z.string().datetime({ offset: true, message: 'Fecha y hora inválidas' });
const code = z.string().regex(CODE_PATTERN, 'Código inválido').optional();
const name = (label) =>
  z.string({ required_error: `${label} es obligatorio` }).trim().min(2, `${label} es obligatorio`).max(60, `${label} es demasiado largo`);

export const dni = z
  .string({ required_error: 'El DNI es obligatorio' })
  .transform((v) => v.replace(/[.\s]/g, ''))
  .refine((v) => /^\d{7,8}$/.test(v), 'El DNI debe tener 7 u 8 números');

export const authorizationInput = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('manual'),
    start: iso,
    end: iso,
    guest: z.object({ firstName: name('El nombre'), lastName: name('El apellido'), dni }),
    shortCode: code,
  }),
  z.object({ type: z.literal('autoregistro'), start: iso, end: iso, token: code, shortCode: code }),
  z.object({
    type: z.literal('servicio_particular'),
    serviceName: name('El servicio'),
    start: iso,
    end: iso,
    shortCode: code,
  }),
  z.object({
    type: z.literal('empresa'),
    serviceName: name('La empresa'),
    durationHours: z.number().int().min(1).max(24),
  }),
]);

export const registrationInput = z.object({
  firstName: name('El nombre'),
  lastName: name('El apellido'),
  dni,
  email: z.string({ required_error: 'El email es obligatorio' }).trim().toLowerCase().email('Email inválido').max(120),
});

const item = z.object({
  id: z.string().max(40).optional(),
  text: z.string().trim().min(1, 'El texto es obligatorio').max(120),
  note: z.string().trim().max(120).optional().default(''),
  appliesTo: z.array(z.enum(AUTH_TYPES)).optional(),   // ← nuevo
});

export const configInput = z.object({
  requirements: z.object({
    always: z.array(item).max(10),
    vehicle: z.array(item).max(10),
    extraNote: z.string().trim().max(200).default(''),
  }),
  entryNotes: z
    .array(
      z.object({
        id: z.string().max(40).optional(),
        title: z.string().trim().max(40).default(''),
        text: z.string().trim().min(1, 'El texto es obligatorio').max(200),
        appliesTo: z.array(z.enum(AUTH_TYPES)),
      }),
    )
    .max(6),
});

/** Convierte un error de zod en { campo: mensaje } para el cliente. */
export function fieldErrors(error) {
  const out = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
