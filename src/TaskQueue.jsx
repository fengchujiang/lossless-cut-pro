import React, { memo, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, IconButton } from './components/ui';
import {
  Add, CheckCircle, ChevronLeft, ChevronRight, Close, DeleteSweep, Edit, ErrorOutline, Schedule, Sync,
} from './components/Icons';
import { theme, type } from './theme';
import { TASK_STATUS, getTaskBaseName, getTaskDisplayName, splitFileName } from './task';
import { formatDuration } from './util/duration';

const STATUS_META = {
  [TASK_STATUS.QUEUED]: { Icon: Schedule, color: theme.outline },
  [TASK_STATUS.PROBING]: { Icon: Sync, color: theme.warning, spin: true },
  [TASK_STATUS.READY]: { Icon: CheckCircle, color: theme.success },
  [TASK_STATUS.ERROR]: { Icon: ErrorOutline, color: theme.error },
  [TASK_STATUS.EXPORTING]: { Icon: Sync, color: theme.primary, spin: true },
  [TASK_STATUS.DONE]: { Icon: CheckCircle, color: theme.success },
  [TASK_STATUS.FAILED]: { Icon: ErrorOutline, color: theme.error },
};

const STATUS_TEXT = {
  [TASK_STATUS.QUEUED]: 'Queued',
  [TASK_STATUS.PROBING]: 'Probing',
  [TASK_STATUS.READY]: 'Ready',
  [TASK_STATUS.ERROR]: 'Failed to open',
  [TASK_STATUS.EXPORTING]: 'Exporting',
  [TASK_STATUS.DONE]: 'Exported',
  [TASK_STATUS.FAILED]: 'Export failed',
};

// Status label is translated at render time (keys follow design.md §2.4)
// Error rows show the probe failure reason when it is known.
const statusLabel = (task, t) => {
  if (task.status === TASK_STATUS.ERROR) {
    if (task.probeError === 'not-found') return t('File not found');
    if (task.probeError === 'unsupported') return t('Unsupported file');
  }
  return t(STATUS_TEXT[task.status] || String(task.status));
};

