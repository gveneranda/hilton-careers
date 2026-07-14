# WordPress conectado al sitio

El proyecto usa WordPress como CMS desacoplado para noticias y como almacenamiento de postulaciones laborales cuando las credenciales del servidor están configuradas.

## API configurada

```env
WORDPRESS_API_URL=https://filamentohub.ar/noticias/wp-json/wp/v2
WORDPRESS_IMAGES_HOSTNAME=filamentohub.ar
```

## Noticias públicas

El sitio consume publicaciones públicas estándar de WordPress:

```text
/posts?_embed&status=publish&per_page=3&orderby=date&order=desc
/posts?_embed&status=publish&per_page=10&page=1&orderby=date&order=desc
/posts?_embed&status=publish&slug=SLUG
```

No se usa usuario ni contraseña para mostrar noticias públicas.

## Panel privado

El panel propio de Next.js se accede desde:

```text
/admin/login
```

Variables necesarias:

```env
WORDPRESS_USERNAME=
WORDPRESS_APPLICATION_PASSWORD=
ADMIN_USERNAME=
ADMIN_PASSWORD=
ADMIN_SESSION_SECRET=
```

El usuario de WordPress debe tener rol Editor o permisos equivalentes para:

- crear publicaciones;
- editar publicaciones;
- publicar;
- borrar;
- subir medios;
- administrar categorías.

## Imágenes destacadas

La subida de imágenes se hace contra:

```text
/media
```

Luego el ID del medio se asigna como `featured_media` de la publicación.

## Categorías

El panel usa:

```text
/categories
```

Puede listar categorías existentes y crear nuevas.

## Postulaciones laborales

Cuando WordPress responde con credenciales válidas:

- crea o reutiliza la categoría `hgi-postulaciones`;
- sube el CV a la biblioteca de medios si existe;
- guarda la postulación como post privado;
- el panel `/admin/cvs` lee esas postulaciones desde WordPress.

Si WordPress no responde, el sistema usa fallback local en `.data`.

## Verificación

Probar desde el servidor:

```bash
curl -I https://filamentohub.ar/noticias/wp-json/wp/v2/posts?_embed
```

Y desde el panel:

1. Entrar a `/admin/login`.
2. Crear una noticia borrador.
3. Subir imagen destacada.
4. Publicar.
5. Verificar que aparece en `/noticias`.
