<?php
/**
 * SEO and GEO layer: title tags, meta descriptions, robots, canonical, Open Graph, JSON-LD,
 * XML sitemap tidy-up, robots.txt and llms.txt. One place, no duplicate tags.
 */
if (!defined('ABSPATH')) { exit; }

function hcp_site() { return untrailingslashit(home_url()); }

function hcp_meta_title() {
    static $busy = false; // wp_get_document_title() below runs the pre_get_document_title filter, which calls this again
    if ($busy) { return ''; }
    if (is_singular()) {
        $t = get_post_meta(get_queried_object_id(), '_hcp_title', true);
        if ($t) { return $t; }
        return single_post_title('', false) . ' | HomeCostPal';
    }
    if (is_home()) {
        $id = (int) get_option('page_for_posts');
        $t = $id ? get_post_meta($id, '_hcp_title', true) : '';
        $paged = get_query_var('paged');
        if ($paged > 1) { return 'Home Cost Guides, Page ' . (int) $paged . ' | HomeCostPal'; }
        return $t ? $t : 'Home Cost Guides | HomeCostPal';
    }
    if (is_category()) { return single_cat_title('', false) . ' Cost Guides | HomeCostPal'; }
    if (is_search()) { return 'Search results | HomeCostPal'; }
    if (is_404()) { return 'Page not found | HomeCostPal'; }
    $busy = true;
    $t = wp_get_document_title();
    $busy = false;
    return $t;
}
/* Comments are off site-wide, so do not advertise a comments feed. */
add_filter('feed_links_show_comments_feed', '__return_false');

function hcp_meta_desc() {
    if (is_singular()) {
        $id = get_queried_object_id();
        $d = get_post_meta($id, '_hcp_desc', true);
        if ($d) { return $d; }
        $ex = get_the_excerpt($id);
        return $ex ? wp_trim_words(wp_strip_all_tags($ex), 28, '') : '';
    }
    if (is_home()) { $id = (int) get_option('page_for_posts'); return $id ? (string) get_post_meta($id, '_hcp_desc', true) : ''; }
    if (is_category()) {
        $d = term_description();
        return $d ? wp_strip_all_tags($d) : 'Plain-English ' . single_cat_title('', false) . ' cost guides from HomeCostPal: U.S. prices, line items and dated sources, each linked to a free cost calculator by ZIP code.';
    }
    return '';
}

function hcp_canonical() {
    if (is_singular()) { return wp_get_canonical_url(); }
    if (is_home()) { $id = (int) get_option('page_for_posts'); $u = $id ? get_permalink($id) : home_url('/'); $p = (int) get_query_var('paged'); return $p > 1 ? trailingslashit($u) . 'page/' . $p . '/' : $u; }
    if (is_category()) { $u = get_category_link(get_queried_object_id()); $p = (int) get_query_var('paged'); return $p > 1 ? trailingslashit($u) . 'page/' . $p . '/' : $u; }
    return '';
}

add_filter('pre_get_document_title', function ($t) { $x = hcp_meta_title(); return $x ? $x : $t; }, 99);

// Core prints its own canonical for singular views; we print one everywhere instead.
remove_action('wp_head', 'rel_canonical');
remove_action('wp_head', 'wp_generator');
remove_action('wp_head', 'rsd_link');
remove_action('wp_head', 'wlwmanifest_link');
remove_action('wp_head', 'wp_shortlink_wp_head');
remove_action('wp_head', 'feed_links_extra', 3);
remove_action('wp_head', 'print_emoji_detection_script', 7);
remove_action('wp_print_styles', 'print_emoji_styles');
remove_action('wp_head', 'wp_oembed_add_discovery_links');
add_filter('xmlrpc_enabled', '__return_false');

/* One robots meta tag, through WordPress core's wp_robots API. */
add_filter('wp_robots', function ($r) {
    $no = (is_search() || is_404());
    if (is_singular() && get_post_meta(get_queried_object_id(), '_hcp_robots', true) === 'noindex,follow') { $no = true; }
    if ($no) { return array('noindex' => true, 'follow' => true); }
    $r['index'] = true; $r['follow'] = true; $r['max-image-preview'] = 'large'; $r['max-snippet'] = '-1'; $r['max-video-preview'] = '-1';
    return $r;
}, 99);

