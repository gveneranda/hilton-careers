# Deployment en Ubuntu con Node.js

Guía rápida para desplegar este proyecto en un Cloud Server Ubuntu con Node.js.

## Requisitos del servidor

- Ubuntu 24.04
- Node.js 22
- npm
- PM2
- Dominio apuntando al servidor

## 1. Clonar el repositorio

```bash
cd /var/www
git clone https://github.com/TU_USUARIO/TU_REPOSITORIO.git hilton-garden-inn
cd hilton-garden-inn
```

## 2. Configurar variables

Crear `.env.local`:

```bash
nano .env.local
```

Usar como base:

```bash
cat .env.production.example
```

Variables mínimas:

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
```

Variables para emails:

```env
APPLICATIONS_EMAIL=
FROM_EMAIL=
RESEND_API_KEY=
```

## 3. Instalar y compilar

```bash
npm ci
npm run build
```

## 4. Iniciar con PM2

```bash
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

La app queda corriendo en:

```text
http://localhost:3000
```

## 5. Actualizar el sitio

```bash
cd /var/www/hilton-garden-inn
git pull origin main
npm ci
npm run build
pm2 restart hilton-garden-inn
```

## 6. Verificar

```bash
pm2 status
pm2 logs hilton-garden-inn
curl -I http://localhost:3000
```

Probar:

- `/`
- `/noticias`
- `/admin/login`
- `/admin/noticias`
- `/admin/cvs`
- formulario de CV
- newsletter
