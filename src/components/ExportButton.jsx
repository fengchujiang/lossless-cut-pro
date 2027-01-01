import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from './ui';
import { ContentCut, Download } from './Icons';


// "Export selected": exports only the currently opened/selected file
const ExportButton = memo(({ enabledOutSegments, areWeCutting, autoMerge, onClick, compact = false }) => {
  const CutIcon = areWeCutting ? ContentCut : Download;

  const { t } = useTranslation();

  let exportButtonTitle = t('Export');
  if (enabledOutSegments.length === 1) {
    exportButtonTitle = t('Export selection');
  } else if (enabledOutSegments.length > 1) {
    exportButtonTitle = t('Export {{ num }} segments', { num: enabledOutSegments.length });
  }

  const exportButtonText = autoMerge && enabledOutSegments && enabledOutSegments.length > 1
    ? t('Export selected+merge')
    : t('Export selected');

  return (
    <Button
      variant="filled"
      size={compact ? 'sm' : 'md'}
      icon={CutIcon}
      onClick={onClick}
      title={exportButtonTitle}
      iconSize={compact ? 16 : 18}
      style={{ marginLeft: compact ? 4 : 8, fontWeight: 500 }}
    >
      {exportButtonText}
    </Button>
  );
});

export default ExportButton;
