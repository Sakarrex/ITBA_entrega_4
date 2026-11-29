MUEBLERIA-JOTA - FLUJO DE TRABAJO
===================================

1. REQUISITOS

---

- Node.js instalado.
- npm disponible en la terminal.
- Git inicializado en el proyecto.
- Docker Desktop instalado y con el motor de Docker iniciado.

Comprobar versiones:

    node --version
    npm --version
    git --version

La estructura principal del proyecto es:

    /
    |-- backend/
    |-- client/
    |-- package.json
    |-- eslint.config.js
    |-- commitlint.config.js
    |-- .prettierrc.json
    |-- .husky/
    |-- .gitignore

2. CONFIGURACION E INSTALACION INICIAL
----------------------

Copiar la plantilla de variables de entorno en la raíz del proyecto.

En Windows PowerShell:

    Copy-Item .env.example .env

En Git Bash:

    cp .env.example .env

El archivo `.env` es local y está excluido de Git. Contiene credenciales de
desarrollo para MongoDB; no reutilizarlas en otros entornos. `.env.example` es
la plantilla versionada. Si se cambian las credenciales o el puerto, mantener
consistentes las variables `MONGO_ROOT_USERNAME`, `MONGO_ROOT_PASSWORD`,
`MONGO_DATABASE`, `MONGO_PORT` y `MONGODB_URI`.

Para que el backend arranque también deben estar definidas `CLIENT_ORIGIN`
(origen permitido por CORS) y `JWT_SECRET` (secreto para firmar los JWT). La
plantilla incluye además `JWT_EXPIRES_IN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` y
`NODE_ENV`.

Luego, ejecutar desde la raíz:

    npm run install:all

Este comando instala las dependencias de la raíz, backend y cliente y levanta
MongoDB en Docker Compose, esperando a que el servicio esté disponible.

Si se necesita instalar cada parte por separado:

    npm install
    npm install --prefix backend
    npm install --prefix client

Si las dependencias ya están instaladas y solo se necesita iniciar MongoDB:

    npm run db:up

Para detener y quitar el contenedor sin borrar los datos persistidos:

    npm run db:down

Los datos se conservan en el volumen Docker `mongodb_data`.

3. CARGAR LOS DATOS INICIALES

---

El catálogo fuente está en `backend/data/productos.js`. Con MongoDB iniciado,
ejecutar el seed. También crea o actualiza el administrador con
`ADMIN_EMAIL` y `ADMIN_PASSWORD` configurados en `.env`:

    npm run db:seed

El script carga los documentos en la colección `productos`, insertando o
actualizando por nombre, y guarda la contraseña del administrador hasheada con
bcrypt. Es repetible y no elimina otros productos. Los usuarios que se
registran reciben el rol `cliente`; el administrador configurado por el seed
recibe el rol `admin`.

Comprobar el estado del contenedor desde la raíz:

    docker compose ps

Para abrir la consola `mongosh` dentro del contenedor, usar las credenciales de
`MONGO_ROOT_USERNAME` y `MONGO_ROOT_PASSWORD` definidas en `.env`. Con los
valores de ejemplo:

    docker exec -it muebleria-jota-mongodb mongosh --username muebleria_local --password cambiar_esta_clave_local --authenticationDatabase admin

Una vez dentro de `mongosh`, ejecutar estos comandos básicos:

    show dbs
    use muebleria_jota
    db
    show collections
    db.productos.countDocuments()
    db.productos.findOne()
    db.productos.find({}, { _id: 0, id: 1, nombre: 1 }).sort({ id: 1 }).limit(5)

La base `muebleria_jota` aparece en `show dbs` después de que tenga datos. Si se
cambiaron las credenciales o el nombre de la base, reemplazar los valores del
comando y usar el nombre indicado por `MONGO_DATABASE`. Para salir de la consola:

    exit

4. EJECUTAR EL PROYECTO

---

