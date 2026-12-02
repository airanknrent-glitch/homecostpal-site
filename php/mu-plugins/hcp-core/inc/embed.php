<?php
/**
 * Embeddable calculators (owner approved, 2 Dec 2026).
 * /embed/<tool>/  a small framable page with one calculator (noindex, canonical to the full calculator).
 * /embed.js       sets the iframe height on partner sites from the page's postMessage.
 * Bodies come from content/embeds.json (built by build.js). The credit link in the copy code is brand-only and nofollow.
 */
if (!defined('ABSPATH')) { exit; }

add_action('init', function () {
    $path = isset($_SERVER['REQUEST_URI']) ? strtok($_SERVER['REQUEST_URI'], '?') : '';
    if ($path === '/embed.js') { hcp_embed_js(); }
    if (preg_match('#^/embed/([a-z]+)/?$#', $path, $m)) { hcp_embed_page($m[1]); }
}, 5);

function hcp_embed_origin() {
    $p = wp_parse_url(home_url('/'));
    return $p['scheme'] . '://' . $p['host'] . (isset($p['port']) ? ':' . $p['port'] : '');
}

function hcp_embed_js() {
    $origin = wp_json_encode(hcp_embed_origin());
    header('Content-Type: application/javascript; charset=UTF-8');
    header('Cache-Control: public, max-age=86400');
    header('X-Robots-Tag: noindex');
    echo '/* HomeCostPal embed: auto-height for calculator iframes */' . "\n";
    echo '(function(){if(window.__hcpEmbed)return;window.__hcpEmbed=1;var O=' . $origin . ';window.addEventListener("message",function(e){if(e.origin!==O||!e.data||!e.data.hcpEmbed)return;var f=document.querySelectorAll("iframe[data-hcp-embed]");for(var i=0;i<f.length;i++){if(f[i].contentWindow===e.source){f[i].style.height=Math.min(4000,Math.max(300,+e.data.height||0))+"px";}}});})();' . "\n";
    exit;
}

function hcp_embed_page($id) {
    $d = hcp_json('embeds');
    if (empty($d['tools'][$id])) { status_header(404); header('X-Robots-Tag: noindex'); echo 'Not found'; exit; }
    $t = $d['tools'][$id];
    $css = get_stylesheet_directory() . '/assets/hcp.css';
    $cssu = get_stylesheet_directory_uri() . '/assets/hcp.css?ver=' . (file_exists($css) ? substr(md5_file($css), 0, 10) : '1');
    $js = HCP_DIR . '/assets/hcp.js';
    $jsu = HCP_URL . '/assets/hcp.js?ver=' . (file_exists($js) ? substr(md5_file($js), 0, 10) : HCP_VER);
    $zipver = file_exists(HCP_DIR . '/assets/zip.json') ? substr(md5_file(HCP_DIR . '/assets/zip.json'), 0, 10) : '1';
    // No call buttons inside partner sites: the embed stays a neutral tool.
    $cfg = array('zipUrl' => HCP_URL . '/assets/zip.json?v=' . $zipver, 'phone' => '', 'phoneWater' => '', 'embed' => true);
    status_header(200);
    header('Content-Type: text/html; charset=UTF-8');
    header('X-Robots-Tag: noindex, follow');
    header('Cache-Control: public, max-age=3600');
    $canon = home_url('/' . $t['slug'] . '/');
    ?><!doctype html>
<html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title><?php echo esc_html($t['h1']); ?> | HomeCostPal</title>
<meta name="robots" content="noindex,follow"><link rel="canonical" href="<?php echo esc_url($canon); ?>"><base target="_blank">
<link rel="stylesheet" href="<?php echo esc_url($cssu); ?>">
<style>html,body{background:transparent}body{padding:2px}.hcp-embed .hcp-page{gap:12px}.hcp-embed [data-save],.hcp-embed [data-email],.hcp-embed [data-print],.hcp-embed [data-goto],.hcp-embed .answer .ctarow,.hcp-embed .minirow,.hcp-embed .callnote{display:none!important}.whead{display:flex;align-items:center;gap:10px}.wtitle{margin:0;font-weight:700;font-size:19px;line-height:1.3}#breakdown summary{cursor:pointer;font-weight:600}.wcredit{margin:0;font-size:13px;color:var(--muted)}.hcp-embed .out{position:static}</style>
</head><body class="hcp-embed"><main class="hcp-page"><?php echo $t['html']; // built by build.js from our own engine ?></main>
<script>window.HCP_CFG=<?php echo wp_json_encode($cfg); ?>;</script>
<script src="<?php echo esc_url($jsu); ?>" defer></script>
<script>(function(){var T=<?php echo wp_json_encode($id); ?>,last=0,m=document.querySelector("main");function send(){var h=Math.ceil(m.getBoundingClientRect().bottom+8);if(Math.abs(h-last)<2)return;last=h;try{parent.postMessage({hcpEmbed:T,height:h},"*");}catch(e){}}window.addEventListener("load",send);window.addEventListener("resize",send);if(window.ResizeObserver){new ResizeObserver(send).observe(m);}document.addEventListener("input",function(){setTimeout(send,60);});document.addEventListener("toggle",send,true);setTimeout(send,400);})();</script>
</body></html>
<?php
    exit;
}
