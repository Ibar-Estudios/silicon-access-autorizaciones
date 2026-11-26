import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useMeta } from './lib/useMeta.js';
import Admin from './pages/Admin.jsx';
import EmailPreview from './pages/EmailPreview.jsx';
import Findings from './pages/Findings.jsx';
import Invitation from './pages/Invitation.jsx';
import Messages from './pages/Messages.jsx';
import Overview from './pages/Overview.jsx';
import Resident from './pages/Resident.jsx';

const LINKS = [
  ['/', 'Resumen'],
  ['/hallazgos', 'Hallazgos'],
  ['/residente', 'App del residente'],
  ['/mensajes', 'Antes y después'],
  ['/invitado', 'Vista del invitado'],
  ['/email', 'Email'],
  ['/admin', 'Administración'],
];

function Shell({ children }) {
  const { pathname } = useLocation();
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand"><span className="brand-mark" aria-hidden="true" />Silicon Access · Propuesta</span>
          <nav className="nav" aria-label="Secciones">
            {LINKS.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) => (isActive || (to === '/invitado' && pathname.startsWith('/i/')) ? 'active' : undefined)}
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      {children}
      <footer className="footer-note">
        <strong>Nota:</strong> los datos usados acerca de las unidades, nombres, etc. son ficticios con el fin de no exponer datos
        reales/confidenciales.
      </footer>
    </>
  );
}

// /invitado muestra la invitación demo (la misma a la que apunta el link del mensaje B)
function DemoInvitation() {
  const { meta, error } = useMeta();
  if (error) return <div className="page"><div className="alert error-box">{error.message}</div></div>;
  if (!meta) return <div className="page"><p className="muted">Cargando…</p></div>;
  return <Invitation token={meta.demoToken} />;
}

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/hallazgos" element={<Findings />} />
        <Route path="/residente" element={<Resident />} />
        <Route path="/mensajes" element={<Messages />} />
        <Route path="/invitado" element={<DemoInvitation />} />
        <Route path="/i/:token" element={<Invitation />} />
        <Route path="/email" element={<EmailPreview />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  );
}
