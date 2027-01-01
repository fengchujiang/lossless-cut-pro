/* eslint-disable react/jsx-props-no-spreading */
import React from 'react';

// Material Symbols Rounded-style icon set, redrawn on a 24×24 grid.
// Outline icons use 1.8px rounded strokes; solid icons use filled paths.
// All icons inherit `currentColor`.

export const Svg = ({ size = 20, children, filled, style, className, ...rest }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={filled ? 'currentColor' : 'none'}
    stroke={filled ? 'none' : 'currentColor'}
    strokeWidth={filled ? undefined : 1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`md-ico${className ? ` ${className}` : ''}`}
    style={style}
    {...rest}
  >
    {children}
  </svg>
);

/* ---------------------------- play / transport ---------------------------- */

export const Play = (p) => (
  <Svg filled {...p}><path d="M8.6 5.6a.9.9 0 0 0-1.35.77v11.26a.9.9 0 0 0 1.35.77l9.6-5.63a.9.9 0 0 0 0-1.54z" /></Svg>
);

export const Pause = (p) => (
  <Svg {...p}>
    <path d="M8 5.5v13" strokeWidth="3.2" />
    <path d="M16 5.5v13" strokeWidth="3.2" />
  </Svg>
);

export const SkipPrevious = (p) => (
  <Svg {...p}>
    <path d="M6.5 5.5v13" strokeWidth="2.2" />
    <path d="M18.5 6.2a.6.6 0 0 0-.9-.5l-8.1 5.3a.6.6 0 0 0 0 1l8.1 5.3a.6.6 0 0 0 .9-.5z" fill="currentColor" stroke="none" />
  </Svg>
);

export const SkipNext = (p) => (
  <Svg {...p}>
    <path d="M17.5 5.5v13" strokeWidth="2.2" />
    <path d="M5.5 6.2a.6.6 0 0 1 .9-.5l8.1 5.3a.6.6 0 0 1 0 1l-8.1 5.3a.6.6 0 0 1-.9-.5z" fill="currentColor" stroke="none" />
  </Svg>
);

export const ArrowLeft = (p) => (
  <Svg {...p}><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></Svg>
);

export const ArrowRight = (p) => (
  <Svg {...p}><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></Svg>
);

export const ChevronLeft = (p) => (
  <Svg {...p}><path d="M14.5 6l-6 6 6 6" /></Svg>
);

export const ChevronRight = (p) => (
  <Svg {...p}><path d="M9.5 6l6 6-6 6" /></Svg>
);

/* --------------------------- cut points / segments --------------------------- */

// Bar on the left + arrow pointing into it: "set cut start"
export const CutStart = (p) => (
  <Svg {...p}>
    <path d="M5.5 5.5v13" strokeWidth="2.2" />
    <path d="M18 6.6a.6.6 0 0 0-.92-.5l-7.2 5.4a.6.6 0 0 0 0 1l7.2 5.4a.6.6 0 0 0 .92-.5z" fill="currentColor" stroke="none" />
  </Svg>
);

// Bar on the right + arrow pointing into it: "set cut end"
export const CutEnd = (p) => (
  <Svg {...p}>
    <path d="M18.5 5.5v13" strokeWidth="2.2" />
    <path d="M6 6.6a.6.6 0 0 1 .92-.5l7.2 5.4a.6.6 0 0 1 0 1l-7.2 5.4a.6.6 0 0 1-.92-.5z" fill="currentColor" stroke="none" />
  </Svg>
);

// Scissors — used for cutting / export-in-progress / empty-state
export const ContentCut = (p) => (
  <Svg {...p}>
    <circle cx="6.2" cy="6.2" r="2.6" />
    <circle cx="6.2" cy="17.8" r="2.6" />
    <path d="M8.3 7.6L19.5 17.6" />
    <path d="M8.3 16.4L19.5 6.4" />
  </Svg>
);

/* ------------------------------ export / files ------------------------------ */

export const Download = (p) => (
  <Svg {...p}>
    <path d="M12 4.5v11" />
    <path d="M7.5 11l4.5 4.5 4.5-4.5" />
    <path d="M5 19.5h14" />
  </Svg>
);

export const DownloadAll = (p) => (
  <Svg {...p}>
    <path d="M12 3.5v9.5" />
    <path d="M8.2 9.3L12 13l3.8-3.7" />
    <path d="M5 13v3.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V13" />
    <path d="M4.5 20.5h15" />
  </Svg>
);

