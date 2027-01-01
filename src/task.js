import { v4 as uuidv4 } from 'uuid';
import { useCallback, useRef, useState } from 'react';
import isEqual from 'lodash/isEqual';

import { createInitialCutSegments } from './segments';
import { defaultProcessedCodecTypes, isStreamThumbnail } from './ffmpeg';

// Task status state machine:
// queued -> probing -> ready -> exporting -> done
//                    |                    |
//                    +-> error           +-> failed
export const TASK_STATUS = {
  QUEUED: 'queued',
  PROBING: 'probing',
  READY: 'ready',
  ERROR: 'error',
  EXPORTING: 'exporting',
  DONE: 'done',
  FAILED: 'failed',
};

// Undo/redo stacks travel with the task (instead of a single global history)
export const createHistory = () => ({ back: [], forward: [] });

export const shouldCopyStreamByDefault = (stream, videoStream) => {
  if (!defaultProcessedCodecTypes.includes(stream.codec_type)) return false;
  // Don't enable thumbnail stream by default if we have a main video stream
  // It's been known to cause issues: https://github.com/mifi/lossless-cut/issues/308
  if (isStreamThumbnail(stream) && videoStream) return false;
  return true;
};

// Create a fresh task (shell) before probing metadata.
// Media info fields are filled in by probeTask() after ffprobe runs.
export function createTask({ filePath, customOutDir }) {
  return {
    id: uuidv4(),
    filePath,
    customOutDir,
    // User-edited task name (without extension); undefined = use the source file name.
    // Only affects display and export file names, never the file on disk.
    displayName: undefined,

    status: TASK_STATUS.QUEUED,
    // Set when probing failed and status === ERROR: 'not-found' | 'unsupported' | 'error'
    probeError: undefined,

    // Media info (probed)
    fileFormat: undefined,
    detectedFileFormat: undefined,
    fileFormatData: undefined,
    mainStreams: [],
    mainVideoStream: undefined,
    mainAudioStream: undefined,
    duration: undefined,
    detectedFps: undefined,
    previewFilePath: undefined,
    usingDummyVideo: false,

    // Editing state (per task)
    cutSegments: createInitialCutSegments(),
    cutSegmentsHistory: createHistory(),
    disabledSegmentIds: {},
    copyStreamIdsForPath: {},
    externalStreamFiles: {},
    customTagsByFile: {},
    customTagsByStreamId: {},
    rotation: 360,
    startTimeOffset: 0,

    // Export result
    exportedAt: null,
    outputFiles: [],
  };
}

// Merge a freshly captured editor snapshot back into an existing task without
// destroying the task's export bookkeeping:
// - no edits since the last snapshot -> keep status / exportedAt / outputFiles
//   (switching to a task, or clicking the already active one, must not turn an
//   exported task back into "ready" or wipe its recorded output files)
// - edits on an exported/failed task -> it becomes ready to export again
export function mergeTaskSnapshot(task, snapshot) {
  const editsChanged = !isEqual(task.cutSegments, snapshot.cutSegments)
    || !isEqual(task.disabledSegmentIds, snapshot.disabledSegmentIds)
    || task.rotation !== snapshot.rotation
    || task.startTimeOffset !== snapshot.startTimeOffset
    || task.customOutDir !== snapshot.customOutDir;

  if (!editsChanged) {
    return {
      ...task,
      ...snapshot,
      status: task.status,
      exportedAt: task.exportedAt,
      outputFiles: task.outputFiles,
    };
  }

  const wasExported = task.status === TASK_STATUS.DONE || task.status === TASK_STATUS.FAILED;
  return {
    ...task,
    ...snapshot,
    status: wasExported ? TASK_STATUS.READY : task.status,
    exportedAt: wasExported ? null : task.exportedAt,
    outputFiles: wasExported ? [] : task.outputFiles,
  };
}

export const hasSegmentsToExport = (task) => (
  task.cutSegments.some((seg) => seg.start != null || seg.end != null)
);

export const getTaskFileName = (task) => task.filePath.split(/[\\/]/).pop();

export function splitFileName(fileName) {
  const dotIdx = fileName.lastIndexOf('.');
  if (dotIdx <= 0) return { base: fileName, ext: '' };
  return { base: fileName.slice(0, dotIdx), ext: fileName.slice(dotIdx) };
}

// Name shown in the queue: custom display name + original extension
export const getTaskDisplayName = (task) => {
  if (!task.displayName) return getTaskFileName(task);
  const { ext } = splitFileName(getTaskFileName(task));
  return `${task.displayName}${ext}`;
};

// Base name (no extension) used for exported file names
export const getTaskBaseName = (task) => {
  if (task.displayName) return task.displayName;
  return splitFileName(getTaskFileName(task)).base;
};

// Tasks whose video has never been cut at all (only the untouched whole-file segment)
export const getUncutTasks = (tasks) => tasks.filter((task) => !hasSegmentsToExport(task));

export const isTaskReadyForExport = (task) => (
  task.status === TASK_STATUS.READY && hasSegmentsToExport(task)
);

// History (undo/redo) that travels with the task, replacing the old global useStateWithHistory
export function useHistoryState(initial, limit = 100) {
  const [state, setState] = useState(initial);
  const historyRef = useRef(createHistory());

  const set = useCallback((next) => {
    setState((prev) => {
      historyRef.current.back.push(prev);
      if (historyRef.current.back.length > limit) historyRef.current.back.shift();
      historyRef.current.forward = [];
      return typeof next === 'function' ? next(prev) : next;
    });
    // limit is a stable primitive captured at hook creation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const back = useCallback(() => {
    setState((prev) => {
      const { back: backStack } = historyRef.current;
      if (!backStack.length) return prev;
      const previous = backStack.pop();
      historyRef.current.forward.push(prev);
      return previous;
    });
  }, []);

  const forward = useCallback(() => {
    setState((prev) => {
      const { forward: fwdStack } = historyRef.current;
      if (!fwdStack.length) return prev;
      const nextState = fwdStack.pop();
      historyRef.current.back.push(prev);
      return nextState;
    });
  }, []);

  const reset = useCallback((initialValue) => {
    historyRef.current = createHistory();
    setState(initialValue);
  }, []);

  return [state, set, { back, forward, reset }];
}

// Build a task snapshot from the App-level "active file" state.
// Only meaningful when a file is currently opened in the editor.
export function captureTaskFromState({
  id, filePath, customOutDir, duration, fileFormat, detectedFileFormat, fileFormatData,
  mainStreams, mainVideoStream, mainAudioStream, detectedFps, previewFilePath, usingDummyVideo,
  cutSegments, cutSegmentsHistory, disabledSegmentIds, copyStreamIdsByFile, externalStreamFiles,
  customTagsByFile, customTagsByStreamId, rotation, startTimeOffset,
}) {
  if (!filePath) return null;

  return {
    id,
    filePath,
    customOutDir,
    status: TASK_STATUS.READY,
    duration,
    fileFormat,
    detectedFileFormat,
    fileFormatData,
    mainStreams,
    mainVideoStream,
    mainAudioStream,
    detectedFps,
    previewFilePath,
    usingDummyVideo,
    cutSegments,
    cutSegmentsHistory,
    disabledSegmentIds,
    copyStreamIdsForPath: copyStreamIdsByFile[filePath] || {},
    externalStreamFiles,
    customTagsByFile,
    customTagsByStreamId,
    rotation,
    startTimeOffset,
    exportedAt: null,
    outputFiles: [],
  };
}
