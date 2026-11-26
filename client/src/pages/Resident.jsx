import { useEffect, useState } from 'react';
import { TextField } from '../components/Blocks.jsx';
import { ChatBubble as Bubble } from '../components/ChatBubble.jsx';
import { WindowFields, windowFromSample, windowPayload } from '../components/WindowFields.jsx';
import { IconAuth, IconBack, IconCal, IconCheck, IconChat, IconCopy, IconForm, IconHome, IconShare, IconStore, IconUser } from '../components/Icons.jsx';
import { api } from '../lib/api.js';
import { copyText, isActive, shareText, windowLabel } from '../lib/format.js';
import { useMeta } from '../lib/useMeta.js';

const EMPRESAS = ['Pedidos Ya', 'Frávega', 'Coto', 'Mercado Libre'];
const SERVICIOS = ['Plomero', 'Electricista', 'Albañil', 'Instalador de aire'];
const HOURS = [1, 3, 6, 12];

const TYPE_LABEL = {
  manual: 'Carga manual',
  autoregistro: 'Invitación por link',
  servicio_particular: 'Servicio particular',
  empresa: 'Empresa o delivery',
};

/* ---------- Notas de diseño (panel lateral) ---------- */
const NOTES = {
  home: [
    ['Se mantiene', 'Las 3 tarjetas conservan su texto y orden actuales: el residente ya las conoce.'],
    ['Propuesta', 'Cada tarjeta termina en "Revisá y compartí", con el mensaje exacto que va a recibir la otra persona.'],
    ['Propuesta', '"Autorizá empresas" se divide al entrar en dos: Empresa o delivery (D) y Servicio particular (C). Mismo punto de entrada, distinta comunicación.'],
    ['Hoy', 'La tarjeta dice "Elegí la compañía", pero no hay lista cerrada: se escribe el nombre de la empresa.'],
  ],
  form_manual: [
    ['Hipótesis', 'No vimos esta pantalla: los campos (nombre, apellido, DNI y horario) son tentativos.'],
    ['Propuesta', 'Fecha y hora con ejemplos rápidos. El mensaje las muestra con día de la semana.'],
  ],
  form_autoregistro: [
    ['Propuesta', 'Solo se elige la ventana de acceso: los datos los completa la visita.'],
    ['Propuesta', 'Los horarios que cruzan la medianoche se escriben con las dos fechas completas.'],
  ],
  form_empresas: [
    ['Propuesta', 'El primer paso separa servicios generales (Pedidos Ya, Frávega, Coto) de particulares (plomero, electricista).'],
    ['Propuesta', 'Empresas frecuentes como atajos: evita "PEDIDOSYA" y "PEDIDOS YA" como registros distintos.'],
    ['Hoy', 'El residente puede escribir el nombre que quiera; eso se conserva.'],
  ],
  review_share: [
    ['Propuesta', 'Vista previa del mensaje antes de compartir: el residente sabe qué recibe la otra persona y a quién se lo tiene que mandar.'],
    ['Se mantiene', 'El botón Compartir abre el menú nativo con todos los medios, como hoy.'],
    ['Propuesta', 'El link es corto (/g/código) en lugar del base64 largo.'],
  ],
  review_empresa: [
    ['Propuesta', 'No hay a quién enviarle el mensaje: se confirma al residente qué quedó autorizado y cómo lo identifica la guardia.'],
  ],
  done: [
    ['Propuesta', 'Cierre claro del flujo. En el link de autoregistro se puede abrir la vista del invitado para probarla.'],
  ],
  list: [
    ['Se mantiene', 'Listado de autorizaciones e invitaciones (vigente en verde, vencida en rojo, como en guardia).'],
  ],
};

