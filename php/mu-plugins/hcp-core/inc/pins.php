<?php
/**
 * Pinterest: one RSS feed per board (/pins/<board>.xml) built from content/pins.json.
 * A pin shows in its feed only after its scheduled time, so Pinterest's "Auto-publish" (Settings > Bulk create Pins)
 * picks up new pins every day without anyone at a computer. Also: the site-claim meta tag and a pin image under posts.
 */
if (!defined('ABSPATH')) { exit; }

/* Pinterest site-claim code (Settings > Claimed accounts > Website). Settings > HomeCostPal field overrides it. */
if (!defined('HCP_PINTEREST_VERIFY')) { define('HCP_PINTEREST_VERIFY', 'c3468230996f8cee4d20e9f389140e3c'); }

function hcp_pinterest_verify() {
    $v = trim((string) get_option('hcp_pinterest_verify', ''));
    return $v !== '' ? $v : HCP_PINTEREST_VERIFY;
}

add_action('wp_head', function () {
    $v = hcp_pinterest_verify();
    if ($v !== '' && is_front_page()) { echo '<meta name="p:domain_verify" content="' . esc_attr($v) . '">' . "\n"; }
}, 2);

/** Pins whose time has come, newest first. */
function hcp_pins_released($board = '') {
    $d = hcp_json('pins');
    $now = gmdate('Y-m-d\TH:i:s\Z');
    $out = array();
    foreach ((isset($d['pins']) ? $d['pins'] : array()) as $p) {
        if ($p['time'] > $now) { continue; }
        if ($board !== '' && $p['board'] !== $board) { continue; }
        $out[] = $p;
    }
    usort($out, function ($a, $b) { return strcmp($b['time'], $a['time']); });
    return $out;
}

add_action('init', function () {
    $path = isset($_SERVER['REQUEST_URI']) ? strtok($_SERVER['REQUEST_URI'], '?') : '';
    if (!preg_match('#^/pins/([a-z0-9-]+)\.xml$#', $path, $m)) { return; }
    $board = $m[1];
    $all = hcp_json('pins');
    $known = array();
    foreach ((isset($all['pins']) ? $all['pins'] : array()) as $p) { $known[$p['board']] = $p['board_name']; }
    if (!isset($known[$board]) && $board !== 'all') { status_header(404); exit; }
    $pins = array_slice(hcp_pins_released($board === 'all' ? '' : $board), 0, 30);
    $site = hcp_site();
    nocache_headers();
    header('X-LiteSpeed-Cache-Control: no-cache');
    header('Content-Type: application/rss+xml; charset=UTF-8');
    header('X-Robots-Tag: noindex, follow');
    $name = $board === 'all' ? 'HomeCostPal pins' : 'HomeCostPal: ' . $known[$board];
    echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
    echo '<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom"><channel>';
    echo '<title>' . esc_html($name) . '</title><link>' . esc_url($site . '/') . '</link>';
    echo '<atom:link href="' . esc_url($site . $path) . '" rel="self" type="application/rss+xml"/>';
    echo '<description>Home project cost guides and free calculators by ZIP code.</description><language>en-us</language>';
    foreach ($pins as $p) {
        $ts = strtotime($p['time']);
        echo '<item>';
        echo '<title>' . esc_html($p['title']) . '</title>';
        echo '<link>' . esc_url($p['link']) . '</link>';
        echo '<guid isPermaLink="false">hcp-pin-' . esc_html($p['id']) . '</guid>';
        echo '<pubDate>' . gmdate('D, d M Y H:i:s', $ts) . ' +0000</pubDate>';
        echo '<description><![CDATA[<img src="' . esc_url($p['image']) . '" alt="' . esc_attr($p['title']) . '" width="1000" height="1500"/><p>' . esc_html($p['desc']) . '</p>]]></description>';
        echo '<enclosure url="' . esc_url($p['image']) . '" type="image/jpeg" length="0"/>';
        echo '<media:content url="' . esc_url($p['image']) . '" medium="image" type="image/jpeg" width="1000" height="1500"/>';
        echo '</item>';
    }
    echo '</channel></rss>';
    exit;
}, 1);

/* A pinnable image and a "Save to Pinterest" link at the end of every guide post. */
add_filter('the_content', function ($c) {
    if (!is_singular('post') || !in_the_loop() || !is_main_query()) { return $c; }
    $slug = get_post_field('post_name', get_the_ID());
    $d = hcp_json('pins');
    foreach ((isset($d['pins']) ? $d['pins'] : array()) as $p) {
        if ($p['slug'] !== $slug || substr($p['id'], -5) !== '-cost') { continue; }
        $page = get_permalink();
        $save = 'https://www.pinterest.com/pin/create/button/?url=' . rawurlencode($page) . '&media=' . rawurlencode($p['image']) . '&description=' . rawurlencode($p['title']);
        $c .= '<figure class="pinbox"><img src="' . esc_url($p['image']) . '" alt="' . esc_attr($p['title']) . '" width="1000" height="1500" loading="lazy" decoding="async" data-pin-description="' . esc_attr($p['title']) . '">'
            . '<figcaption>Planning this project? <a href="' . esc_url($save) . '" target="_blank" rel="noopener nofollow">Save this guide to Pinterest</a> so you can find it later.</figcaption></figure>';
        break;
    }
    return $c;
}, 20);
