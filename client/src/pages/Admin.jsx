import { useEffect, useState } from 'react';
import { ChatBubble } from '../components/ChatBubble.jsx';
import { api } from '../lib/api.js';
import { useMeta } from '../lib/useMeta.js';

const TYPES = [
  { id: 'manual', short: 'A', label: 'Carga manual' },
  { id: 'autoregistro', short: 'B', label: 'Autoregistro' },
  { id: 'servicio_particular', short: 'C', label: 'Servicio particular' },
  { id: 'empresa', short: 'D', label: 'Empresa / delivery' },
];

function previewPayload(type, meta) {
  const win = meta.sampleWindows.sameDay;
  if (type === 'manual') return { type, guest: { firstName: 'Martín', lastName: 'Acosta', dni: '30123456' }, ...win };
  if (type === 'servicio_particular') return { type, serviceName: 'Electricista', ...win };
  if (type === 'empresa') return { type, serviceName: 'Pedidos Ya', durationHours: 3 };
  return { type, ...win };
}

function ItemRows({ items, onChange, label }) {
  const update = (i, patch) => onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  return (
    <div>
      {items.map((it, i) => (
        <div className="edit-row" key={it.id ?? i}>
          <input className="input" aria-label={`${label}: texto ${i + 1}`} value={it.text} onChange={(e) => update(i, { text: e.target.value })} placeholder="Ej.: DNI" />
          <input className="input" aria-label={`${label}: aclaración ${i + 1}`} value={it.note ?? ''} onChange={(e) => update(i, { note: e.target.value })} placeholder="Aclaración (opcional)" />
          <button className="btn ghost small" type="button" onClick={() => onChange(items.filter((_, idx) => idx !== i))} aria-label={`Quitar ${it.text || 'ítem'}`}>Quitar</button>
        </div>
      ))}
      <button className="btn secondary small" type="button" onClick={() => onChange([...items, { text: '', note: '' }])}>+ Agregar</button>
    </div>
  );
}

