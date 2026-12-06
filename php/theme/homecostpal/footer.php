<?php if (!defined('ABSPATH')) { exit; }
$tools = function_exists('hcp_tools') ? hcp_tools() : array();
$half = (int) ceil(count($tools) / 2);
?>
</main></div>
<footer class="site-footer"><div class="footin">
<div><p class="fb flogo"><svg class="logo-mark" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#1f6f5c"/><path d="M12 30 32 13l20 17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="18" y="30" width="28" height="22" rx="3" fill="#fff"/><g fill="#1f6f5c"><rect x="22" y="34" width="20" height="5" rx="1.5"/><circle cx="24.5" cy="44" r="2"/><circle cx="32" cy="44" r="2"/><circle cx="39.5" cy="44" r="2"/><circle cx="24.5" cy="49" r="1.6" opacity=".55"/><circle cx="32" cy="49" r="1.6" opacity=".55"/><circle cx="39.5" cy="49" r="1.6" opacity=".55"/></g></svg>
<span>Home<span class="wm">Cost</span>Pal</span></p><p>Free cost estimates for U.S. homeowners. Estimates, not quotes. Prices from published sources, adjusted with BLS and BEA data.</p><p class="hint">&copy; <?php echo esc_html(date('Y')); ?> HomeCostPal. All rights reserved.</p></div>
<div><p class="fb">Calculators</p><?php foreach (array_slice($tools, 0, $half) as $t) { echo '<a href="/' . esc_attr($t['slug']) . '/">' . esc_html($t['name']) . '</a>'; } ?></div>
<div><p class="fb">More calculators</p><?php foreach (array_slice($tools, $half) as $t) { echo '<a href="/' . esc_attr($t['slug']) . '/">' . esc_html($t['name']) . '</a>'; } ?></div>
<div><p class="fb">Company</p><a href="/water-damage-restoration/">24/7 water damage help</a><a href="/guides/">Guides</a><a href="/embed-calculators/">Free calculators for your site</a><a href="/home-cost-index/">Home cost index 2026</a><a href="/methodology/">How we estimate</a><a href="/editorial-policy/">Editorial policy</a><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/disclosure/">Disclosure</a><a href="/privacy-policy/">Privacy policy</a><a href="/terms/">Terms of use</a><a href="/disclaimer/">Disclaimer</a></div>
</div></footer>
<?php wp_footer(); ?>
</body>
</html>
