import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import SimpleModeButton from './components/SimpleModeButton';
import { IconButton, SelectField } from './components/ui';
import { Contrast, FitScreen } from './components/Icons';
import { withBlur, toast } from './util';
import { theme } from './colors';


// compact: tighter gaps (narrow window or task queue open)
// ultra: also hide the secondary controls (comfort zoom + zoom level) so the
//        essential ones (simple mode, keep/discard) always stay on screen
const LeftMenu = memo(({
  zoom, setZoom, comfortZoom, invertCutSegments, setInvertCutSegments, toggleComfortZoom, simpleMode, toggleSimpleMode,
  compact = false, ultra = false,
}) => {
  const { t } = useTranslation();

  function onInvertClick() {
    setInvertCutSegments((v) => {
      const newVal = !v;
      if (newVal) toast.fire({ title: t('When you export, selected segments on the timeline will be REMOVED - the surrounding areas will be KEPT') });
      else toast.fire({ title: t('When you export, selected segments on the timeline will be KEPT - the surrounding areas will be REMOVED.') });
      return newVal;
    });
  }

  const zoomOptions = Array(13).fill().map((unused, z) => 2 ** z);

  // Wheel / keyboard zoom can land on a level that is not a power of two. Inject it as
  // an extra option so the select stays the single, always-accurate zoom readout.
  const selectOptions = zoomOptions.includes(zoom) ? zoomOptions : [...zoomOptions, zoom].sort((a, b) => a - b);

  const isComfortZoom = typeof comfortZoom === 'number' && Math.abs(zoom - comfortZoom) < 0.01;

  let zoomSelectGap = 6;
  if (ultra) zoomSelectGap = 0;
  else if (compact) zoomSelectGap = 4;

  // Rotate the contrast icon so the filled half points at the kept side
  const ContrastIcon = ({ size }) => (
    <motion.span
      style={{ display: 'inline-flex' }}
      animate={{ rotate: invertCutSegments ? 0 : 180 }}
      transition={{ duration: 0.3 }}
    >
      <Contrast size={size} />
    </motion.span>
  );

  return (
    <div className="no-user-select" style={{ display: 'flex', alignItems: 'center', padding: '0 2px' }}>
      <SimpleModeButton simpleMode={simpleMode} toggleSimpleMode={toggleSimpleMode} />

      {!simpleMode && (
        <IconButton
          icon={ContrastIcon}
          active={invertCutSegments}
          onClick={onInvertClick}
          title={invertCutSegments ? t('Discard selected segments') : t('Keep selected segments')}
        />
      )}

      {!simpleMode && (
        <>
          {!ultra && (
            <div style={{ width: 1, height: 20, background: theme.outlineVariant, opacity: 0.6, margin: compact ? '0 4px' : '0 8px', flexShrink: 0 }} />
          )}

          {!ultra && (
            <IconButton
              icon={FitScreen}
              small
              active={isComfortZoom}
              onClick={toggleComfortZoom}
              title={t('Comfort zoom (toggle 1x and auto)')}
            />
          )}

          <SelectField
            value={String(zoom)}
            onChange={withBlur((e) => setZoom(parseFloat(e.target.value)))}
            title={t('Zoom level')}
            placeholder={`${t('Zoom level')}…`}
            options={selectOptions.map((val) => ({ value: val, label: `${Number(val.toFixed(2))}x` }))}
            style={{ width: compact ? 54 : 66, marginLeft: zoomSelectGap, flexShrink: 0 }}
          />
        </>
      )}
    </div>
  );
});

export default LeftMenu;
