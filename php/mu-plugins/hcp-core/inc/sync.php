<?php
/**
 * Content sync: creates or updates pages and posts from content/content.json whenever its version changes.
 * A page or post can be protected from sync by adding the custom field hcp_lock = 1.
 */
if (!defined('ABSPATH')) { exit; }

add_action('init', 'hcp_maybe_sync', 20);

function hcp_maybe_sync() {
    $data = hcp_json('content');
    if (empty($data['version']) || empty($data['items'])) { return; }
    if (get_option('hcp_content_ver') === $data['version']) { return; }
    // simple lock so two requests do not sync at the same time
    $lock = get_option('hcp_sync_lock');
    if ($lock && (time() - (int) $lock) < 120) { return; }
    update_option('hcp_sync_lock', time(), false);
    if (!defined('HCP_SYNCING')) { define('HCP_SYNCING', true); }
    hcp_sync($data);
    update_option('hcp_content_ver', $data['version'], false);
    delete_option('hcp_sync_lock');
    do_action('hcp_after_sync');
}

function hcp_find_item_post($item) {
    $q = get_posts(array('post_type' => $item['type'], 'post_status' => 'any', 'meta_key' => '_hcp_key', 'meta_value' => $item['key'], 'numberposts' => 1, 'fields' => 'ids'));
    if ($q) { return (int) $q[0]; }
    // adopt an existing page or post with the same slug (for example the default privacy policy draft)
    $existing = get_page_by_path($item['slug'], OBJECT, $item['type']);
    return $existing ? (int) $existing->ID : 0;
}

