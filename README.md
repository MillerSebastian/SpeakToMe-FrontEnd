# Vite React TypeScript Starter

Proyecto frontend en React + TypeScript creado con Vite. Incluye TailwindCSS, PrimeReact y Lucide Icons.

## Tecnologías

- React 18
- TypeScript 5
- Vite 5
- TailwindCSS 3
- PrimeReact 10 / PrimeIcons 7
- ESLint / Type Checking (tsc)

## Requisitos

- Node.js 18 o superior
- npm 9+ (recomendado)

## Instalación

```bash
npm install
```

## Variables de entorno

Este proyecto usa Vite, por lo que solo se exponen al cliente variables que comienzan con `VITE_`.

- Requerida:
  - `VITE_API_URL` URL base del backend.

Ejemplos de archivos:

```bash
# .env (desarrollo)
VITE_API_URL=http://localhost:3000

# .env.production (producción)
VITE_API_URL=https://tu-backend-produccion.com
```

Notas:
- Cambia `.env` y reinicia el servidor de desarrollo para aplicar los cambios.
- El archivo `.env` ya está ignorado por Git (`.gitignore`).

## Scripts

```bash
# Desarrollo (hot reload)
npm run dev

# Construcción de producción
npm run build

# Previsualizar build localmente
npm run preview

# Linting
npm run lint

# Verificación de tipos (sin emitir)
npm run typecheck
```

## Estructura del proyecto

```
project/
├─ src/
│  ├─ components/            # Componentes UI (admin, psychologist, student, shared)
│  ├─ contexts/              # Contextos de React (p.ej., AuthContext)
│  ├─ services/              # Llamadas a API y utilidades
│  ├─ types/                 # Tipos y modelos TS (si aplica)
│  ├─ main.tsx               # Punto de entrada
│  └─ index.css              # Estilos globales (Tailwind)
├─ index.html
├─ vite.config.ts
├─ tailwind.config.js
├─ postcss.config.js
├─ package.json
├─ .gitignore
├─ .env                      # No versionado (opcional, local)
└─ speak-endpoints.postman_collection.json
```

## Backend y API

- El frontend consume un backend configurado por `VITE_API_URL`.
- En el código se usa `import.meta.env.VITE_API_URL` con fallback a `http://localhost:3000`.
- Asegúrate de que el backend exponga endpoints como `/api/auth/login`, `/api/auth/verify-token`, `/api/users`, `/api/appointments`, etc.

## Colección Postman

- Archivo: `speak-endpoints.postman_collection.json`.
- Apunta a `http://localhost:3000`.
- Revisa y actualiza tokens JWT antes de usar en entornos reales. Evita subir tokens válidos a repos públicos.

## Desarrollo

1. Crear `.env` con `VITE_API_URL`.
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir la URL que indique Vite (usualmente `http://localhost:5173`).

## Build y despliegue

1. Generar build de producción:
   ```bash
   npm run build
   ```
2. Servir el contenido de `dist/` en tu hosting estático (Netlify, Vercel, Nginx, etc.).
3. Configurar en el proveedor las variables de entorno (p.ej., `VITE_API_URL`).

## Linting y tipos

- Lint: `npm run lint`
- Tipos: `npm run typecheck`

## Solución de problemas

- Cambié `.env` y no se aplica: reinicia `npm run dev`.
- CORS desde el backend: habilita orígenes del frontend en el servidor.
- 401/403 en llamadas: verifica `localStorage` token y endpoints.

## Licencia

Este proyecto se distribuye con la licencia que definas (agrega aquí si corresponde).
