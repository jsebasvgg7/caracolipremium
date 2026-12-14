# Caracolí Premium

Landing de Caracolí Premium. Usa Node.js 22 o superior. Ejecuta `npm run dev` para abrirla en http://localhost:3000. `npm run build` genera el módulo desplegable en `dist/server/index.js`.

## Configuración local de SheetDB

1. Copia `.env.example` a `.env` en esta carpeta.
2. En `.env`, pega la URL de tu API en `SHEETDB_URL`, por ejemplo:

   ```dotenv
   SHEETDB_URL=https://sheetdb.io/api/v1/TU_ID
   ```

3. Ejecuta `npm run dev` y abre http://localhost:3000. Si el servidor ya estaba iniciado, reinícialo para cargar las variables.

En la versión publicada, configura las mismas variables en el entorno del servidor del alojamiento. El archivo `.env` solo sirve para la ejecución local.

## Registro comercial en SheetDB

1. Crea una hoja privada y añade estos encabezados en la fila 1, en este orden: `fecha`, `nombre`, `whatsapp`, `correo`, `area`, `objetivo`, `referido_por`. Si la hoja ya existe, agrega `referido_por` como una nueva columna sin borrar los datos existentes.
2. Conecta la hoja a SheetDB y configura `SHEETDB_URL` en el entorno del sitio con el enlace `https://sheetdb.io/api/v1/<id>`. Puedes seleccionar una pestaña específica añadiendo `?sheet=NombreDeLaPestaña`.
3. Si la API requiere autenticación, configura `SHEETDB_AUTHORIZATION` en el entorno del servidor con el valor completo del encabezado `Authorization`, incluido el esquema. Mantén estos datos en el servidor y limita los permisos de la API a crear filas.
4. Envía una solicitud de prueba y comprueba que aparece en la hoja. Al confirmar el registro, la página ofrece un enlace para continuar por WhatsApp.

La foto de portada es ilustrativa. El enlace de Google Maps muestra la zona de Rocha. Para indicar el punto exacto de entrada, sustituye el enlace por el pin oficial del proyecto.

## Despliegue en Render

1. Sube el proyecto a un repositorio Git sin incluir `.env` ni credenciales.
2. En Render crea un **Web Service** y conecta el repositorio.
3. Selecciona el runtime Node y configura `npm run build` como Build Command y `npm start` como Start Command. El servidor escucha en `0.0.0.0` y usa el puerto que Render asigna mediante `PORT`.
4. En las variables de entorno del servicio añade `SHEETDB_URL` y, si corresponde, `SHEETDB_AUTHORIZATION`. No copies estas credenciales al repositorio.
5. Despliega y abre la URL `onrender.com` del servicio. Envía una solicitud de prueba y confirma que aparece una fila en la hoja de Google Sheets; después puedes eliminar esa fila.
6. Cuando tengas el dominio, agrégalo en **Settings > Custom Domains** y configura en el proveedor DNS los registros que Render indique. Comprueba la verificación y el certificado HTTPS en Render.

La hoja se puede consultar en Google Sheets o descargar como archivo de Excel. El plan gratuito de Render puede suspender el servicio por inactividad y demorar al recibir la siguiente visita.
