<?php
/**
 * Plugin Name: Hilton Garden Inn CMS
 * Description: Gestion de novedades para Hilton Garden Inn San Lorenzo Chico.
 * Version: 1.0.0
 * Author: Hilton Garden Inn San Lorenzo Chico
 * Text Domain: hilton-garden-inn-cms
 */

if (!defined('ABSPATH')) {
    exit;
}

define('HGI_CMS_VERSION', '1.0.0');

function hgi_register_novedades_taxonomy() {
    $labels = [
        'name' => 'Categorias de novedades',
        'singular_name' => 'Categoria de novedad',
        'search_items' => 'Buscar categorias',
        'all_items' => 'Todas las categorias',
        'edit_item' => 'Editar categoria',
        'update_item' => 'Actualizar categoria',
        'add_new_item' => 'Agregar categoria',
        'new_item_name' => 'Nueva categoria',
        'menu_name' => 'Categorias',
    ];

    register_taxonomy('categoria-novedad', ['novedades'], [
        'labels' => $labels,
        'hierarchical' => true,
        'public' => true,
        'show_ui' => true,
        'show_admin_column' => true,
        'show_in_rest' => true,
        'rest_base' => 'categorias-novedades',
        'rewrite' => [
            'slug' => 'categoria-novedad',
        ],
    ]);
}
add_action('init', 'hgi_register_novedades_taxonomy', 9);

function hgi_register_novedades_post_type() {
    $labels = [
        'name' => 'Novedades',
        'singular_name' => 'Novedad',
        'menu_name' => 'Novedades',
        'add_new' => 'Agregar novedad',
        'add_new_item' => 'Agregar nueva novedad',
        'edit_item' => 'Editar novedad',
        'new_item' => 'Nueva novedad',
        'view_item' => 'Ver novedad',
        'search_items' => 'Buscar novedades',
        'not_found' => 'No se encontraron novedades',
        'not_found_in_trash' => 'No hay novedades en la papelera',
    ];

    register_post_type('novedades', [
        'labels' => $labels,
        'public' => true,
        'show_ui' => true,
        'show_in_menu' => true,
        'show_in_rest' => true,
        'rest_base' => 'novedades',
        'menu_icon' => 'dashicons-megaphone',
        'capability_type' => 'post',
        'map_meta_cap' => true,
        'supports' => [
            'title',
            'editor',
            'excerpt',
            'thumbnail',
            'author',
            'revisions',
        ],
        'taxonomies' => ['categoria-novedad'],
        'has_archive' => true,
        'rewrite' => [
            'slug' => 'novedades',
        ],
    ]);
}
add_action('init', 'hgi_register_novedades_post_type');

function hgi_enable_featured_images() {
    add_theme_support('post-thumbnails');
}
add_action('after_setup_theme', 'hgi_enable_featured_images');

function hgi_create_default_terms() {
    $terms = [
        'Institucional',
        'Avances de obra',
        'Busquedas laborales',
        'Comunidad',
        'Novedades',
    ];

    foreach ($terms as $term) {
        if (!term_exists($term, 'categoria-novedad')) {
            wp_insert_term($term, 'categoria-novedad');
        }
    }
}

function hgi_register_client_role() {
    add_role('hgi_editor_novedades', 'Editor de novedades', [
        'read' => true,
        'upload_files' => true,
        'edit_posts' => true,
        'edit_published_posts' => true,
        'publish_posts' => true,
        'delete_posts' => true,
        'delete_published_posts' => true,
        'manage_categories' => true,
    ]);
}

function hgi_activate_plugin() {
    hgi_register_novedades_taxonomy();
    hgi_register_novedades_post_type();
    hgi_create_default_terms();
    hgi_register_client_role();
    flush_rewrite_rules();
}
register_activation_hook(__FILE__, 'hgi_activate_plugin');

function hgi_deactivate_plugin() {
    flush_rewrite_rules();
}
register_deactivation_hook(__FILE__, 'hgi_deactivate_plugin');

function hgi_simplify_admin_menu() {
    if (current_user_can('administrator')) {
        return;
    }

    remove_menu_page('edit.php');
    remove_menu_page('edit.php?post_type=page');
    remove_menu_page('edit-comments.php');
    remove_menu_page('themes.php');
    remove_menu_page('plugins.php');
    remove_menu_page('tools.php');
    remove_menu_page('options-general.php');
    remove_menu_page('users.php');
}
add_action('admin_menu', 'hgi_simplify_admin_menu', 999);

function hgi_remove_dashboard_widgets() {
    if (current_user_can('administrator')) {
        return;
    }

    remove_meta_box('dashboard_quick_press', 'dashboard', 'side');
    remove_meta_box('dashboard_primary', 'dashboard', 'side');
    remove_meta_box('dashboard_activity', 'dashboard', 'normal');
    remove_meta_box('dashboard_right_now', 'dashboard', 'normal');
}
add_action('wp_dashboard_setup', 'hgi_remove_dashboard_widgets');

function hgi_dashboard_guide_widget() {
    wp_add_dashboard_widget(
        'hgi_how_to_publish_news',
        'Como publicar una novedad',
        'hgi_render_dashboard_guide_widget'
    );
}
add_action('wp_dashboard_setup', 'hgi_dashboard_guide_widget');

function hgi_render_dashboard_guide_widget() {
    echo '<ol>';
    echo '<li>Ingresa a Novedades.</li>';
    echo '<li>Selecciona Agregar novedad.</li>';
    echo '<li>Escribe el titulo.</li>';
    echo '<li>Carga el contenido.</li>';
    echo '<li>Elige una categoria.</li>';
    echo '<li>Agrega una imagen destacada.</li>';
    echo '<li>Presiona Publicar.</li>';
    echo '</ol>';
}

function hgi_future_post_types_note() {
    /*
     * Futuro CPT preparado conceptualmente:
     * - Nombre: Busquedas laborales
     * - Slug: busquedas-laborales
     * - Campos previstos: puesto, area, descripcion, requisitos, modalidad,
     *   ubicacion, fecha de cierre, estado y boton de postulacion.
     */
}
