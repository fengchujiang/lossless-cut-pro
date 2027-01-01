import React, { memo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useAnimation } from 'framer-motion';

import { ContentCopy } from './Icons';

const electron = window.require('electron');
const { clipboard } = electron;

const CopyClipboardButton = memo(({ text, style }) => {
  const { t } = useTranslation();

  const animation = useAnimation();

  const onClick = useCallback(() => {
    clipboard.writeText(text);
    animation.start({
      scale: [1, 1.6, 1],
      transition: { duration: 0.3 },
    });
  }, [animation, text]);

  return (
    <motion.span animate={animation} style={{ display: 'inline-flex', verticalAlign: 'middle', ...style }}>
      <button
        type="button"
        className="md-icon-btn md-sm"
        title={t('Copy to clipboard')}
        aria-label={t('Copy to clipboard')}
        onClick={onClick}
      >
        <ContentCopy size={16} />
      </button>
    </motion.span>
  );
});

export default CopyClipboardButton;
