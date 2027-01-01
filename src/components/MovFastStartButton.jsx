import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Chip } from './ui';

import { withBlur } from '../util';


const MovFastStartButton = memo(({ movFastStart, toggleMovFastStart }) => {
  const { t } = useTranslation();

  return (
    <Chip selected={movFastStart} onClick={withBlur(toggleMovFastStart)} small>
      {movFastStart ? t('Yes') : t('No')}
    </Chip>
  );
});

export default MovFastStartButton;
