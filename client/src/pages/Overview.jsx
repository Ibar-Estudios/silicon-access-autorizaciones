import { Link } from 'react-router-dom';
import { FINDINGS } from '../data/findings.js';

const VARIANTS = [
  ['A', 'Completá sus datos', 'Persona con datos cargados por el residente', 'Invitación, fecha, requisitos y cómo llegar', 'No'],
  ['B', '¿No tenés sus datos?', 'Persona que completa sus propios datos', 'Qué es el link, por qué completarlo, requisitos', 'Sí'],
  ['C', 'Autorizá empresas → Servicio particular', 'Plomero, electricista, instalador', 'Qué decir en la guardia, requisitos. Se trata como una invitación normal', 'Sí'],
  ['D', 'Autorizá empresas → Empresa o delivery', 'Probablemente nadie (lo ve el residente)', 'Confirmación de qué quedó autorizado. Un solo ingreso por autorización', 'No'],
];

export default function Overview() {
  return (
    <div className="page">
      <header className="page-head">
        <h1>Mejora de autorizaciones y comunicación de ingreso</h1>
        <p>
          Hoy la visita recibe un bloque de texto sin jerarquía y no sabe qué traer ni qué hacer con el link; el residente no sabe
          qué le llega a la otra persona; la guardia termina explicando y discutiendo. Esta propuesta ordena la comunicación y
          la apoya en una única fuente de requisitos.
        </p>
      </header>

      <section className="grid cols-3" aria-label="Problemas">
        <div className="card"><h3>Visita</h3><p className="muted">No distingue información de acción: toca el link azul sin saber para qué sirve, y llega sin saber qué documentación llevar.</p></div>
        <div className="card"><h3>Residente</h3><p className="muted">Comparte sin ver el mensaje y no sabe a quién enviárselo (servicios, empresas).</p></div>
        <div className="card"><h3>Guardia</h3><p className="muted">Resuelve en la barrera lo que nadie avisó antes: documentación vencida, horario o entrada equivocados.</p></div>
      </section>

      <section style={{ marginTop: 28 }}>
        <h2>De 3 tarjetas a 4 variantes de comunicación</h2>
        <p className="muted">"Autorizá empresas" se divide al entrar, porque un delivery y un plomero necesitan comunicaciones distintas.</p>
        <div className="card table-wrap">
          <table className="t">
            <thead><tr><th>Var.</th><th>Tarjeta actual</th><th>Quién recibe</th><th>Qué tiene que lograr</th><th>Indicación Alem 3366</th></tr></thead>
            <tbody>
              {VARIANTS.map((r) => <tr key={r[0]}><td><strong>{r[0]}</strong></td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p className="muted small" style={{ marginTop: 8 }}>La indicación de ingreso es configurable por tipo desde Administración: el cuadro muestra la configuración inicial del barrio.</p>
      </section>

      <section style={{ marginTop: 28 }}>
        <h2>Qué hay en este prototipo</h2>
        <div className="grid cols-3">
          <Link className="card" to="/hallazgos" style={{ textDecoration: 'none', color: 'inherit' }}><h3>Hallazgos</h3><p className="muted">{FINDINGS.length} observaciones con evidencia, clasificadas y con propuesta.</p></Link>
          <Link className="card" to="/residente" style={{ textDecoration: 'none', color: 'inherit' }}><h3>App del residente</h3><p className="muted">Los tres caminos de autorización, con vista previa antes de compartir.</p></Link>
          <Link className="card" to="/mensajes" style={{ textDecoration: 'none', color: 'inherit' }}><h3>Antes y después</h3><p className="muted">Cada mensaje actual frente al propuesto, con el porqué de cada cambio.</p></Link>
          <Link className="card" to="/invitado" style={{ textDecoration: 'none', color: 'inherit' }}><h3>Vista del invitado</h3><p className="muted">Formulario y confirmación del autoregistro, con requisitos e indicación de ingreso.</p></Link>
          <Link className="card" to="/email" style={{ textDecoration: 'none', color: 'inherit' }}><h3>Email</h3><p className="muted">Invitación con horario corregido, DNI destacado y un único botón.</p></Link>
          <Link className="card" to="/admin" style={{ textDecoration: 'none', color: 'inherit' }}><h3>Administración</h3><p className="muted">Fuente única de requisitos e indicaciones de ingreso por tipo de autorización.</p></Link>
        </div>
      </section>

      <section style={{ marginTop: 28 }}>
        <h2>Principios</h2>
        <ul className="muted" style={{ paddingLeft: 20, display: 'grid', gap: 6 }}>
          <li>Una sola fuente de verdad: si cambia un requisito, cambia en todas las piezas.</li>
          <li>Información separada de acción: cada bloque tiene título y el link va solo, con una instrucción antes.</li>
          <li>Fechas sin ambigüedad: día de la semana y mes escrito; nunca "hoy" o "mañana".</li>
          <li>Tono de aviso, no de advertencia, en el tratamiento que ya usa la app.</li>
          <li>Se mantiene la identidad visual y la pantalla actual de Autorizaciones; cambia lo que se comunica.</li>
        </ul>
      </section>

      <section style={{ marginTop: 28 }}>
        <h2>Decisiones ya cerradas</h2>
        <ul className="muted" style={{ paddingLeft: 20, display: 'grid', gap: 6 }}>
          <li><strong>Unidad:</strong> reemplaza a "UF" y a "Lote" en todas las piezas; son el mismo dato.</li>
          <li><strong>Empresas:</strong> hoy se escribe el nombre libre (no hay lista cerrada). Se suman atajos de empresas frecuentes sin quitar esa libertad.</li>
          <li><strong>Servicios particulares:</strong> llevan tiempo, así que se tratan como una invitación normal. Solo las empresas y deliveries son de un solo ingreso (una autorización por cada delivery).</li>
          <li><strong>Link corto:</strong> es viable con códigos base62.</li>
        </ul>
      </section>

      <section style={{ marginTop: 28 }}>
        <h2>Preguntas abiertas para el equipo</h2>
        <ul className="muted" style={{ paddingLeft: 20, display: 'grid', gap: 6 }}>
          <li>¿Qué campos tiene hoy el formulario de carga manual? El prototipo usa nombre, apellido, DNI y horario como tentativos.</li>
          <li>¿Las opciones de tiempo para empresas (1, 3, 6 y 12 horas en el prototipo) coinciden con las de hoy?</li>
          <li>¿Quién dentro de la administración del barrio puede editar los requisitos y las indicaciones de ingreso?</li>
          <li>¿Se puede generar una vista previa propia del link de invitación, con quién invita y cuándo?</li>
        </ul>
      </section>
    </div>
  );
}
