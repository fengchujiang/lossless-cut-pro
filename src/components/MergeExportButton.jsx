import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Chip } from './ui';
import { CallMerge, CallSplit } from './Icons';

import { withBlur } from '../util';


const MergeExportButton = memo(({
  autoMerge, enabledOutSegments, setAutoMerge, autoDeleteMergedSegments, setAutoDeleteMergedSegments, iconOnly = false,
}) => {
  const { t } = useTranslation();

  let effectiveMode;
  let title;
  let description;
  if (autoMerge && autoDeleteMergedSegments) {
    effectiveMode = 'merge';
    title = t('Merge cuts');
    description = t('Auto merge segments to one file after export');
  } else if (autoMerge) {
    effectiveMode = 'merge+separate';
    title = t('Merge & Separate');
    description = t('Auto merge segments to one file after export, but keep segments too');
  } else {
    effectiveMode = 'separate';
    title = t('Separate files');
    description = t('Export to separate files');
  }

  function onClick() {
    switch (effectiveMode) {
      case 'merge': {
        setAutoDeleteMergedSegments(false);
        break;
      }
      case 'merge+separate': {
        setAutoMerge(false);
        break;
      }
      case 'separate': {
        setAutoMerge(true);
        setAutoDeleteMergedSegments(true);
        break;
      }
      default:
    }
  }

  const Icon = autoMerge ? CallMerge : CallSplit;

  return (
    <Chip
      icon={Icon}
      selected={autoMerge}
      onClick={withBlur(onClick)}
      title={description}
      style={{ opacity: enabledOutSegments && enabledOutSegments.length < 2 ? 0.5 : undefined }}
    >
      {!iconOnly && title}
    </Chip>
  );
});

export default MergeExportButton;
