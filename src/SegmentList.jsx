import React, { memo, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next';
import { ReactSortable } from 'react-sortablejs';
import isEqual from 'lodash/isEqual';
import useDebounce from 'react-use/lib/useDebounce';
import scrollIntoView from 'scroll-into-view-if-needed';

import useContextMenu from './hooks/useContextMenu';
import { getSegColors } from './util/colors';
import { IconButton } from './components/ui';
import {
  Add, CallSplit, Check, Close, Delete, Label, PanelRightClose, Remove, Save, Sort,
} from './components/Icons';
import { saveColor } from './colors';
import { theme, type } from './theme';


const Segment = memo(({ seg, index, currentSegIndex, formatTimecode, getFrameCount, updateOrder, invertCutSegments, onClick, onRemovePress, onReorderPress, onLabelPress, enabled, onExportSingleSegmentClick, onExportSegmentEnabledToggle, onExportSegmentDisableAll, onExportSegmentEnableAll, jumpSegStart, jumpSegEnd, addCutSegment }) => {
  const { t } = useTranslation();

  const ref = useRef();

  useContextMenu(ref, invertCutSegments ? [] : [
    { label: t('Jump to cut start'), click: jumpSegStart },
    { label: t('Jump to cut end'), click: jumpSegEnd },

    { type: 'separator' },

    { label: t('Add segment'), click: addCutSegment },
    { label: t('Label segment'), click: onLabelPress },
    { label: t('Remove segment'), click: onRemovePress },

    { type: 'separator' },

    { label: t('Change segment order'), click: onReorderPress },
    { label: t('Increase segment order'), click: () => updateOrder(1) },
    { label: t('Decrease segment order'), click: () => updateOrder(-1) },

    { type: 'separator' },

    { label: t('Include ONLY this segment in export'), click: () => onExportSingleSegmentClick(seg) },
    { label: enabled ? t('Exclude this segment from export') : t('Include this segment in export'), click: () => onExportSegmentEnabledToggle(seg) },
    { label: t('Include all segments in export'), click: () => onExportSegmentEnableAll(seg) },
    { label: t('Exclude all segments from export'), click: () => onExportSegmentDisableAll(seg) },
  ]);

  const duration = seg.end - seg.start;
  const durationMs = duration * 1000;

  const isActive = !invertCutSegments && currentSegIndex === index;

  useDebounce(() => {
    if (isActive && ref.current) scrollIntoView(ref.current, { behavior: 'smooth', scrollMode: 'if-needed' });
  }, 300, [isActive]);

  function renderNumber() {
    if (invertCutSegments) return <Save style={{ color: saveColor, marginRight: 6 }} size={14} />;

    const { segBgColor, segBorderColor } = getSegColors(seg);

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: 18,
          height: 18,
          padding: '0 5px',
          marginRight: 6,
          background: segBgColor,
          border: `1px solid ${isActive ? segBorderColor : 'transparent'}`,
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 700,
          color: '#fff',
          boxSizing: 'border-box',
        }}
      >
        {index + 1}
      </span>
    );
  }

  const timeStr = useMemo(() => `${formatTimecode(seg.start)} - ${formatTimecode(seg.end)}`, [seg.start, seg.end, formatTimecode]);

  function onDoubleClick() {
    if (invertCutSegments) return;
    if (!enabled) {
      onExportSegmentEnabledToggle(seg);
      return;
    }
    jumpSegStart();
  }

  // Round instead of floor: a segment created from cut points sits on the frame
  // grid (e.g. start 20.0333) while typed end points are exact decimals, so a
  // nominal 10 s segment computed 9.99967 s and used to display 9999 ms / 299 frames.
  const durationMsFormatted = Math.round(durationMs);
  const frameCount = getFrameCount(duration);

  return (
    <motion.div
      ref={ref}
      role="button"
      onClick={() => !invertCutSegments && onClick(index)}
      onDoubleClick={onDoubleClick}
      layout
      style={{
        originY: 0,
        margin: '6px 0',
        position: 'relative',
        padding: '8px 8px',
        borderRadius: 12,
        border: `1px solid ${isActive ? theme.primary : theme.outlineVariant}`,
        background: isActive ? 'rgba(122, 212, 245, 0.10)' : theme.surfaceContainerLow,
        opacity: !enabled && !invertCutSegments ? 0.45 : undefined,
      }}
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 1 }}
      exit={{ scaleY: 0 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', height: 20, marginBottom: 2 }}>
        {renderNumber()}
        <span style={{ fontSize: 11, fontWeight: 500, color: theme.onSurface, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{timeStr}</span>
      </div>
      <div style={{ fontSize: 12, color: theme.onSurfaceVariant, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minHeight: 16 }}>
        {seg.name}
      </div>
      <div style={{ fontSize: 11, color: theme.onSurfaceVariant, marginTop: 2 }}>
        {t('{{durationMsFormatted}} ms, {{frameCount}} frames', { durationMsFormatted, frameCount })}
      </div>

      {!enabled && !invertCutSegments && (
        <div style={{ position: 'absolute', pointerEvents: 'none', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Delete style={{ color: 'rgba(255, 180, 171, 0.65)' }} size={44} />
        </div>
      )}
    </motion.div>
  );
});

const SegmentList = memo(({
  formatTimecode, cutSegments, outSegments, getFrameCount, onSegClick,
  currentSegIndex, invertCutSegments,
  updateSegOrder, updateSegOrders, addCutSegment, removeCutSegment,
  onLabelSegmentPress, currentCutSeg, segmentAtCursor, toggleSideBar, splitCurrentSegment,
  enabledOutSegments, enabledOutSegmentsRaw, onExportSingleSegmentClick, onExportSegmentEnabledToggle, onExportSegmentDisableAll, onExportSegmentEnableAll,
  jumpSegStart, jumpSegEnd, simpleMode,
}) => {
  const { t } = useTranslation();

  const sortableList = outSegments.map((seg) => ({ id: seg.segId, seg }));

  function setSortableList(newList) {
    if (isEqual(outSegments.map((s) => s.segId), newList.map((l) => l.id))) return; // No change
    updateSegOrders(newList.map((list) => list.id));
  }

  let headerText = t('Segments to export:');
  if (outSegments.length === 0) {
    if (invertCutSegments) headerText = t('Make sure you have no overlapping segments.');
    else headerText = t('No segments to export.');
  }

  async function onReorderSegsPress(index) {
    if (cutSegments.length < 2) return;
    const { value } = await Swal.fire({
      title: `${t('Change order of segment')} ${index + 1}`,
      text: t('Please enter a number from 1 to {{ max }} to be the new order for the current segment', { max: cutSegments.length }),
      input: 'text',
      inputValue: index + 1,
      showCancelButton: true,
      inputValidator: (v) => {
        const parsed = parseInt(v, 10);
        return Number.isNaN(parsed) || parsed > cutSegments.length || parsed < 1 ? t('Invalid number entered') : undefined;
      },
    });

    if (value) {
      const newOrder = parseInt(value, 10);
      updateSegOrder(index, newOrder - 1);
    }
  }

  function renderFooter() {
    const { segActiveBgColor: currentSegActiveBgColor } = getSegColors(currentCutSeg);
    const { segActiveBgColor: segmentAtCursorActiveBgColor } = getSegColors(segmentAtCursor);

    function renderExportEnabledCheckBox() {
      const segmentExportEnabled = currentCutSeg && enabledOutSegmentsRaw.some((s) => s.segId === currentCutSeg.segId);
      const Icon = segmentExportEnabled ? Check : Close;

      return (
        <IconButton
          icon={Icon}
          size={18}
          small
          title={segmentExportEnabled ? t('Exclude this segment from export') : t('Include this segment in export')}
          onClick={() => onExportSegmentEnabledToggle(currentCutSeg)}
          style={{
            background: segmentExportEnabled ? 'rgba(126, 220, 158, 0.16)' : 'rgba(255, 180, 171, 0.14)',
            color: segmentExportEnabled ? theme.success : theme.error,
          }}
        />
      );
    }

    return (
      <div style={{ flexShrink: 0, borderTop: `1px solid ${theme.outlineVariant}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px' }}>
          <IconButton
            icon={Add}
            size={18}
            small
            title={t('Add segment')}
            flat
            onClick={addCutSegment}
            style={{ background: currentSegActiveBgColor, color: '#fff' }}
          />

          <IconButton
            icon={Remove}
            size={18}
            small
            title={`${t('Remove segment')} ${currentSegIndex + 1}`}
            flat
            disabled={cutSegments.length < 2}
            onClick={() => removeCutSegment(currentSegIndex)}
            style={{ background: cutSegments.length >= 2 ? currentSegActiveBgColor : theme.surfaceContainerHigh, color: '#fff' }}
          />

          {!invertCutSegments && !simpleMode && (
            <>
              <IconButton
                icon={Sort}
                size={18}
                small
                title={t('Change segment order')}
                flat
                onClick={() => onReorderSegsPress(currentSegIndex)}
                style={{ background: currentSegActiveBgColor, color: '#fff' }}
              />

              <IconButton
                icon={Label}
                size={18}
                small
                title={t('Label segment')}
                flat
                onClick={() => onLabelSegmentPress(currentSegIndex)}
                style={{ background: currentSegActiveBgColor, color: '#fff' }}
              />

              {renderExportEnabledCheckBox()}
            </>
          )}

          <IconButton
            icon={CallSplit}
            size={18}
            small
            title={t('Split segment at cursor')}
            flat
            disabled={!segmentAtCursor}
            onClick={splitCurrentSegment}
            style={{ background: segmentAtCursor ? segmentAtCursorActiveBgColor : theme.surfaceContainerHigh, color: '#fff' }}
          />
        </div>

        <div style={{ padding: '2px 12px 10px 12px', display: 'flex', justifyContent: 'space-between', fontSize: 12, color: theme.onSurfaceVariant }}>
          <div>{t('Segments total:')}</div>
          <div style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500, color: theme.onSurface }}>{formatTimecode(enabledOutSegments.reduce((acc, { start, end }) => (end - start) + acc, 0))}</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 8px 4px 14px', flexShrink: 0 }}>
        <div style={{ ...type.titleSmall, color: theme.onSurface, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {headerText}
        </div>
        <IconButton
          icon={PanelRightClose}
          size={18}
          small
          title={t('Close sidebar')}
          onClick={toggleSideBar}
        />
      </div>

      <div style={{ padding: '0 6px 6px 6px', overflowY: 'auto', flexGrow: 1 }} className="hide-scrollbar">
        <ReactSortable list={sortableList} setList={setSortableList} sort={!invertCutSegments}>
          {sortableList.map(({ id, seg }, index) => {
            const enabled = !invertCutSegments && enabledOutSegmentsRaw.includes(seg);
            return (
              <Segment
                key={id}
                seg={seg}
                index={index}
                enabled={enabled}
                onClick={onSegClick}
                addCutSegment={addCutSegment}
                onRemovePress={() => removeCutSegment(index)}
                onReorderPress={() => onReorderSegsPress(index)}
                onLabelPress={() => onLabelSegmentPress(index)}
                jumpSegStart={() => jumpSegStart(index)}
                jumpSegEnd={() => jumpSegEnd(index)}
                updateOrder={(dir) => updateSegOrder(index, index + dir)}
                getFrameCount={getFrameCount}
                formatTimecode={formatTimecode}
                currentSegIndex={currentSegIndex}
                invertCutSegments={invertCutSegments}
                onExportSingleSegmentClick={onExportSingleSegmentClick}
                onExportSegmentEnabledToggle={onExportSegmentEnabledToggle}
                onExportSegmentDisableAll={onExportSegmentDisableAll}
                onExportSegmentEnableAll={onExportSegmentEnableAll}
              />
            );
          })}
        </ReactSortable>
      </div>

      {outSegments.length > 0 && renderFooter()}
    </>
  );
});

export default SegmentList;