Ejecutar frontend y backend al mismo tiempo:

    npm run dev

Frontend solamente:

    npm run dev --prefix client

El frontend queda disponible normalmente en:

    http://localhost:5173

Backend solamente:

    npm run dev --prefix backend

El backend queda disponible en:

    http://localhost:3000

Nodemon reinicia automaticamente el backend cuando se modifica un archivo.

5. PROBAR EL BACKEND

---

Endpoint de salud:

    curl http://localhost:3000/api/health

En Windows tambien se puede usar:

    curl.exe http://localhost:3000/api/health

La respuesta esperada contiene:

    {
      "success": true,
      "data": {
        "service": "muebleria-jota-backend",
        "status": "ok"
      }
    }

Probar una ruta inexistente:

    curl.exe http://localhost:3000/api/ruta-inexistente

Debe devolver una respuesta 404 con el formato estandar del backend.

### Autenticación y autorización

Las rutas de autenticación están bajo `/api/auth`:

- `POST /api/auth/registro`: crea un usuario `cliente` y responde `201` sin
  incluir la contraseña.
- `POST /api/auth/login`: valida email y contraseña y responde `200` con
  `{ token, usuario }` dentro de `data`.
- `GET /api/auth/perfil`: requiere `Authorization: Bearer <token>`.

El JWT firmado con `JWT_SECRET` contiene `sub` (id del usuario) y `rol`, y su
vigencia se configura mediante `JWT_EXPIRES_IN`. Las rutas de lectura de
productos son públicas; crear, actualizar o eliminar productos requiere un
token válido y el rol `admin`. El middleware global de CORS responde a los
preflight `OPTIONS` antes de la autenticación de las rutas.

Los ejemplos manuales están en `backend/requests/auth.http`. Para ejecutarlos,
configurar `AUTH_TEST_EMAIL` y `AUTH_TEST_PASSWORD` con valores de prueba,
además de `ADMIN_EMAIL` y `ADMIN_PASSWORD` para el login administrativo. El caso
de token vencido requiere `JWT_EXPIRED_TOKEN`, un JWT firmado con el
`JWT_SECRET` activo y con su expiración pasada; el archivo incluye un comando
PowerShell de ejemplo para generarlo.

El cliente guarda el token en `localStorage` (clave `muebleria_token`), lo envía
en el header `Authorization` y consulta `GET /api/auth/perfil` al recargar la
página para restaurar la sesión.

El backend usa el puerto 3000 por defecto. Para cambiarlo, definir PORT antes
de iniciar el servidor.

En Git Bash:

    PORT=4000 npm run dev --prefix backend

En PowerShell:

    $env:PORT=4000; npm run dev --prefix backend

6. VALIDAR EL FRONTEND
----------------------

Generar el build de produccion:

    npm run build --prefix client

Previsualizar el build generado:

    npm run preview --prefix client

El frontend tambien tiene su propio lint:

    npm run lint --prefix client

7. VALIDAR CALIDAD DE CODIGO
----------------------------

Ejecutar ESLint en todo el monorepo:

    npm run lint

Comprobar formato sin modificar archivos:

    npm run format:check

Formatear los archivos del proyecto:

    npm run format

Revisar vulnerabilidades en las dependencias de produccion:

    npm audit --omit=dev --prefix backend
    npm audit --omit=dev --prefix client

No instalar versiones inferiores a Mongoose 8.24.7 ni mantener resoluciones
de qs inferiores a 6.16.1. El cliente usa Zod 4.6.6 o superior para evitar
la vulnerabilidad conocida en colecciones grandes. Si npm indica una
vulnerabilidad transitiva, actualizar el lockfile y considerar un override
solo dentro de la linea compatible con el paquete que la utiliza.

Validar manualmente un mensaje de commit convencional:

    printf "feat: add product catalog\n" | npx commitlint

En PowerShell:

    Write-Output "feat: add product catalog" | npx commitlint