export const Upload = (p) => (
  <Svg {...p}>
    <path d="M12 19.5v-11" />
    <path d="M7.5 13L12 8.5l4.5 4.5" />
    <path d="M5 4.5h14" />
  </Svg>
);

export const UploadFile = (p) => (
  <Svg {...p}>
    <path d="M6.5 3.5h7l4 4v13h-11z" />
    <path d="M13.5 3.5v4h4" />
    <path d="M12 17v-5.5" />
    <path d="M9.8 13.5L12 11.2l2.2 2.3" />
  </Svg>
);

export const Save = (p) => (
  <Svg {...p}>
    <path d="M5 4.5h11l3 3v12H5z" />
    <path d="M8 4.5v5h7v-5" />
    <path d="M8 19.5V14h8v5.5" />
  </Svg>
);

export const FolderOpen = (p) => (
  <Svg {...p}>
    <path d="M3.5 17.5V6.5a1.5 1.5 0 0 1 1.5-1.5h4.2l2 2.2h6.8a1.5 1.5 0 0 1 1.5 1.5v1.3" />
    <path d="M4.2 19.5l2.4-7.5h14.1a.8.8 0 0 1 .76 1.05l-1.9 6.45z" />
  </Svg>
);

export const ContentCopy = (p) => (
  <Svg {...p}>
    <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="1.8" />
    <path d="M15.5 5.5V5a1.5 1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 5v9A1.5 1.5 0 0 0 5 15.5h.5" />
  </Svg>
);

export const FileBinary = (p) => (
  <Svg {...p}>
    <path d="M6.5 3.5h7l4 4v13h-11z" />
    <path d="M13.5 3.5v4h4" />
    <path d="M9.5 12h.01M12.5 12h.01M9.5 16h.01M12.5 16h.01" strokeWidth="2.4" />
  </Svg>
);

// Open a media file: a page with an arrow pointing into it (distinct from the
// folder glyph used by the output-directory control).
export const FileOpen = (p) => (
  <Svg {...p}>
    <path d="M9.8 3.5h4.4l4.6 4.6v11.1a1.8 1.8 0 0 1-1.8 1.8H9.8a1.8 1.8 0 0 1-1.8-1.8V5.3a1.8 1.8 0 0 1 1.8-1.8z" />
    <path d="M14 3.6v4.6h4.7" />
    <path d="M2.8 12.5h5.4" />
    <path d="M6 10.3l2.2 2.2L6 14.7" />
  </Svg>
);

export const Subtitles = (p) => (
  <Svg {...p}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
    <path d="M7 11h4" /><path d="M13 11h4" /><path d="M7 14.5h7" />
  </Svg>
);

/* -------------------------------- editing -------------------------------- */

export const Delete = (p) => (
  <Svg {...p}>
    <path d="M5 7h14" />
    <path d="M9.5 4.5h5l1 2.5H8.5z" />
    <path d="M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L17.5 7" />
    <path d="M10 10.5v6.5" />
    <path d="M14 10.5v6.5" />
  </Svg>
);

// Trash can with swept lines: clears a whole list (task queue) in one go
export const DeleteSweep = (p) => (
  <Svg {...p}>
    <path d="M4 8h5" />
    <path d="M4 12h4" />
    <path d="M4 16h2.5" />
    <path d="M11.5 7h10" />
    <path d="M14.4 4.8h3.2l.7 2.2h-4.6z" />
    <path d="M12.4 7l.65 11.5a1.5 1.5 0 0 0 1.5 1.4h5a1.5 1.5 0 0 0 1.5-1.4L21.1 7" />
    <path d="M15.4 10.6v6" />
    <path d="M18.1 10.6v6" />
  </Svg>
);

export const Add = (p) => (
  <Svg {...p}><path d="M12 5v14" /><path d="M5 12h14" /></Svg>
);

export const Remove = (p) => (
  <Svg {...p}><path d="M5 12h14" /></Svg>
);

export const Close = (p) => (
  <Svg {...p}><path d="M6 6l12 12" /><path d="M18 6L6 18" /></Svg>
);

export const Check = (p) => (
  <Svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>
);

export const Label = (p) => (
  <Svg {...p}>
    <path d="M21.4 11.6l-9-9A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 .59 1.42l9 9a2 2 0 0 0 2.82 0l7-7a2 2 0 0 0 0-2.84z" />
    <circle cx="5.9" cy="6.9" r="1.3" />
  </Svg>
);

