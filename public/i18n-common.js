// const LanguageDetector = window.require('i18next-electron-language-detector');
const isDev = require('electron-is-dev');

const { app } = require('electron');

const { join } = require('path');

const getLangPath = (subPath) => (isDev ? join('public', subPath) : join(app.getAppPath(), 'build', subPath));

// Weblate hardcodes different lang codes than electron
// https://www.electronjs.org/docs/api/locales
// Match case-insensitively: i18next may hand us "zh-CN", "zh-cn" or "zh_Hans".
const mapLang = (lng) => ({
  nb: 'nb_NO',
  no: 'nb_NO',
  nn: 'nb_NO',
  zh: 'zh_Hans',
  'zh-cn': 'zh_Hans',
  'zh-hans': 'zh_Hans',
  'zh-tw': 'zh_Hans',
  'zh-hant': 'zh_Hans',
  fr: 'fr',
  'fr-ca': 'fr',
  'fr-ch': 'fr',
  'fr-fr': 'fr',
  it: 'it',
  'it-ch': 'it',
  'it-it': 'it',
  'ru-ru': 'ru',
}[String(lng || '').toLowerCase()] || lng);

const fallbackLng = 'en';

const commonI18nOptions = {
  fallbackLng,
  // debug: isDev,
  // saveMissing: isDev,
  // updateMissing: isDev,
  // saveMissingTo: 'all',

  // TODO improve keys?
  // Maybe do something like this: https://stackoverflow.com/a/19405314/6519037
  // https://www.i18next.com/translation-function/context
  keySeparator: false,
  nsSeparator: false,
  pluralSeparator: false,
  contextSeparator: false,
};

const loadPath = (lng, ns) => getLangPath(`locales/${mapLang(lng)}/${ns}.json`);
const addPath = (lng, ns) => getLangPath(`locales/${mapLang(lng)}/${ns}.missing.json`);

module.exports = { fallbackLng, loadPath, addPath, commonI18nOptions };
