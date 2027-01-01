import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { IconButton } from './ui';
import { ChildCare } from './Icons';


const SimpleModeButton = memo(({ simpleMode, toggleSimpleMode, size = 20, style }) => {
  const { t } = useTranslation();

  return (
    <IconButton
      icon={ChildCare}
      size={size}
      active={simpleMode}
      onClick={toggleSimpleMode}
      title={t('Toggle advanced view')}
      style={style}
    />
  );
});

export default SimpleModeButton;
