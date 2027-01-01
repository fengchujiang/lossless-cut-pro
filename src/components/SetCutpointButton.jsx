import React from 'react';

import { getSegColors } from '../util/colors';
import { theme } from '../theme';

// Cut point button: keeps the segment color coding of the timeline, drawn in an
// M3 square icon-button shell (rounded 8px, state layer on hover).
const SetCutpointButton = ({ currentCutSeg, side, Icon, onClick, title, style }) => {
  const { segBorderColor: currentSegBorderColor } = getSegColors(currentCutSeg);

  const start = side === 'start';
  // Longhand border properties only: mixing the borderLeft/borderRight shorthands with
  // a borderColor longhand (e.g. from NoFileLoaded) triggers React's shorthand/longhand
  // style collision warning on rerender.
  const borderColor = start ? currentSegBorderColor : 'transparent';
  const otherBorderColor = start ? 'transparent' : currentSegBorderColor;

  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className="md-icon-btn md-flat"
      style={{
        width: 28,
        height: 28,
        color: theme.onSurface,
        background: theme.surfaceContainerHighest,
        borderLeftWidth: 3,
        borderLeftStyle: 'solid',
        borderLeftColor: borderColor,
        borderRightWidth: 3,
        borderRightStyle: 'solid',
        borderRightColor: otherBorderColor,
        ...style,
      }}
    >
      <Icon size={14} />
    </button>
  );
};

export default SetCutpointButton;
