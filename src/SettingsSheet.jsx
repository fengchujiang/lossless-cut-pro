import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import Sheet from './Sheet';

const SettingsSheet = memo(({ visible, onTogglePress, renderSettings }) => {
  const { t } = useTranslation();

  return (
    <Sheet
      visible={visible}
      onClosePress={onTogglePress}
      title={t('Settings')}
      maxWidth={720}
    >
      {renderSettings()}
    </Sheet>
  );
});

export default SettingsSheet;
