import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Chip } from './ui';
import { Key } from './Icons';

import { withBlur } from '../util';


const KeyframeCutButton = memo(({ keyframeCut, onClick }) => {
  const { t } = useTranslation();

  return (
    <Chip
      icon={Key}
      selected={keyframeCut}
      onClick={withBlur(onClick)}
      title={`${t('Cut mode is:')} ${keyframeCut ? t('Keyframe cut') : t('Normal cut')}`}
    >
      {keyframeCut ? t('Keyframe cut') : t('Normal cut')}
    </Chip>
  );
});

export default KeyframeCutButton;