export const Sort = (p) => (
  <Svg {...p}>
    <path d="M4 7h10" /><path d="M4 12h7" /><path d="M4 17h4" />
    <path d="M17 7.5v10" /><path d="M14 14.5l3 3 3-3" />
  </Svg>
);

export const CallSplit = (p) => (
  <Svg {...p}>
    <path d="M14 4.5l2.29 2.29-2.88 2.88 1.42 1.42 2.88-2.88L20.5 11V4.5z" />
    <path d="M10 4.5H3.5V11l2.29-2.29 4.71 4.7V20h2v-8.7l-4.71-4.7z" />
  </Svg>
);

export const CallMerge = (p) => (
  <Svg {...p}>
    <path d="M17 20.41L18.41 19 15 15.59 13.59 17 17 20.41z" />
    <path d="M7.5 8h3.5v5.59l-5.41 6.4L7 20.41l6-6V8h3.5L12 3.5 7.5 8z" />
  </Svg>
);

export const Edit = (p) => (
  <Svg {...p}>
    <path d="M4 20h4L19 9l-4-4L4 16z" />
    <path d="M13.5 6.5l4 4" />
  </Svg>
);

export const RotateLeft = (p) => (
  <Svg {...p}>
    <path d="M5.2 13.5a7 7 0 1 0 2.2-6.2" />
    <path d="M4.4 4.2v4.4h4.4" />
    <path d="M12 10.2v3.1l2 1.2" />
  </Svg>
);

/* -------------------------------- media / av -------------------------------- */

export const VolumeUp = (p) => (
  <Svg {...p}>
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" />
    <path d="M15.5 9.2a4 4 0 0 1 0 5.6" />
    <path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8" />
  </Svg>
);

export const VolumeOff = (p) => (
  <Svg {...p}>
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" />
    <path d="M16 9.5l5 5" /><path d="M21 9.5l-5 5" />
  </Svg>
);

export const GraphicEq = (p) => (
  <Svg {...p}>
    <path d="M4 10v4" strokeWidth="2.2" />
    <path d="M8 6.5v11" strokeWidth="2.2" />
    <path d="M12 3.5v17" strokeWidth="2.2" />
    <path d="M16 7.5v9" strokeWidth="2.2" />
    <path d="M20 10v4" strokeWidth="2.2" />
  </Svg>
);

export const ViewCarousel = (p) => (
  <Svg {...p}>
    <rect x="7" y="5" width="10" height="14" rx="1.8" />
    <path d="M4 8.5v7" /><path d="M20 8.5v7" />
  </Svg>
);

export const Key = (p) => (
  <Svg {...p}>
    <circle cx="8" cy="15.5" r="3.6" />
    <path d="M10.6 12.9L19.5 4" />
    <path d="M16 7.5l2.8 2.8" />
    <path d="M18.8 4.7l2.3 2.3" />
  </Svg>
);

export const PhotoCamera = (p) => (
  <Svg {...p}>
    <path d="M9 4.5L7.6 6.8H4.5A1.5 1.5 0 0 0 3 8.3v9.2a1.5 1.5 0 0 0 1.5 1.5h15a1.5 1.5 0 0 0 1.5-1.5V8.3a1.5 1.5 0 0 0-1.5-1.5h-3.1L15 4.5z" />
    <circle cx="12" cy="12.8" r="3.3" />
  </Svg>
);

export const Videocam = (p) => (
  <Svg {...p}>
    <rect x="3" y="6.5" width="12.5" height="11" rx="2" />
    <path d="M15.5 10.5l5.5-3v9l-5.5-3z" />
  </Svg>
);

export const VideocamOff = (p) => (
  <Svg {...p}>
    <path d="M4 6.5h9.5a2 2 0 0 1 2 2v1.8l5.5-2.8v9l-5.5-2.8V15" />
    <path d="M4 6.5v11a2 2 0 0 0 2 2h9.5" />
    <path d="M3 3l18 18" />
  </Svg>
);

export const Block = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M6 6l12 12" />
  </Svg>
);

/* -------------------------------- interface -------------------------------- */

export const Info = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.5" />
    <path d="M12 7.5h.01" strokeWidth="2.4" />
  </Svg>
);

