import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Chip, IconButton } from './components/ui';
import {
  DownloadAll, FolderOpen, PhotoCamera, RotateLeft,
} from './components/Icons';

import ExportButton from './components/ExportButton';
import ToggleExportConfirm from './components/ToggleExportConfirm';
import { withBlur } from './util';
import { theme } from './colors';


const RightMenu = memo(({
  isRotationSet, rotation, areWeCutting, increaseRotation, renderCaptureFormatButton,
  capture, onExportPress, onExportAllPress, batchExportCount, enabledOutSegments, hasVideo, autoMerge, exportConfirmEnabled, toggleExportConfirmEnabled,
  simpleMode, compact = false, ultra = false, micro = false, customOutDir, changeOutDir,
}) => {
  const rotationStr = `${rotation}°`;
  const gapSm = compact ? 0 : 2;
  const gapMd = compact ? 0 : 4;

  const { t } = useTranslation();

  return (
    <div className="no-user-select" style={{ display: 'flex', alignItems: 'center', padding: '0 2px' }}>
      {/* Output directory lives here (bottom-right), next to the export actions it
          affects. Label collapses to the icon on narrow windows. */}
      <Chip
        icon={FolderOpen}
        selected={!!customOutDir}
        primary
        onClick={withBlur(changeOutDir)}
        title={customOutDir || t('Working directory')}
        style={{ marginRight: gapMd + 4, flexShrink: 0 }}
      >
        {!compact && (customOutDir ? t('Working dir set') : t('Working dir unset'))}
      </Chip>

      {/* micro: drop secondary icon buttons so the two labelled export buttons never clip */}
      {hasVideo && !micro && (
        <>
          {isRotationSet && (
            <span
              style={{
                textAlign: 'right',
                fontSize: 12,
                fontWeight: 500,
                fontVariantNumeric: 'tabular-nums',
                color: theme.primary,
              }}
            >
              {rotationStr}
            </span>
          )}
          <IconButton
            icon={RotateLeft}
            active={isRotationSet}
            onClick={increaseRotation}
            title={`${t('Set output rotation. Current: ')} ${isRotationSet ? rotationStr : t('Don\'t modify')}`}
            style={{ marginLeft: gapSm }}
          />
        </>
      )}

      {hasVideo && (
        <>
          {!ultra && <div style={{ marginLeft: gapMd, flexShrink: 0 }}>{renderCaptureFormatButton()}</div>}

          {!micro && (
            <IconButton
              icon={PhotoCamera}
              onClick={capture}
              title={`${t('Capture frame')} (C)`}
              style={{ marginLeft: gapSm, flexShrink: 0 }}
            />
          )}
        </>
      )}

      {!simpleMode && !micro && (
        <ToggleExportConfirm
          exportConfirmEnabled={exportConfirmEnabled}
          toggleExportConfirmEnabled={toggleExportConfirmEnabled}
          style={{ marginLeft: gapMd }}
        />
      )}

      <Button
        variant="success-tonal"
        size={compact ? 'sm' : 'md'}
        icon={DownloadAll}
        iconSize={compact ? 16 : 18}
        onClick={onExportAllPress}
        title={batchExportCount > 0 ? `${t('Export all files in the queue')} (${batchExportCount})` : t('Export all files in the queue')}
        style={{ marginLeft: gapMd, flexShrink: 0 }}
      >
        {t('Export all')}
        {batchExportCount > 0 && (
          <span
            style={{
              display: 'inline-block',
              marginLeft: 6,
              minWidth: 18,
              height: 18,
              padding: '0 5px',
              borderRadius: 9,
              background: theme.success,
              color: theme.onSuccess,
              fontSize: 11,
              fontWeight: 700,
              lineHeight: '18px',
              textAlign: 'center',
              boxSizing: 'border-box',
            }}
          >
            {batchExportCount}
          </span>
        )}
      </Button>

      <ExportButton
        enabledOutSegments={enabledOutSegments}
        areWeCutting={areWeCutting}
        autoMerge={autoMerge}
        onClick={onExportPress}
        compact={compact}
      />
    </div>
  );
});

export default RightMenu;
