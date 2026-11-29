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

/** Lead Smart water damage number (owner, 29 Nov 2026). Used when the Settings field is empty. */
if (!defined('HCP_PHONE_WATER_DEFAULT')) { define('HCP_PHONE_WATER_DEFAULT', '(469) 840-6587'); }

/** Phone numbers set in Settings > HomeCostPal (empty = no call buttons anywhere). */
function hcp_phone($tool = '') {
    $water = trim((string) get_option('hcp_phone_water', ''));
    if ($water === '') { $water = HCP_PHONE_WATER_DEFAULT; }
    $main = trim((string) get_option('hcp_phone', ''));
    if ($tool === 'water' && $water !== '') { return $water; }
    return $main;
}
function hcp_tel($p) {
    $d = preg_replace('/[^\d+]/', '', $p);
    if (strlen($d) === 10 && $d[0] !== '+') { $d = '+1' . $d; }
    return 'tel:' . $d;
}
/** True on pages and posts about water damage (they get the big 24/7 call banner). */
function hcp_is_water_page() {
    return is_singular() && get_post_meta(get_queried_object_id(), '_hcp_tool', true) === 'water';
}

/** The content item (from content.json) behind the current page or post, if any. */
function hcp_current_key() {
    if (is_singular()) { return (string) get_post_meta(get_queried_object_id(), '_hcp_key', true); }
    return '';
}
