import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Chip } from './ui';
import { FolderOpen } from './Icons';

import { withBlur } from '../util';


const CustomOutDirButton = memo(({ customOutDir, changeOutDir }) => {
  const { t } = useTranslation();

  return (
    <Chip
      icon={FolderOpen}
      selected={!!customOutDir}
      primary
      onClick={withBlur(changeOutDir)}
      title={customOutDir}
    >
      {customOutDir ? t('Working dir set') : t('Working dir unset')}
    </Chip>
  );
});

export default CustomOutDirButton;
