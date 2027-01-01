/* eslint-disable react/jsx-props-no-spreading */
import React, { memo } from 'react';

import { theme } from '../theme';

// M3-style emphasis token for values inside dialogs (replaces the old orange highlight)
const HighlightedText = memo(({ children, style, ...props }) => (
  <span
    {...props}
    style={{
      background: theme.primaryContainer,
      color: theme.onPrimaryContainer,
      borderRadius: 6,
      padding: '1px 6px',
      fontWeight: 500,
      ...style,
    }}
  >
    {children}
  </span>
));

export default HighlightedText;
