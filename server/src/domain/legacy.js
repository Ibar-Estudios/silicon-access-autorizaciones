// Reconstrucción del mensaje ACTUAL (con datos ficticios) para el comparativo antes/después.
// Basado en el texto real que reciben hoy las visitas y los servicios.

export function legacyLongLink({ baseUrl, barrio }) {
  const gmp = Buffer.from(`${barrio.lat},${barrio.lng}&travelmode=driving`).toString('base64');
  return `${baseUrl}/goto?gmp=${gmp}`;
}

export function legacyMessage({ type, barrio, resident, window: w, links, baseUrl }) {
  if (type === 'autoregistro') {
    // Hoy el residente comparte el link pelado, sin quién invita ni qué hacer.
    return {
      text: links.invite,
      linkPreview: {
        domain: 'app.silicon-access.com',
        title: 'Silicon Access',
        description: 'Gestión integral de barrios privados.',
      },
    };
  }
  const { startDate, endDate, startTime, endTime } = w.legacy;
  return {
    text:
      `${resident.name.toUpperCase()} te invita al barrio "${barrio.name}" - UF: ${resident.unit} ` +
      `para acceder entre las fechas: ${startDate} al ${endDate} en el horario de ${startTime} a ${endTime}. ` +
      `Como llegar: ${legacyLongLink({ baseUrl, barrio })}`,
  };
}