8. FLUJO DE COMMIT
------------------

1. Revisar los cambios:

   git status
   git diff

2. Ejecutar las validaciones:

   npm run lint
   npm run format:check
   npm run build --prefix client

3. Agregar los archivos:

   git add .

4. Crear un commit con formato Conventional Commits:

   git commit -m "feat: add furniture catalog"

Husky ejecuta automaticamente lint-staged en pre-commit. lint-staged aplica
Prettier a los archivos staged y ESLint a los archivos JavaScript/TypeScript
staged. Commitlint valida el mensaje del commit.

Para validar todos los archivos del monorepo, usar manualmente:

    npm run lint

Ejemplos validos:

    feat: add product catalog
    fix: correct health endpoint
    chore: update dependencies
    docs: add project workflow

9. ESTADO ACTUAL DEL PROYECTO
-----------------------------

- Frontend: Vite + React.
- Backend: Express + dotenv.
- MongoDB local: disponible en Docker Compose, con volumen persistente y seed manual de productos y administrador.
- Modelo Mongoose: definido en `backend/models/product.js` con validaciones para la colección `productos`.
- Autenticación: registro, login y perfil con JWT; el seed configura un usuario administrador.
- Autorización de productos: lecturas públicas y operaciones de escritura limitadas al rol `admin`.
- CORS y Helmet: disponibles en el backend.
- Endpoints disponibles: `/api/health`, `/api/auth/*`, `/api/productos` y `/api/pedidos/*`.
- Pruebas automatizadas: aún no configuradas; hay ejemplos manuales en `backend/requests/`.

10. DESPLIEGUE
--------------

Orden: Atlas, backend en Render, frontend en Netlify y, por último, CORS.

### MongoDB Atlas

1. Crear un cluster gratuito (M0) y un usuario de base de datos con permisos de
   lectura y escritura.
2. En Network Access permitir `0.0.0.0/0` (Render gratuito no tiene IP fija).
3. Obtener la URI (Connect > Drivers > Node.js), reemplazar la contraseña y
   agregar el nombre de la base antes del `?`:

       mongodb+srv://USUARIO:CONTRASEÑA@cluster0.xxxxx.mongodb.net/muebleria_jota?retryWrites=true&w=majority

4. Cargar el catálogo y el administrador corriendo el seed desde la raíz con la
   URI de Atlas (`dotenv` no pisa variables ya definidas):

       MONGODB_URI='mongodb+srv://...' ADMIN_EMAIL='...' ADMIN_PASSWORD='...' npm run db:seed

La URI y las contraseñas no se suben al repositorio.

### Backend en Render

1. Web Service conectado al repositorio: Root Directory `backend`, Build
   Command `npm install`, Start Command `npm start` y Health Check Path
   `/api/health`.
2. Variables de entorno:

       MONGODB_URI      URI de Atlas (con /muebleria_jota)
       CLIENT_ORIGIN    URL exacta del frontend, sin barra final
       JWT_SECRET       cadena aleatoria larga, distinta de la local
       JWT_EXPIRES_IN   1d
       NODE_ENV         production

   `PORT` lo define Render. Allí no existe el archivo `.env`: el servidor
   arranca igual con las variables del panel.

### Frontend en Netlify

1. Base directory `client`, Build command `npm run build` y Publish directory
   `dist`.
2. Variables de entorno: `VITE_API_URL` (URL del backend terminada en `/api`) y
   `NODE_VERSION`. Si se agregan después del primer deploy, hay que volver a
   desplegar, porque Vite las incorpora al compilar.
3. `client/public/_redirects` hace que las rutas de React Router funcionen al
   recargar la página.

### Cerrar CORS

En Render, `CLIENT_ORIGIN` debe ser exactamente la URL de Netlify (con
`https://` y sin barra final). Después, abrir `/api/health` para despertar el
backend gratuito y comprobar que el catálogo carga desde el sitio.
