// The in-app language switch only offers Chinese and English. Any other stored
// value (a legacy "zh-CN", or another language picked from Settings) therefore
// collapses to the closest of the two, so the switch always reflects the UI.
export const getUiLanguage = (language, fallbackLng = 'en') => (
  String(language || fallbackLng).toLowerCase().startsWith('zh') ? 'zh' : 'en'
);

export default getUiLanguage;
