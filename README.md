# Silicon Access · Propuesta de mejora de autorizaciones

![Estado](https://img.shields.io/badge/estado-prototipo_navegable-0b63f6)
![Stack](https://img.shields.io/badge/stack-MERN-0f172a)
![Tests](https://img.shields.io/badge/tests-25_pasando-16a34a)
![Datos](https://img.shields.io/badge/datos-ficticios-64748b)

Una propuesta, con prototipo funcionando, para que las autorizaciones de ingreso se entiendan a la primera: que la visita sepa qué llevar, que el residente sepa qué está compartiendo y que la guardia no tenga que resolver en la barrera lo que nadie avisó antes.

> **Para quién es este documento.** Para el equipo de Silicon Access: producto, diseño, operaciones y desarrollo. Cada parte está pensada para que pueda leerse sin saber programar. Lo técnico está al final, separado.

---

## Si tienen dos minutos

1. Miren la sección [Antes y después](#antes-y-después): es el resumen más rápido de la propuesta.
2. Lean [Qué encontré](#qué-encontré) para ver los problemas detectados.
3. Si quieren tocarlo, [pruébenlo en su computadora](#cómo-probarlo) (unos 3 minutos).

## Contenido

[El problema](#el-problema) · [Antes y después](#antes-y-después) · [Las cuatro variantes](#las-cuatro-variantes) · [Qué encontré](#qué-encontré) · [Una sola fuente de verdad](#una-sola-fuente-de-verdad) · [Recorrido por el prototipo](#recorrido-por-el-prototipo) · [Cómo probarlo](#cómo-probarlo) · [Decisiones y preguntas abiertas](#decisiones-y-preguntas-abiertas) · [Límites del prototipo](#límites-del-prototipo) · [Próximos pasos](#próximos-pasos) · [Para el equipo técnico](#para-el-equipo-técnico) · [Sobre este trabajo](#sobre-este-trabajo)

---

## El problema

Hoy, quien recibe una autorización de ingreso recibe un bloque de texto sin jerarquía. Eso genera fricción en tres lugares distintos:

| Quién | Qué le pasa hoy |
|---|---|
| **La visita** | No distingue información de acción. Toca el link azul sin saber para qué sirve y llega sin saber qué documentación traer. |
| **El residente** | Comparte la invitación sin ver qué le llega a la otra persona. En servicios y empresas, a veces no sabe a quién enviarla (hay casos en que se la manda a la guardia). |
| **La guardia** | Termina resolviendo en la barrera lo que nadie avisó: documentación vencida, horario equivocado, ingreso por la entrada incorrecta. |

La causa de fondo es que los requisitos y las indicaciones de ingreso están repetidos en distintas piezas (mensaje, formulario, confirmación, email) y cada una dice algo un poco distinto.

## Antes y después

Este es el caso más común: el residente invita a una persona cargando sus datos a mano. A la izquierda, el mensaje actual reconstruido con datos ficticios. A la derecha, el propuesto.

![Comparación del mensaje actual y el propuesto](docs/img/antes-despues.png)

**Hoy**

```text
LAURA MÉNDEZ te invita al barrio "San Pablo" - UF: 425 para acceder entre las fechas:
27/11/2026 al 27/11/2026 en el horario de 17:30hs a 20:45hs.
Como llegar: http://…/goto?gmp=LTM0LjQ3MTY2NTQ4ODk1OC…(varias líneas más)
```

**Propuesta**

```text
👋 Laura Méndez te invita al barrio privado San Pablo (Unidad 425)

📅 Fecha: Viernes 27 de Noviembre de 2026
🕘 Horario: de 17:30 a 20:45 hs

📋 Qué te van a pedir en la guardia:
✅ DNI
🚗 En caso de asistir en vehículo:
✅ Licencia de conducir vigente
✅ Seguro del vehículo vigente (el comprobante de pago no es válido)

📍 Cómo llegar: tocá el link para abrir el mapa 👇
http://…/g/zGccuc3

Gracias por tu colaboración 🙏
```

Lo que cambia, en concreto:

- **Bloques con título**, para separar qué es información de qué es una acción.
- **Requisitos completos**, con la aclaración de que el comprobante de pago del seguro no es válido.
- **Fecha con día de la semana y mes escrito.** Nunca "hoy" ni "mañana": el mensaje se lee días después de enviado.
- **Link corto** (`/g/código`) en lugar del link de varias líneas que tapaba el resto del mensaje.
- **"Unidad"** en lugar de "UF" o "Lote", que eran el mismo dato con dos nombres.

## Las cuatro variantes

La app tiene tres tarjetas para autorizar, pero "Autorizá empresas" mezcla dos situaciones distintas: un delivery y un plomero necesitan comunicaciones diferentes. Por eso la propuesta pasa de **3 tarjetas a 4 variantes de comunicación**, sin cambiar la pantalla actual de Autorizaciones.

| Var. | Tarjeta actual | Quién recibe | Qué tiene que lograr | Indicación de ingreso* |
|:---:|---|---|---|:---:|
| **A** | Completá sus datos | Persona cuyos datos cargó el residente | Que sepa la fecha, los requisitos y cómo llegar | No |
| **B** | ¿No tenés sus datos? | Persona que completa sus propios datos mediante un link | Que entienda qué es el link, por qué completarlo y qué llevar | Sí |
| **C** | Autorizá empresas → *Servicio particular* | Plomero, electricista, instalador | Que sepa qué decir en la guardia. Se trata como una invitación normal, porque estos servicios llevan tiempo | Sí |
| **D** | Autorizá empresas → *Empresa o delivery* | Probablemente nadie: lo ve el residente | Confirmar qué quedó autorizado. Un solo ingreso por autorización | No |

\* Es la configuración inicial del barrio (ingreso por Leandro N. Alem 3366). La administración puede cambiarla por tipo desde la pantalla de Administración.

## Qué encontré

Analicé el flujo completo y registré **16 hallazgos**, cada uno con evidencia, clasificación y propuesta concreta. Están todos en la pantalla *Hallazgos* del prototipo.

| Tipo | Cantidad | Ejemplo |
|---|:---:|---|
| Error | 2 | El formulario y la guardia dicen 17:30 a 20:45 hs; el email de la misma invitación dice "Todo el día". |
| Inconsistencia | 5 | La confirmación pide solo el DNI; el mensaje de carga manual pide además licencia y seguro. |
| Oportunidad | 9 | El link de autoregistro llega pelado, con una vista previa genérica, sin decir quién invita. |

| Esfuerzo estimado | Cantidad |
|---|:---:|
| Corrección rápida | 5 |
| Mejora de contenido | 8 |
| Funcionalidad nueva | 3 |

Dos de los 16 están marcados como **hipótesis**: los detecté pero necesitan confirmación del equipo (por ejemplo, la frase cortada en el pie del email). Los otros 14 los vi directamente en las capturas que me brindaron.

## Una sola fuente de verdad

La idea central es simple: **los requisitos y las indicaciones de ingreso se cargan una vez y todas las piezas leen de ahí.** Si mañana cambia un requisito, cambia en el mensaje, el formulario, la confirmación y el email, sin tocar código.

```mermaid
flowchart LR
    A["Administración<br/>requisitos + indicaciones"] --> B["Fuente única<br/>(configuración del barrio)"]
    B --> C["Mensaje de WhatsApp<br/>(A, B, C)"]
    B --> D["Formulario del invitado"]
    B --> E["Confirmación"]
    B --> F["Email"]
    B --> G["Confirmación al residente<br/>(D)"]
```

Esto está probado: hay tests que verifican que el horario, los requisitos y la indicación de ingreso aparecen igual en las tres piezas del autoregistro.

## Recorrido por el prototipo

El prototipo tiene siete pantallas. Todo el contenido se genera desde el servidor con la misma fuente de requisitos, no son maquetas estáticas.

| Pantalla | Qué muestra |
|---|---|
| **Resumen** | El problema, las variantes, los principios y las preguntas abiertas. |
| **Hallazgos** | Las 16 observaciones, clasificadas y con propuesta. |
| **App del residente** | Los tres caminos de autorización, con vista previa del mensaje antes de compartir. |
| **Antes y después** | Cada mensaje actual frente al propuesto, incluyendo el caso que cruza la medianoche. |
| **Vista del invitado** | Formulario y confirmación del autoregistro. |
| **Email** | Invitación con el horario corregido, el DNI destacado y un único botón "Cómo llegar". |
| **Administración** | Donde se editan requisitos e indicaciones, con vista previa en vivo. |

<table>
  <tr>
    <td width="50%"><img src="docs/img/residente.png" alt="App del residente"><br><sub><b>App del residente</b> · vista previa antes de compartir</sub></td>
    <td width="50%"><img src="docs/img/invitado.png" alt="Vista del invitado"><br><sub><b>Vista del invitado</b> · formulario de autoregistro</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/img/email.png" alt="Email de invitación"><br><sub><b>Email</b> · jerarquía pensada para la acción</sub></td>
    <td width="50%"><img src="docs/img/admin.png" alt="Administración"><br><sub><b>Administración</b> · una sola fuente de requisitos</sub></td>
  </tr>
</table>

<details>
<summary>Ver también Resumen y Hallazgos</summary>

![Resumen](docs/img/resumen.png)

![Hallazgos](docs/img/hallazgos.png)

</details>

## Cómo probarlo

Necesitan [Node.js](https://nodejs.org) 22 o superior (es con el que lo probé). **No hace falta instalar una base de datos**: sin configuración extra, el prototipo guarda todo en memoria y se reinicia al apagarlo, lo cual alcanza para presentarlo.

Abran **dos terminales**, una para el servidor y otra para la pantalla.

**Terminal 1 · servidor (puerto 4000)**

```bash
cd server
npm install
npm run dev
```

**Terminal 2 · cliente (puerto 5173)**

```bash
cd client
npm install
npm run dev
```

Después abran **http://localhost:5173**.

<details>
<summary><b>Usar MongoDB en lugar de memoria</b></summary>

Copien `server/.env.example` a `server/.env` y descomenten la línea de conexión:

```bash
MONGODB_URI=mongodb://localhost:27017/silicon-access-demo
```

Ver la [advertencia sobre MongoDB](#límites-del-prototipo) antes de presentarlo con base de datos.

</details>

<details>
<summary><b>Correrlo como producción (un solo proceso)</b></summary>

Express sirve el cliente ya compilado, así que alcanza con un solo servidor:

```bash
cd client && npm install && npm run build
cd ../server && npm install
PUBLIC_BASE_URL=http://localhost:4000 npm start
```

Se abre en http://localhost:4000.

</details>

<details>
<summary><b>Correr los tests</b></summary>

```bash
cd server
npm test
```

Son 25 tests sobre fechas, plantillas de mensaje, formulario y email, y la API.

</details>

## Decisiones y preguntas abiertas

### Ya decidido

- **Unidad** reemplaza a "UF" y a "Lote" en todas las piezas.
- **Empresas:** hoy el nombre se escribe libre. Se suman atajos de empresas frecuentes sin quitar esa libertad (hoy conviven "PEDIDOSYA" y "PEDIDOS YA" como registros distintos).
- **Servicios particulares** se tratan como invitación basado en el rubro (domestica, plomero, etc.). Solo empresas y deliveries son de un único ingreso.
- **Link corto:** es viable, con códigos legibles (sin caracteres que se confunden, como 0/O o 1/l).
- **Tono:** voseo, que es el que ya usa la app. Hoy conviven formas de "vos" y de "tú" en el mismo flujo.
- **Zona horaria:** las fechas se interpretan siempre en hora de Buenos Aires.

### Necesito que el equipo me confirme

1. ¿Qué campos tiene hoy el formulario de carga manual? El prototipo usa nombre, apellido, DNI y horario de forma tentativa, porque esa pantalla no la vi.
2. ¿Las opciones de tiempo para empresas coinciden con las de hoy? El prototipo usa 1, 3, 6 y 12 horas.
3. ¿Quién dentro de la administración del barrio podría editar los requisitos y las indicaciones de ingreso?
4. ¿Se puede generar una vista previa propia del link de invitación, con quién invita y cuándo?

## Límites del prototipo

Prefiero ser claro sobre lo que este trabajo es y lo que todavía no es.

- **Es una demostración, no un producto.** Todos los datos (residentes, unidades, nombres) son ficticios, a propósito, para no exponer información real.
- **No envía emails.** El email se genera y se muestra en pantalla; falta conectarlo a un servicio de envío.
- **Sin autenticación ni límite de pedidos.** En producción, el registro público de invitados y la edición de la configuración los necesitan.
- **MongoDB sin probar contra una base real.** El almacenamiento en MongoDB valida sus esquemas y carga, pero no pude ejecutarlo contra una base real en el entorno donde lo armé. Pruébenlo con su `MONGODB_URI` antes de presentarlo con base de datos. La versión en memoria sí está probada.
- **Formulario de carga manual tentativo**, como se explicó arriba.
- **Un solo barrio.** Está configurado San Pablo; el modelo de datos podría extenderse a varios.

## Próximos pasos

Una propuesta de cómo seguir, para conversarla:

| Etapa | Qué incluye |
|---|---|
| **1 · Correcciones rápidas** | Horario del email, frase cortada del pie, "barrio" en lugar de "consorcio", formato de fecha único, "Unidad". Son 5 hallazgos de bajo esfuerzo. |
| **2 · Contenido** | Plantillas A–D en producción, requisitos centralizados, tono unificado, rediseño del email. |
| **3 · Funcionalidad** | Separar "Empresa o delivery" de "Servicio particular", atajos de empresas, link corto, vista previa propia del link. |
| **4 · Cierre** | Envío real de emails, autenticación y permisos para la administración, pruebas con la guardia y un par de barrios piloto. |

## Para el equipo técnico

**Stack:** MongoDB · Express 5 · React 18 (Vite) · Node.js. El dominio y los componentes se portan casi directo a Next.js si se prefiere.

### Estructura

```text
server/
  src/
    domain/     Lógica pura, sin dependencias: fechas, requisitos, plantillas A–D,
                vista del autoregistro y email
    data/       memoryStore y mongoStore (mismo contrato) + modelos Mongoose
    schemas.js  Validación de entradas con zod
    service.js  Orquesta dominio + datos
    app.js      Rutas
    seed.js     Datos de demostración
  test/         Tests de dominio y de API
client/
  src/
    pages/      Resumen, Hallazgos, Residente, Antes y después, Invitado, Email, Admin
    components/ Piezas de interfaz compartidas
    data/       Registro de hallazgos
```

### Decisiones de diseño

- **Dominio puro.** Las plantillas son funciones: mismos datos, mismo texto. Por eso son fáciles de testear y de revisar.
- **Dos almacenamientos, un contrato.** `memoryStore` y `mongoStore` se intercambian según haya o no `MONGODB_URI`.
- **Validación en el borde.** Cada entrada pasa por un esquema de zod, y los errores vuelven por campo para mostrarlos en el formulario.
- **Fechas en `America/Argentina/Buenos_Aires`**, aunque la hora llegue en UTC.
- **Escape de HTML** en los datos que escribe el usuario dentro del email.

### API

| Método | Ruta | Qué hace |
|---|---|---|
| `GET` | `/api/health` | Estado del servidor y tipo de almacenamiento |
| `GET` | `/api/meta` | Datos de la demo (barrio, residente, ventanas de ejemplo) |
| `GET` / `PUT` | `/api/config` | Lee o guarda los requisitos e indicaciones de ingreso |
| `POST` | `/api/authorizations/preview` | Devuelve el mensaje propuesto y el actual, sin guardar nada |
| `POST` | `/api/authorizations` | Crea una autorización y devuelve su mensaje |
| `GET` | `/api/authorizations` | Lista las últimas 50 |
| `GET` | `/api/invitations/:token` | Contenido del formulario y la confirmación |
| `POST` | `/api/invitations/:token/register` | Registra los datos del invitado |
| `GET` | `/api/invitations/:token/email` | Email de la invitación en HTML |
| `GET` | `/g/:código` | Link corto: redirige al mapa de Google |

### Variables de entorno (`server/.env`)

| Variable | Por defecto | Para qué sirve |
|---|---|---|
| `PORT` | `4000` | Puerto de la API |
| `CLIENT_PORT` | `5173` | Puerto del cliente, para armar los links en desarrollo |
| `MONGODB_URI` | *(vacía)* | Si se define, usa MongoDB; si no, memoria |
| `PUBLIC_BASE_URL` | `http://localhost:5173` | Base de los links que se incluyen en los mensajes |
| `CORS_ORIGIN` | *(permite todo)* | Origen permitido para el cliente |

### Despliegue (Vercel + Render)

El cliente va en **Vercel** y la API en **Render**. El cliente llama a `/api/...` y a `/g/...` con rutas relativas; `vercel.json` las reenvía a Render, así que no hay CORS ni variables de entorno en el cliente.

1. **Render** → *New → Blueprint* y elegir este repositorio (usa `render.yaml`). Cargar `PUBLIC_BASE_URL` con la URL que le asigne Vercel (sin `/` final). `MONGODB_URI` y `CORS_ORIGIN` son opcionales.
2. **Vercel** → *Add New → Project*, importar el repositorio y dejar *Root Directory* vacío (raíz). Los comandos salen de `vercel.json`.
3. Si la URL de Render no es `https://silicon-access-api.onrender.com`, cambiarla en las dos reglas de `vercel.json` y volver a desplegar.

En el plan gratuito de Render el servicio se duerme tras unos minutos sin uso: la primera visita puede tardar cerca de un minuto. Sin `MONGODB_URI` los datos viven en memoria y se reinician con cada arranque.

## Sobre este trabajo

Armé esta propuesta con un objetivo concreto: ayudar a que la comunicación de Silicon Access sea más clara para quienes la usan todos los días, y mostrar cómo lo resolvería de punta a punta, desde el análisis hasta el código cada plantéo.

Quedo a disposición para repasarla con el equipo, recibir correcciones (seguramente hay cosas del día a día que desde afuera no se ven).

**Ibar.Dev** · Diseño UX/UI y desarrollo Full Stack
[Gmail](mailto:ibar-estudios@gmail.com) · [LinkedIn](https://linkedin.com/in/Ibar-Caubet) · [Portfolio](https://portafolio-dev-ebon-two.vercel.app)

---

<sub>Los nombres, unidades y datos que aparecen en el prototipo son ficticios, con el fin de no exponer información real o confidencial.</sub>