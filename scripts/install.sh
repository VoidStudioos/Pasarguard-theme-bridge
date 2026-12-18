#!/usr/bin/env bash
set -euo pipefail

# PasarGuard Theme Bridge Installer
# Installs BridgeVPN Official Theme or Customizable Studio Theme
# for both Subscription/Home Templates and Admin Dashboard (/dashboard).

REPO_RAW="https://raw.githubusercontent.com/VoidStudioos/Pasarguard-theme-bridge/main"
THEME="bridgevpn"      # bridgevpn | customizable
SCOPE="all"            # all | subscription | dashboard
UNINSTALL="false"

PASARGUARD_ENV="/opt/pasarguard/.env"
TEMPLATES_DIR="/var/lib/pasarguard/templates"
DASHBOARD_DIRS=(
  "/opt/pasarguard/dashboard/build"
  "/code/dashboard/build"
  "/var/lib/pasarguard/dashboard/build"
)

usage() {
  cat <<'EOF'
PasarGuard Theme Bridge Installer

Usage:
  install.sh [--theme bridgevpn|customizable] [--scope all|subscription|dashboard] [--uninstall]

Examples:
  bash install.sh --theme bridgevpn --scope all
  bash install.sh --theme customizable --scope all
  bash install.sh --theme customizable --scope subscription
  bash install.sh --uninstall
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --theme)
      THEME="${2:-}"
      shift 2
      ;;
    --scope)
      SCOPE="${2:-}"
      shift 2
      ;;
    --uninstall)
      UNINSTALL="true"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ "${THEME}" != "bridgevpn" && "${THEME}" != "customizable" ]]; then
  echo "Error: --theme must be 'bridgevpn' or 'customizable'." >&2
  exit 1
fi

if [[ "${SCOPE}" != "all" && "${SCOPE}" != "subscription" && "${SCOPE}" != "dashboard" ]]; then
  echo "Error: --scope must be 'all', 'subscription', or 'dashboard'." >&2
  exit 1
fi

fetch_file() {
  local url="$1"
  local dest="$2"
  mkdir -p "$(dirname "${dest}")"
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "${url}" -o "${dest}"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO "${dest}" "${url}"
  else
    echo "Error: curl or wget is required." >&2
    exit 1
  fi
}

set_env_var() {
  local key="$1"
  local val="$2"
  mkdir -p "$(dirname "${PASARGUARD_ENV}")"
  touch "${PASARGUARD_ENV}"
  if grep -q "^${key}=" "${PASARGUARD_ENV}"; then
    sed -i "s|^${key}=.*|${key}=\"${val}\"|" "${PASARGUARD_ENV}"
  else
    echo "${key}=\"${val}\"" >> "${PASARGUARD_ENV}"
  fi
}

patch_dashboard_html() {
  local html_file="$1"
  local css_href="$2"
  local presets_src="$3"
  local js_src="$4"

  [[ -f "${html_file}" ]] || return 0
  if [[ ! -f "${html_file}.pg-bridge-bak" ]]; then
    cp "${html_file}" "${html_file}.pg-bridge-bak"
  fi

  # Remove previous injection block if present
  sed -i '/<!-- PG-BRIDGE-START -->/,/<!-- PG-BRIDGE-END -->/d' "${html_file}"

  local snippet="<!-- PG-BRIDGE-START --><link rel=\"stylesheet\" href=\"${css_href}\" /><script src=\"${presets_src}\"></script><script src=\"${js_src}\" defer></script><!-- PG-BRIDGE-END -->"
  sed -i "s|</head>|${snippet}</head>|" "${html_file}"
}

restore_dashboard_html() {
  local html_file="$1"
  if [[ -f "${html_file}.pg-bridge-bak" ]]; then
    mv "${html_file}.pg-bridge-bak" "${html_file}"
  elif [[ -f "${html_file}" ]]; then
    sed -i '/<!-- PG-BRIDGE-START -->/,/<!-- PG-BRIDGE-END -->/d' "${html_file}"
  fi
}

