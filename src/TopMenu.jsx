import React, {
  memo, useEffect, useRef, useState,
} from 'react';
import { useTranslation } from 'react-i18next';

import MergeExportButton from './components/MergeExportButton';
import LanguageToggle from './components/LanguageToggle';
import { Button, Chip, IconButton } from './components/ui';
import {
  ContentCut, Delete, List, Lock, LockOpen, Settings, VolumeOff, VolumeUp,
} from './components/Icons';

import { withBlur } from './util';
import { theme, type } from './theme';


// Below this width the text of the status chips is dropped so that the right-hand
// utility group (settings, language switch) always stays on screen.
const COMPACT_BREAKPOINT = 900;
// Below this width even the compact labels (format name, merge mode) no longer
// fit next to the utility group, so those collapse to icons as well.
const TIGHT_BREAKPOINT = 700;
// Last resort for very small windows: the track count also collapses, so the
// utility group can never be pushed off screen.
const ULTRA_BREAKPOINT = 560;

const TopMenu = memo(({
  filePath, copyAnyAudioTrack, toggleStripAudio,
  renderOutFmt, numStreamsToCopy, numStreamsTotal, setStreamsSelectorShown, toggleSettings,
  enabledOutSegments, autoMerge, setAutoMerge, autoDeleteMergedSegments, setAutoDeleteMergedSegments, isCustomFormatSelected, onOutFormatLockedClick, simpleMode, outFormatLocked,
  language, onChangeLanguage, cleanupFiles, openFiles,
}) => {
  const { t } = useTranslation();

  const rootRef = useRef();
  const [compact, setCompact] = useState(false);
  const [tight, setTight] = useState(false);
  const [ultra, setUltra] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    let raf;
    const measure = () => {
      const { offsetWidth } = el;
      const nextCompact = offsetWidth < COMPACT_BREAKPOINT;
      const nextTight = offsetWidth < TIGHT_BREAKPOINT;
      const nextUltra = offsetWidth < ULTRA_BREAKPOINT;
      setCompact((prev) => (prev === nextCompact ? prev : nextCompact));
      setTight((prev) => (prev === nextTight ? prev : nextTight));
      setUltra((prev) => (prev === nextUltra ? prev : nextUltra));
    };
    measure();
    // Defer observer callbacks to the next frame so sizing never triggers a
    // "ResizeObserver loop limit exceeded" window error.
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    });
    observer.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  let formatMaxWidth = 170;
  if (ultra) formatMaxWidth = 92;
  else if (tight) formatMaxWidth = 112;

  function renderFormatLock() {
    const Icon = outFormatLocked ? Lock : LockOpen;
    return (
      <IconButton
        icon={Icon}
        size={18}
        active={outFormatLocked}
        onClick={onOutFormatLockedClick}
        title={t('Lock/unlock output format')}
        style={{ marginLeft: 2 }}
      />
    );
  }

  return (
    <div ref={rootRef} style={{ display: 'flex', alignItems: 'center', flexGrow: 1, minWidth: 0, overflow: 'hidden' }}>
      {!filePath && (
        <div style={{ display: 'flex', alignItems: 'center', marginRight: 10, flexShrink: 0 }}>
          <ContentCut size={18} style={{ marginRight: 8, color: theme.primary }} />
          <span style={{ ...type.titleSmall, color: theme.onSurface }}>Lossless Cut Pro</span>
        </div>
      )}

      {filePath && (
        <>
          <Chip
            icon={List}
            onClick={withBlur(() => setStreamsSelectorShown(true))}
            title={`${t('Tracks')} (${numStreamsToCopy}/${numStreamsTotal})`}
          >
            {!ultra && (compact ? `(${numStreamsToCopy}/${numStreamsTotal})` : `${t('Tracks')} (${numStreamsToCopy}/${numStreamsTotal})`)}
          </Chip>

          <Chip
            icon={copyAnyAudioTrack ? VolumeUp : VolumeOff}
            selected={copyAnyAudioTrack}
            onClick={withBlur(toggleStripAudio)}
            title={`${t('Discard audio? Current:')} ${copyAnyAudioTrack ? t('Keep audio tracks') : t('Discard audio tracks')}`}
            style={{ marginLeft: 8 }}
          >
            {!compact && (copyAnyAudioTrack ? t('Keep audio') : t('Discard audio'))}
          </Chip>
        </>
      )}

      <div style={{ flexGrow: 1 }} />

      {filePath && (
        <>
          <div>{renderOutFmt({ style: { maxWidth: formatMaxWidth } })}</div>

          {!simpleMode && (isCustomFormatSelected || outFormatLocked) && renderFormatLock()}

          <div style={{ marginLeft: 8 }}>
            <MergeExportButton
              iconOnly={tight}
              autoMerge={autoMerge}
              enabledOutSegments={enabledOutSegments}
              setAutoMerge={setAutoMerge}
              autoDeleteMergedSegments={autoDeleteMergedSegments}
              setAutoDeleteMergedSegments={setAutoDeleteMergedSegments}
            />
          </div>
        </>
      )}

      <div style={{ width: 1, height: 24, background: theme.outlineVariant, opacity: 0.7, margin: tight ? '0 4px 0 6px' : '0 6px 0 10px', flexShrink: 0 }} />

      {/* Same action as File ▸ Open: native multi-select dialog, files enter the queue.
          Text-only button (no icon) so it reads as a plain action. */}
      <Button
        variant="tonal"
        size="sm"
        onClick={withBlur(openFiles)}
        title={`${t('Open')} (Ctrl+O)`}
        style={{ marginRight: 4, flexShrink: 0 }}
      >
        {t('Open')}
      </Button>

      <IconButton icon={Settings} onClick={toggleSettings} title={t('Settings')} />

      <LanguageToggle language={language} onChange={onChangeLanguage} style={{ marginLeft: 6 }} />

      {/* Destructive: close file and clean up — pinned to the top-right corner, red to stand out */}
      {!simpleMode && (
        <IconButton
          icon={Delete}
          danger
          onClick={cleanupFiles}
          title={t('Close file and clean up')}
          style={{ marginLeft: 6 }}
        />
      )}
    </div>
  );
});

export default TopMenu;
