# PasarGuard Theme Bridge

مجموعه تم‌های رسمی **BridgeVPN** و **تم قابل تنظیم (Theme Studio)** برای هر دو بخش **داشبورد مدیریت پنل پاسارگارد (`/dashboard`)** و **صفحه اشتراک کاربران (`Subscription` و `Home`)**، همراه با **۸ پالت و تم اختصاصی آماده**.

---

## ۸ تم آماده (8 Signature Themes)

هر دو تم (نسخه رسمی BridgeVPN و نسخه قابل تنظیم) دارای ۸ پالت کامل و هماهنگ با متغیرهای HSL داشبورد PasarGuard هستند:

| # | شناسه تم | نام تم | حالت | رنگ‌بندی |
| --- | --- | --- | --- | --- |
| 1 | `bridge-cyan` | **Bridge Cyan** (رسمی BridgeVPN) | Dark | فیروزه‌ای نئونی و آبی اقیانوسی |
| 2 | `pasarguard-royal` | **PasarGuard Royal** | Dark | طلایی سلطنتی و کهربایی |
| 3 | `nebula-violet` | **Nebula Violet** | Dark | بنفش کهکشانی و سرخابی |
| 4 | `emerald-matrix` | **Emerald Matrix** | Dark | سبز زمردی سایبری |
| 5 | `crimson-eclipse` | **Crimson Eclipse** | Dark | قرمز یاقوتی و مرجانی |
| 6 | `sunset-aurora` | **Sunset Aurora** | Dark | نارنجی غروب و صورتی شفق |
| 7 | `arctic-frost` | **Arctic Frost** | Light | سفید یخی روشن و آبی آسمانی |
| 8 | `titanium-mono` | **Titanium Mono** | Dark | مشکی تیتانیوم مینیمال |

---

## ساختار مخزن

```text
Pasarguard-theme-bridge/
├── core/
│   └── presets.js                         # موتور ۸ تم و متغیرهای HSL پاسارگارد
├── themes/
│   ├── bridgevpn/                         # تم ۱: نسخه اختصاصی و رسمی BridgeVPN
│   │   ├── dashboard/
│   │   │   ├── logo.svg                   # لوگوی اختصاصی BridgeVPN
│   │   │   ├── bridge-dashboard.css       # استایل شیشه‌ای داشبورد مدیریت
│   │   │   └── bridge-dashboard.js        # تزریق برندینگ و تعویض ۸ تم در پنل
│   │   ├── subscription/
│   │   │   └── index.html                 # صفحه اشتراک BridgeVPN (Jinja2 + QR + Base64)
│   │   └── home/
│   │       └── index.html                 # صفحه اصلی دامنه (Home Template)
│   └── customizable/                      # تم ۲: نسخه عمومی و قابل تنظیم (Live Studio)
│       ├── dashboard/
│       │   ├── customizable-dashboard.css # استایل داشبورد + پنل Theme Studio
│       │   └── customizable-dashboard.js  # ویرایشگر زنده رنگ، لوگو، نام برند، Blur و Radius
│       ├── subscription/
│       │   └── index.html                 # صفحه اشتراک قابل تنظیم + ویرایشگر زنده
│       └── home/
│           └── index.html                 # صفحه اصلی قابل تنظیم
├── preview/
│   └── index.html                         # پیش‌نمایش آفلاین و تعاملی ۸ تم در مرورگر
└── scripts/
    └── install.sh                         # اسکریپت نصب خودکار روی سرور لینوکس
```

---

## نصب سریع روی سرور (One-Line Install)

### ۱. نصب تم رسمی **BridgeVPN** (داشبورد + صفحه اشتراک + صفحه اصلی)
```bash
curl -fsSL https://raw.githubusercontent.com/VoidStudioos/Pasarguard-theme-bridge/main/scripts/install.sh | sudo bash -s -- --theme bridgevpn --scope all
```

### ۲. نصب تم **قابل تنظیم (Theme Studio)**
```bash
curl -fsSL https://raw.githubusercontent.com/VoidStudioos/Pasarguard-theme-bridge/main/scripts/install.sh | sudo bash -s -- --theme customizable --scope all
```

### ۳. نصب فقط صفحه اشتراک (Subscription Only)
```bash
curl -fsSL https://raw.githubusercontent.com/VoidStudioos/Pasarguard-theme-bridge/main/scripts/install.sh | sudo bash -s -- --theme customizable --scope subscription
```