if [[ "${UNINSTALL}" == "true" ]]; then
  echo "[*] Restoring dashboard HTML files..."
  for dir in "${DASHBOARD_DIRS[@]}"; do
    restore_dashboard_html "${dir}/index.html"
    restore_dashboard_html "${dir}/404.html"
    rm -rf "${dir}/statics/theme-bridge"
  done
  echo "[*] Uninstall complete. Restarting PasarGuard if available..."
  if command -v pasarguard >/dev/null 2>&1; then
    pasarguard restart || true
  fi
  exit 0
fi

# 1. Install Subscription & Home Templates
if [[ "${SCOPE}" == "all" || "${SCOPE}" == "subscription" ]]; then
  echo "[*] Installing ${THEME} subscription & home templates..."
  fetch_file "${REPO_RAW}/themes/${THEME}/subscription/index.html" "${TEMPLATES_DIR}/subscription/index.html"
  fetch_file "${REPO_RAW}/themes/${THEME}/home/index.html" "${TEMPLATES_DIR}/home/index.html"

  set_env_var "CUSTOM_TEMPLATES_DIRECTORY" "${TEMPLATES_DIR}/"
  set_env_var "SUBSCRIPTION_PAGE_TEMPLATE" "subscription/index.html"
  set_env_var "HOME_PAGE_TEMPLATE" "home/index.html"
  echo "[+] Subscription & Home templates installed to ${TEMPLATES_DIR}"
fi

# 2. Install Admin Dashboard Theme (/dashboard)
if [[ "${SCOPE}" == "all" || "${SCOPE}" == "dashboard" ]]; then
  echo "[*] Installing ${THEME} Admin Dashboard theme..."
  local_css="themes/${THEME}/dashboard/$([[ "${THEME}" == "bridgevpn" ]] && echo "bridge-dashboard.css" || echo "customizable-dashboard.css")"
  local_js="themes/${THEME}/dashboard/$([[ "${THEME}" == "bridgevpn" ]] && echo "bridge-dashboard.js" || echo "customizable-dashboard.js")"

  patched_any="false"
  for dir in "${DASHBOARD_DIRS[@]}"; do
    if [[ -d "${dir}" && -f "${dir}/index.html" ]]; then
      asset_dir="${dir}/statics/theme-bridge"
      fetch_file "${REPO_RAW}/core/presets.js" "${asset_dir}/presets.js"
      fetch_file "${REPO_RAW}/${local_css}" "${asset_dir}/theme.css"
      fetch_file "${REPO_RAW}/${local_js}" "${asset_dir}/theme.js"
      if [[ "${THEME}" == "bridgevpn" ]]; then
        fetch_file "${REPO_RAW}/themes/bridgevpn/assets/bridge-logo.jpg" "${asset_dir}/logos/bridge-logo.jpg" || true
        fetch_file "${REPO_RAW}/themes/bridgevpn/assets/bridge-banner.jpg" "${asset_dir}/logos/bridge-banner.jpg" || true
      fi

      patch_dashboard_html "${dir}/index.html" "/statics/theme-bridge/theme.css" "/statics/theme-bridge/presets.js" "/statics/theme-bridge/theme.js"
      patch_dashboard_html "${dir}/404.html" "/statics/theme-bridge/theme.css" "/statics/theme-bridge/presets.js" "/statics/theme-bridge/theme.js"
      patched_any="true"
      echo "[+] Patched dashboard build at ${dir}"
    fi
  done

  if [[ "${patched_any}" == "false" ]]; then
    echo "[!] Local dashboard/build directory not found."
    echo "    If PasarGuard runs in Docker, run inside container:"
    echo "    docker exec -it pasarguard bash -c 'curl -fsSL ${REPO_RAW}/scripts/install.sh | bash -s -- --theme ${THEME} --scope dashboard'"
  fi
fi

if command -v pasarguard >/dev/null 2>&1; then
  echo "[*] Restarting PasarGuard..."
  pasarguard restart || true
fi

echo "[✓] Done! Theme '${THEME}' (${SCOPE}) is ready."
