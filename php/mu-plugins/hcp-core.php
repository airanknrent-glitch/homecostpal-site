<?php
/**
 * Plugin Name: HomeCostPal Core
 * Description: Calculators, content sync, SEO meta, JSON-LD, robots.txt, llms.txt and call box for HomeCostPal.
 * Version: 1.0.0
 * Author: HomeCostPal
 */
if (!defined('ABSPATH')) { exit; }

define('HCP_DIR', __DIR__ . '/hcp-core');
define('HCP_URL', content_url('mu-plugins/hcp-core'));
define('HCP_VER', '1.0.0');

require_once HCP_DIR . '/inc/helpers.php';
require_once HCP_DIR . '/inc/sync.php';
require_once HCP_DIR . '/inc/seo.php';
require_once HCP_DIR . '/inc/front.php';
require_once HCP_DIR . '/inc/settings.php';
require_once HCP_DIR . '/inc/indexnow.php';
require_once HCP_DIR . '/inc/pins.php';
require_once HCP_DIR . '/inc/embed.php';
require_once HCP_DIR . '/inc/ads.php';
