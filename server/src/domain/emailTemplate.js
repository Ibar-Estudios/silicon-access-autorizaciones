// Email de invitación (HTML compatible con clientes de correo: tablas + estilos inline).
// Orden propuesto: quién invita -> fecha/horario/unidad -> "Tu DNI es tu código de acceso"
// -> requisitos -> indicación de ingreso -> un único botón "Cómo llegar".

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const BLUE = '#0b63f6';
const INK = '#0f172a';
const MUTED = '#475569';

const li = (t) => `<li style="margin:0 0 6px 0;">${esc(t)}</li>`;

const tile = (icon, label, value) => `
  <td align="center" valign="top" style="padding:8px;width:33%;">
    <div style="font-size:22px;line-height:28px;">${icon}</div>
    <div style="font-size:11px;color:${MUTED};text-transform:uppercase;letter-spacing:.04em;margin-top:4px;">${esc(label)}</div>
    <div style="font-size:14px;color:${INK};font-weight:600;margin-top:2px;">${esc(value)}</div>
  </td>`;

export function renderInvitationEmail(view, { startLabel }) {
  const { requirements: r, entryNotes, window: w } = view;
  const subject = `${view.inviter} te invita a ${view.barrio} · ${startLabel}`;

  const vehicle = r.vehicle.length
    ? `<p style="margin:14px 0 6px 0;font-weight:600;color:${INK};">${esc(r.vehicleTitle)}</p>
       <ul style="margin:0;padding-left:20px;color:${INK};">${r.vehicle.map(li).join('')}</ul>`
    : '';

  const extra = r.extraNote
    ? `<p style="margin:12px 0 0 0;color:${MUTED};font-size:13px;">${esc(r.extraNote)}</p>`
    : '';

  const notes = entryNotes
    .map(
      (n) => `
      <div style="margin-top:16px;padding:12px 14px;background:#eaf2ff;border-left:4px solid ${BLUE};border-radius:6px;color:${INK};font-size:14px;">
        🚪 <strong>${esc(n.title)}</strong> ${esc(n.text)}
      </div>`,
    )
    .join('');

  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${BLUE};font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BLUE};">
 <tr><td align="center" style="padding:24px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
   <tr><td align="center" style="padding:0 0 16px 0;color:#fff;font-size:15px;font-weight:600;letter-spacing:.02em;">Silicon Access</td></tr>
   <tr><td style="background:#ffffff;border-radius:14px;padding:28px 24px;">
     <p style="margin:0;font-size:13px;color:${MUTED};">Invitación a</p>
     <h1 style="margin:2px 0 14px 0;font-size:26px;color:${INK};">${esc(view.barrio)}</h1>
     <p style="margin:0 0 18px 0;font-size:15px;line-height:22px;color:${INK};">
       <strong>${esc(view.inviter)}</strong> te invitó. Estos son los datos de tu visita:</p>

     <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;">
       <tr>
         ${tile('📅', 'Fecha', w.dateLabel)}
         ${tile('🕘', 'Horario', w.hoursLabel)}
         ${tile('📍', 'Unidad', `${view.barrio} · ${view.unit}`)}
       </tr>
     </table>

     <div style="margin-top:20px;padding:16px;background:${INK};border-radius:10px;color:#fff;">
       <div style="font-size:17px;font-weight:700;">Tu DNI es tu código de acceso</div>
       <div style="font-size:13px;margin-top:4px;color:#cbd5e1;">Presentalo en la guardia junto con lo que figura abajo.</div>
     </div>

     <h2 style="margin:22px 0 8px 0;font-size:16px;color:${INK};">${esc(r.title)}</h2>
     <ul style="margin:0;padding-left:20px;color:${INK};">${r.always.map(li).join('')}</ul>
     ${vehicle}
     ${extra}
     ${notes}

     <table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px auto 6px auto;">
       <tr><td align="center" bgcolor="${BLUE}" style="border-radius:10px;">
         <a href="${esc(view.mapLink)}" style="display:inline-block;padding:14px 34px;color:#ffffff;font-size:16px;font-weight:700;text-decoration:none;">Cómo llegar</a>
       </td></tr>
     </table>
   </td></tr>
   <tr><td style="padding:18px 8px;color:#dbe7ff;font-size:12px;line-height:18px;text-align:center;">
     Para consultas sobre la información de la invitación, contactá a la administración de ${esc(view.barrio)}.<br>
     Si recibiste este correo por error o querés darte de baja, podés hacerlo desde <a href="#" style="color:#fff;">este enlace</a>.
   </td></tr>
  </table>
 </td></tr>
</table></body></html>`;

  return { subject, html };
}
