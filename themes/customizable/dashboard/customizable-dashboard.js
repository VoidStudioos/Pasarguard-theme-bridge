/**
 * PasarGuard Customizable Studio Engine for Admin Dashboard (/dashboard)
 * - 8 Built-in Presets + Live Color, Glass Blur, Opacity, Radius, Density & Branding Customizer
 * - Persists settings in localStorage + supports JSON Export/Import
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'pg_custom_studio_config_v1';

  const DEFAULT_CONFIG = {
    presetId: 'bridge-cyan',
    brandName: 'PasarGuard',
    pageTitle: 'PasarGuard Control Panel',
    logoUrl: '',
    useCustomColors: false,
    primaryHex: '#06b6d4',
    secondaryHex: '#3b82f6',
    radiusRem: 0.85,
    blurPx: 18,
    cardOpacity: 0.78,
    density: 'comfortable',
    surface: 'elevated',
    showGrid: true,
    cleanMode: true,
    adminUsername: '',
    adminSupportUrl: '',
    adminSocials: '',
    adminCustomApps: ''
  };

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_CONFIG };
      return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
    } catch (_) {
      return { ...DEFAULT_CONFIG };
    }
  }

  function saveConfig(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (_) {}
  }

  function hexToHslTriplet(hex) {
    let clean = (hex || '#06b6d4').replace('#', '');
    if (clean.length === 3) {
      clean = clean.split('').map(c => c + c).join('');
    }
    const r = parseInt(clean.substring(0, 2), 16) / 255;
    const g = parseInt(clean.substring(2, 4), 16) / 255;
    const b = parseInt(clean.substring(4, 6), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  }

  function hexToRgba(hex, alpha) {
    let clean = (hex || '#06b6d4').replace('#', '');
    if (clean.length === 3) clean = clean.split('').map(c => c + c).join('');
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  let config = loadConfig();
  let isApplying = false;

  function getRegistry() {
    return window.PG_BRIDGE_PRESETS || { PRESETS: {}, ORDER: [] };
  }

  function applyConfig() {
    const registry = getRegistry();
    const preset = registry.PRESETS[config.presetId] || Object.values(registry.PRESETS)[0];
    if (!preset) return;

    isApplying = true;
    try {
      const root = document.documentElement;
      root.setAttribute('data-pg-custom', 'active');
      root.setAttribute('data-pg-custom-grid', config.showGrid ? 'true' : 'false');
      root.setAttribute('data-pg-custom-clean', config.cleanMode ? 'true' : 'false');
      root.setAttribute('data-density', config.density);
      root.setAttribute('data-surface', config.surface);

      if (preset.mode === 'light') {
        root.classList.remove('dark');
        root.classList.add('light');
      } else {
        root.classList.remove('light');
        root.classList.add('dark');
      }

      Object.entries(preset.hsl).forEach(([k, v]) => {
        if (root.style.getPropertyValue(k).trim() !== v) {
          root.style.setProperty(k, v);
        }
      });

      const primaryHex = config.useCustomColors ? config.primaryHex : preset.accentHex;
      const secondaryHex = config.useCustomColors ? config.secondaryHex : preset.accent2Hex;

      if (config.useCustomColors) {
        const pHsl = hexToHslTriplet(primaryHex);
        const sHsl = hexToHslTriplet(secondaryHex);
        root.style.setProperty('--primary', pHsl);
        root.style.setProperty('--ring', pHsl);
        root.style.setProperty('--sidebar-primary', pHsl);
        root.style.setProperty('--secondary', sHsl);
        root.style.setProperty('--chart-1', pHsl);
        root.style.setProperty('--chart-2', sHsl);
      }

      root.style.setProperty('--radius', config.radiusRem + 'rem');
      root.style.setProperty('--pgc-blur', config.blurPx + 'px');
      root.style.setProperty('--pgc-card-opacity', String(config.cardOpacity));
      root.style.setProperty('--pgc-sidebar-opacity', String(Math.min(0.96, Number(config.cardOpacity) + 0.08)));
      root.style.setProperty('--pgc-accent-hex', primaryHex);
      root.style.setProperty('--pgc-accent2-hex', secondaryHex);
      root.style.setProperty('--pgc-glow-a', hexToRgba(primaryHex, 0.22));
      root.style.setProperty('--pgc-glow-b', hexToRgba(secondaryHex, 0.16));
    } finally {
      setTimeout(() => { isApplying = false; }, 30);
    }

    applyBranding();
  }

  function applyBranding() {
    if (config.pageTitle && document.title !== config.pageTitle) {
      document.title = config.pageTitle;
    }

    const logos = document.querySelectorAll('img[alt*="PasarGuard"], img[src*="favicon/logo"], img[data-pgc-logo="true"]');
    logos.forEach(img => {
      if (config.logoUrl) {
        if (img.getAttribute('src') !== config.logoUrl) {
          if (!img.dataset.origSrc) img.dataset.origSrc = img.getAttribute('src') || '';
          img.setAttribute('src', config.logoUrl);
          img.setAttribute('data-pgc-logo', 'true');
        }
      } else if (img.dataset.origSrc && img.getAttribute('src') !== img.dataset.origSrc) {
        img.setAttribute('src', img.dataset.origSrc);
      }

      const parent = img.parentElement;
      if (parent && config.brandName) {
        parent.querySelectorAll('span').forEach(sp => {
          const txt = (sp.textContent || '').trim();
          if (txt === 'PasarGuard' || txt === 'پاسارگارد' || sp.dataset.pgcBrand === 'true') {
            sp.dataset.pgcBrand = 'true';
            if (sp.textContent !== config.brandName) sp.textContent = config.brandName;
          }
        });
      }
    });
  }

  function mountStudioUI() {
    if (document.getElementById('pgc-studio-trigger')) return;
    const registry = getRegistry();

    const trigger = document.createElement('button');
    trigger.id = 'pgc-studio-trigger';
    trigger.type = 'button';
    trigger.innerHTML = '<span class="pgc-trigger-dot"></span><span>Theme Studio</span>';

    const backdrop = document.createElement('div');
    backdrop.id = 'pgc-studio-backdrop';

    const presetsHtml = registry.ORDER.map(id => {
      const p = registry.PRESETS[id];
      return `
        <button type="button" class="pgc-preset-card ${config.presetId === p.id ? 'active' : ''}" data-preset="${p.id}">
          <span class="pgc-swatch" style="background:linear-gradient(135deg,${p.accentHex},${p.accent2Hex})"></span>
          <span>${p.name}</span>
        </button>
      `;
    }).join('');

    const drawer = document.createElement('aside');
    drawer.id = 'pgc-studio-drawer';
    drawer.innerHTML = `
      <div class="pgc-drawer-head">
        <span class="pgc-drawer-title">PasarGuard Theme Studio (8 Presets)</span>
        <button type="button" class="pgc-drawer-close" id="pgc-close-btn">×</button>
      </div>
      <div class="pgc-drawer-body">
        <div class="pgc-group">
          <div class="pgc-group-title">۱. انتخاب تم آماده (۸ تم اختصاصی)</div>
          <div class="pgc-presets-grid" id="pgc-presets-grid">${presetsHtml}</div>
        </div>

        <div class="pgc-group">
          <div class="pgc-group-title">۲. برندینگ و لوگو</div>
          <div class="pgc-field">
            <label>نام برند در پنل</label>
            <input type="text" class="pgc-input" id="pgc-brand-name" value="${escapeHtml(config.brandName)}" />
          </div>
          <div class="pgc-field">
            <label>عنوان تب مرورگر (Title)</label>
            <input type="text" class="pgc-input" id="pgc-page-title" value="${escapeHtml(config.pageTitle)}" />
          </div>
          <div class="pgc-field">
            <label>آدرس لوگو (URL یا Data URI)</label>
            <input type="text" class="pgc-input" id="pgc-logo-url" placeholder="https://.../logo.svg" value="${escapeHtml(config.logoUrl)}" />
          </div>
        </div>

        <div class="pgc-group">
          <div class="pgc-group-title">۳. رنگ‌های سفارشی</div>
          <label class="pgc-switch-row">
            <span>استفاده از رنگ دلخواه</span>
            <input type="checkbox" id="pgc-use-custom-colors" ${config.useCustomColors ? 'checked' : ''} />
          </label>
          <div class="pgc-row-2">
            <div class="pgc-field">
              <label>رنگ اصلی</label>
              <div class="pgc-color-wrap">
                <input type="color" id="pgc-primary-hex" value="${config.primaryHex}" />
                <span style="font-size:11px">${config.primaryHex}</span>
              </div>
            </div>
            <div class="pgc-field">
              <label>رنگ دوم</label>
              <div class="pgc-color-wrap">
                <input type="color" id="pgc-secondary-hex" value="${config.secondaryHex}" />
                <span style="font-size:11px">${config.secondaryHex}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="pgc-group">
          <div class="pgc-group-title">۴. شیشه‌ای‌سازی و هندسه UI</div>
          <div class="pgc-field">
            <label><span>گردی گوشه‌ها (Radius)</span><span id="pgc-radius-val">${config.radiusRem}rem</span></label>
            <input type="range" id="pgc-radius" min="0" max="1.5" step="0.05" value="${config.radiusRem}" />
          </div>
          <div class="pgc-field">
            <label><span>محوشدگی شیشه‌ای (Blur)</span><span id="pgc-blur-val">${config.blurPx}px</span></label>
            <input type="range" id="pgc-blur" min="0" max="30" step="1" value="${config.blurPx}" />
          </div>
          <div class="pgc-field">
            <label><span>شفافیت کارت‌ها (Opacity)</span><span id="pgc-opacity-val">${config.cardOpacity}</span></label>
            <input type="range" id="pgc-opacity" min="0.45" max="0.98" step="0.02" value="${config.cardOpacity}" />
          </div>
          <div class="pgc-row-2">
            <div class="pgc-field">
              <label>تراکم (Density)</label>
              <select class="pgc-input" id="pgc-density">
                <option value="compact" ${config.density === 'compact' ? 'selected' : ''}>Compact</option>
                <option value="comfortable" ${config.density === 'comfortable' ? 'selected' : ''}>Comfortable</option>
                <option value="spacious" ${config.density === 'spacious' ? 'selected' : ''}>Spacious</option>
              </select>
            </div>
            <div class="pgc-field">
              <label>سطح کارت (Surface)</label>
              <select class="pgc-input" id="pgc-surface">
                <option value="flat" ${config.surface === 'flat' ? 'selected' : ''}>Flat</option>
                <option value="subtle" ${config.surface === 'subtle' ? 'selected' : ''}>Subtle</option>
                <option value="elevated" ${config.surface === 'elevated' ? 'selected' : ''}>Elevated</option>
              </select>
            </div>
          </div>
          <label class="pgc-switch-row">
            <span>نمایش شبکه پس‌زمینه (Grid)</span>
            <input type="checkbox" id="pgc-show-grid" ${config.showGrid ? 'checked' : ''} />
          </label>
          <label class="pgc-switch-row">
            <span>حذف بنرهای تبلیغاتی بالای پنل</span>
            <input type="checkbox" id="pgc-clean-mode" ${config.cleanMode ? 'checked' : ''} />
          </label>
        </div>

        <div class="pgc-group">
          <div class="pgc-group-title">۵. برندینگ اختصاصی هر ادمین (Per-Admin)</div>
          <div class="pgc-field">
            <label>نام کاربری ادمین (در صورت نیاز)</label>
            <input type="text" class="pgc-input" id="pgc-admin-user" placeholder="مثلاً ali" value="${escapeHtml(config.adminUsername)}" />
          </div>
          <div class="pgc-field">
            <label>لینک پشتیبانی ادمین (Support URL)</label>
            <input type="text" class="pgc-input" id="pgc-admin-support" placeholder="https://t.me/support" value="${escapeHtml(config.adminSupportUrl)}" />
          </div>
          <div class="pgc-field">
            <label>لینک‌های سوشال (هر خط: عنوان|لینک)</label>
            <textarea class="pgc-input" id="pgc-admin-socials" rows="2" placeholder="تلگرام|https://t.me/ch&#10;اینستاگرام|https://instagram.com/pg">${escapeHtml(config.adminSocials)}</textarea>
          </div>
          <div class="pgc-field">
            <label>اپ پیشنهادی ادمین (JSON)</label>
            <textarea class="pgc-input" id="pgc-admin-apps" rows="2" placeholder='[{"name":"v2rayNG","platform":"Android","url":"https://...","importUrl":"v2rayng://install-config?url={SUB}"}]'>${escapeHtml(config.adminCustomApps)}</textarea>
          </div>
          <button type="button" class="pgc-btn pgc-btn-primary" id="pgc-copy-admin-vars">کپی Custom Variables برای ادمین</button>
        </div>

        <div class="pgc-group" style="border:none">
          <div class="pgc-group-title">۶. خروجی و بازنشانی</div>
          <div class="pgc-btn-row">
            <button type="button" class="pgc-btn pgc-btn-primary" id="pgc-export-btn">کپی JSON تنظیمات</button>
            <button type="button" class="pgc-btn" id="pgc-import-btn">وارد کردن JSON</button>
          </div>
          <button type="button" class="pgc-btn" id="pgc-reset-btn">بازگشت به پیش‌فرض</button>
        </div>
      </div>
    `;

    document.body.appendChild(trigger);
    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    function openDrawer() {
      backdrop.classList.add('open');
      drawer.classList.add('open');
    }
    function closeDrawer() {
      backdrop.classList.remove('open');
      drawer.classList.remove('open');
    }

    trigger.addEventListener('click', openDrawer);
    backdrop.addEventListener('click', closeDrawer);
    document.getElementById('pgc-close-btn').addEventListener('click', closeDrawer);

    drawer.querySelectorAll('.pgc-preset-card').forEach(btn => {
      btn.addEventListener('click', () => {
        config.presetId = btn.dataset.preset;
        config.useCustomColors = false;
        document.getElementById('pgc-use-custom-colors').checked = false;
        drawer.querySelectorAll('.pgc-preset-card').forEach(b => b.classList.toggle('active', b === btn));
        saveConfig(config);
        applyConfig();
      });
    });

    const bindInput = (id, key, transform) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        config[key] = transform ? transform(el) : el.value;
        saveConfig(config);
        applyConfig();
      });
    };

    bindInput('pgc-brand-name', 'brandName');
    bindInput('pgc-page-title', 'pageTitle');
    bindInput('pgc-logo-url', 'logoUrl');
    bindInput('pgc-use-custom-colors', 'useCustomColors', el => el.checked);
    bindInput('pgc-primary-hex', 'primaryHex', el => {
      config.useCustomColors = true;
      document.getElementById('pgc-use-custom-colors').checked = true;
      return el.value;
    });
    bindInput('pgc-secondary-hex', 'secondaryHex', el => {
      config.useCustomColors = true;
      document.getElementById('pgc-use-custom-colors').checked = true;
      return el.value;
    });
    bindInput('pgc-radius', 'radiusRem', el => {
      document.getElementById('pgc-radius-val').textContent = el.value + 'rem';
      return Number(el.value);
    });
    bindInput('pgc-blur', 'blurPx', el => {
      document.getElementById('pgc-blur-val').textContent = el.value + 'px';
      return Number(el.value);
    });
    bindInput('pgc-opacity', 'cardOpacity', el => {
      document.getElementById('pgc-opacity-val').textContent = el.value;
      return Number(el.value);
    });
    bindInput('pgc-density', 'density');
    bindInput('pgc-surface', 'surface');
    bindInput('pgc-show-grid', 'showGrid', el => el.checked);
    bindInput('pgc-clean-mode', 'cleanMode', el => el.checked);
    bindInput('pgc-admin-user', 'adminUsername');
    bindInput('pgc-admin-support', 'adminSupportUrl');
    bindInput('pgc-admin-socials', 'adminSocials');
    bindInput('pgc-admin-apps', 'adminCustomApps');

    document.getElementById('pgc-copy-admin-vars').addEventListener('click', async () => {
      const socialsArr = (config.adminSocials || '')
        .split(/\r?\n/)
        .map(l => {
          const p = l.split('|');
          return p.length >= 2 ? { label: p[0].trim(), url: p.slice(1).join('|').trim() } : null;
        })
        .filter(Boolean);
      const lines = [
        `THEME_PRESET = ${config.presetId}`,
        config.brandName ? `THEME_BRAND = ${config.brandName}` : null,
        config.logoUrl ? `THEME_LOGO = ${config.logoUrl}` : null,
        config.useCustomColors ? `THEME_ACCENT = ${config.primaryHex}` : null,
        config.useCustomColors ? `THEME_ACCENT2 = ${config.secondaryHex}` : null,
        config.adminSupportUrl ? `THEME_SUPPORT = ${config.adminSupportUrl}` : null,
        socialsArr.length ? `THEME_SOCIALS = ${JSON.stringify(socialsArr)}` : null,
        (config.adminCustomApps || '').trim() ? `THEME_APPS = ${config.adminCustomApps.trim()}` : null
      ].filter(Boolean).join('\n');
      try { await navigator.clipboard.writeText(lines); } catch (_) {}
      alert('متغیرهای ادمین کپی شدند (در بخش Custom Variables ادمین در پاسارگارد وارد کنید):\n\n' + lines);
    });

    document.getElementById('pgc-export-btn').addEventListener('click', async () => {
      const json = JSON.stringify(config, null, 2);
      try { await navigator.clipboard.writeText(json); } catch (_) {}
      alert('تنظیمات JSON در کلیپ‌بورد کپی شد:\n\n' + json);
    });

    document.getElementById('pgc-import-btn').addEventListener('click', () => {
      const raw = prompt('فایل JSON تنظیمات را اینجا Paste کنید:');
      if (!raw) return;
      try {
        config = { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
        saveConfig(config);
        applyConfig();
        location.reload();
      } catch (e) {
        alert('فرمت JSON نامعتبر است.');
      }
    });

    document.getElementById('pgc-reset-btn').addEventListener('click', () => {
      config = { ...DEFAULT_CONFIG };
      saveConfig(config);
      applyConfig();
      location.reload();
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function boot() {
    applyConfig();
    mountStudioUI();

    const rootObserver = new MutationObserver(() => {
      if (isApplying) return;
      applyConfig();
    });
    rootObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'class']
    });

    const bodyObserver = new MutationObserver(() => {
      applyBranding();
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
