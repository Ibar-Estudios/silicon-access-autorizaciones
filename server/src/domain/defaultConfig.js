// Configuración inicial del barrio (fuente única de requisitos e indicaciones).
// En producción la edita la administración; acá es el dato de partida de la demo.

export const BARRIO = {
  slug: 'san-pablo',
  name: 'San Pablo',
  // Coordenadas del acceso (las mismas que hoy viajan codificadas en el link /goto?gmp=...)
  lat: -34.471665488958,
  lng: -58.838471778457944,
};

export const DEFAULT_CONFIG = {
  requirements: {
    always: [
      { id: 'dni', text: 'DNI', note: '' },
      // Solo para servicios particulares (C). Sin `appliesTo` el requisito vale para todos.
      { id: 'seguro_vida', text: 'Seguro de vida vigente', note: '', appliesTo: ['servicio_particular'] },
    ],
    vehicle: [
      { id: 'licencia', text: 'Licencia de conducir vigente', note: '' },
      {
        id: 'seguro',
        text: 'Seguro del vehículo vigente',
        note: 'el comprobante de pago no es válido',
      },
    ],
    // Línea opcional para casos excepcionales (casco, categoría de licencia, etc.).
    extraNote: '',
  },
  // Indicaciones de ingreso: la administración elige a qué tipos de autorización aplica cada una.
  entryNotes: [
    {
      id: 'alem',
      title: 'Ingreso',
      text: 'exclusivamente por Leandro N. Alem 3366',
      appliesTo: ['autoregistro', 'servicio_particular'],
    },
  ],
};

// Residente de la demo (datos ficticios)
export const DEMO_RESIDENT = { name: 'Laura Méndez', unit: '425' };
