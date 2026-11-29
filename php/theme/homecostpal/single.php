<?php if (!defined('ABSPATH')) { exit; }
get_header();
while (have_posts()) { the_post();
    $cats = get_the_category();
    $cat = $cats ? $cats[0] : null;
    $tool = get_post_meta(get_the_ID(), '_hcp_tool', true);
    $toolInfo = null;
    if ($tool && function_exists('hcp_tools')) { foreach (hcp_tools() as $t) { if ($t['id'] === $tool) { $toolInfo = $t; } } }
    echo '<article class="post-wrap">';
    echo hcp_crumbs(array(array('Guides', get_permalink(get_option('page_for_posts'))), $cat ? array($cat->name, get_category_link($cat)) : array('', ''), array(get_the_title(), '')));
    echo '<header class="post-head"><span class="eyebrow">Cost guide' . ($cat ? ' · ' . esc_html($cat->name) : '') . '</span><h1>' . esc_html(get_the_title()) . '</h1>';
    echo '<div class="byline"><span>By <a href="/about/">HomeCostPal Research</a></span><span>Updated <time datetime="' . esc_attr(get_the_modified_date('c')) . '">' . esc_html(get_the_modified_date('M j, Y')) . '</time></span><span>Sources listed below</span><span><a href="/editorial-policy/">Editorial policy</a></span></div></header>';
    echo '<div class="entry">';
    the_content();
    echo '</div>';
    if ($toolInfo) {
        echo '<aside class="toolcta"><div><b>' . esc_html($toolInfo['name']) . ' cost calculator</b><p class="hint">Typical ' . esc_html($toolInfo['typical']) . ' at U.S. average prices. Price it for your ZIP code.</p></div><a class="btn" href="/' . esc_attr($toolInfo['slug']) . '/">Open the calculator</a></aside>';
    }
    $rel = $cat ? get_posts(array('numberposts' => 3, 'category' => $cat->term_id, 'post__not_in' => array(get_the_ID()))) : array();
    if ($rel) { echo '<section><h2 class="h3">More ' . esc_html(strtolower($cat->name)) . ' guides</h2><div class="postlist">'; foreach ($rel as $p) { echo hcp_post_card($p); } echo '</div></section>'; }
    echo '</article>';
}
get_footer();