add_action('wp_head', 'hcp_head_meta', 1);
function hcp_head_meta() {
    $title = hcp_meta_title();
    $desc = hcp_meta_desc();
    $canon = hcp_canonical();
    if ($desc) { echo '<meta name="description" content="' . esc_attr($desc) . "\">\n"; }
    if ($canon) { echo '<link rel="canonical" href="' . esc_url($canon) . "\">\n"; }
    $type = is_singular('post') ? 'article' : 'website';
    $img = get_stylesheet_directory_uri() . '/assets/og.png';
    echo '<meta property="og:type" content="' . $type . "\">\n";
    echo '<meta property="og:site_name" content="HomeCostPal">' . "\n";
    echo '<meta property="og:title" content="' . esc_attr($title) . "\">\n";
    if ($desc) { echo '<meta property="og:description" content="' . esc_attr($desc) . "\">\n"; }
    if ($canon) { echo '<meta property="og:url" content="' . esc_url($canon) . "\">\n"; }
    echo '<meta property="og:image" content="' . esc_url($img) . "\">\n";
    echo '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' . "\n";
    echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
    if (is_singular('post')) {
        echo '<meta property="article:published_time" content="' . esc_attr(get_the_date('c', get_queried_object_id())) . "\">\n";
        echo '<meta property="article:modified_time" content="' . esc_attr(get_the_modified_date('c', get_queried_object_id())) . "\">\n";
    }
    hcp_print_schema();
}

