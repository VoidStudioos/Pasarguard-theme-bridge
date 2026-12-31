# PasarGuard Theme Bridge

مجموعه تم‌های **BridgeVPN** و **تم قابل تنظیم (Theme Studio)** برای داشبورد مدیریت پنل پاسارگارد (`/dashboard`) و صفحات اشتراک (`Subscription` و `Home`) همراه با ۸ پالت آماده.

## این پروژه چه مشکلی را حل می‌کند؟

شخصی‌سازی ظاهر داشبورد مدیریت و صفحه اشتراک پنل PasarGuard بدون نیاز به ویرایش دستی CSS یا تغییر هسته پنل، همراه با امکان تعریف برند و تم اختصاصی برای هر ادمین.

## امکانات پیاده‌سازی‌شده

- **۸ پالت و تم آماده** (`core/presets.js`): `bridge-cyan`، `pasarguard-royal`، `nebula-violet`، `emerald-matrix`، `crimson-eclipse`، `sunset-aurora`، `arctic-frost` (روشن) و `titanium-mono`.
- **تم رسمی BridgeVPN** (`themes/bridgevpn/`): استایل داشبورد، لوگوی SVG، صفحه اشتراک Jinja2 (با QR و Base64) و صفحه اصلی.
- **تم قابل تنظیم / Theme Studio** (`themes/customizable/`): ویرایشگر زنده رنگ اصلی و دوم (تبدیل خودکار Hex به HSL)، نام برند، لوگو، میزان گردی گوشه‌ها (`Radius`)، محوشدگی (`Blur`)، شفافیت، تراکم و خروجی/ورودی JSON.
- **برندینگ اختصاصی برای هر ادمین (Per-Admin Branding)**: پشتیبانی از متغیرهای `Custom Variables` در پنل PasarGuard (`THEME_PRESET`، `THEME_BRAND` و سایر تنظیمات).
- **پیش‌نمایش آفلاین** (`preview/index.html`): مشاهده و تست تعاملی هر ۸ تم در مرورگر بدون نیاز به سرور.
- **اسکریپت نصب و حذف خودکار** (`scripts/install.sh`).

## نصب و اجرا

### دانلود نسخه آماده (GitHub Releases)

کاربران عادی می‌توانند آخرین بسته آماده تم‌ها و فایل پیش‌نمایش آفلاین را از صفحه [GitHub Releases](https://github.com/VoidStudioos/Pasarguard-theme-bridge/releases) دانلود کنند.

### نصب تک‌خطی روی سرور لینوکس

نصب تم رسمی BridgeVPN (داشبورد + اشتراک + صفحه اصلی):
```bash
curl -fsSL https://raw.githubusercontent.com/VoidStudioos/Pasarguard-theme-bridge/main/scripts/install.sh | sudo bash -s -- --theme bridgevpn --scope all
```

نصب تم قابل تنظیم (Theme Studio):
```bash
curl -fsSL https://raw.githubusercontent.com/VoidStudioos/Pasarguard-theme-bridge/main/scripts/install.sh | sudo bash -s -- --theme customizable --scope all
```

نصب فقط صفحه اشتراک:
```bash
curl -fsSL https://raw.githubusercontent.com/VoidStudioos/Pasarguard-theme-bridge/main/scripts/install.sh | sudo bash -s -- --theme customizable --scope subscription
```

حذف تم و بازگشت به حالت اولیه:
```bash
curl -fsSL https://raw.githubusercontent.com/VoidStudioos/Pasarguard-theme-bridge/main/scripts/install.sh | sudo bash -s -- --uninstall
```

## نحوه استفاده

- **پیش‌نمایش محلی**: فایل `preview/index.html` را مستقیم در مرورگر باز کنید.
- **نصب دستی صفحه اشتراک**: فایل `index.html` مورد نظر را در `/var/lib/pasarguard/templates/subscription/index.html` قرار دهید، متغیرهای `CUSTOM_TEMPLATES_DIRECTORY` و `SUBSCRIPTION_PAGE_TEMPLATE` را در `/opt/pasarguard/.env` تنظیم کنید و `pasarguard restart` را اجرا کنید.
- **برندینگ هر ادمین**: در پنل PasarGuard به بخش **Admins → ویرایش ادمین → Custom Variables** بروید و کلیدهایی مانند `THEME_PRESET` و `THEME_BRAND` را تنظیم کنید.

## مشارکت

1. مخزن را Fork کنید و یک شاخه جدید بسازید.
2. تغییرات خود را در `preview/index.html` یا یک نمونه PasarGuard تست کنید.
3. یک Pull Request با توضیح تغییرات باز کنید.
