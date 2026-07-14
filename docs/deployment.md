# Despliegue en DonWeb Cloud Server

Servidor recomendado para este proyecto:

- Ubuntu 24.04
- Node.js 22
- 2 vCPU
- 2 GB RAM

## 1. Preparar variables

En el servidor crear `.env.local` a partir de `.env.production.example`.

Variables obligatorias:

```env
NEXT_PUBLIC_SITE_URL=https://www.tudominio.com
WORDPRESS_API_URL=https://filamentohub.ar/noticias/wp-json/wp/v2
WORDPRESS_IMAGES_HOSTNAME=filamentohub.ar
WORDPRESS_USERNAME=
WORDPRESS_APPLICATION_PASSWORD=
ADMIN_USERNAME=
ADMIN_PASSWORD=
ADMIN_SESSION_SECRET=
```

Variables para correo real:

```env
APPLICATIONS_EMAIL=
FROM_EMAIL=
RESEND_API_KEY=
```

Sin `RESEND_API_KEY`, el formulario guarda la postulación pero no envía confirmación por email.

## 2. Subir el proyecto

Subir al servidor todos los archivos del proyecto excepto:

```text
node_modules
.next
.env.local
.DS_Store
*.log
```

## 3. Instalar y compilar

Dentro de la carpeta del proyecto:

```bash
npm ci
npm run build
```

## 4. Ejecutar con PM2

Instalar PM2 si no existe:

```bash
npm install -g pm2
```

Iniciar la app:

```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

Ver logs:

```bash
pm2 logs hilton-garden-inn
```

Reiniciar después de cambios:

```bash
npm ci
npm run build
pm2 restart hilton-garden-inn
```

## 5. Proxy y dominio

La app corre internamente en:

```text
http://localhost:3000
```

En DonWeb o Nginx, apuntar el dominio público al puerto `3000`.

Si se usa Nginx:

```nginx
server {
  server_name tudominio.com www.tudominio.com;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

## 6. WordPress

El sitio público consume WordPress desde:

```text
https://filamentohub.ar/noticias/wp-json/wp/v2
```

Endpoints usados:

```text
/posts?_embed&status=publish&per_page=3&orderby=date&order=desc
/posts?_embed&status=publish&per_page=10&page=1&orderby=date&order=desc
/posts?_embed&status=publish&slug=SLUG
/categories
/media
```

El panel privado usa `WORDPRESS_USERNAME` y `WORDPRESS_APPLICATION_PASSWORD` solo del lado del servidor.

## 7. Datos persistentes

Noticias y CVs se guardan en WordPress cuando las credenciales están bien configuradas.

El newsletter usa archivo local:

```text
.data/newsletter-subscribers.json
```

La carpeta `.data` debe tener permiso de escritura para el usuario que corre Node.

## 8. Checklist final

```bash
npm run lint
npm run typecheck
npm run build
```

Luego probar:

- `/`
- `/noticias`
- `/admin/login`
- `/admin/noticias`
- `/admin/cvs`
- envío de CV
- suscripción newsletter
