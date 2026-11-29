<?php if (!defined('ABSPATH')) { exit; }
get_header();
echo '<section class="notfound"><h1>Page not found</h1><p class="lede">This page does not exist or has moved. Pick a calculator below or go to the <a href="/">home page</a>.</p><div class="grid">';
if (function_exists('hcp_tools')) { foreach (hcp_tools() as $t) { echo '<a class="tcard" href="/' . esc_attr($t['slug']) . '/">' . $t['icon'] . '<span class="tb"><span class="tname">' . esc_html($t['name']) . '</span><span class="from">Typical ' . esc_html($t['typical']) . '</span></span></a>'; } }
echo '</div></section>';
get_footer();