### حذف تم و بازگشت به حالت اولیه
```bash
curl -fsSL https://raw.githubusercontent.com/VoidStudioos/Pasarguard-theme-bridge/main/scripts/install.sh | sudo bash -s -- --uninstall
```

---

## نصب دستی صفحه اشتراک در PasarGuard

۱. فایل `index.html` از پوشه `themes/bridgevpn/subscription/` یا `themes/customizable/subscription/` را در مسیر زیر قرار دهید:
```text
/var/lib/pasarguard/templates/subscription/index.html
```
۲. در فایل `/opt/pasarguard/.env` مقادیر زیر را اضافه یا ویرایش کنید:
```dotenv
CUSTOM_TEMPLATES_DIRECTORY="/var/lib/pasarguard/templates/"
SUBSCRIPTION_PAGE_TEMPLATE="subscription/index.html"
HOME_PAGE_TEMPLATE="home/index.html"
```
۳. سرویس را ری‌استارت کنید:
```bash
pasarguard restart
```

---

## امکانات تم قابل تنظیم (Theme Studio)

- **تعویض آنی بین ۸ تم آماده**
- **تغییر نام برند، عنوان تب مرورگر و لوگوی اختصاصی (URL یا SVG)**
- **انتخاب رنگ اصلی و رنگ دوم به‌صورت زنده (تبدیل خودکار Hex به HSL پاسارگارد)**
- **تنظیم میزان گردی گوشه‌ها (`Radius`)، محوشدگی شیشه‌ای (`Blur`) و شفافیت کارت‌ها**
- **تغییر تراکم (`Compact / Comfortable / Spacious`) و سطح کارت‌ها (`Flat / Subtle / Elevated`)**
- **خروجی و ورودی JSON برای انتقال تنظیمات بین مرورگرها و سرورها**

---

## شخصی‌سازی اختصاصی برای هر ادمین (Per-Admin Branding)

در **تم قابل تنظیم**، Owner پنل می‌تواند برای **هر ادمین به‌صورت جداگانه** برند، لوگو، تم، اپ پیشنهادی و لینک‌های سوشال تعریف کند تا کاربرانِ هر ادمین، صفحه اشتراک اختصاصی همان ادمین را ببینند.

### روش ۱: از طریق `Custom Variables` خود پنل PasarGuard (پیشنهادی)
در پنل پاسارگارد وارد بخش **Admins → ویرایش ادمین → Custom Variables** شوید و متغیرهای زیر را برای آن ادمین تنظیم کنید (یا در `Theme Studio` داشبورد، دکمه **«کپی Custom Variables برای ادمین»** را بزنید):

| کلید متغیر | توضیح | مثال |
| --- | --- | --- |
| `THEME_PRESET` | یکی از ۸ تم آماده | `nebula-violet` |
| `THEME_BRAND` | نام برند اختصاصی ادمین (یا از `profile_title` ادمین خوانده می‌شود) | `AriaVPN` |
| `THEME_SUBTITLE` | زیرعنوان صفحه اشتراک | `سرورهای پرسرعت اختصاصی` |
| `THEME_LOGO` | آدرس تصویر لوگوی ادمین | `https://example.com/logo.png` |
| `THEME_ACCENT` / `THEME_ACCENT2` | رنگ اصلی و دوم دلخواه (Hex) | `#8b5cf6` |
| `THEME_SUPPORT` | لینک پشتیبانی (یا از `support_url` ادمین خوانده می‌شود) | `https://t.me/support` |
| `THEME_SOCIALS` | آرایه JSON لینک‌های سوشال | `[{"label":"تلگرام","url":"https://t.me/ch"}]` |
| `THEME_APPS` | آرایه JSON اپ‌های پیشنهادی (`{SUB}` جایگزین لینک اشتراک می‌شود) | `[{"name":"v2rayNG","platform":"Android","url":"https://...","importUrl":"v2rayng://install-config?url={SUB}"}]` |
| `THEME_REPLACE_APPS` | جایگزینی کامل اپ‌های عمومی پنل با اپ‌های ادمین | `true` |

### روش ۲: تعریف مستقیم در `PG_ADMIN_PROFILES` داخل فایل قالب
در فایل [themes/customizable/subscription/index.html](themes/customizable/subscription/index.html) می‌توانید آبجکت `window.PG_ADMIN_PROFILES` را بر اساس نام کاربری ادمین (`admin.username`) پر کنید.
