// Material Design 3 (Material You) design tokens — dark scheme
// Seeded from the app's original cyan brand color (hsl(194, 78%, 47%)).
// Keep in sync with the CSS custom properties in src/main.css.

export const theme = {
  // Primary
  primary: '#7AD4F5',
  onPrimary: '#003545',
  primaryContainer: '#004D63',
  onPrimaryContainer: '#BFE9FF',

  // Secondary
  secondary: '#B4CAD6',
  onSecondary: '#1F333D',
  secondaryContainer: '#354A54',
  onSecondaryContainer: '#D0E6F2',

  // Tertiary
  tertiary: '#C2C6E8',
  onTertiary: '#2B3049',
  tertiaryContainer: '#424765',
  onTertiaryContainer: '#DEE0FF',

  // Semantic roles (not part of the official M3 palette, derived in the same tonal style)
  success: '#7EDC9E',
  onSuccess: '#00391C',
  successContainer: '#005229',
  onSuccessContainer: '#9AF9B6',
  warning: '#F5C26B',
  onWarning: '#412D00',
  warningContainer: '#5D4300',
  onWarningContainer: '#FFE0A3',
  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',

  // Surfaces
  surface: '#0D1418',
  surfaceDim: '#0D1418',
  surfaceBright: '#333A3E',
  surfaceContainerLowest: '#080F13',
  surfaceContainerLow: '#151C20',
  surfaceContainer: '#192024',
  surfaceContainerHigh: '#232A2E',
  surfaceContainerHighest: '#2E3539',

  // On-surface / outlines
  onSurface: '#DEE3E7',
  surfaceVariant: '#3F484D',
  onSurfaceVariant: '#BEC8CE',
  outline: '#889297',
  outlineVariant: '#3F484D',

  // Inverse
  inverseSurface: '#DEE3E7',
  inverseOnSurface: '#2B3135',
  inversePrimary: '#006684',

  scrim: 'rgba(0, 0, 0, 0.55)',
};

// M3 shape scale (px)
export const shape = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 28,
  full: 9999,
};

// M3 elevation (dark scheme — luminance carries most of the depth)
export const elevation = {
  0: 'none',
  1: '0 1px 2px rgba(0,0,0,0.30), 0 1px 3px 1px rgba(0,0,0,0.15)',
  2: '0 1px 2px rgba(0,0,0,0.30), 0 2px 6px 2px rgba(0,0,0,0.15)',
  3: '0 1px 3px rgba(0,0,0,0.30), 0 4px 8px 3px rgba(0,0,0,0.15)',
  4: '0 2px 3px rgba(0,0,0,0.30), 0 6px 10px 4px rgba(0,0,0,0.15)',
};

// M3 motion
export const motion = {
  easingStandard: 'cubic-bezier(0.2, 0, 0, 1)',
  easingEmphasized: 'cubic-bezier(0.2, 0, 0, 1)',
  durationShort: 150,
  durationMedium: 250,
  durationLong: 400,
  // framer-motion spring ~ M3 emphasized
  spring: { type: 'spring', stiffness: 400, damping: 34, mass: 0.9 },
};

// M3 type scale — densified for a desktop tool (see design.md §2.2 / §2.3).
// Only two deviations from the official scale: dialog title 22 → 20 and
// list/label size 14 → 13. Everything else keeps the M3 ratios.
export const type = {
  titleLarge: { fontSize: 20, lineHeight: '26px', fontWeight: 500 },
  titleMedium: { fontSize: 15, lineHeight: '22px', fontWeight: 500 },
  titleSmall: { fontSize: 13, lineHeight: '18px', fontWeight: 500 },
  labelLarge: { fontSize: 13, lineHeight: '18px', fontWeight: 500 },
  labelMedium: { fontSize: 12, lineHeight: '16px', fontWeight: 500 },
  labelSmall: { fontSize: 11, lineHeight: '16px', fontWeight: 500, letterSpacing: 0.6 },
  bodyMedium: { fontSize: 13, lineHeight: '20px', fontWeight: 400 },
  bodySmall: { fontSize: 12, lineHeight: '17px', fontWeight: 400 },
};

// 4pt spacing grid (design.md §3.1)
export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Region heights & control sizes (design.md §3.2 / §5). Components must read
// these instead of hard-coding numbers, otherwise the bottom bar drifts.
export const metrics = {
  topBarHeight: 48,
  timelineTopPad: 4,
  timelineHeight: 36,
  controlsRowHeight: 44,
  // 40px control band + 16px bottom breathing room (≈ half a 32px button), so
  // the bottom row no longer sits flush against the window edge.
  menuRowHeight: 56,
  menuRowBottomPad: 16,
  bottomBarBaseHeight: 4 + 36 + 44 + 56,
  queueWidth: 230,
  queueCollapsedWidth: 24,
  sideBarWidth: 210,
  iconButton: { small: 28, default: 32, large: 40 },
  button: { small: 28, default: 32, large: 40 },
  chip: { small: 28, default: 32 },
  dialogRadius: 28,
  dialogMaxWidth: 780,
};

export const fontFamily = "Roboto, 'Segoe UI', 'Microsoft YaHei', 'PingFang SC', system-ui, sans-serif";
