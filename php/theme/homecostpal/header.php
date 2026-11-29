<?php if (!defined('ABSPATH')) { exit; }
$tools = function_exists('hcp_tools') ? hcp_tools() : array();
$cats = array('Remodel' => 'Remodel', 'Exterior' => 'Roof', 'Outdoor' => 'Yard', 'Plumbing' => 'Plumbing', 'Restoration' => 'Restoration');
$chev = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';
$pin = '<svg class="ic sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
$ico = function ($k) { return function_exists('hcp_icon') ? hcp_icon($k) : ''; };
$isTool = is_page() && get_post_meta(get_queried_object_id(), '_hcp_tool', true);
$isCalcHub = is_page('calculators');
$isGuide = is_home() || is_singular('post') || is_category();
$wphone = function_exists('hcp_phone') ? hcp_phone('water') : '';
$isWater = function_exists('hcp_is_water_page') && hcp_is_water_page();
$cur = is_front_page() ? 'home' : (is_page() ? get_post_field('post_name', get_queried_object_id()) : '');
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width,initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main">Skip to content</a>
<header class="top">
<div class="strip<?php echo $isWater ? ' urgent' : ''; ?>"><div class="in"><span class="stag"><?php echo $ico('check'); ?>Free home cost estimates, priced for your ZIP code</span><?php if ($wphone) { ?><a class="stripcall" href="<?php echo esc_attr(hcp_tel($wphone)); ?>" data-call><?php echo $ico('phone'); ?><span>Water damage? 24/7 help:</span> <b><?php echo esc_html($wphone); ?></b></a><?php } ?><span class="r"><a href="/methodology/">Sources on every price</a><a href="/about/">About</a><a href="/contact/">Contact</a></span></div></div>
<div class="bar"><div class="in">
<a class="brand" href="<?php echo esc_url(home_url('/')); ?>" aria-label="HomeCostPal home"><svg class="logo-mark" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#1f6f5c"/><path d="M12 30 32 13l20 17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="18" y="30" width="28" height="22" rx="3" fill="#fff"/><g fill="#1f6f5c"><rect x="22" y="34" width="20" height="5" rx="1.5"/><circle cx="24.5" cy="44" r="2"/><circle cx="32" cy="44" r="2"/><circle cx="39.5" cy="44" r="2"/><circle cx="24.5" cy="49" r="1.6" opacity=".55"/><circle cx="32" cy="49" r="1.6" opacity=".55"/><circle cx="39.5" cy="49" r="1.6" opacity=".55"/></g></svg>
<span><b>Home<span class="wm">Cost</span>Pal</b><small>Home cost calculators</small></span></a>
<nav class="nav" aria-label="Main">
<a href="/" data-nav="home"<?php echo $cur === 'home' ? ' class="on" aria-current="page"' : ''; ?>>Home</a>
<button class="ddbtn<?php echo ($isTool || $isCalcHub) ? ' on' : ''; ?>" type="button" data-mega="mega-calc" aria-expanded="false" aria-controls="mega-calc"><span class="lg">Calculators</span><span class="sm">Tools</span> <?php echo $chev; ?></button>
<button class="ddbtn<?php echo $isGuide ? ' on' : ''; ?>" type="button" data-mega="mega-guides" aria-expanded="false" aria-controls="mega-guides">Guides <?php echo $chev; ?></button>
<a href="/my-estimates/" data-nav="my-estimates"<?php echo $cur === 'my-estimates' ? ' class="on" aria-current="page"' : ''; ?>><span class="lg">My estimates</span><span class="sm">Saved</span> <span class="count" data-count hidden>0</span></a>
<a href="/methodology/" data-nav="methodology"<?php echo $cur === 'methodology' ? ' class="on" aria-current="page"' : ''; ?>><span class="lg">How we estimate</span><span class="sm">Method</span></a>
</nav>
<button class="zippill" type="button" data-mega="zippop" aria-expanded="false" aria-controls="zippop"><?php echo $pin; ?><span id="zippill-t">Set your ZIP</span></button>
</div></div>
<div class="mega" id="mega-calc" role="region" aria-label="All calculators"><div class="in"><div class="mgrid">
<?php foreach ($cats as $c => $cn) {
    $in = array_filter($tools, function ($t) use ($c) { return $t['cat'] === $c; });
    if (!$in) { continue; }
    echo '<div class="mcol"><p class="mh">' . esc_html($cn) . '</p>';
    foreach ($in as $t) { echo '<a class="mlink" href="/' . esc_attr($t['slug']) . '/">' . $t['icon'] . '<span><b>' . esc_html($t['name']) . '</b><small>' . esc_html($t['typical']) . '</small></span></a>'; }
    echo '</div>';
} ?>
</div><div class="mfoot"><a href="/calculators/">See all calculators →</a><span>Free, no sign-up. Prices for 33,642 U.S. ZIP codes.</span></div></div></div>
<div class="mega" id="mega-guides" role="region" aria-label="Guides"><div class="in"><div class="ggrid">
<div class="mcol"><p class="mh">Latest guides</p>
<?php foreach (get_posts(array('numberposts' => 4, 'post_status' => 'publish')) as $p) {
    echo '<a class="mlink" href="' . esc_url(get_permalink($p)) . '">' . $ico('guide') . '<span><b>' . esc_html(get_the_title($p)) . '</b><small>' . esc_html(hcp_post_cat($p->ID)) . '</small></span></a>';
} ?>
</div>
<div class="mcol"><p class="mh">Topics</p>
<?php foreach (get_categories(array('hide_empty' => true)) as $c) {
    echo '<a class="mlink" href="' . esc_url(get_category_link($c)) . '">' . $ico('guide') . '<span><b>' . esc_html($c->name) . ' cost guides</b><small>' . (int) $c->count . ' guide' . ($c->count == 1 ? '' : 's') . '</small></span></a>';
} ?>
</div></div><div class="mfoot"><a href="/guides/">See all guides →</a><span>Every guide links to its calculator.</span></div></div></div>
<div class="zippop" id="zippop"><div class="in"><label for="zip-top">Your ZIP code</label><input id="zip-top" class="zipin" inputmode="numeric" maxlength="5" placeholder="e.g. 75093" autocomplete="postal-code"><button class="btn" type="button" data-zipset="zip-top">Use this ZIP</button><span class="hint zipmsg-top">We use it to price labor and materials on every calculator. It stays in your browser.</span></div></div>
</header>
<div id="minibar" class="minibar" hidden aria-live="polite"></div>
<div id="toast" class="toast" hidden role="status"></div>
<div class="wrap"><main id="main" class="hcp-page">
<?php if ($isWater && $wphone) { ?><aside class="callhero" aria-label="24/7 water damage help"><div class="chx"><p class="chh">Water damage emergency? Get help now, 24/7</p><p class="chs">Call to reach a local water damage restoration company for water extraction, drying and repairs. Open 24 hours a day, 7 days a week.</p></div><a class="btn callnow" href="<?php echo esc_attr(hcp_tel($wphone)); ?>" data-call><?php echo $ico('phone'); ?><?php echo esc_html($wphone); ?></a><p class="chn">Calls connect you with independent local service providers. <a href="/disclosure/">Disclosure</a></p></aside><?php } ?>
