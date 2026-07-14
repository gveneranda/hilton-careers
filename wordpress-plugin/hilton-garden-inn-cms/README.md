# Hilton Garden Inn CMS

Plugin liviano de WordPress para administrar novedades de Hilton Garden Inn San Lorenzo Chico como CMS desacoplado.

## Instalacion

Copiar la carpeta `hilton-garden-inn-cms` a:

```text
/wp-content/plugins/
```

Activar desde `Plugins > Hilton Garden Inn CMS`.

## Endpoints

```text
/wp-json/wp/v2/novedades?_embed
/wp-json/wp/v2/categorias-novedades
```

## Contenidos

El plugin registra el Custom Post Type `novedades` y la taxonomia `categoria-novedad`.

Tambien crea el rol `Editor de novedades` y simplifica el menu para usuarios no administradores.