function hcp_sync($data) {
    if (function_exists('kses_remove_filters')) { kses_remove_filters(); }
    $ids = array();
    foreach ($data['items'] as $item) {
        $id = hcp_find_item_post($item);
        if ($id && get_post_meta($id, 'hcp_lock', true)) { $ids[$item['key']] = $id; continue; }
        // Skip items whose content did not change since the last sync (build.js gives each item a hash), so their
        // "Updated" date, sitemap lastmod and schema dateModified stay put. A post whose stored date differs from
        // content.json (it was held back as future-dated) is still updated once.
        $hash = isset($item['hash']) ? (string) $item['hash'] : '';
        $old_hash = $id ? (string) get_post_meta($id, '_hcp_hash', true) : '';
        if ($id && $hash !== '' && $old_hash === $hash && get_post_status($id) === 'publish'
            && !($item['type'] === 'post' && !empty($item['date']) && get_post_field('post_date', $id) !== $item['date'])) {
            $ids[$item['key']] = $id; continue;
        }
        $content = $item['content'] === '' ? '' : "<!-- wp:html -->\n" . $item['content'] . "\n<!-- /wp:html -->";
        // First sync with hashes: if the visible text is the same as what is stored, the page did not really change,
        // so its modified date is set back to its last real revision (item 'modified') instead of today.
        $restore = $id && $hash !== '' && $old_hash === ''
            && get_post_field('post_content', $id) === $content
            && get_post_field('post_title', $id) === $item['title']
            && get_post_field('post_excerpt', $id) === (isset($item['excerpt']) ? $item['excerpt'] : '');
        $post = array(
            'post_type' => $item['type'],
            'post_status' => 'publish',
            'post_title' => $item['title'],
            'post_name' => $item['slug'],
            'post_content' => $content,
            'post_excerpt' => isset($item['excerpt']) ? $item['excerpt'] : '',
            'comment_status' => 'closed',
            'ping_status' => 'closed',
        );
        // Post dates come from content.json, on create and on every update, so a sync never resets them to "now".
        // A date still in the future (site timezone) is left out, so the post publishes now instead of being held as scheduled.
        if ($item['type'] === 'post' && !empty($item['date'])) {
            $gmt = get_gmt_from_date($item['date']);
            if (strtotime($gmt . ' UTC') <= time()) { $post['post_date'] = $item['date']; $post['post_date_gmt'] = $gmt; }
        } elseif ($id) {
            // pages (and posts without a date) keep the date they already have
            $post['post_date'] = get_post_field('post_date', $id);
            $post['post_date_gmt'] = get_post_field('post_date_gmt', $id);
        }
        if ($id) { $post['ID'] = $id; }
        $id = wp_insert_post(wp_slash($post), true);
        if (is_wp_error($id)) { continue; }
        if ($restore && !empty($item['modified'])) { hcp_set_modified($id, $item['modified']); }
        if ($hash !== '') { update_post_meta($id, '_hcp_hash', $hash); }
        update_post_meta($id, '_hcp_key', $item['key']);
        update_post_meta($id, '_hcp_title', wp_slash($item['seo']['title']));
        update_post_meta($id, '_hcp_desc', wp_slash($item['seo']['desc']));
        update_post_meta($id, '_hcp_robots', isset($item['robots']) ? $item['robots'] : '');
        update_post_meta($id, '_hcp_schema', wp_slash(wp_json_encode($item['schema'])));
        update_post_meta($id, '_hcp_full', !empty($item['full']) ? 1 : 0);
        update_post_meta($id, '_hcp_tool', isset($item['tool']) ? $item['tool'] : '');
        if ($item['type'] === 'post' && !empty($item['cat'])) {
            $term = term_exists($item['cat'], 'category');
            if (!$term) { $term = wp_insert_term($item['cat'], 'category'); }
            if (!is_wp_error($term)) { wp_set_post_categories($id, array((int) $term['term_id'])); }
        }
        $ids[$item['key']] = $id;
    }
    if (function_exists('kses_init_filters')) { kses_init_filters(); }

    // site settings
    if (!empty($ids['home'])) { update_option('show_on_front', 'page'); update_option('page_on_front', $ids['home']); }
    if (!empty($ids['guides'])) { update_option('page_for_posts', $ids['guides']); }
    if (!empty($ids['privacy-policy'])) { update_option('wp_page_for_privacy_policy', $ids['privacy-policy']); }
    update_option('blogname', 'HomeCostPal');
    update_option('blogdescription', 'Home project cost calculators by ZIP code');
    update_option('default_comment_status', 'closed');
    update_option('default_ping_status', 'closed');
    update_option('timezone_string', 'America/New_York');
    update_option('blog_public', 1);
    update_option('posts_per_page', 12);
    if (get_option('permalink_structure') !== '/%postname%/') {
        update_option('permalink_structure', '/%postname%/');
    }
    flush_rewrite_rules(false);

    // remove WordPress sample content that would look unfinished
    foreach (array(array('hello-world', 'post'), array('sample-page', 'page')) as $d) {
        $p = get_page_by_path($d[0], OBJECT, $d[1]);
        if ($p && !get_post_meta($p->ID, '_hcp_key', true)) { wp_delete_post($p->ID, true); }
    }
    clean_term_cache(array(), 'category');
    $uncat = get_term_by('slug', 'uncategorized', 'category');
    if ($uncat && (int) $uncat->count === 0) {
        wp_update_term($uncat->term_id, 'category', array('name' => 'General', 'slug' => 'general'));
    }
}

/* Set a post's modified date to a YYYY-MM-DD day (site time, 00:00), never before its publish date and never in the future. */
function hcp_set_modified($id, $day) {
    global $wpdb;
    $m = substr((string) $day, 0, 10) . ' 00:00:00';
    $pub = get_post_field('post_date', $id);
    if ($pub && strcmp($m, $pub) < 0) { $m = $pub; }
    $now = current_time('mysql');
    if (strcmp($m, $now) > 0) { $m = $now; }
    $wpdb->update($wpdb->posts, array('post_modified' => $m, 'post_modified_gmt' => get_gmt_from_date($m)), array('ID' => $id));
    clean_post_cache($id);
}