export const Settings = (p) => (
  <Svg {...p}>
    <path d="M19.4 12.9c.04-.3.06-.6.06-.9 0-.3-.02-.6-.07-.9l2-1.56a.5.5 0 0 0 .12-.62l-1.9-3.3a.5.5 0 0 0-.6-.22l-2.36.95a7.4 7.4 0 0 0-1.6-.93l-.36-2.5a.5.5 0 0 0-.48-.42h-3.8a.5.5 0 0 0-.48.42l-.36 2.5c-.58.24-1.11.56-1.6.93l-2.36-.95a.5.5 0 0 0-.6.22l-1.9 3.3a.5.5 0 0 0 .12.62l2 1.56c-.05.3-.09.6-.09.9s.02.6.07.9l-2 1.56a.5.5 0 0 0-.12.62l1.9 3.3c.12.22.38.3.6.22l2.36-.95c.5.38 1.02.7 1.6.93l.36 2.5c.04.24.24.42.48.42h3.8c.24 0 .44-.18.48-.42l.36-2.5c.58-.24 1.11-.56 1.6-.93l2.36.95c.22.08.48 0 .6-.22l1.9-3.3a.5.5 0 0 0-.12-.62l-2-1.56z" />
    <circle cx="12" cy="12" r="3.2" />
  </Svg>
);

export const Lock = (p) => (
  <Svg {...p}>
    <rect x="5" y="10.5" width="14" height="10" rx="1.8" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    <path d="M12 14.5v2.5" />
  </Svg>
);

export const LockOpen = (p) => (
  <Svg {...p}>
    <rect x="5" y="10.5" width="14" height="10" rx="1.8" />
    <path d="M8 10.5V7.5a4 4 0 0 1 7.7-1.4" />
    <path d="M12 14.5v2.5" />
  </Svg>
);

export const EventNote = (p) => (
  <Svg {...p}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 9.5h17" />
    <path d="M8.5 3.5V6" /><path d="M15.5 3.5V6" />
    <path d="M7.5 13h9" /><path d="M7.5 16.5h6" />
  </Svg>
);

export const ChildCare = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.8 10.6h.01M15.2 10.6h.01" strokeWidth="2.4" />
    <path d="M8.6 14.3c.9 1.4 2.1 2.1 3.4 2.1s2.5-.7 3.4-2.1" />
  </Svg>
);

export const Contrast = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" />
  </Svg>
);

export const ZoomIn = (p) => (
  <Svg {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L20 20" />
    <path d="M10.5 7.8v5.4" /><path d="M7.8 10.5h5.4" />
  </Svg>
);

export const ZoomOut = (p) => (
  <Svg {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L20 20" />
    <path d="M7.8 10.5h5.4" />
  </Svg>
);

// Comfort zoom (fit the timeline to a comfortable window): four corner brackets.
export const FitScreen = (p) => (
  <Svg {...p}>
    <path d="M4 9.5v-3A2.5 2.5 0 0 1 6.5 4h3" />
    <path d="M14.5 4h3A2.5 2.5 0 0 1 20 6.5v3" />
    <path d="M20 14.5v3a2.5 2.5 0 0 1-2.5 2.5h-3" />
    <path d="M9.5 20h-3A2.5 2.5 0 0 1 4 17.5v-3" />
  </Svg>
);

export const PanelRight = (p) => (
  <Svg {...p}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
    <path d="M15 4.5v15" />
  </Svg>
);

export const PanelRightClose = (p) => (
  <Svg {...p}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
    <path d="M15 4.5v15" />
    <path d="M11 9.5l2.5 2.5-2.5 2.5" />
  </Svg>
);

export const DragHandle = (p) => (
  <Svg {...p}>
    <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" strokeWidth="2.4" />
  </Svg>
);

export const List = (p) => (
  <Svg {...p}>
    <path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h10" />
  </Svg>
);

/* --------------------------------- status --------------------------------- */

export const CheckCircle = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.4l2.8 2.8 5.2-5.8" />
  </Svg>
);

export const Schedule = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 1.8" />
  </Svg>
);

export const Sync = (p) => (
  <Svg {...p}>
    <path d="M20 12a8 8 0 1 1-2.34-5.66" />
    <path d="M20 4v4h-4" />
  </Svg>
);

export const ErrorOutline = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V13" />
    <path d="M12 16.5h.01" strokeWidth="2.4" />
  </Svg>
);

export const Warning = (p) => (
  <Svg {...p}>
    <path d="M10.3 4.9L2.8 17.8a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.9a2 2 0 0 0-3.4 0z" />
    <path d="M12 9.5v4.5" />
    <path d="M12 17.2h.01" strokeWidth="2.4" />
  </Svg>
);
