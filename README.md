# Hilton Garden Inn San Lorenzo Chico

Landing y panel privado para Hilton Garden Inn San Lorenzo Chico, construidos con Next.js.

## Stack

- Next.js 16
- React 19
- TypeScript
- WordPress REST API como CMS desacoplado
- PM2 para producción en Ubuntu

## Desarrollo local

```bash
npm install
npm run dev
```

Abrir:

```text
http://localhost:3000
```

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run start
```

## Variables de entorno

Copiar `.env.example` o `.env.production.example` a `.env.local`.

Variables principales:

```env
NEXT_PUBLIC_SITE_URL=https://www.tudominio.com
WORDPRESS_API_URL=https://filamentohub.ar/noticias/wp-json/wp/v2
WORDPRESS_IMAGES_HOSTNAME=filamentohub.ar
WORDPRESS_USERNAME=
WORDPRESS_APPLICATION_PASSWORD=
ADMIN_USERNAME=
ADMIN_PASSWORD=
ADMIN_SESSION_SECRET=
ADMIN_SESSION_HOURS=8
ADMIN_MAX_UPLOAD_MB=50
APPLICATIONS_EMAIL=
FROM_EMAIL=
RESEND_API_KEY=
```

No subir `.env.local` a GitHub.

## Producción en Ubuntu + Node.js

Servidor recomendado:

- Ubuntu 24.04
- Node.js 22
- 2 vCPU
- 2 GB RAM

Instalar dependencias y compilar:

```bash
npm ci
npm run build
```

Ejecutar con PM2:

```bash
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

Ver logs:

```bash
pm2 logs hilton-garden-inn
```

Actualizar producción:

```bash
git pull origin main
npm ci
npm run build
pm2 restart hilton-garden-inn
```

Guía completa:

```text
docs/deployment.md
```

## WordPress

Noticias públicas:

```text
https://filamentohub.ar/noticias/wp-json/wp/v2/posts?_embed
```

El panel privado usa credenciales de WordPress solo desde el servidor para crear, editar, publicar, borrar noticias y subir imágenes.

Guía:

```text
docs/wordpress-setup.md
```

## Rutas principales

- `/`
- `/noticias`
- `/noticias/[slug]`
- `/admin/login`
- `/admin/noticias`
- `/admin/cvs`
- `/admin/contactos`
- `/admin/newsletter`

## Checklist antes de deploy

```bash
npm run lint
npm run typecheck
npm run build
```

## Subir a GitHub

Crear un repositorio vacío en GitHub, sin README ni `.gitignore`.

Luego ejecutar:

```bash
git status
git add .
git commit -m "Initial production-ready Next.js site"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin main
```

Si GitHub pide login, usar usuario de GitHub y un Personal Access Token como contraseña.
