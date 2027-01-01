import React, { memo, useState, useCallback, useEffect } from 'react';
import {
  sortableContainer,
  sortableElement,
} from 'react-sortable-hoc';
import { basename } from 'path';
import { useTranslation } from 'react-i18next';
import arrayMove from 'array-move';

import { Switch } from './components/ui';
import { theme, type } from './theme';

const rowStyle = {
  padding: '8px 12px',
  fontSize: 13,
  margin: '6px 0',
  background: theme.surfaceContainerLow,
  border: `1px solid ${theme.outlineVariant}`,
  borderRadius: 12,
  overflowY: 'auto',
  whiteSpace: 'nowrap',
  color: theme.onSurface,
};

const SortableItem = sortableElement(({ value, sortIndex }) => (
  <div style={rowStyle} title={value}>
    <span style={{ color: theme.primary, fontWeight: 600, marginRight: 6 }}>{sortIndex + 1}</span>
    {basename(value)}
  </div>
));

const SortableContainer = sortableContainer(({ items }) => (
  <div>
    {items.map((value, index) => (
      <SortableItem key={value} index={index} sortIndex={index} value={value} />
    ))}
  </div>
));

const SortableFiles = memo(({
  items: itemsProp, onChange, helperContainer, onAllStreamsChange, onSegmentsToChaptersChange,
}) => {
  const [items, setItems] = useState(itemsProp);
  const [allStreams, setAllStreams] = useState(false);
  const [segmentsToChapters, setSegmentsToChapters] = useState(false);

  useEffect(() => onAllStreamsChange(allStreams), [allStreams, onAllStreamsChange]);
  useEffect(() => onSegmentsToChaptersChange(segmentsToChapters), [segmentsToChapters, onSegmentsToChaptersChange]);
  useEffect(() => onChange(items), [items, onChange]);

  const onSortEnd = useCallback(({ oldIndex, newIndex }) => {
    const newItems = arrayMove(items, oldIndex, newIndex);
    setItems(newItems);
  }, [items]);

  const { t } = useTranslation();


  return (
    <div style={{ color: theme.onSurface }}>
      <div style={{ ...type.titleSmall, marginBottom: 6 }}>{t('Merge/concatenate files')}</div>

      <div style={{ whiteSpace: 'pre-wrap', textAlign: 'left', fontSize: 12, color: theme.onSurfaceVariant, lineHeight: '18px' }}>{t('This dialog can be used to concatenate files in series, e.g. one after the other:\n[file1][file2][file3]\nIt can NOT be used for merging tracks in parallell (like adding an audio track to a video).\nMake sure all files are of the exact same codecs & codec parameters (fps, resolution etc).\n\nDrag and drop to change the order of your files here:')}</div>
      <SortableContainer
        items={items}
        onSortEnd={onSortEnd}
        helperContainer={helperContainer}
        getContainer={() => helperContainer().parentNode}
        helperClass="dragging-helper-class"
      />

      <div style={{ marginTop: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
          <Switch checked={allStreams} onChange={setAllStreams} label={t('Include all tracks?')} style={{ marginRight: 10 }} />
          <span style={{ ...type.bodyMedium, color: theme.onSurface }}>{t('Include all tracks?')}</span>
        </div>
        <div style={{ fontSize: 12, textAlign: 'left', color: theme.onSurfaceVariant, lineHeight: '17px', marginBottom: 10 }}>{t('If this is checked, all audio/video/subtitle/data tracks will be included. This may not always work for all file types. If not checked, only default streams will be included.')}</div>

        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Switch checked={segmentsToChapters} onChange={setSegmentsToChapters} label={t('Create chapters from merged segments? (slow)')} style={{ marginRight: 10 }} />
          <span style={{ ...type.bodyMedium, color: theme.onSurface }}>{t('Create chapters from merged segments? (slow)')}</span>
        </div>
      </div>
    </div>
  );
});

export default SortableFiles;
