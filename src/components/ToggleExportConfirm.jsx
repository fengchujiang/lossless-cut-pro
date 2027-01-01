import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { IconButton } from './ui';
import { EventNote } from './Icons';


const ToggleExportConfirm = memo(({ exportConfirmEnabled, toggleExportConfirmEnabled, size = 20, style }) => {
  const { t } = useTranslation();

  return (
    <IconButton
      icon={EventNote}
      size={size}
      active={exportConfirmEnabled}
      onClick={toggleExportConfirmEnabled}
      title={t('Show export options screen before exporting?')}
      style={style}
    />
  );
});

export default ToggleExportConfirm;
