<?php
/**
 * Google AdSense, switched on only when a publisher ID is saved in Settings > HomeCostPal.
 * - Adds the google-adsense-account meta tag and the Auto ads script in <head>.
 * - Serves /ads.txt from the saved ID (404 while no ID is saved).
 * - Never loads on water damage pages (24/7 call pages, where a call is worth far more than
 *   an ad click and ads near call buttons risk accidental clicks), My Estimates, search,
 *   404, or the /embed/ pages (they have their own template and never run wp_head).
 */
if (!defined('ABSPATH')) { exit; }

function hcp_adsense_client() {
    $v = trim((string) get_option('hcp_adsense_client', ''));
    return preg_match('/^ca-pub-\d{10,20}$/', $v) ? $v : '';
}

function hcp_clean_adsense($v) {
    $v = strtolower(trim((string) $v));
    if ($v === '') { return ''; }
    if (preg_match('/^pub-\d{10,20}$/', $v)) { $v = 'ca-' . $v; }
    if (!preg_match('/^ca-pub-\d{10,20}$/', $v)) {
        add_settings_error('hcp_settings', 'hcp_adsense', 'AdSense publisher ID must look like ca-pub-1234567890123456.');
        return (string) get_option('hcp_adsense_client', '');
    }
    return $v;
}

function hcp_ads_allowed() {
    if (is_admin() || is_404() || is_search() || is_preview()) { return false; }
    if (function_exists('hcp_is_water_page') && hcp_is_water_page()) { return false; }
    if (function_exists('hcp_current_key') && hcp_current_key() === 'my-estimates') { return false; }
    if (is_page('my-estimates')) { return false; }
    return true;
}

add_action('wp_head', function () {
    $c = hcp_adsense_client();
    if (!$c) { return; }
    echo '<meta name="google-adsense-account" content="' . esc_attr($c) . '">' . "\n";
    if (!hcp_ads_allowed()) { return; }
    echo '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' . esc_attr($c) . '" crossorigin="anonymous"></script>' . "\n";
}, 5);

add_action('init', function () {
    $path = isset($_SERVER['REQUEST_URI']) ? strtok($_SERVER['REQUEST_URI'], '?') : '';
    if ($path !== '/ads.txt') { return; }
    $c = hcp_adsense_client();
    if (!$c) { return; } /* falls through to the normal 404 */
    header('Content-Type: text/plain; charset=utf-8');
    header('Cache-Control: public, max-age=3600');
    echo 'google.com, ' . substr($c, 3) . ", DIRECT, f08c47fec0942fa0\n";
    exit;
}, 1);