const TaskQueue = memo(({
  tasks,
  activeTaskId,
  onActivate,
  onRemove,
  onRename,
  onClearAll,
  onImportMore,
  visible,
  collapsed,
  onToggleCollapsed,
}) => {
  const { t } = useTranslation();

  const [editingTaskId, setEditingTaskId] = useState(null);
  const [draft, setDraft] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (editingTaskId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingTaskId]);

  // Stop editing if the task being renamed is removed (or the queue is cleared)
  useEffect(() => {
    if (editingTaskId && !tasks.some((task) => task.id === editingTaskId)) {
      setEditingTaskId(null);
      setDraft('');
    }
  }, [tasks, editingTaskId]);

  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setDraft(getTaskBaseName(task));
  };

  const stopEditing = () => {
    setEditingTaskId(null);
    setDraft('');
  };

  const commitEditing = () => {
    if (editingTaskId && onRename) onRename(editingTaskId, draft);
    stopEditing();
  };

  const isVisible = visible && !collapsed;

  // No tasks: render nothing, so the full window is available (matches queueWidth === 0 in App)
  if (tasks.length < 1) return null;

  if (!isVisible) {
    return (
      <button
        type="button"
        style={{
          position: 'absolute',
          top: '38%',
          left: 0,
          width: 24,
          height: 56,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: theme.surfaceContainerHigh,
          color: theme.onSurfaceVariant,
          border: `1px solid ${theme.outlineVariant}`,
          borderLeft: 'none',
          borderRadius: '0 14px 14px 0',
          zIndex: 5,
          cursor: 'pointer',
          fontSize: 12,
          fontWeight: 600,
          padding: 0,
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        }}
        title={t('Show task queue')}
        aria-label={t('Show task queue')}
        onClick={() => onToggleCollapsed(false)}
      >
        <ChevronRight size={14} />
        <span style={{ lineHeight: '14px' }}>{tasks.length}</span>
      </button>
    );
  }

  const readyCount = tasks.filter((task) => task.status === TASK_STATUS.READY).length;

  return (
    <div
      className="no-user-select"
      style={{
        position: 'absolute',
        top: 48,
        left: 0,
        bottom: 0,
        width: 230,
        boxSizing: 'border-box',
        background: theme.surfaceContainerLow,
        color: theme.onSurface,
        display: 'flex',
        flexDirection: 'column',
        borderRight: `1px solid ${theme.outlineVariant}`,
        zIndex: 5,
      }}
    >
      <div style={{ padding: '12px 8px 8px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
          <div style={{ ...type.titleSmall, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {t('Task queue')} ({tasks.length})
          </div>
          {readyCount > 0 && (
            <span
              style={{
                marginLeft: 8,
                padding: '1px 7px',
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 500,
                background: theme.successContainer,
                color: theme.onSuccessContainer,
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {t('Ready {{count}}', { count: readyCount })}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          <IconButton
            icon={DeleteSweep}
            size={18}
            small
            danger
            onClick={onClearAll}
            title={t('Clear task queue')}
          />
          <IconButton
            icon={ChevronLeft}
            small
            onClick={() => onToggleCollapsed(true)}
            title={t('Collapse task queue')}
          />
        </div>
      </div>

      <div style={{ padding: '0 12px 10px 12px' }}>
        <Button
          variant="tonal"
          size="sm"
          icon={Add}
          onClick={onImportMore}
          title={t('Import more media files into the queue')}
          style={{ width: '100%' }}
        >
          {t('Import more')}
        </Button>
      </div>

      <div style={{ height: 1, background: theme.outlineVariant, opacity: 0.6 }} />

      <div style={{ flexGrow: 1, overflowY: 'auto', padding: '6px 8px' }}>
        {tasks.map((task) => {
          const isActive = task.id === activeTaskId;
          const isEditing = task.id === editingTaskId;
          const fileName = task.filePath.split(/[\\/]/).pop();
          const { ext } = splitFileName(fileName);
          const segCount = task.cutSegments.filter((s) => s.start != null || s.end != null).length;
          const meta = STATUS_META[task.status] || STATUS_META[TASK_STATUS.QUEUED];
          const StatusIcon = meta.Icon;

          return (
            <div
              key={task.id}
              role="button"
              onClick={() => onActivate(task.id)}
              className={`md-list-item${isActive ? ' md-list-item--active' : ''}`}
              title={task.filePath}
            >
              <span
                className={meta.spin ? 'md-spin' : undefined}
                style={{ display: 'inline-flex', color: meta.color, marginRight: 10, flexShrink: 0 }}
              >
                <StatusIcon size={18} />
              </span>
              <div style={{ flexGrow: 1, minWidth: 0 }}>
                {isEditing ? (
                  // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
                  <div style={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }} onClick={(e) => e.stopPropagation()}>
                    <input
                      ref={inputRef}
                      className="md-input"
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          e.stopPropagation();
                          commitEditing();
                        } else if (e.key === 'Escape') {
                          e.preventDefault();
                          e.stopPropagation();
                          stopEditing();
                        }
                      }}
                      onBlur={commitEditing}
                      aria-label={t('File name')}
                      spellCheck={false}
                      autoComplete="off"
                      style={{ flexGrow: 1, flexShrink: 1, minWidth: 0, height: 24, padding: '0 6px', borderRadius: 8, fontSize: 13, textAlign: 'left' }}
                    />
                    {ext && <span style={{ fontSize: 12, color: theme.onSurfaceVariant, flexShrink: 0 }}>{ext}</span>}
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
                    <IconButton
                      icon={Edit}
                      size={16}
                      small
                      title={t('Edit file name')}
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditing(task);
                      }}
                      style={{ margin: '-6px 2px -6px -4px', opacity: 0.75 }}
                    />
                    <div
                      title={t('Double-click to rename')}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        startEditing(task);
                      }}
                      style={{ flexGrow: 1, minWidth: 0, fontSize: 13, fontWeight: isActive ? 600 : 400, color: theme.onSurface, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {getTaskDisplayName(task)}
                    </div>
                  </div>
                )}
                <div style={{ fontSize: 11, lineHeight: '16px', color: theme.onSurfaceVariant, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {task.duration != null ? formatDuration({ seconds: task.duration }) : '--:--'}
                  {' · '}
                  {segCount} {t('segments')}
                  {' · '}
                  {statusLabel(task, t)}
                </div>
              </div>
              <IconButton
                icon={Close}
                size={14}
                small
                title={t('Remove from queue')}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(task.id);
                }}
                style={{ marginLeft: 2, opacity: 0.6 }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default TaskQueue;
