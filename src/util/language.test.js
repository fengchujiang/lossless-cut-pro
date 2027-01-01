import { getUiLanguage } from './language';

describe('getUiLanguage', () => {
  test('maps every Chinese variant to zh', () => {
    expect(getUiLanguage('zh')).toBe('zh');
    expect(getUiLanguage('zh-CN')).toBe('zh');
    expect(getUiLanguage('zh-cn')).toBe('zh');
    expect(getUiLanguage('zh-Hans')).toBe('zh');
    expect(getUiLanguage('ZH')).toBe('zh');
  });

  test('maps English, other languages and unset to en', () => {
    expect(getUiLanguage('en')).toBe('en');
    expect(getUiLanguage('en-US')).toBe('en');
    expect(getUiLanguage('de')).toBe('en');
    expect(getUiLanguage(undefined)).toBe('en');
    expect(getUiLanguage('')).toBe('en');
  });
});
