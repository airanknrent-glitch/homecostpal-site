<?php
/** Settings > HomeCostPal: phone numbers for the click-to-call buttons, and a manual content re-sync. */
if (!defined('ABSPATH')) { exit; }

add_action('admin_init', function () {
    register_setting('hcp_settings', 'hcp_phone', array('type' => 'string', 'sanitize_callback' => 'hcp_clean_phone', 'default' => ''));
    register_setting('hcp_settings', 'hcp_phone_water', array('type' => 'string', 'sanitize_callback' => 'hcp_clean_phone', 'default' => ''));
    register_setting('hcp_settings', 'hcp_adsense_client', array('type' => 'string', 'sanitize_callback' => 'hcp_clean_adsense', 'default' => ''));
    if (isset($_POST['hcp_resync']) && check_admin_referer('hcp_resync') && current_user_can('manage_options')) {
        delete_option('hcp_content_ver');
        hcp_maybe_sync();
        add_settings_error('hcp_settings', 'hcp_resync', 'Content re-synced.', 'updated');
    }
});

function hcp_clean_phone($v) { return trim(preg_replace('/[^\d+\-\(\) .]/', '', (string) $v)); }

add_action('admin_menu', function () {
    add_options_page('HomeCostPal', 'HomeCostPal', 'manage_options', 'hcp-settings', 'hcp_settings_page');
});

function hcp_settings_page() {
    if (!current_user_can('manage_options')) { return; }
    echo '<div class="wrap"><h1>HomeCostPal</h1>';
    settings_errors('hcp_settings');
    echo '<form method="post" action="options.php">';
    settings_fields('hcp_settings');
    echo '<table class="form-table"><tr><th scope="row"><label for="hcp_phone">Main call number</label></th><td><input name="hcp_phone" id="hcp_phone" type="text" class="regular-text" value="' . esc_attr(get_option('hcp_phone', '')) . '" placeholder="(800) 555-0100"><p class="description">Shown as a click-to-call button on every calculator. Leave empty to hide all call buttons.</p></td></tr>';
    echo '<tr><th scope="row"><label for="hcp_phone_water">Water damage call number</label></th><td><input name="hcp_phone_water" id="hcp_phone_water" type="text" class="regular-text" value="' . esc_attr(get_option('hcp_phone_water', '')) . '"><p class="description">Optional. Used on water damage pages instead of the main number.</p></td></tr>';
    echo '<tr><th scope="row"><label for="hcp_adsense_client">AdSense publisher ID</label></th><td><input name="hcp_adsense_client" id="hcp_adsense_client" type="text" class="regular-text" value="' . esc_attr(get_option('hcp_adsense_client', '')) . '" placeholder="ca-pub-1234567890123456"><p class="description">From AdSense &gt; Account &gt; Account information. Saving it adds the AdSense site code and /ads.txt. Ads never load on water damage pages, My Estimates, search or 404 pages. Leave empty to turn AdSense off.</p></td></tr></table>';
    submit_button('Save settings');
    echo '</form><hr><form method="post">';
    wp_nonce_field('hcp_resync');
    echo '<p>Content version: <code>' . esc_html(get_option('hcp_content_ver', 'none')) . '</code></p><input type="hidden" name="hcp_resync" value="1">';
    submit_button('Re-sync pages from bundle', 'secondary');
    echo '</form></div>';
}
