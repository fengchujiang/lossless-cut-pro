import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from './ui';
import { theme, elevation, type } from '../theme';

const ValueTuner = memo(({ style, title, value, setValue, onFinished, resolution = 1000, min = 0, max = 1, resetToDefault }) => {
  const { t } = useTranslation();

  function onChange(e) {
    e.target.blur();
    setValue(Math.min(Math.max(min, ((e.target.value / resolution) * (max - min)) + min)), max);
  }

  return (
    <div
      style={{
        background: theme.surfaceContainerHigh,
        color: theme.onSurface,
        padding: '16px 20px 12px 20px',
        borderRadius: 16,
        width: '100%',
        maxWidth: 480,
        position: 'fixed',
        left: 0,
        boxShadow: elevation[3],
        border: `1px solid ${theme.outlineVariant}`,
        zIndex: 10,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', ...type.titleSmall }}>
        <div>{title}</div>
        <div style={{ marginLeft: 10, fontWeight: 500, color: theme.primary, fontVariantNumeric: 'tabular-nums' }}>{value.toFixed(2)}</div>
        <div style={{ flexGrow: 1 }} />
        <Button variant="text" onClick={resetToDefault} size="sm">{t('Default')}</Button>
        <Button variant="filled" onClick={onFinished} size="sm" style={{ marginLeft: 6 }}>{t('Done')}</Button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', marginTop: 4 }}>
        <input
          className="md-range"
          type="range"
          min="0"
          max="1000"
          step="1"
          value={((value - min) / (max - min)) * resolution}
          onChange={onChange}
        />
      </div>
    </div>
  );
});

export default ValueTuner;
