<?php if (!defined('ABSPATH')) { exit; }
get_header();
$paged = max(1, (int) get_query_var('paged'));
echo hcp_crumbs(array(array('Guides', '')));
echo '<header class="phead"><h1>Home cost guides</h1><p class="lede">Plain-English guides to what home projects cost in the U.S., each linked to its calculator and backed by dated sources.</p></header>';
$cats = get_categories(array('hide_empty' => true));
if ($cats && $paged === 1) { echo '<nav class="toc" aria-label="Topics"><b>Topics</b>'; foreach ($cats as $c) { echo '<a href="' . esc_url(get_category_link($c)) . '">' . esc_html($c->name) . '</a>'; } echo '</nav>'; }
if (have_posts()) {
    echo '<div class="postlist">';
    while (have_posts()) { the_post(); echo hcp_post_card(get_post()); }
    echo '</div><nav class="pager" aria-label="Pages">' . paginate_links(array('type' => 'plain')) . '</nav>';
} else { echo '<p>New guides are on the way. Meanwhile, try our <a href="/calculators/">calculators</a>.</p>'; }
get_footer();
