import React, { memo, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getSegColors } from './util/colors';
import { formatDuration, parseDuration } from './util/duration';
import { errorToast } from './util';
import useRepeatPress from './hooks/useRepeatPress';
import SetCutpointButton from './components/SetCutpointButton';
import { IconButton } from './components/ui';
import {
  ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, CutEnd, CutStart, GraphicEq, Key,
  Pause, Play, SkipNext, SkipPrevious, ViewCarousel,
} from './components/Icons';
import { theme } from './colors';

// Below this width the single-line advanced control set no longer fits. Instead
// of dropping buttons (as an earlier revision did), the jump cluster moves to a
// second row so every advanced control stays reachable at any window width.
const SINGLE_ROW_MIN = 780;
// Below this width the transport row switches to denser sizes so it still fits
// even with the task queue drawer open on a small window.
const DENSE_MAX = 500;

const TRANSPORT_ROW_HEIGHT = 44;
const JUMP_ROW_HEIGHT = 32;

const TimelineControls = memo(({
  seekAbs, currentSegIndexSafe, cutSegments, currentCutSeg, setCutStart, setCutEnd,
  setCurrentSegIndex, cutStartTimeManual, setCutStartTimeManual, cutEndTimeManual, setCutEndTimeManual,
  duration, jumpCutEnd, jumpCutStart, startTimeOffset, setCutTime, currentApparentCutSeg,
  playing, shortStep, togglePlay, setTimelineMode, hasAudio, hasVideo, timelineMode,
  keyframesEnabled, toggleKeyframesEnabled, seekClosestKeyframe, simpleMode, onExtraHeightChange,
}) => {
  const { t } = useTranslation();

  const rowRef = useRef();
  const [rowWidth, setRowWidth] = useState(null);

  // Holding the frame-step buttons keeps stepping, exactly like clicking them
  // over and over (first step immediately, then a steady repeat).
  const frameBackPress = useRepeatPress(() => shortStep(-1));
  const frameForwardPress = useRepeatPress(() => shortStep(1));

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return undefined;

    let raf;
    const measure = () => setRowWidth((prev) => (prev === el.offsetWidth ? prev : el.offsetWidth));
    measure();

    if (typeof ResizeObserver === 'undefined') return undefined;

    // Defer observer callbacks to the next frame to avoid ResizeObserver loop errors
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

  // undefined until measured, so the very first paint never flickers into the
  // wrong layout.
  const measured = rowWidth != null && rowWidth > 0;
  const advanced = !simpleMode;
  const twoRows = advanced && measured && rowWidth < SINGLE_ROW_MIN;
  const dense = measured && rowWidth < DENSE_MAX;

  // Tell App how much taller the bottom bar got, so the preview / timeline
  // (which are positioned against bottomBarHeight) stay in sync.
  const extraHeight = twoRows ? JUMP_ROW_HEIGHT : 0;
  useEffect(() => {
    if (onExtraHeightChange) onExtraHeightChange(extraHeight);
  }, [extraHeight, onExtraHeightChange]);
  useEffect(() => () => {
    if (onExtraHeightChange) onExtraHeightChange(0);
  }, [onExtraHeightChange]);

  let inputWidth = 106;
  if (dense) inputWidth = 82;
  else if (twoRows) inputWidth = 96;
  const inputFont = dense ? 11 : 12;
  const smallBtnStyle = dense ? { width: 26, height: 26 } : undefined;
  const cutGap = dense ? 2 : 4;
  const smallIconSize = dense ? 16 : 18;

  function renderJumpCutpointButton(direction) {
    const newIndex = currentSegIndexSafe + direction;
    const seg = cutSegments[newIndex];

    const colors = seg ? getSegColors(seg) : { segActiveBgColor: 'rgba(255,255,255,0.12)', segBorderColor: 'rgba(255,255,255,0.45)' };

    return (
      <button
        type="button"
        title={`${direction > 0 ? t('Select next segment') : t('Select previous segment')} (${newIndex + 1})`}
        aria-label={`${direction > 0 ? t('Select next segment') : t('Select previous segment')} (${newIndex + 1})`}
        onClick={() => seg && setCurrentSegIndex(newIndex)}
        style={{
          width: 22,
          height: 22,
          margin: '0 2px',
          padding: 0,
          flexShrink: 0,
          borderRadius: 7,
          border: `1.5px solid ${colors.segBorderColor}`,
          background: colors.segActiveBgColor,
          color: '#fff',
          fontSize: 11,
          fontWeight: 700,
          lineHeight: 1,
          cursor: 'pointer',
          opacity: seg ? 1 : 0.5,
          fontFamily: 'inherit',
        }}
      >
        {newIndex + 1}
      </button>
    );
  }

  function renderCutTimeInput(type) {
    const isStart = type === 'start';

    const cutTimeManual = isStart ? cutStartTimeManual : cutEndTimeManual;
    const cutTime = isStart ? currentApparentCutSeg.start : currentApparentCutSeg.end;
    const setCutTimeManual = isStart ? setCutStartTimeManual : setCutEndTimeManual;

    const isCutTimeManualSet = () => cutTimeManual !== undefined;

    function parseAndSetCutTime(text) {
      // Not a valid duration? Only set manual
      const timeWithOffset = parseDuration(text);
      if (timeWithOffset === undefined) {
        setCutTimeManual(text);
        return;
      }

      setCutTimeManual();

      const timeWithoutOffset = Math.max(timeWithOffset - startTimeOffset, 0);
      try {
        setCutTime(type, timeWithoutOffset);
        seekAbs(timeWithoutOffset);
      } catch (err) {
        // Keep the invalid text visible (error color) and tell the user why it was rejected
        setCutTimeManual(text);
        errorToast(err.message);
        console.error('Cannot set cut time', err);
      }
    }

    function handleCutTimeInput(text) {
      // Allow the user to erase to reset
      if (text.length === 0) {
        setCutTimeManual();
        return;
      }

      parseAndSetCutTime(text);
    }

    async function handleCutTimePaste(e) {
      e.preventDefault();

      try {
        const clipboardData = e.clipboardData.getData('Text');
        parseAndSetCutTime(clipboardData);
      } catch (err) {
        console.error(err);
      }
    }

    return (
      <input
        className="md-input"
        style={{
          width: inputWidth,
          fontSize: inputFont,
          marginLeft: isStart ? 0 : 4,
          marginRight: isStart ? 4 : 0,
          flexShrink: 0,
          color: isCutTimeManualSet() ? theme.error : undefined,
        }}
        type="text"
        title={isStart ? t('Manually input cut start point') : t('Manually input cut end point')}
        onChange={e => handleCutTimeInput(e.target.value)}
        onPaste={handleCutTimePaste}
        value={isCutTimeManualSet()
          ? cutTimeManual
          : formatDuration({ seconds: cutTime + startTimeOffset })}
      />
    );
  }

  const PlayPauseIcon = playing ? Pause : Play;

  const renderSkipPrevious = () => (
    <IconButton
      icon={SkipPrevious}
      size={smallIconSize}
      onClick={() => seekAbs(0)}
      title={t('Jump to start of video')}
    />
  );
  const renderJumpCutStart = () => (
    <IconButton
      icon={ChevronLeft}
      size={smallIconSize}
      onClick={jumpCutStart}
      title={t('Jump to cut start')}
      style={{ marginLeft: 2 }}
    />
  );
  const renderJumpCutEnd = () => (
    <IconButton
      icon={ChevronRight}
      size={smallIconSize}
      onClick={jumpCutEnd}
      title={t('Jump to cut end')}
      style={{ marginLeft: 2 }}
    />
  );
  const renderSkipNext = () => (
    <IconButton
      icon={SkipNext}
      size={smallIconSize}
      onClick={() => seekAbs(duration)}
      title={t('Jump to end of video')}
    />
  );

  // The jump cluster (upstream: advanced mode only) is rendered either inline in
  // the single transport row or as its own row when the bar is too narrow.
  const inlineJumps = advanced && !twoRows;

  return (
    <div
      ref={rowRef}
      className="no-user-select md-controls"
      style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', boxSizing: 'border-box' }}
    >
      {twoRows && (
        <div
          className="md-controls-jump-row"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: JUMP_ROW_HEIGHT,
            padding: '0 8px',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          {renderSkipPrevious()}
          {renderJumpCutpointButton(-1)}
          {renderJumpCutStart()}
          <div style={{ width: 8 }} />
          {renderJumpCutEnd()}
          {renderJumpCutpointButton(1)}
          {renderSkipNext()}
        </div>
      )}

      <div
        className="md-controls-row"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: TRANSPORT_ROW_HEIGHT,
          padding: '0 8px',
          boxSizing: 'border-box',
          overflowX: dense ? 'auto' : 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          {hasAudio && advanced && (
            <IconButton
              icon={GraphicEq}
              size={smallIconSize}
              small
              active={timelineMode === 'waveform'}
              onClick={() => setTimelineMode('waveform')}
              title={t('Show waveform')}
              style={smallBtnStyle}
            />
          )}
          {hasVideo && advanced && (
            <>
              <IconButton
                icon={ViewCarousel}
                size={smallIconSize}
                small
                active={timelineMode === 'thumbnails'}
                onClick={() => setTimelineMode('thumbnails')}
                title={t('Show thumbnails')}
                style={smallBtnStyle}
              />
              <IconButton
                icon={Key}
                size={smallIconSize}
                small
                active={keyframesEnabled}
                onClick={toggleKeyframesEnabled}
                title={t('Show keyframes')}
                style={smallBtnStyle}
              />
            </>
          )}
        </div>

        <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 0 }}>
          {inlineJumps && renderSkipPrevious()}

          {inlineJumps && renderJumpCutpointButton(-1)}

          {inlineJumps && renderJumpCutStart()}

          <SetCutpointButton currentCutSeg={currentCutSeg} side="start" Icon={CutStart} onClick={setCutStart} title={t('Set cut start to current position')} style={{ marginRight: cutGap }} />

          {renderCutTimeInput('start')}

          <IconButton
            icon={Key}
            size={smallIconSize}
            small
            onClick={() => seekClosestKeyframe(-1)}
            title={t('Seek previous keyframe')}
            style={{ marginLeft: 2, transform: 'scaleX(-1)', ...smallBtnStyle }}
          />

          {advanced && (
            <IconButton
              icon={ArrowLeft}
              size={smallIconSize}
              small
              onClick={frameBackPress.onClick}
              onPointerDown={frameBackPress.onPointerDown}
              title={`${t('One frame back')} · ${t('Hold to repeat')}`}
              style={smallBtnStyle}
            />
          )}

          <IconButton
            icon={PlayPauseIcon}
            size={20}
            filled
            large
            onClick={togglePlay}
            title={playing ? t('Pause') : t('Play/Pause')}
            style={{ width: 36, height: 36, margin: dense ? '0 2px' : '0 4px', flexShrink: 0 }}
          />

          {advanced && (
            <IconButton
              icon={ArrowRight}
              size={smallIconSize}
              small
              onClick={frameForwardPress.onClick}
              onPointerDown={frameForwardPress.onPointerDown}
              title={`${t('One frame forward')} · ${t('Hold to repeat')}`}
              style={smallBtnStyle}
            />
          )}

          <IconButton
            icon={Key}
            size={smallIconSize}
            small
            onClick={() => seekClosestKeyframe(1)}
            title={t('Seek next keyframe')}
            style={{ marginRight: 2, ...smallBtnStyle }}
          />

          {renderCutTimeInput('end')}

          <SetCutpointButton currentCutSeg={currentCutSeg} side="end" Icon={CutEnd} onClick={setCutEnd} title={t('Set cut end to current position')} style={{ marginLeft: cutGap }} />

          {inlineJumps && renderJumpCutEnd()}

          {inlineJumps && renderJumpCutpointButton(1)}

          {inlineJumps && renderSkipNext()}
        </div>
      </div>
    </div>
  );
});

export default TimelineControls;
