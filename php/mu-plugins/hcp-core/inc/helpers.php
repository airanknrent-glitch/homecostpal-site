<?php
if (!defined('ABSPATH')) { exit; }

/** Reads a JSON file from the content folder once per request. */
function hcp_json($name) {
    static $cache = array();
    if (!isset($cache[$name])) {
        $file = HCP_DIR . '/content/' . $name . '.json';
        $cache[$name] = file_exists($file) ? json_decode(file_get_contents($file), true) : array();
    }
    return $cache[$name];
}

function hcp_nav() { return hcp_json('nav'); }
function hcp_tools() { $n = hcp_nav(); return isset($n['tools']) ? $n['tools'] : array(); }
function hcp_icon($k) { $n = hcp_nav(); return isset($n['icons'][$k]) ? $n['icons'][$k] : ''; }

/** Phone numbers set in Settings > HomeCostPal (empty = no call buttons anywhere). */
function hcp_phone($tool = '') {
    $water = trim((string) get_option('hcp_phone_water', ''));
    $main = trim((string) get_option('hcp_phone', ''));
    if ($tool === 'water' && $water !== '') { return $water; }
    return $main;
}
function hcp_tel($p) { return 'tel:' . preg_replace('/[^\d+]/', '', $p); }

/** The content item (from content.json) behind the current page or post, if any. */
function hcp_current_key() {
    if (is_singular()) { return (string) get_post_meta(get_queried_object_id(), '_hcp_key', true); }
    return '';
}
