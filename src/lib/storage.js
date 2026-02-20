const MENU_KEY = "custom_menu_v1";
const PREF_KEY = "ui_prefs_v1";

export function loadMenu () {
    const raw = localStorage.getItem(MENU_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
}

export function saveMenu (menu) {
    localStorage.setItem(MENU_KEY, JSON.stringify(menu));
}

export function clearMenu () {
    localStorage.removeItem(MENU_KEY);
}

export function loadPrefs () {
    const raw = localStorage.getItem(PREF_KEY);
    const fallback = { fontScale: 1.25, highContrast: true, hideImages: false };
    if (!raw) return fallback;
    try {
        const p = JSON.parse(raw) || {};
        return { ...fallback, ...p };
    } catch {
        return fallback;
    }
}

export function savePrefs (prefs) {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
}
