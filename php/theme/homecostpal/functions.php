<?php
if (!defined('ABSPATH')) { exit; }

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('html5', array('search-form', 'gallery', 'caption', 'style', 'script'));
    add_theme_support('post-thumbnails');
}, 20);

/* Our templates do not use GeneratePress markup, so its front-end CSS and JS are not loaded. */
add_action('wp_enqueue_scripts', function () {
    foreach (array('generate-style', 'generate-main', 'generate-widget-areas', 'generate-child', 'generate-font-icons', 'generate-mobile-style', 'generate-navigation-branding', 'generate-offside') as $h) {
        wp_dequeue_style($h); wp_deregister_style($h);
    }
    foreach (array('generate-menu', 'generate-navigation-search', 'generate-back-to-top', 'generate-dropdown-click', 'generate-a11y', 'generate-classlist') as $h) {
        wp_dequeue_script($h);
    }
    $css = get_stylesheet_directory() . '/assets/hcp.css';
    wp_enqueue_style('hcp', get_stylesheet_directory_uri() . '/assets/hcp.css', array(), file_exists($css) ? substr(md5_file($css), 0, 10) : '1');
}, 50);
add_filter('generate_dynamic_css', '__return_empty_string');
add_action('wp_head', function () { remove_action('wp_head', 'generate_add_viewport', 1); }, 0);

add_action('wp_head', function () {
    $u = get_stylesheet_directory_uri() . '/assets/';
    echo '<link rel="icon" href="' . esc_url($u . 'favicon.svg') . '" type="image/svg+xml">' . "\n";
    echo '<link rel="icon" href="' . esc_url($u . 'favicon-32.png') . '" sizes="32x32">' . "\n";
    echo '<link rel="apple-touch-icon" href="' . esc_url($u . 'apple-touch-icon.png') . '">' . "\n";
    echo '<meta name="theme-color" content="#175747">' . "\n";
}, 2);

/** Category name shown on cards. */
function hcp_post_cat($id) { $c = get_the_category($id); return $c ? $c[0]->name : ''; }

/** One post card. */
function hcp_post_card($p) {
    return '<a class="pcard" href="' . esc_url(get_permalink($p)) . '"><span class="pm">' . esc_html(hcp_post_cat($p->ID)) . ' · ' . esc_html(get_the_modified_date('M j, Y', $p)) . '</span><span class="pt">' . esc_html(get_the_title($p)) . '</span><span class="px">' . esc_html(wp_trim_words(get_the_excerpt($p), 26)) . '</span></a>';
}

/** Breadcrumb trail used by posts and archives. */
function hcp_crumbs($items) {
    $o = '<nav class="crumbs" aria-label="Breadcrumb"><a href="' . esc_url(home_url('/')) . '">Home</a>';
    foreach ($items as $it) { $o .= ' / ' . ($it[1] ? '<a href="' . esc_url($it[1]) . '">' . esc_html($it[0]) . '</a>' : '<span>' . esc_html($it[0]) . '</span>'); }
    return $o . '</nav>';
}