export default function Admin() {
  const { meta } = useMeta();
  const [config, setConfig] = useState(null);
  const [saved, setSaved] = useState('');
  const [errors, setErrors] = useState('');
  const [busy, setBusy] = useState(false);
  const [type, setType] = useState('autoregistro');
  const [preview, setPreview] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => { api.config().then(setConfig).catch((e) => setErrors(e.message)); }, []);
  useEffect(() => {
    if (!meta) return;
    api.preview(previewPayload(type, meta)).then(setPreview).catch((e) => setErrors(e.message));
  }, [meta, type, version]);

  if (!config) return <div className="page">{errors ? <div className="alert error-box">{errors}</div> : <p className="muted">Cargando…</p>}</div>;

  const setReq = (k) => (items) => setConfig({ ...config, requirements: { ...config.requirements, [k]: items } });
  const setNote = (i, patch) => setConfig({ ...config, entryNotes: config.entryNotes.map((n, idx) => (idx === i ? { ...n, ...patch } : n)) });
  const toggleType = (i, t) => {
    const cur = config.entryNotes[i].appliesTo;
    setNote(i, { appliesTo: cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t] });
  };

  async function save() {
    setBusy(true); setErrors(''); setSaved('');
    try {
      const next = await api.saveConfig({ requirements: config.requirements, entryNotes: config.entryNotes });
      setConfig(next);
      setSaved('Cambios guardados. Los mensajes ya usan la nueva configuración.');
      setVersion((v) => v + 1);
    } catch (e) {
      setErrors(Object.entries(e.fields ?? {}).map(([k, v]) => `${k}: ${v}`).join(' · ') || e.message);
    } finally { setBusy(false); }
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>Administración del barrio</h1>
        <p>
          La administración (intendencia) del barrio define acá, una sola vez, qué documentación se le pide a quien ingresa y por qué
          entrada debe hacerlo. Lo que se guarda se refleja solo en todo lo que recibe la visita: mensaje, formulario, confirmación y email.
        </p>
        <div className="grid cols-3" style={{ marginTop: 14 }}>
          <div className="card"><h3>Qué define</h3><p className="muted small" style={{ margin: 0 }}>Requisitos para toda persona, requisitos si viene en vehículo, una línea para casos excepcionales y las indicaciones de ingreso, por tipo de autorización.</p></div>
          <div className="card"><h3>Qué evita</h3><p className="muted small" style={{ margin: 0 }}>Que cada pieza diga algo distinto (hoy la confirmación pide solo el DNI y el email habla de "documentación del vehículo"), y tener que tocar código para cambiar una regla.</p></div>
          <div className="card"><h3>Quién lo usa</h3><p className="muted small" style={{ margin: 0 }}>La administración edita. Residentes y visitas lo ven reflejado en lo que reciben. La guardia no depende de esta pantalla: ya sabe qué pedir.</p></div>
        </div>
      </header>

      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <div className="grid">
          <section className="card">
            <h3>Requisitos de ingreso</h3>
            <p className="muted small">Qué se le pide a toda persona en la guardia.</p>
            <ItemRows label="Siempre" items={config.requirements.always} onChange={setReq('always')} />
            <h3 style={{ marginTop: 18 }}>Solo si viene en vehículo</h3>
            <ItemRows label="Vehículo" items={config.requirements.vehicle} onChange={setReq('vehicle')} />
            <div className="field" style={{ marginTop: 18 }}>
              <label htmlFor="extra">Línea para casos excepcionales (opcional)</label>
              <input id="extra" className="input" value={config.requirements.extraNote} onChange={(e) => setConfig({ ...config, requirements: { ...config.requirements, extraNote: e.target.value } })} placeholder="Ej.: La guardia puede solicitar documentación adicional según el vehículo." />
            </div>
          </section>

          <section className="card">
            <h3>Indicaciones de ingreso</h3>
            <p className="muted small">Elegí a qué tipos de autorización se agrega cada indicación. Sin ninguna marcada, no aparece.</p>
            {config.entryNotes.map((n, i) => (
              <div key={n.id ?? i} style={{ borderTop: i ? '1px solid var(--line)' : 0, paddingTop: i ? 12 : 0, marginTop: i ? 12 : 0 }}>
                <div className="edit-row">
                  <input className="input" aria-label="Título" value={n.title} onChange={(e) => setNote(i, { title: e.target.value })} placeholder="Título (Ingreso)" />
                  <input className="input" aria-label="Texto" value={n.text} onChange={(e) => setNote(i, { text: e.target.value })} placeholder="exclusivamente por…" />
                  <button className="btn ghost small" type="button" onClick={() => setConfig({ ...config, entryNotes: config.entryNotes.filter((_, idx) => idx !== i) })}>Quitar</button>
                </div>
                <div className="checks" role="group" aria-label="Aplica a">
                  {TYPES.map((t) => (
                    <label key={t.id}>
                      <input type="checkbox" checked={n.appliesTo.includes(t.id)} onChange={() => toggleType(i, t.id)} /> {t.short} · {t.label}
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <div style={{ marginTop: 12 }}>
              <button className="btn secondary small" type="button" onClick={() => setConfig({ ...config, entryNotes: [...config.entryNotes, { title: 'Ingreso', text: '', appliesTo: [] }] })}>+ Agregar indicación</button>
            </div>
          </section>

          {errors && <div className="alert error-box" role="alert">{errors}</div>}
          {saved && <div className="alert info" role="status">{saved}</div>}
          <div><button className="btn" onClick={save} disabled={busy}>{busy ? 'Guardando…' : 'Guardar cambios'}</button></div>
        </div>

        <section className="card" aria-label="Vista previa" style={{ position: 'sticky', top: 70 }}>
          <h3>Así queda el mensaje</h3>
          <p className="muted small">Se actualiza al guardar.</p>
          <div className="chips" role="group" aria-label="Variante" style={{ marginBottom: 12 }}>
            {TYPES.map((t) => <button key={t.id} className="chip" aria-pressed={type === t.id} onClick={() => setType(t.id)}>{t.short} · {t.label}</button>)}
          </div>
          {preview && (preview.message.kind === 'confirmation'
            ? <div className="card" style={{ whiteSpace: 'pre-wrap', background: '#f6f8fb', boxShadow: 'none' }}>{preview.message.text}</div>
            : <ChatBubble text={preview.message.text} linkPreview={preview.message.linkPreview} branded />)}
        </section>
      </div>
    </div>
  );
}
