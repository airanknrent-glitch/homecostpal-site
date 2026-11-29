<?php if (!defined('ABSPATH')) { exit; }
get_header();
while (have_posts()) { the_post();
    if (get_post_meta(get_the_ID(), '_hcp_full', true)) {
        the_content(); // our pages carry their own breadcrumb and H1
    } else {
        echo hcp_crumbs(array(array(get_the_title(), '')));
        echo '<header class="phead"><h1>' . esc_html(get_the_title()) . '</h1></header><div class="card prose entry">';
        the_content();
        echo '</div>';
    }
}
get_footer();
