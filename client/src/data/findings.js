// Registro de hallazgos (Etapa 1).
// "status": Confirmado = visto en capturas; Hipótesis = falta verificarlo con el equipo.

export const FINDINGS = [
  {
    id: 'H1', kind: 'Error', status: 'Confirmado', effort: 'Corrección rápida',
    title: 'El horario del email no coincide con el de la invitación',
    where: 'Formulario · Email · Guardia',
    detail: 'El formulario y la tarjeta de guardia dicen 17:30 a 20:45 hs; el email de la misma invitación dice "Todo el día". Un horario equivocado genera el conflicto en la barrera.',
    proposal: 'Formulario, confirmación y email leen la ventana de la misma fuente (buildInvitationView).',
  },
  {
    id: 'H2', kind: 'Error', status: 'Hipótesis', effort: 'Corrección rápida',
    title: 'Frase cortada en el pie del email',
    where: 'Email',
    detail: '"…contactar a la administración de tu ." Falta una palabra; parece una variable vacía o un dato no configurado para ese barrio.',
    proposal: 'Completar con el nombre del barrio ("administración de San Pablo") y definir qué pasa si el dato no está cargado.',
  },
  {
    id: 'H3', kind: 'Inconsistencia', status: 'Confirmado', effort: 'Mejora de contenido',
    title: 'Cada pieza pide cosas distintas',
    where: 'Confirmación · Email · Mensaje de WhatsApp',
    detail: 'La confirmación solo menciona el DNI; el email habla de "documentación del vehículo" sin detallar; el mensaje de carga manual sí lista licencia y seguro.',
    proposal: 'Una única fuente de requisitos, configurable por la administración, que alimenta todas las piezas.',
  },
  {
    id: 'H4', kind: 'Inconsistencia', status: 'Confirmado', effort: 'Corrección rápida',
    title: '"Consorcio" y "barrio" conviven en el mismo flujo',
    where: 'Formulario · Confirmación',
    detail: 'El formulario y la confirmación hablan del "consorcio"; el resto del flujo, del "barrio San Pablo".',
    proposal: 'Usar "barrio" en todas las piezas.',
  },
  {
    id: 'H5', kind: 'Inconsistencia', status: 'Confirmado', effort: 'Corrección rápida',
    title: 'Dos formatos de fecha',
    where: 'Guardia · Resto de la app',
    detail: 'La guardia muestra 2026-11-19; el resto usa 19/11/2026.',
    proposal: 'Un único formato legible en todas las pantallas.',
  },
  {
    id: 'H6', kind: 'Oportunidad', status: 'Confirmado', effort: 'Mejora de contenido',
    title: 'Mensaje de carga manual y de servicios sin estructura',
    where: 'WhatsApp',
    detail: 'Es el mismo texto para visitas y servicios ("te invita al barrio…"): sin jerarquía, sin requisitos y sin decir qué hacer con el link. La persona toca lo único que se ve distinto, la URL azul. Como el residente tampoco sabe qué hacer con la invitación generada, a veces se la envía a la guardia.',
    proposal: 'Plantillas A, B, C y D con bloques titulados, requisitos y una instrucción antes del link.',
  },
  {
    id: 'H7', kind: 'Oportunidad', status: 'Confirmado', effort: 'Mejora de contenido',
    title: 'El link de autoregistro llega sin contexto',
    where: 'WhatsApp',
    detail: 'Se comparte el link pelado con una vista previa genérica ("Gestión integral de barrios privados"). No dice quién invita ni qué hacer, y un link anónimo puede parecer sospechoso.',
    proposal: 'Mensaje B con quién invita, cuándo y por qué completar los datos; vista previa propia del link (a evaluar por el equipo).',
  },
  {
    id: 'H8', kind: 'Oportunidad', status: 'Confirmado', effort: 'Funcionalidad nueva',
    title: 'Nombres de empresa sin normalizar',
    where: 'Autorizaciones de empresas',
    detail: '"PEDIDOSYA" y "PEDIDOS YA" conviven como registros distintos: complica búsquedas y reportes.',
    proposal: 'Atajos de empresas frecuentes, conservando el nombre libre.',
  },
  {
    id: 'H9', kind: 'Oportunidad', status: 'Confirmado', effort: 'Mejora de contenido',
    title: 'La confirmación no muestra fecha, lugar ni cómo llegar',
    where: 'Confirmación del autoregistro',
    detail: 'Todo queda en manos del email, con la advertencia de revisar el spam.',
    proposal: 'Resumen de la invitación, requisitos, indicación de ingreso y botón "Cómo llegar"; el email queda como respaldo.',
  },
  {
    id: 'H10', kind: 'Inconsistencia', status: 'Confirmado', effort: 'Mejora de contenido',
    title: 'Tratamiento mezclado en el mismo flujo',
    where: 'Formulario · Confirmación · Email',
    detail: 'Formas de vos ("revisá", "escribinos") conviven con formas de tú ("asegurarás", "No olvides", "encontrarás").',
    proposal: 'Unificar en el tratamiento que usa la app (voseo).',
  },
  {
    id: 'H11', kind: 'Oportunidad', status: 'Confirmado', effort: 'Mejora de contenido',
    title: 'Fechas ambiguas en los mensajes',
    where: 'WhatsApp',
    detail: '"14/11/2026 al 15/11/2026" o "19/11 al 19/11/2026", sin día de la semana. La guardia reporta una visita que llegó equivocada de día.',
    proposal: 'Día de la semana y mes escrito; sin "hoy" ni "mañana". Cruce de medianoche con las dos fechas completas.',
  },
  {
    id: 'H12', kind: 'Oportunidad', status: 'Confirmado', effort: 'Funcionalidad nueva',
    title: '"Autorizá empresas" mezcla dos casos distintos',
    where: 'App del residente',
    detail: 'Agrupa servicios generales (Pedidos Ya, Frávega, Coto) y particulares (plomero, electricista) con la misma comunicación.',
    proposal: 'Separar "Empresa o delivery" (D) de "Servicio particular" (C) dentro del mismo flujo.',
  },
  {
    id: 'H13', kind: 'Oportunidad', status: 'Confirmado', effort: 'Funcionalidad nueva',
    title: 'Link muy largo dentro del mensaje',
    where: 'WhatsApp',
    detail: 'El link /goto?gmp=… codifica coordenadas en base64 y ocupa varias líneas, tapando el resto del mensaje.',
    proposal: 'Link corto /g/código que redirige al mapa (implementado en este prototipo).',
  },
  {
    id: 'H14', kind: 'Oportunidad', status: 'Confirmado', effort: 'Mejora de contenido',
    title: 'Formulario: tono, contraste y colores sin significado',
    where: 'Formulario de autoregistro',
    detail: '"¡No pierdas esta oportunidad!" suena a promoción; el texto secundario gris claro tiene poco contraste; la fecha en azul y la hora en verde no tienen un significado claro.',
    proposal: 'Texto que explica el beneficio real (ingresar más rápido), contraste AA y un solo énfasis.',
  },
  {
    id: 'H15', kind: 'Oportunidad', status: 'Hipótesis', effort: 'Mejora de contenido',
    title: 'Email: la jerarquía no ayuda a la acción',
    where: 'Email',
    detail: '"Tu QR de acceso es tu DNI" está dentro de un párrafo; los botones de la app y las redes compiten con la acción principal; el texto promete "cómo llegar" pero no se ve un botón (puede estar más abajo).',
    proposal: 'Bloque destacado para el DNI, requisitos en lista y un único botón "Cómo llegar".',
  },
  {
    id: 'H16', kind: 'Inconsistencia', status: 'Confirmado', effort: 'Corrección rápida',
    title: '"UF" y "Lote" nombran el mismo dato',
    where: 'WhatsApp · Email · App del residente',
    detail: 'Los mensajes dicen "UF 900" y el email y la app dicen "Lote 910". Es el mismo dato con dos nombres.',
    proposal: 'Unificar como "Unidad" en todas las piezas (mensajes, confirmación, email y app).',
  },
];

export const KINDS = ['Error', 'Inconsistencia', 'Oportunidad'];
