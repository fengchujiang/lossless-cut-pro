import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

// Compact two-state language switch for the top bar (design.md §5.4 分段按钮 · 紧凑).
// Labels are always written in their own language ("中" / "EN") so the switch
// stays recognisable no matter which language is currently active.
const OPTIONS = [
  { value: 'zh', label: '中', ariaLabel: '中文', lang: 'zh-Hans' },
  { value: 'en', label: 'EN', ariaLabel: 'English', lang: 'en' },
];

const LanguageToggle = memo(({ language, onChange, style }) => {
  const { t } = useTranslation();

  const current = String(language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';

  return (
    <div
      className="md-segmented md-segmented--sm"
      role="group"
      aria-label={t('Switch language')}
      title={t('Switch language')}
      style={style}
    >
      {OPTIONS.map((opt) => {
        const selected = opt.value === current;
        return (
          <button
            key={opt.value}
            type="button"
            lang={opt.lang}
            className={`md-seg${selected ? ' md-seg--selected' : ''}`}
            aria-pressed={selected}
            aria-label={opt.ariaLabel}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
});

export default LanguageToggle;
