/**
 * BridgeVPN Official Admin Dashboard Theme Engine for PasarGuard (/dashboard)
 * - Injects BridgeVPN SVG brand identity (logo, title, favicon)
 * - Synchronizes all 8 Signature Presets with PasarGuard's React ThemeProvider HSL tokens
 * - MutationObserver-safe (no infinite loops when React updates inline styles)
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'pg_bridgevpn_preset';
  const BRAND_NAME = 'BridgeVPN';
  const BRAND_SUBTITLE = 'BridgeVPN Control Panel';

  // Inline SVG Data URI for instant zero-latency BridgeVPN logo rendering
  const BRIDGE_LOGO_SVG =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
        <defs>
          <linearGradient id="g1" x1="12" y1="12" x2="108" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#22d3ee"/>
            <stop offset="50%" stop-color="#0ea5e9"/>
            <stop offset="100%" stop-color="#2563eb"/>
          </linearGradient>
        </defs>
        <rect x="10" y="10" width="100" height="100" rx="28" fill="#07101f" stroke="url(#g1)" stroke-width="4"/>
        <path d="M24 78 C40 40, 80 40, 96 78" stroke="url(#g1)" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M38 36 V84 M82 36 V84" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/>
        <path d="M52 49 V76 M60 47 V76 M68 49 V76" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M20 77 H100" stroke="url(#g1)" stroke-width="5" stroke-linecap="round"/>
        <path d="M32 89 Q46 84 60 89 T88 89" stroke="#22d3ee" stroke-width="2.8" stroke-linecap="round"/>
      </svg>`
    );

  // Fallback embedded presets if core/presets.js wasn't loaded separately
  const FALLBACK_PRESETS = window.PG_BRIDGE_PRESETS || null;

  function getPresetsMap() {
    if (window.PG_BRIDGE_PRESETS && window.PG_BRIDGE_PRESETS.PRESETS) {
      return window.PG_BRIDGE_PRESETS;
    }
    return FALLBACK_PRESETS;
  }

  let isApplying = false;
  let activePresetId = localStorage.getItem(STORAGE_KEY) || 'bridge-cyan';

  function applyPresetToRoot(presetId) {
    const registry = getPresetsMap();
    if (!registry || !registry.PRESETS) return;
    const preset = registry.PRESETS[presetId] || registry.PRESETS['bridge-cyan'];
    if (!preset) return;

    activePresetId = preset.id;
    try {
      localStorage.setItem(STORAGE_KEY, activePresetId);
    } catch (_) {}

    isApplying = true;
    try {
      const root = document.documentElement;
      root.setAttribute('data-pg-bridge', 'active');
      root.setAttribute('data-pg-bridge-preset', preset.id);
      root.setAttribute('data-pg-bridge-clean', 'true');
      root.setAttribute('data-surface', 'elevated');

      // Sync dark/light class with preset mode
      if (preset.mode === 'light') {
        if (!root.classList.contains('light') || root.classList.contains('dark')) {
          root.classList.remove('dark');
          root.classList.add('light');
        }
      } else {
        if (!root.classList.contains('dark') || root.classList.contains('light')) {
          root.classList.remove('light');
          root.classList.add('dark');
        }
      }

      // Apply PasarGuard HSL CSS variables only if different (avoids MutationObserver churn)
      Object.entries(preset.hsl).forEach(function ([key, val]) {
        if (root.style.getPropertyValue(key).trim() !== val) {
          root.style.setProperty(key, val);
        }
      });

      if (root.style.getPropertyValue('--radius').trim() !== preset.radius) {
        root.style.setProperty('--radius', preset.radius);
      }

      root.style.setProperty('--pgb-glow-a', preset.glowA);
      root.style.setProperty('--pgb-glow-b', preset.glowB);
      root.style.setProperty('--pgb-accent-hex', preset.accentHex);
      root.style.setProperty('--pgb-accent2-hex', preset.accent2Hex);

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme && metaTheme.getAttribute('content') !== preset.bgHex) {
        metaTheme.setAttribute('content', preset.bgHex);
      }
    } finally {
      setTimeout(function () {
        isApplying = false;
      }, 30);
    }

    updateDockActiveState();
  }

  function applyBridgeBranding() {
    if (document.title !== BRAND_SUBTITLE) {
      document.title = BRAND_SUBTITLE;
    }

    // Replace PasarGuard logos in Sidebar, Mobile Header & Login Screen
    const logos = document.querySelectorAll('img[alt*="PasarGuard"], img[src*="favicon/logo"]');
    logos.forEach(function (img) {
      if (img.getAttribute('src') !== BRIDGE_LOGO_SVG) {
        img.setAttribute('src', BRIDGE_LOGO_SVG);
        img.setAttribute('alt', BRAND_NAME + ' Logo');
        img.setAttribute('data-pgb-logo', 'true');
      }
      // Replace adjacent PasarGuard brand label in sidebar/header
      const parent = img.parentElement;
      if (parent) {
        const spans = parent.querySelectorAll('span');
        spans.forEach(function (sp) {
          const txt = (sp.textContent || '').trim();
          if (txt === 'PasarGuard' || txt === 'پاسارگارد') {
            sp.textContent = BRAND_NAME;
          }
        });
      }
    });

    // Update favicon
    const favicons = document.querySelectorAll('link[rel*="icon"]');
    favicons.forEach(function (link) {
      if (link.getAttribute('href') !== BRIDGE_LOGO_SVG) {
        link.setAttribute('href', BRIDGE_LOGO_SVG);
      }
    });
  }

  function mountQuickPaletteDock() {
    if (document.getElementById('pgb-quick-dock')) return;
    const registry = getPresetsMap();
    if (!registry) return;

    const dock = document.createElement('div');
    dock.id = 'pgb-quick-dock';

    const buttonsHtml = registry.ORDER.map(function (id) {
      const p = registry.PRESETS[id];
      return (
        '<button type="button" class="pgb-preset-btn" data-preset="' +
        p.id +
        '">' +
        '<span class="pgb-swatch" style="background:linear-gradient(135deg,' +
        p.accentHex +
        ',' +
        p.accent2Hex +
        ')"></span>' +
        '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
        p.name +
        '</span>' +
        '</button>'
      );
    }).join('');

    dock.innerHTML =
      '<div class="pgb-dock-menu" id="pgb-dock-menu">' +
      '<div class="pgb-dock-header">' +
      '<span>BridgeVPN Themes (8)</span>' +
      '<span style="opacity:.6;font-weight:500">v1.0</span>' +
      '</div>' +
      '<div class="pgb-preset-grid">' +
      buttonsHtml +
      '</div>' +
      '</div>' +
      '<button type="button" class="pgb-dock-trigger" id="pgb-dock-btn" title="Change BridgeVPN Palette">' +
      '<span class="pgb-dock-dot"></span>' +
      '<span>BridgeVPN</span>' +
      '</button>';

    document.body.appendChild(dock);

    const btn = document.getElementById('pgb-dock-btn');
    const menu = document.getElementById('pgb-dock-menu');

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.classList.toggle('open');
    });

    menu.querySelectorAll('.pgb-preset-btn').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        const pid = b.getAttribute('data-preset');
        if (pid) applyPresetToRoot(pid);
      });
    });

    document.addEventListener('click', function () {
      menu.classList.remove('open');
    });

    updateDockActiveState();
  }

  function updateDockActiveState() {
    const menu = document.getElementById('pgb-dock-menu');
    if (!menu) return;
    menu.querySelectorAll('.pgb-preset-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-preset') === activePresetId);
    });
  }

  function boot() {
    applyPresetToRoot(activePresetId);
    applyBridgeBranding();
    mountQuickPaletteDock();

    // Watch React ThemeProvider / Router DOM mutations cleanly
    const rootObserver = new MutationObserver(function () {
      if (isApplying) return;
      applyPresetToRoot(activePresetId);
    });
    rootObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'class']
    });

    const bodyObserver = new MutationObserver(function () {
      applyBridgeBranding();
    });
    if (document.body) {
      bodyObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
