import React, { memo } from 'react';
import { motion } from 'framer-motion';

import { Delete, Save } from './components/Icons';

import { mySpring } from './animations';
import { saveColor, theme } from './colors';

const BetweenSegments = memo(({ start, end, duration, invertCutSegments }) => (
  <motion.div
    style={{
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: `${(start / duration) * 100}%`,
      width: `${((end - start) / duration) * 100}%`,
      display: 'flex',
      alignItems: 'center',
      pointerEvents: 'none',
    }}
    layout
    transition={mySpring}
  >
    <div style={{ flexGrow: 1, borderBottom: `1px dashed ${theme.outline}`, opacity: 0.6, marginLeft: 4, marginRight: 4 }} />
    {invertCutSegments ? (
      <Save style={{ color: saveColor, opacity: 0.9 }} size={14} />
    ) : (
      <Delete style={{ color: theme.onSurfaceVariant, opacity: 0.55 }} size={14} />
    )}
    <div style={{ flexGrow: 1, borderBottom: `1px dashed ${theme.outline}`, opacity: 0.6, marginLeft: 4, marginRight: 4 }} />
  </motion.div>
));

export default BetweenSegments;
