import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useMeta } from '../lib/useMeta.js';

export default function EmailPreview() {
  const { meta } = useMeta();
  const [params] = useSearchParams();
  const token = params.get('token') ?? meta?.demoToken;
  const [email, setEmail] = useState(null);
  const [error, setError] = useState('');
  const [width, setWidth] = useState(640);

  useEffect(() => {
    if (!token) return;
    api.email(token).then(setEmail).catch((e) => setError(e.message));
  }, [token]);

  return (
    <div className="page">
      <header className="page-head">
        <h1>Email de invitación</h1>
        <p>
          Se genera en el servidor con la misma fuente de datos que el formulario y la confirmación, por eso el horario ya no puede
          contradecirse. Es HTML con tablas y estilos inline para que funcione en clientes de correo.
        </p>
        <div className="chips" role="group" aria-label="Ancho de la vista previa">
          <button className="chip" aria-pressed={width === 640} onClick={() => setWidth(640)}>Escritorio</button>
          <button className="chip" aria-pressed={width === 380} onClick={() => setWidth(380)}>Celular</button>
        </div>
      </header>
      {error && <div className="alert error-box" role="alert">{error}</div>}
      {email && (
        <div className="email-wrap" style={{ maxWidth: width }}>
          <div className="card" style={{ marginBottom: 12, padding: 14 }}>
            <div className="small muted">Asunto</div>
            <strong>{email.subject}</strong>
          </div>
          <iframe className="email-frame" title="Vista previa del email" srcDoc={email.html.replace('<head>', '<head><base target="_blank">')} sandbox="allow-popups allow-popups-to-escape-sandbox" />
        </div>
      )}
    </div>
  );
}
