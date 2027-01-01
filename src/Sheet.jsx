import React, { memo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

import { IconButton } from './components/ui';
import { Close } from './components/Icons';
import { theme, elevation, metrics, type } from './theme';

// M3 dialog shell — see design.md §5.8.
// Structure: scrim → panel (fixed header / scrollable body / optional footer).
// Every modal in the app must use this shell so paddings and radii stay identical.

// Sheets can open on top of each other (e.g. Tracks opened from the Export
// options sheet, or metadata editors opened from Tracks). With an equal z-index
// the later sheet in the DOM wins, which is not always the one opened last, so
// every sheet gets a fresh increasing z-index each time it becomes visible.
let sheetDepth = 0;

const containerStyle = {
  position: 'fixed',
  left: 0,
  right: 0,
  top: 0,
  bottom: 0,
  zIndex: 10,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px 20px',
  boxSizing: 'border-box',
};

const panelStyle = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: metrics.dialogMaxWidth,
  maxHeight: 'calc(100vh - 48px)',
  overflow: 'hidden',
  boxSizing: 'border-box',
  background: theme.surfaceContainerHigh,
  color: theme.onSurface,
  borderRadius: metrics.dialogRadius,
  boxShadow: elevation[3],
};

const Sheet = memo(({
  visible, onClosePress, title, subtitle, footer, maxWidth, children, style,
}) => {
  const { t } = useTranslation();

  const zIndexRef = useRef(10);
  const wasVisibleRef = useRef(false);
  // Assign the stacking order synchronously on the render that opens the sheet,
  // so it never flashes underneath an already open sheet.
  if (visible && !wasVisibleRef.current) {
    sheetDepth += 1;
    zIndexRef.current = 10 + sheetDepth;
  }
  wasVisibleRef.current = visible;

  // NOTE: no AnimatePresence here on purpose. In this Electron/Chromium runtime the
  // exit pass of AnimatePresence never completes, so a closed sheet kept its
  // full-screen fixed/scrim node mounted at opacity 0 and swallowed every click.
  // Conditional rendering removes the node synchronously when the sheet closes.
  return (
    <>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          style={{ ...containerStyle, zIndex: zIndexRef.current, background: theme.scrim }}
          onClick={onClosePress}
        >
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            style={{ ...panelStyle, ...(maxWidth ? { maxWidth } : null), ...style }}
            onClick={(e) => e.stopPropagation()}
          >
            {title ? (
              <div className="md-dialog__header">
                <div style={{ flexGrow: 1, minWidth: 0 }}>
                  <div style={{ ...type.titleLarge, color: theme.onSurface }}>{title}</div>
                  {subtitle && (
                    <div style={{ ...type.bodySmall, color: theme.onSurfaceVariant, marginTop: 2 }}>{subtitle}</div>
                  )}
                </div>
                <IconButton icon={Close} onClick={onClosePress} title={t('Close')} />
              </div>
            ) : (
              <IconButton
                icon={Close}
                onClick={onClosePress}
                title={t('Close')}
                style={{ position: 'absolute', top: 14, right: 14, zIndex: 1 }}
              />
            )}

            <div className="md-dialog__body">{children}</div>

            {footer && <div className="md-dialog__footer">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </>
  );
});

export default Sheet;
