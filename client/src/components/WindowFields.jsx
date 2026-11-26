import { TextField } from './Blocks.jsx';
import { toLocalInput, fromLocalInput } from '../lib/format.js';

/** Inicio/fin de la autorización + atajos de ejemplo para la demo. */
export function WindowFields({ value, onChange, errors = {}, samples }) {
  const set = (k) => (v) => onChange({ ...value, [k]: v });
  return (
    <div>
      <TextField label="Desde" name="start" type="datetime-local" value={value.start} onChange={set('start')} error={errors.start} />
      <TextField label="Hasta" name="end" type="datetime-local" value={value.end} onChange={set('end')} error={errors.end} />
      {samples && (
        <div className="chips" style={{ marginBottom: 12 }} aria-label="Ejemplos de la demo">
          <button type="button" className="chip" onClick={() => onChange({ start: toLocalInput(samples.sameDay.start), end: toLocalInput(samples.sameDay.end) })}>
            Ejemplo: mismo día
          </button>
          <button type="button" className="chip" onClick={() => onChange({ start: toLocalInput(samples.crossMidnight.start), end: toLocalInput(samples.crossMidnight.end) })}>
            Ejemplo: cruza medianoche
          </button>
        </div>
      )}
    </div>
  );
}

export const windowPayload = (w) => ({ start: fromLocalInput(w.start), end: fromLocalInput(w.end) });
export const windowFromSample = (s) => ({ start: toLocalInput(s.start), end: toLocalInput(s.end) });
