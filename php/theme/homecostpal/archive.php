<?php if (!defined('ABSPATH')) { exit; }
get_header();
$title = is_category() ? single_cat_title('', false) . ' cost guides' : get_the_archive_title();
echo hcp_crumbs(array(array('Guides', get_permalink(get_option('page_for_posts'))), array(is_category() ? single_cat_title('', false) : $title, '')));
echo '<header class="phead"><h1>' . esc_html($title) . '</h1>' . (term_description() ? '<div class="lede">' . wp_kses_post(term_description()) . '</div>' : '') . '</header>';
if (have_posts()) {
    echo '<div class="postlist">';
    while (have_posts()) { the_post(); echo hcp_post_card(get_post()); }
    echo '</div><nav class="pager" aria-label="Pages">' . paginate_links(array('type' => 'plain')) . '</nav>';
} else { echo '<p>No guides here yet. Try our <a href="/calculators/">calculators</a>.</p>'; }
get_footer();
