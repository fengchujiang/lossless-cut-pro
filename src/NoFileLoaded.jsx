import React, { memo } from 'react';

import i18n from 'i18next';
import { useTranslation, Trans } from 'react-i18next';

import SetCutpointButton from './components/SetCutpointButton';
import SimpleModeButton from './components/SimpleModeButton';
import { CutEnd, CutStart, UploadFile } from './components/Icons';
import { theme, type } from './theme';

const NoFileLoaded = memo(({ topBarHeight, bottomBarHeight, toggleHelp, currentCutSeg, simpleMode, toggleSimpleMode }) => {
  const { t } = useTranslation();

  return (
    <div
      className="no-user-select"
      style={{
        position: 'fixed',
        left: 16,
        right: 16,
        top: topBarHeight + 8,
        bottom: bottomBarHeight + 8,
        borderRadius: 24,
        border: `2px dashed ${theme.outlineVariant}`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          background: theme.surfaceContainerHigh,
          color: theme.primary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
        }}
      >
        <UploadFile size={36} />
      </div>

      <div style={{ ...type.titleLarge, fontWeight: 500, letterSpacing: 1.5, color: theme.onSurface, marginBottom: 8 }}>
        {t('DROP FILE(S)')}
      </div>

      <div
        role="button"
        onClick={toggleHelp}
        style={{ fontSize: 13, color: theme.onSurfaceVariant, marginBottom: 14, cursor: 'pointer' }}
      >
        <Trans>Press <kbd>H</kbd> for help</Trans>
      </div>

      {/* Inline flow (not flex): the cut point buttons, the two key hints and the
          sentence must stay on one text baseline with real gaps between them.
          The children order/shape must match the i18n key `<0></0> <2></2> or
          <4>I</4> <6>O</6> to set cutpoints`, otherwise the translation is lost. */}
      <div style={{ fontSize: 12, color: theme.onSurfaceVariant, lineHeight: '30px' }}>
        <Trans>
          <SetCutpointButton currentCutSeg={currentCutSeg} side="start" Icon={CutStart} style={{ verticalAlign: 'middle', marginRight: 6, borderLeftColor: 'transparent', borderRightColor: 'transparent' }} />
          {' '}
          <SetCutpointButton currentCutSeg={currentCutSeg} side="end" Icon={CutEnd} style={{ verticalAlign: 'middle', marginRight: 6, borderLeftColor: 'transparent', borderRightColor: 'transparent' }} />
          {' or '}
          <kbd>I</kbd>
          {' '}
          <kbd>O</kbd>
          {' to set cutpoints'}
        </Trans>
      </div>

      <div
        role="button"
        onClick={toggleSimpleMode}
        style={{
          display: 'flex', alignItems: 'center', marginTop: 12, fontSize: 12, color: theme.onSurfaceVariant, cursor: 'pointer',
        }}
      >
        {/* the icon handles the click itself, so stop it from bubbling into the row
            (otherwise the toggle fires twice and cancels itself out) */}
        <span
          role="presentation"
          onClick={(e) => e.stopPropagation()}
          style={{ display: 'flex', alignItems: 'center', marginRight: 4 }}
        >
          <SimpleModeButton simpleMode={simpleMode} toggleSimpleMode={toggleSimpleMode} size={16} />
        </span>
        {simpleMode ? i18n.t('to show advanced view') : i18n.t('to show simple view')}
      </div>
    </div>
  );
});

export default NoFileLoaded;
