(function () {
  'use strict';

  try {
    let savedTheme = localStorage.getItem('superUnlockerTheme');
    if (savedTheme) {
      try {
        const parsed = JSON.parse(savedTheme);
        if (typeof parsed === 'string') savedTheme = parsed;
      } catch {}
    }
    const theme = savedTheme === 'dark' || savedTheme === 'light'
      ? savedTheme
      : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);

    const SUPPORTED = ['en', 'tr', 'fr', 'de', 'es', 'pt', 'it', 'ru', 'pl', 'nl'];
    let detected = 'en'; // the first preferred language we have (the popup's i18n.js does the same, so the page does not change language after its first paint)
    for (const tag of [...(navigator.languages || []), navigator.language]) {
      const base = String(tag || '').toLowerCase().split(/[-_]/)[0];
      if (SUPPORTED.includes(base)) { detected = base; break; }
    }
    const savedLang = localStorage.getItem('superUnlockerLang') || detected;
    document.documentElement.setAttribute('lang', SUPPORTED.includes(savedLang) ? savedLang : 'en');
  } catch {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.setAttribute('lang', 'en');
  }
})();
