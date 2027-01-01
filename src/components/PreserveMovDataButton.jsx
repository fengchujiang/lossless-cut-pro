import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Chip } from './ui';

import { withBlur } from '../util';


const PreserveMovDataButton = memo(({ preserveMovData, togglePreserveMovData }) => {
  const { t } = useTranslation();

  return (
    <Chip selected={preserveMovData} onClick={withBlur(togglePreserveMovData)} small>
      {preserveMovData ? t('Yes') : t('No')}
    </Chip>
  );
});

export default PreserveMovDataButton;