function Notes({ screen, kind }) {
  const key =
    screen.name === 'form' ? `form_${kind}` :
    screen.name === 'review' ? (kind === 'empresas' && screen.payload.type === 'empresa' ? 'review_empresa' : 'review_share') :
    screen.name;
  const items = NOTES[key] ?? NOTES.home;
  const tone = { 'Se mantiene': 'green', Propuesta: '', Hipótesis: 'amber', Hoy: 'gray' };
  return (
    <aside className="notes" aria-live="polite">
      <h3>Notas de diseño</h3>
      <p className="muted small">Cambian según la pantalla que estés viendo.</p>
      <ul>
        {items.map(([tag, text], i) => (
          <li key={i}>
            <span className={`tag ${tone[tag] ?? ''}`}>{tag}</span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/* ---------- Pantallas ---------- */
function Home({ onPick, onList, showMap }) {
  const cards = [
    { id: 'autoregistro', icon: <IconChat />, title: '¿No tenés sus datos?', desc: 'Compartí la invitación por WhatsApp.', variant: 'B' },
    { id: 'manual', icon: <IconForm />, title: 'Completá sus datos', desc: 'Autorizá con nombre y DNI.', variant: 'A' },
    { id: 'empresas', icon: <IconStore />, title: 'Autorizá empresas', desc: 'Elegí la compañía y tiempo autorizado.', variant: 'C · D' },
  ];
  return (
    <>
      <h1 className="screen-title">Autorizaciones</h1>
      {cards.map((c) => (
        <button key={c.id} type="button" className="auth-card" onClick={() => onPick(c.id)}>
          {showMap && <span className="variant-chip" title="Variante de comunicación">{c.variant}</span>}
          <span className="ico">{c.icon}</span>
          <span>
            <div className="t">{c.title}</div>
            <div className="d">{c.desc}</div>
          </span>
        </button>
      ))}
      <div style={{ height: 120 }} />
      <button type="button" className="btn block" onClick={onList}>Ver autorizaciones e invitaciones</button>
    </>
  );
}

function AuthList() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.list().then(setItems).catch((e) => setError(e.message));
  }, []);
  if (error) return <div className="alert error-box">{error}</div>;
  if (!items) return <p className="muted">Cargando…</p>;
  return (
    <>
      <h1 className="screen-title">Autorizaciones e invitaciones</h1>
      {items.map((a) => {
        const active = isActive(a.start, a.end);
        const who = a.guest ? `${a.guest.firstName} ${a.guest.lastName}` : a.serviceName ?? 'Invitación por link';
        return (
          <div className="list-item" key={a.id}>
            <div className="top">
              <strong>{who}</strong>
              <span className={`tag ${active ? 'green' : 'red'}`}>{active ? 'Vigente' : 'Vencida'}</span>
            </div>
            <span className="small muted">{TYPE_LABEL[a.type]}</span>
            <span className="small">{windowLabel(a.start, a.end)}</span>
            {a.registration && <span className="small" style={{ color: 'var(--green)' }}>✓ Datos completados por la visita</span>}
          </div>
        );
      })}
    </>
  );
}

const initialValues = (kind, samples) => {
  const window = windowFromSample(samples.sameDay);
  if (kind === 'manual') return { firstName: '', lastName: '', dni: '', window };
  if (kind === 'empresas') return { sub: 'empresa', name: '', hours: 3, window };
  return { window };
};

function buildPayload(kind, v) {
  if (kind === 'autoregistro') return { type: 'autoregistro', ...windowPayload(v.window) };
  if (kind === 'manual') {
    return { type: 'manual', guest: { firstName: v.firstName, lastName: v.lastName, dni: v.dni }, ...windowPayload(v.window) };
  }
  if (v.sub === 'empresa') return { type: 'empresa', serviceName: v.name, durationHours: v.hours };
  return { type: 'servicio_particular', serviceName: v.name, ...windowPayload(v.window) };
}

const FORM_TITLES = {
  autoregistro: ['Invitá por WhatsApp', 'Elegí cuándo puede ingresar. La persona completa sus datos desde el link.'],
  manual: ['Completá sus datos', 'Autorizá con nombre y DNI.'],
  empresas: ['Autorizá empresas', 'Elegí a quién autorizás.'],
};

function FormScreen({ kind, meta, initial, onContinue }) {
  const [v, setV] = useState(initial ?? initialValues(kind, meta.sampleWindows));
  const [errors, setErrors] = useState({});
  const [top, setTop] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (val) => setV((prev) => ({ ...prev, [k]: val }));
  const [title, sub] = FORM_TITLES[kind];
  const isCompany = kind === 'empresas' && v.sub === 'empresa';

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setTop('');
    const payload = buildPayload(kind, v);
    try {
      const result = await api.preview(payload);
      onContinue({ payload, values: v, result });
    } catch (err) {
      setErrors(err.fields ?? {});
      if (!err.fields || Object.keys(err.fields).length === 0) setTop(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <h1 className="screen-title">{title}</h1>
      <p className="muted small">{sub}</p>
      {top && <div className="alert error-box" role="alert">{top}</div>}

      {kind === 'empresas' && (
        <div className="seg" role="group" aria-label="Tipo de autorización">
          <button type="button" aria-pressed={v.sub === 'empresa'} onClick={() => setV({ ...v, sub: 'empresa', name: '' })}>Empresa o delivery</button>
          <button type="button" aria-pressed={v.sub === 'servicio_particular'} onClick={() => setV({ ...v, sub: 'servicio_particular', name: '' })}>Servicio particular</button>
        </div>
      )}

      {kind === 'manual' && (
        <>
          <TextField label="Nombre" name="firstName" value={v.firstName} onChange={set('firstName')} error={errors['guest.firstName']} autoComplete="off" />
          <TextField label="Apellido" name="lastName" value={v.lastName} onChange={set('lastName')} error={errors['guest.lastName']} autoComplete="off" />
          <TextField label="Número de DNI" name="dni" value={v.dni} onChange={set('dni')} error={errors['guest.dni']} inputMode="numeric" autoComplete="off" />
        </>
      )}

      {kind === 'empresas' && (
        <>
          <TextField
            label={isCompany ? 'Empresa' : 'Servicio'}
            name="serviceName"
            value={v.name}
            onChange={set('name')}
            error={errors.serviceName}
            hint="Podés elegir una opción o escribir el nombre que quieras."
            autoComplete="off"
          />
          <div className="chips" style={{ marginBottom: 14 }}>
            {(isCompany ? EMPRESAS : SERVICIOS).map((n) => (
              <button key={n} type="button" className="chip" aria-pressed={v.name === n} onClick={() => set('name')(n)}>{n}</button>
            ))}
          </div>
        </>
      )}

      {isCompany ? (
        <div className="field">
          <span className="label" id="dur">Tiempo autorizado</span>
          <div className="chips" role="group" aria-labelledby="dur">
            {HOURS.map((h) => (
              <button key={h} type="button" className="chip" aria-pressed={v.hours === h} onClick={() => set('hours')(h)}>{h} {h === 1 ? 'hora' : 'horas'}</button>
            ))}
          </div>
          <div className="hint small muted" style={{ marginTop: 6 }}>Empieza a contar desde ahora. Cada autorización permite un solo ingreso: si esperás más de un delivery, creá una por cada uno.</div>
        </div>
      ) : (
        <WindowFields value={v.window} onChange={set('window')} errors={errors} samples={meta.sampleWindows} />
      )}

      <button className="btn block" type="submit" disabled={busy}>{busy ? 'Armando vista previa…' : 'Continuar'}</button>
    </form>
  );
}

function ReviewScreen({ kind, payload, result, onBack, onConfirm, busy, error }) {
  const m = result.message;
  const recipient =
    payload.type === 'manual' ? payload.guest.firstName :
    payload.type === 'autoregistro' ? 'tu invitado' :
    payload.serviceName;

  if (m.kind === 'confirmation') {
    return (
      <>
        <h1 className="screen-title">Revisá la autorización</h1>
        <div className="card" style={{ boxShadow: 'var(--shadow)', whiteSpace: 'pre-wrap', marginBottom: 12 }}>{m.text}</div>
        <div className="alert info">{m.guide}</div>
        {error && <div className="alert error-box" role="alert">{error}</div>}
        <button className="btn block" onClick={() => onConfirm('none')} disabled={busy}>{busy ? 'Creando…' : 'Confirmar autorización'}</button>
        <button className="btn ghost block" onClick={onBack}>Editar</button>
      </>
    );
  }
  return (
    <>
      <h1 className="screen-title">Revisá y compartí</h1>
      <p className="muted small">Esto es lo que va a recibir {recipient}:</p>
      <Bubble text={m.text} linkPreview={m.linkPreview} branded />
      <div className="alert info" style={{ marginTop: 12 }}>{m.guide}</div>
      {error && <div className="alert error-box" role="alert">{error}</div>}
      <button className="btn block" onClick={() => onConfirm('share')} disabled={busy}><IconShare /> {busy ? 'Creando…' : 'Compartir'}</button>
      <div style={{ height: 8 }} />
      <button className="btn secondary block" onClick={() => onConfirm('copy')} disabled={busy}><IconCopy /> Copiar mensaje</button>
      <button className="btn ghost block" onClick={onBack}>Editar</button>
    </>
  );
}

const SHARE_MSG = {
  shared: 'Mensaje compartido.',
  copied: 'Mensaje copiado. Pegalo en el chat de tu invitado.',
  cancelled: 'No se compartió. Podés hacerlo de nuevo.',
  failed: 'No se pudo copiar automáticamente. Probá con Compartir.',
};

function DoneScreen({ done, onHome, onShareAgain }) {
  const { created, shareResult } = done;
  const a = created.authorization;
  return (
    <div style={{ textAlign: 'center' }}>
      <div className="ok-icon"><IconCheck width={34} height={34} /></div>
      <h1 className="screen-title" style={{ marginBottom: 4 }}>Autorización creada</h1>
      <p className="muted">{TYPE_LABEL[a.type]}{a.serviceName ? ` · ${a.serviceName}` : ''}</p>
      <p><strong>{windowLabel(a.start, a.end)}</strong></p>
      {shareResult && shareResult !== 'none' && <div className="alert info" role="status">{SHARE_MSG[shareResult]}</div>}
      {a.type === 'autoregistro' && (
        <p className="small"><a href={`/i/${a.token}`} target="_blank" rel="noreferrer">Ver cómo lo ve tu invitado ↗</a></p>
      )}
      {created.message.kind === 'share' && (
        <button className="btn secondary block" onClick={() => onShareAgain(created.message.text)}><IconShare /> Compartir de nuevo</button>
      )}
      <button className="btn block" style={{ marginTop: 8 }} onClick={onHome}>Volver a Autorizaciones</button>
    </div>
  );
}

/* ---------- Página ---------- */
export default function Resident() {
  const { meta, error } = useMeta();
  const [screen, setScreen] = useState({ name: 'home' });
  const [showMap, setShowMap] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState('');

  if (error) return <div className="page"><div className="alert error-box">{error.message}. ¿Está corriendo el servidor? (<code>npm run dev</code>)</div></div>;
  if (!meta) return <div className="page"><p className="muted">Cargando…</p></div>;

  const kind = screen.kind;
  const goHome = () => { setErr(''); setScreen({ name: 'home' }); };
  const back = () => {
    setErr('');
    if (screen.name === 'review') setScreen({ name: 'form', kind: screen.kind, values: screen.values });
    else goHome();
  };

  async function confirm(mode) {
    setBusy(true);
    setErr('');
    try {
      const { draft } = screen.result;
      const body = { ...screen.payload, shortCode: draft.shortCode, ...(draft.token ? { token: draft.token } : {}) };
      const created = await api.create(body);
      let shareResult = 'none';
      if (mode === 'share') shareResult = await shareText(created.message.text);
      if (mode === 'copy') shareResult = (await copyText(created.message.text)) ? 'copied' : 'failed';
      setScreen({ name: 'done', created, shareResult, kind: screen.kind });
    } catch (e) {
      setErr(Object.values(e.fields ?? {})[0] ?? e.message);
    } finally {
      setBusy(false);
    }
  }

  async function shareAgain(text) {
    const r = await shareText(text);
    setToast(SHARE_MSG[r]);
    setTimeout(() => setToast(''), 2600);
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>App del residente</h1>
        <p>
          Réplica de la pantalla actual de Autorizaciones, más lo que proponemos a partir de ella. Probá los tres caminos:
          los mensajes se generan en el servidor con la configuración de la sección Administración.
        </p>
        <label className="chip" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={showMap} onChange={(e) => setShowMap(e.target.checked)} /> Mostrar variante de mensaje (A–D) en cada tarjeta
        </label>
      </header>

      <div className="stage">
        <div className="phone" role="region" aria-label="Simulación de la app del residente">
          <div className="phone-header">
            <button type="button" onClick={back} aria-label="Volver" disabled={screen.name === 'home'} style={{ opacity: screen.name === 'home' ? 0.9 : 1 }}>
              <IconBack />
            </button>
            <div>
              <div className="title">{meta.barrio}</div>
              <div className="sub">Unidad {meta.resident.unit}</div>
            </div>
          </div>
          <div className="phone-body">
            {screen.name === 'home' && (
              <Home showMap={showMap} onPick={(k) => setScreen({ name: 'form', kind: k })} onList={() => setScreen({ name: 'list' })} />
            )}
            {screen.name === 'list' && <AuthList />}
            {screen.name === 'form' && (
              <FormScreen
                key={`${screen.kind}`}
                kind={screen.kind}
                meta={meta}
                initial={screen.values}
                onContinue={({ payload, values, result }) => setScreen({ name: 'review', kind: screen.kind, payload, values, result })}
              />
            )}
            {screen.name === 'review' && (
              <ReviewScreen kind={screen.kind} payload={screen.payload} result={screen.result} onBack={back} onConfirm={confirm} busy={busy} error={err} />
            )}
            {screen.name === 'done' && <DoneScreen done={screen} onHome={goHome} onShareAgain={shareAgain} />}
          </div>
          <nav className="phone-nav" aria-label="Navegación de la app (ilustrativa)">
            <span><IconHome />Inicio</span>
            <span className="on"><IconAuth />Autorizaciones</span>
            <span><IconCal />Actividad</span>
            <span><IconUser />Perfil</span>
          </nav>
        </div>
        <Notes screen={screen} kind={kind} />
      </div>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
