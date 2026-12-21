(() => {
  const storageKey = 'noldcore-language';
  const pageLanguage = document.documentElement.lang;
  const currentUrl = new URL(window.location.href);
  const requestedLanguage = currentUrl.searchParams.get('lang');
  const isSupported = (language) => language === 'de' || language === 'en';

  function languageUrl(language) {
    const alternate = document.querySelector(`link[rel="alternate"][hreflang="${language}"]`);
    const url = new URL(window.location.href);
    url.pathname = new URL(alternate.href).pathname;
    return url;
  }

  let preferredLanguage;
  try {
    preferredLanguage = localStorage.getItem(storageKey);
  } catch {
    // Language selection is also available when browser storage is disabled.
  }

  if (isSupported(requestedLanguage)) {
    preferredLanguage = requestedLanguage;
    try {
      localStorage.setItem(storageKey, requestedLanguage);
      currentUrl.searchParams.delete('lang');
      history.replaceState(history.state, '', currentUrl);
    } catch {
      // Keep the explicit selection in the URL if it cannot be saved.
    }

    if (requestedLanguage !== pageLanguage) {
      window.location.replace(languageUrl(requestedLanguage));
      return;
    }
  } else if (pageLanguage === 'en') {
    // Existing English URLs also serve as the automatic entry points.
    // A direct link to a German translation always opens that translation.
    const browserLanguage = navigator.language || navigator.languages?.[0] || '';
    const defaultLanguage = /^de(?:-(?:DE|AT|CH))?$/i.test(browserLanguage) ? 'de' : 'en';
    const targetLanguage = isSupported(preferredLanguage) ? preferredLanguage : defaultLanguage;
    if (targetLanguage !== pageLanguage) {
      window.location.replace(languageUrl(targetLanguage));
      return;
    }
  }

  function updateLanguageLinks() {
    document.querySelectorAll('.language-switch a[data-language]').forEach((link) => {
      const language = link.dataset.language;
      const url = languageUrl(language);
      url.searchParams.set('lang', language);
      link.href = url;
    });
  }

  document.addEventListener('DOMContentLoaded', updateLanguageLinks);
  window.addEventListener('hashchange', updateLanguageLinks);
})();
