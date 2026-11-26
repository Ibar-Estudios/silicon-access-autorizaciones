import { useMemo, useState } from 'react';
import { FINDINGS, KINDS } from '../data/findings.js';

const KIND_TONE = { Error: 'red', Inconsistencia: 'amber', Oportunidad: '' };

export default function Findings() {
  const [kind, setKind] = useState('Todos');
  const [q, setQ] = useState('');

  const list = useMemo(
    () =>
      FINDINGS.filter((f) => kind === 'Todos' || f.kind === kind).filter((f) =>
        `${f.id} ${f.title} ${f.detail} ${f.where}`.toLowerCase().includes(q.trim().toLowerCase()),
      ),
    [kind, q],
  );

  const count = (k) => FINDINGS.filter((f) => f.kind === k).length;

  return (
    <div className="page">
      <header className="page-head">
        <h1>Hallazgos</h1>
        <p>
          Registro de lo observado en las capturas y en el uso diario. "Confirmado" significa que se ve en una captura;
          "Hipótesis" que falta verificarlo con el equipo. Cada hallazgo tiene su propuesta.
        </p>
        <div className="grid cols-3" style={{ marginBottom: 16 }}>
          <div className="card"><strong>{count('Error')}</strong> errores</div>
          <div className="card"><strong>{count('Inconsistencia')}</strong> inconsistencias</div>
          <div className="card"><strong>{count('Oportunidad')}</strong> oportunidades de mejora</div>
        </div>
        <div className="chips" role="group" aria-label="Filtrar por tipo">
          {['Todos', ...KINDS].map((k) => <button key={k} className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</button>)}
        </div>
        <div className="field" style={{ maxWidth: 360, marginTop: 14 }}>
          <label htmlFor="q">Buscar</label>
          <input id="q" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ej.: horario, email, guardia" />
        </div>
      </header>

      <p className="muted small" role="status">{list.length} {list.length === 1 ? 'hallazgo' : 'hallazgos'}</p>
      <div className="grid">
        {list.map((f) => (
          <article className="card finding" key={f.id}>
            <div className="head">
              <span className="id">{f.id}</span>
              <h3 style={{ margin: 0 }}>{f.title}</h3>
            </div>
            <div className="chips" aria-label="Clasificación">
              <span className={`tag ${KIND_TONE[f.kind]}`}>{f.kind}</span>
              <span className={`tag ${f.status === 'Confirmado' ? 'green' : 'amber'}`}>{f.status}</span>
              <span className="tag gray">{f.effort}</span>
            </div>
            <dl>
              <dt>Dónde</dt><dd>{f.where}</dd>
              <dt>Qué se ve</dt><dd>{f.detail}</dd>
              <dt>Propuesta</dt><dd>{f.proposal}</dd>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
