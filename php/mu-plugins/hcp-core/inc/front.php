<?php
/** Front end: calculator script, config, call box shortcode, and trimming of unused WordPress assets. */
if (!defined('ABSPATH')) { exit; }

add_action('wp_enqueue_scripts', function () {
    $file = HCP_DIR . '/assets/hcp.js';
    $ver = file_exists($file) ? substr(md5_file($file), 0, 10) : HCP_VER;
    wp_enqueue_script('hcp-app', HCP_URL . '/assets/hcp.js', array(), $ver, array('in_footer' => true, 'strategy' => 'defer'));
    $zipver = file_exists(HCP_DIR . '/assets/zip.json') ? substr(md5_file(HCP_DIR . '/assets/zip.json'), 0, 10) : '1';
    $cfg = array('zipUrl' => HCP_URL . '/assets/zip.json?v=' . $zipver, 'phone' => hcp_phone(), 'phoneWater' => hcp_phone('water'));
    wp_add_inline_script('hcp-app', 'window.HCP_CFG=' . wp_json_encode($cfg) . ';', 'before');

    // Our pages are plain HTML, so the block library styles are only kept on blog posts.
    if (!is_singular('post')) {
        wp_dequeue_style('wp-block-library');
        wp_dequeue_style('wp-block-library-theme');
        wp_dequeue_style('global-styles');
        wp_dequeue_style('classic-theme-styles');
    }
}, 20);

/** [hcp_callbox tool="water"]: shows a click-to-call box only when a phone number is set. */
add_shortcode('hcp_callbox', function ($atts) {
    $a = shortcode_atts(array('tool' => ''), $atts);
    $p = hcp_phone($a['tool']);
    if ($p === '') { return ''; }
    $water = $a['tool'] === 'water';
    $head = $water ? 'Water damage? Get help now, 24/7' : 'Prefer to talk to a local pro?';
    $sub = $water ? 'Call to reach a local water damage restoration company. Open 24 hours a day, 7 days a week.' : 'Call to reach an independent local service provider. Open 24 hours a day, 7 days a week.';
    return '<aside class="callbox' . ($water ? ' urgent' : '') . '" aria-label="Call a local pro"><div><p class="cbh">' . esc_html($head) . '</p><p class="cbs">' . esc_html($sub) . '</p><p class="hint">Calls connect you with independent local service providers. <a href="/disclosure/">Disclosure</a></p></div><a class="btn call big" href="' . esc_attr(hcp_tel($p)) . '" data-call>' . hcp_icon('phone') . esc_html($p) . '</a></aside>';
});

add_filter('body_class', function ($c) { if (hcp_phone() !== '') { $c[] = 'has-phone'; } if (hcp_is_water_page()) { $c[] = 'water-page'; } return $c; });

// Keep shortcodes inside our Custom HTML blocks working.
add_filter('render_block_core/html', function ($html) { return do_shortcode($html); });