function hcp_print_schema() {
    $site = hcp_site();
    $graph = array();
    if (is_singular()) {
        $raw = get_post_meta(get_queried_object_id(), '_hcp_schema', true);
        $arr = $raw ? json_decode($raw, true) : null;
        if (is_array($arr)) { $graph = $arr; }
        // dateModified follows the post's modified date, the same date as the visible "Updated" line and
        // article:modified_time (the sync only changes it when the page content really changed).
        $mod = get_the_modified_date('Y-m-d', get_queried_object_id());
        if ($mod) {
            foreach ($graph as $k => $node) {
                if (is_array($node) && isset($node['dateModified'])) { $graph[$k]['dateModified'] = $mod; }
            }
        }
    }
    $types = wp_list_pluck($graph, '@type');
    if (!in_array('Organization', $types, true)) {
        $graph[] = array('@type' => 'Organization', '@id' => '{{SITE}}/#org', 'name' => 'HomeCostPal', 'url' => '{{SITE}}/', 'sameAs' => array('https://www.pinterest.com/homecostpal/', 'https://bsky.app/profile/homecostpal.com', 'https://www.youtube.com/@homecostpal', 'https://gravatar.com/homecostpal', 'https://www.crunchbase.com/organization/homecostpal', 'https://medium.com/homecostpal'), 'logo' => array('@type' => 'ImageObject', 'url' => get_stylesheet_directory_uri() . '/assets/logo-512.png', 'width' => 512, 'height' => 512));
    }
    if (!in_array('WebSite', $types, true)) {
        $graph[] = array('@type' => 'WebSite', '@id' => '{{SITE}}/#website', 'url' => '{{SITE}}/', 'name' => 'HomeCostPal', 'publisher' => array('@id' => '{{SITE}}/#org'));
    }
    if (is_home() || is_category()) {
        $graph[] = array('@type' => 'CollectionPage', 'url' => hcp_canonical(), 'name' => hcp_meta_title(), 'isPartOf' => array('@id' => '{{SITE}}/#website'));
    }
    $json = wp_json_encode(array('@context' => 'https://schema.org', '@graph' => $graph), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    $json = str_replace('{{SITE}}', $site, $json);
    echo '<script type="application/ld+json">' . str_replace('</', '<\/', $json) . "</script>\n";
}

/* ---------- XML sitemap (WordPress core /wp-sitemap.xml) ---------- */
add_filter('wp_sitemaps_add_provider', function ($provider, $name) { return $name === 'users' ? false : $provider; }, 10, 2);
add_filter('wp_sitemaps_taxonomies', function ($t) { unset($t['post_tag'], $t['post_format']); return $t; });
add_filter('wp_sitemaps_posts_query_args', function ($args, $post_type) {
    $exclude = get_posts(array('post_type' => 'any', 'meta_key' => '_hcp_robots', 'meta_value' => 'noindex,follow', 'fields' => 'ids', 'numberposts' => 50));
    if ($exclude) { $args['post__not_in'] = isset($args['post__not_in']) ? array_merge($args['post__not_in'], $exclude) : $exclude; }
    return $args;
}, 10, 2);

/* ---------- Author archives and ?author= enumeration ---------- */
add_action('template_redirect', function () {
    if (is_author() || (isset($_GET['author']) && !is_admin())) { wp_safe_redirect(home_url('/'), 301); exit; }
    if (is_attachment()) { $p = wp_get_post_parent_id(get_queried_object_id()); wp_safe_redirect($p ? get_permalink($p) : home_url('/'), 301); exit; }
}, 1);

/* ---------- robots.txt (served by WordPress when no physical file exists) ---------- */
add_filter('robots_txt', function ($out, $public) {
    if (!$public) { return "User-agent: *\nDisallow: /\n"; }
    $site = hcp_site();
    $bots = array('Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Google-Extended', 'Applebot', 'Applebot-Extended');
    $r = "# HomeCostPal robots.txt\n# Search engines and AI answer engines are welcome.\n\n";
    foreach ($bots as $b) { $r .= "User-agent: $b\nAllow: /\nDisallow: /wp-admin/\nAllow: /wp-admin/admin-ajax.php\n\n"; }
    $r .= "User-agent: *\nAllow: /\nDisallow: /wp-admin/\nAllow: /wp-admin/admin-ajax.php\nDisallow: /?s=\nDisallow: /search/\n\n";
    $r .= "Sitemap: $site/wp-sitemap.xml\n# LLM summary: $site/llms.txt\n";
    return $r;
}, 99, 2);

/* ---------- llms.txt ----------
 * The Hostinger Tools plugin writes a static /llms.txt into the web root, which the server serves before WordPress runs,
 * so the dynamic route below never fired. We keep the route (for when no file exists) and also write our own text into
 * that file: when the file does not start with our header, or at most every 6 hours when its content is out of date. */
define('HCP_LLMS_HEAD', '# HomeCostPal: home project cost calculators by ZIP code');
function hcp_llms_body() {
    $site = hcp_site();
    $o = HCP_LLMS_HEAD . "\n\n";
    $o .= "> HomeCostPal is an independent website with free cost calculators for U.S. homeowners. Each calculator builds a line-by-line estimate from published price ranges and adjusts labor and materials for the user's ZIP code with U.S. Bureau of Labor Statistics wages (May 2025) and U.S. Bureau of Economic Analysis price levels (2024). Every price shows its source and date. Estimates are ranges, not quotes.\n\n";
    $o .= "## What makes HomeCostPal different\n- Line-item estimates instead of one national average\n- Local labor and material prices for 33,642 U.S. ZIP codes\n- A named, dated source next to every price\n- Free, no sign-up, no form required to see an estimate\n\n";
    $o .= "## Calculators\n";
    foreach (hcp_tools() as $t) { $o .= '- [' . $t['name'] . ' cost calculator](' . $site . '/' . $t['slug'] . '/): ' . $t['blurb'] . ' Typical ' . $t['typical'] . " at U.S. average prices.\n"; }
    $o .= '- [All calculators](' . $site . "/calculators/)\n";
    $o .= "\n## Guides\n";
    foreach (get_posts(array('numberposts' => 100, 'post_status' => 'publish')) as $p) {
        $d = (string) get_post_meta($p->ID, '_hcp_desc', true);
        $o .= '- [' . html_entity_decode(get_the_title($p), ENT_QUOTES, 'UTF-8') . '](' . get_permalink($p) . ')' . ($d ? ': ' . $d : '') . "\n";
    }
    $o .= "\n## Help and tools\n- [Roof pitch calculator](" . $site . "/roof-pitch-calculator/): turns rise and run or degrees into x/12 pitch, slope percent, roof area multiplier and rafter length, with the 2021 IRC minimum pitch by roofing material\n- [24/7 water damage help](" . $site . "/water-damage-restoration/): what water damage restoration involves, first steps, and a 24/7 number that connects to independent local providers\n- [Home Project Cost Index 2026](" . $site . "/home-cost-index/): data study pricing 8 home projects in 430 U.S. areas from BLS wages and BEA price levels, with a free CSV\n- [Embed a calculator on your site](" . $site . "/embed-calculators/)\n";
    $o .= "\n## About and methodology\n- [How we estimate](" . $site . "/methodology/)\n- [Editorial policy](" . $site . "/editorial-policy/)\n- [About](" . $site . "/about/)\n- [Disclosure](" . $site . "/disclosure/)\n- [Disclaimer](" . $site . "/disclaimer/)\n- [Privacy policy](" . $site . "/privacy-policy/)\n- [Terms of use](" . $site . "/terms/)\n- [Contact](" . $site . "/contact/)\n";
    return $o;
}
add_action('init', function () {
    $path = isset($_SERVER['REQUEST_URI']) ? strtok($_SERVER['REQUEST_URI'], '?') : '';
    if ($path !== '/llms.txt') { return; }
    header('Content-Type: text/plain; charset=utf-8');
    header('X-Robots-Tag: noindex');
    echo hcp_llms_body();
    exit;
}, 1);
// After a content sync, skip the 6-hour wait so new guides are in llms.txt right away (rewritten at the end of the same request).
add_action('hcp_after_sync', function () { delete_transient('hcp_llms_checked'); });
add_action('shutdown', function () {
    if (wp_doing_ajax() || (defined('REST_REQUEST') && REST_REQUEST) || is_admin()) { return; }
    $f = ABSPATH . 'llms.txt';
    if (file_exists($f) && !is_writable($f)) { return; }
    if (!file_exists($f) && !is_writable(ABSPATH)) { return; }
    $head = '';
    if (file_exists($f)) { $h = @fopen($f, 'r'); if ($h) { $head = (string) fread($h, strlen(HCP_LLMS_HEAD)); fclose($h); } }
    $ours = ($head === HCP_LLMS_HEAD);
    if ($ours && get_transient('hcp_llms_checked')) { return; }
    set_transient('hcp_llms_checked', 1, 6 * HOUR_IN_SECONDS);
    $body = hcp_llms_body();
    if (!$ours || (string) @file_get_contents($f) !== $body) { @file_put_contents($f, $body, LOCK_EX); }
});
