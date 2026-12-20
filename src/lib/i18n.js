// Thin wrapper over chrome.i18n so pages can be localized with data attributes:
//   <span data-i18n="…"></span>            -> textContent
//   <input data-i18n-placeholder="…">       -> placeholder
//   <button data-i18n-title="…">            -> title and aria-label

export function t(key, substitutions) {
  const msg = chrome.i18n.getMessage(key, substitutions);
  return msg || key;
}

export function localizePage(root = document) {
  document.documentElement.lang = chrome.i18n.getUILanguage();
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const v = t(el.dataset.i18nTitle);
    el.setAttribute('title', v);
    el.setAttribute('aria-label', v);
  });
}
