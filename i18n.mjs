import { dictionaries, languageNames, resolveLanguage, readLanguagePreference, saveLanguagePreference } from './locales.mjs';
let storage;
try { storage = window.localStorage; } catch { /* Storage can be blocked. */ }
// A demo return sets the language for this page only.
const requested = document.querySelector('[data-work-link]') && new URLSearchParams(location.search).get('lang');
let pageLanguage = requested === 'th' || requested === 'en' ? requested : null;
let preference = readLanguagePreference(storage);
let language;
function browserLanguages() { return navigator.languages?.length ? navigator.languages : [navigator.language]; }
export function t(key) { return dictionaries[language]?.[key] ?? dictionaries.en[key] ?? key; }
function applyLanguage() {
  language = pageLanguage ?? resolveLanguage(preference, browserLanguages());
  document.documentElement.lang = language;
  const work = document.querySelector('[data-work-link]');
  if (work) work.href = '/work-in-progress/?lang=' + (language === 'th' ? 'th' : 'en');
  for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = t(node.getAttribute('data-i18n'));
  for (const attribute of ['aria-label','content']) {
    for (const node of document.querySelectorAll(`[data-i18n-${attribute}]`)) node.setAttribute(attribute, t(node.getAttribute(`data-i18n-${attribute}`)));
  }
  for (const select of document.querySelectorAll('[data-language-select]')) {
    select.value = pageLanguage || preference || 'auto';
    select.querySelector('[value="auto"]').textContent = `${t('automatic')} · ${language.toUpperCase()}`;
  }
  for (const button of document.querySelectorAll('[data-copy].copied')) button.querySelector('.copy-label').textContent = t('copied');
  const notice = document.querySelector('#copy-status.visible');
  if (notice) notice.textContent = t('copied');
}
applyLanguage();
for (const select of document.querySelectorAll('[data-language-select]')) select.addEventListener('change', () => {
  if (pageLanguage) {
    pageLanguage = null;
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(history.state, '', url);
  }
  preference = Object.hasOwn(languageNames, select.value) ? select.value : null;
  saveLanguagePreference(storage, preference);
  applyLanguage();
});
window.addEventListener('languagechange', () => { if (!preference) applyLanguage(); });
