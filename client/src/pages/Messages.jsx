import { useEffect, useState } from 'react';
import { ChatBubble } from '../components/ChatBubble.jsx';
import { api } from '../lib/api.js';
import { useMeta } from '../lib/useMeta.js';

const TYPES = [
  { id: 'manual', label: 'A · Carga manual' },
  { id: 'autoregistro', label: 'B · Link de autoregistro' },
  { id: 'servicio_particular', label: 'C · Servicio particular' },
  { id: 'empresa', label: 'D · Empresa o delivery' },
];

const CHANGES = {
  manual: [
    'Se separa quién invita, cuándo y qué llevar: cada bloque tiene su título y su emoji.',
    'Día de la semana y mes escrito ("Sábado 14 de Noviembre"): no hay forma de confundir el día.',
    'Lista de requisitos con la aclaración que evita discusiones: el comprobante de pago no es válido.',
    'El link va solo, en su línea, con una instrucción antes ("tocá el link para abrir el mapa") y es corto.',
    'No lleva la indicación de ingreso por Alem 3366: se configura por tipo y acá la administración la dejó afuera.',
  ],
  autoregistro: [
    'Hoy llega un link pelado con una vista previa genérica. Ahora dice quién invita, a qué barrio y cuándo.',
    'Explica para qué sirve el link, cuánto lleva y qué datos va a necesitar la persona.',
    'No dice que completar el formulario sea obligatorio: es para agilizar el ingreso.',
    'Incluye requisitos e indicación de ingreso (Alem 3366), porque se supone que es gente que no está registrada.',
    'Propuesta técnica a evaluar: vista previa propia del link con quién invita y cuándo.',
  ],
  servicio_particular: [
    'Se abandona el "te invita al barrio": un plomero no es un invitado.',
    'Dice qué tiene que decir en la guardia (servicio y quién autoriza) y qué documentación llevar.',
    'Se trata como una invitación normal: vale durante todo el horario indicado, porque estos servicios llevan tiempo.',
    'Lleva la indicación de ingreso exclusivamente por Alem 3366.',
  ],
  empresa: [
    'Una empresa o delivery probablemente no recibe ningún mensaje: la información es para el residente.',
    'Se confirma qué quedó autorizado, por cuánto tiempo y cómo la identifica la guardia.',
    'Es de un solo ingreso: una autorización por cada delivery.',
    'No lleva indicación de ingreso. Si más adelante un barrio la quiere, se activa desde Administración.',
  ],
};

function payloadFor(type, win) {
  if (type === 'manual') return { type, guest: { firstName: 'Martín', lastName: 'Acosta', dni: '30123456' }, ...win };
  if (type === 'servicio_particular') return { type, serviceName: 'Electricista', ...win };
  if (type === 'empresa') return { type, serviceName: 'Pedidos Ya', durationHours: 3 };
  return { type, ...win };
}

export default function Messages() {
  const { meta } = useMeta();
  const [type, setType] = useState('manual');
  const [windowKey, setWindowKey] = useState('sameDay');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!meta) return;
    setError('');
    api
      .preview(payloadFor(type, meta.sampleWindows[windowKey]))
      .then(setData)
      .catch((e) => setError(e.message));
  }, [meta, type, windowKey]);

  const m = data?.message;

  return (
    <div className="page">
      <header className="page-head">
        <h1>Antes y después de los mensajes</h1>
        <p>
          A la izquierda, el mensaje actual reconstruido con datos ficticios. A la derecha, el mensaje propuesto, generado por el
          servidor con la misma fuente de requisitos para todas las piezas.
        </p>
        <div className="chips" role="group" aria-label="Variante de mensaje">
          {TYPES.map((t) => (
            <button key={t.id} className="chip" aria-pressed={type === t.id} onClick={() => setType(t.id)}>{t.label}</button>
          ))}
        </div>
        {type !== 'empresa' && (
          <div className="chips" style={{ marginTop: 10 }} role="group" aria-label="Tipo de horario">
            <button className="chip" aria-pressed={windowKey === 'sameDay'} onClick={() => setWindowKey('sameDay')}>Horario el mismo día</button>
            <button className="chip" aria-pressed={windowKey === 'crossMidnight'} onClick={() => setWindowKey('crossMidnight')}>Cruza la medianoche</button>
          </div>
        )}
      </header>

      {error && <div className="alert error-box" role="alert">{error}</div>}
      {data && (
        <>
          <div className="compare">
            <section aria-label="Mensaje actual">
              <h3><span className="tag red">Hoy</span> Reconstruido con datos ficticios</h3>
              <ChatBubble text={data.legacy.text} linkPreview={data.legacy.linkPreview} />
            </section>
            <section aria-label="Mensaje propuesto">
              <h3><span className="tag green">Propuesta</span> {m.kind === 'confirmation' ? 'Confirmación para el residente' : 'Mensaje para compartir'}</h3>
              {m.kind === 'confirmation' ? (
                <div className="card" style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
              ) : (
                <ChatBubble text={m.text} linkPreview={m.linkPreview} branded />
              )}
              <div className="alert info" style={{ marginTop: 12 }}>
                <strong>Lo que lee el residente antes de compartir:</strong> {m.guide}
              </div>
            </section>
          </div>

          <section className="card" style={{ marginTop: 24 }}>
            <h3>Qué cambió y por qué</h3>
            <ul style={{ margin: '8px 0 0', paddingLeft: 20, display: 'grid', gap: 6 }}>
              {CHANGES[type].map((c) => <li key={c}>{c}</li>)}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
