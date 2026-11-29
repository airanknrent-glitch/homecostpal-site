<?php if (!defined('ABSPATH')) { exit; }
get_header();
echo hcp_crumbs(array(array('Search', '')));
echo '<header class="phead"><h1>Search results for “' . esc_html(get_search_query()) . '”</h1></header>';
echo '<form class="searchform" role="search" method="get" action="' . esc_url(home_url('/')) . '"><label class="sr" for="s">Search</label><input id="s" type="search" name="s" value="' . esc_attr(get_search_query()) . '"><button class="btn" type="submit">Search</button></form>';
if (have_posts()) { echo '<div class="postlist">'; while (have_posts()) { the_post(); echo hcp_post_card(get_post()); } echo '</div>'; }
else { echo '<p>Nothing found. Try one of our <a href="/calculators/">calculators</a>.</p>'; }
get_footer();
