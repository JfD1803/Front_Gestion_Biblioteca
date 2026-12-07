# Gestión de Biblioteca

Panel web desarrollado con Angular para administrar los módulos de libros, autores, géneros y préstamos. La aplicación se conecta con la API desplegada en Render.

## Desarrollo local

Desde esta carpeta, instala las dependencias e inicia el servidor de desarrollo:

```bash
npm install
npm start
```

Abre [http://localhost:4200](http://localhost:4200) en el navegador. La aplicación carga los libros, autores, géneros y préstamos disponibles.

## Módulos y arquitectura

Cada módulo está organizado por capas en `src/app/features/<modulo>/`:

- `models/`: contratos TypeScript alineados con las entidades de la API.
- `repositories/`: acceso HTTP al recurso correspondiente.
- `services/`: validaciones, transformación de respuestas y estado reactivo.
- `components/`: vistas standalone para listado, formulario y detalle.

La URL base de la API se centraliza en `src/app/core/api-base-url.ts`. La navegación lazy-loading está definida en `src/app/app.routes.ts`; las rutas se sirven en modo cliente para evitar prerenderizar IDs dinámicos o ejecutar llamadas API durante SSR.

## Funcionalidades

- Consultar y buscar libros, autores, géneros y préstamos.
- Consultar libros por autor y gestionar búsquedas por nombre o título.
- Crear, editar y eliminar libros, autores y géneros.
- Registrar préstamos de libros disponibles.
- Registrar la devolución de un libro prestado.

## Compilación y pruebas

Para generar la compilación de producción:

```bash
npm run build
```

Para ejecutar las pruebas:

```bash
npm test
```

## Despliegue en Render desde Git

Este proyecto genera una aplicación Angular con SSR; en Render debe desplegarse como un **Web Service** (Node), no como un sitio estático.

1. Confirma los cambios y súbelos a la rama del repositorio que quieras desplegar. Desde la raíz del repositorio, agrega la carpeta del frontend; si este proyecto es la raíz del repositorio, usa `git add .`:

   ```bash
   git add library-frontend/
   git commit -m "Preparar frontend para Render"
   git push origin main
   ```

   Cambia `main` si tu rama tiene otro nombre. Si Render ya está conectado a esa rama, cada `push` iniciará un nuevo despliegue automáticamente.

2. En Render, selecciona **New > Web Service** y conecta el repositorio y la rama de Git.
3. Configura el servicio:
   - **Root Directory:** `library-frontend` si el repositorio contiene esta carpeta dentro de otra carpeta; si el repositorio comienza directamente en este proyecto, déjalo vacío.
   - **Language:** `Node`.
   - **Build Command:** `npm ci && npm run build`.
   - **Start Command:** `npm run serve:ssr:library-frontend`.
   - **Node version:** usa Node 22 o una versión compatible con Angular 21.
4. Crea el servicio. Render instalará las dependencias, compilará la app y la iniciará usando el puerto asignado automáticamente.
5. Cuando termine el despliegue, abre la URL pública que Render asignó y prueba las rutas principales.

No se necesita configurar un directorio de publicación estático: el comando de inicio ejecuta el servidor SSR generado por Angular.

## Conexión con la API

La URL base se define en `src/app/core/api-base-url.ts`. La API debe permitir solicitudes desde el dominio donde se publique este frontend mediante su configuración CORS.

Después del primer despliegue, agrega el dominio de Render del frontend a los orígenes permitidos en CORS en el backend. La URL de la API configurada actualmente es `https://gestion-biblioteca-api.onrender.com/api/v1`.
