<?php
/** IndexNow: tells Bing (and other IndexNow engines) about new and updated URLs right away. */
if (!defined('ABSPATH')) { exit; }
define('HCP_INDEXNOW_KEY', 'c1835395d0052de53947bfa6a859a89f');

// Serve the key file at /<key>.txt so engines can confirm we own the site.
add_action('init', function () {
    $path = isset($_SERVER['REQUEST_URI']) ? strtok($_SERVER['REQUEST_URI'], '?') : '';
    if ($path !== '/' . HCP_INDEXNOW_KEY . '.txt') { return; }
    header('Content-Type: text/plain; charset=utf-8');
    echo HCP_INDEXNOW_KEY;
    exit;
}, 0);

function hcp_indexnow_ping($urls) {
    $urls = array_values(array_unique(array_filter($urls)));
    if (!$urls || get_option('blog_public') != 1) { return; }
    $host = wp_parse_url(home_url(), PHP_URL_HOST);
    wp_remote_post('https://api.indexnow.org/indexnow', array(
        'timeout' => 8, 'blocking' => false,
        'headers' => array('Content-Type' => 'application/json; charset=utf-8'),
        'body' => wp_json_encode(array('host' => $host, 'key' => HCP_INDEXNOW_KEY, 'keyLocation' => home_url('/' . HCP_INDEXNOW_KEY . '.txt'), 'urlList' => array_slice($urls, 0, 10000))),
    ));
    update_option('hcp_indexnow_last', array('time' => time(), 'count' => count($urls)), false);
}

// After a content sync: send every published page and post, plus the hubs.
add_action('hcp_after_sync', function () {
    $urls = array(home_url('/'));
    foreach (get_posts(array('post_type' => array('page', 'post'), 'post_status' => 'publish', 'numberposts' => -1, 'fields' => 'ids')) as $id) {
        if (get_post_meta($id, '_hcp_robots', true) === 'noindex,follow') { continue; }
        $urls[] = get_permalink($id);
    }
    hcp_indexnow_ping($urls);
});

// A post or page published or updated by hand in WordPress.
add_action('transition_post_status', function ($new, $old, $post) {
    if ($new !== 'publish' || !in_array($post->post_type, array('post', 'page'), true) || defined('HCP_SYNCING')) { return; }
    hcp_indexnow_ping(array(get_permalink($post), home_url('/guides/'), home_url('/')));
}, 10, 3);

// First run on a live site: send all URLs once.
add_action('wp_loaded', function () {
    if (get_option('hcp_indexnow_last') || is_admin() || wp_doing_ajax() || wp_doing_cron()) { return; }
    if (strpos(home_url(), 'localhost') !== false) { return; }
    update_option('hcp_indexnow_last', array('time' => time(), 'count' => 0), false);
    do_action('hcp_after_sync');
});
