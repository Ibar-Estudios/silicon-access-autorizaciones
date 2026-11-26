// Componentes de contenido reutilizables: salen de la fuente única de requisitos.

export function RequirementsBlock({ model }) {
  return (
    <section className="req" aria-label={model.title}>
      <h4>{model.title}</h4>
      <ul>
        {model.always.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {model.vehicle.length > 0 && (
        <>
          <div className="sub">🚗 {model.vehicleTitle}</div>
          <ul>
            {model.vehicle.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </>
      )}
      {model.extraNote && <p className="small muted" style={{ margin: 0 }}>ℹ️ {model.extraNote}</p>}
    </section>
  );
}

export function EntryNotices({ notes }) {
  return notes.map((n, i) => (
    <div className="notice" role="note" key={i}>
      🚪 <strong>{n.title}</strong> {n.text}
    </div>
  ));
}

export function FieldError({ id, children }) {
  return children ? (
    <div className="error" id={id} role="alert">
      {children}
    </div>
  ) : null;
}

export function TextField({ label, name, value, onChange, error, hint, type = 'text', ...rest }) {
  const id = `f-${name}`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        {...rest}
      />
      {hint && !error && <div className="hint" id={`${id}-hint`}>{hint}</div>}
      <FieldError id={`${id}-err`}>{error}</FieldError>
    </div>
  );
}
