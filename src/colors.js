import { theme } from './theme';

// Legacy color exports, remapped onto the Material 3 dark scheme in theme.js.
export const saveColor = theme.success;
export const primaryColor = theme.primary;
export const primaryTextColor = theme.primary;
export const waveformColor = '#ffffff'; // Must be hex because used by ffmpeg
export const controlsBackground = theme.surfaceContainer;
export const timelineBackground = theme.surfaceContainerHighest;

export { theme };
