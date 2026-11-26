import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EntryNotices, RequirementsBlock, TextField } from '../components/Blocks.jsx';
import { api } from '../lib/api.js';

// Vista del invitado (autoregistro). Es lo que ve la persona al tocar el link del mensaje B.
export default function Invitation({ token: tokenProp }) {
  const params = useParams();
  const token = tokenProp ?? params.token;
  const [view, setView] = useState(null);
  const [error, setError] = useState('');
  const [values, setValues] = useState({ firstName: '', lastName: '', dni: '', email: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    api.invitation(token).then(setView).catch((e) => setError(e.status === 404 ? 'Esta invitación no existe o ya no está disponible.' : e.message));
  }, [token]);

  const set = (k) => (v) => setValues((p) => ({ ...p, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      setDone(await api.register(token, values));
    } catch (err) {
      setErrors(err.fields ?? {});
      if (!err.fields || Object.keys(err.fields).length === 0) setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>Vista del invitado</h1>
        <p>
          Es lo que ve la persona al tocar el link del mensaje B: formulario, confirmación y requisitos. La indicación de ingreso y
          los requisitos salen de la configuración de Administración.
        </p>
      </header>
      <div className="invite-bg">
      <main className="invite-card">
        <div className="invite-brand">Silicon Access</div>
        {view && <div className="invite-barrio">Barrio privado {view.barrio}</div>}

        {error && !view && <div className="alert error-box" role="alert">{error}</div>}
        {!view && !error && <p className="muted" style={{ textAlign: 'center' }}>Cargando…</p>}

        {view && !done && (
          <form onSubmit={submit} noValidate>
            <h1>{view.form.title}</h1>
            <p className="subtitle">{view.form.subtitle}</p>
            <p className="support">{view.form.support}</p>
            {error && <div className="alert error-box" role="alert">{error}</div>}

            <TextField label="Nombre" name="firstName" value={values.firstName} onChange={set('firstName')} error={errors.firstName} autoComplete="given-name" />
            <TextField label="Apellido" name="lastName" value={values.lastName} onChange={set('lastName')} error={errors.lastName} autoComplete="family-name" />
            <TextField label="Número de DNI" name="dni" value={values.dni} onChange={set('dni')} error={errors.dni} inputMode="numeric" autoComplete="off" />
            <TextField label="Email" name="email" type="email" value={values.email} onChange={set('email')} error={errors.email} autoComplete="email" />

            <RequirementsBlock model={view.requirements} />
            <EntryNotices notes={view.entryNotes} />

            <button className="btn block" type="submit" disabled={busy} style={{ marginTop: 18 }}>
              {busy ? 'Enviando…' : view.form.submitLabel}
            </button>
          </form>
        )}

        {view && done && (
          <div role="status">
            <div className="ok-icon" aria-hidden="true">☺</div>
            <h1>{done.confirmation.title}</h1>
            <div className="summary">
              {done.confirmation.summary.map((s) => (
                <div key={s.label}><div className="k">{s.label}</div><div className="v">{s.value}</div></div>
              ))}
            </div>
            <RequirementsBlock model={done.requirements} />
            <EntryNotices notes={done.entryNotes} />
            <a className="btn block" style={{ marginTop: 18 }} href={done.mapLink} target="_blank" rel="noreferrer">{done.confirmation.cta}</a>
            <p className="small muted" style={{ textAlign: 'center', marginTop: 14 }}>{done.confirmation.emailNote}</p>
            <p className="small" style={{ textAlign: 'center' }}>
              <Link to={`/email?token=${token}`}>Solo en la demo: ver el email que recibiría →</Link>
            </p>
          </div>
        )}
      </main>
      </div>
    </div>
  );
}
