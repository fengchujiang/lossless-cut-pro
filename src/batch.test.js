/**
 * Integration test: batch task queue core flow with REAL ffmpeg/ffprobe.
 * 1) Probe 50 media files (concurrency 4, mimicking runProbeQueue)
 * 2) Verify task structure / snapshot helpers
 * 3) Batch-export several files via cutMultiple (the exact function the batch export uses)
 */
import './testWindowSetup';
import pMap from 'p-map';
import { exists, stat } from 'fs-extra';

const mediaDir = `${__dirname}/../test-media`;

import {
  getFormatData, getAllStreams, getDefaultOutFormat, getDuration,
} from './ffmpeg';
import useFfmpegOperations from './hooks/useFfmpegOperations';
import {
  createTask, captureTaskFromState, hasSegmentsToExport, getTaskFileName, getUncutTasks, TASK_STATUS,
} from './task';

const listMedia = () => {
  const fs = require('fs');
  return fs.readdirSync(mediaDir).filter((f) => /\.(mp4|webm)$/.test(f)).sort();
};

describe('batch task queue', () => {
  const probeResults = [];
  const probeTimes = { start: 0, end: 0 };

  test('probe 50 files with concurrency 4 (mimics runProbeQueue)', async () => {
    const files = listMedia();
    expect(files.length).toBe(50);

    const tasks = files.map((f) => createTask({ filePath: `${mediaDir}/${f}`, customOutDir: undefined }));

    probeTimes.start = Date.now();

    // Same structure as runProbeQueue: pMap batches of 4
    await pMap(tasks, async (task) => {
      const fd = await getFormatData(task.filePath);
      const ff = await getDefaultOutFormat(task.filePath, fd);
      const { streams } = await getAllStreams(task.filePath);
      const duration = parseFloat(fd.duration);

      probeResults.push({
        id: task.id,
        status: ff ? TASK_STATUS.READY : TASK_STATUS.ERROR,
        fileFormat: ff,
        duration,
        numStreams: streams.length,
        hasVideo: streams.some((s) => s.codec_type === 'video'),
      });
    }, { concurrency: 4 });

    probeTimes.end = Date.now();

    console.log(`Probed 50 files in ${(probeTimes.end - probeTimes.start) / 1000}s`);

    const ready = probeResults.filter((r) => r.status === TASK_STATUS.READY);
    expect(ready.length).toBe(50);
    expect(ready.every((r) => r.duration > 0 && r.hasVideo)).toBe(true);
    expect(ready[0].fileFormat).toBe('mp4');
  });

  test('task helpers: createTask / hasSegmentsToExport / captureTaskFromState', () => {
    const task = createTask({ filePath: 'x.mp4' });
    expect(task.status).toBe(TASK_STATUS.QUEUED);
    expect(hasSegmentsToExport(task)).toBe(false);

    const withSegs = { ...task, cutSegments: [{ start: 0, end: 2, name: '', color: '', segId: '1' }] };
    expect(hasSegmentsToExport(withSegs)).toBe(true);

    const snapshot = captureTaskFromState({
      id: 't1', filePath: 'x.mp4', duration: 4, fileFormat: 'mp4', cutSegments: withSegs.cutSegments,
      copyStreamIdsByFile: {},
    });
    expect(snapshot).not.toBeNull();
    expect(snapshot.status).toBe(TASK_STATUS.READY);
    expect(snapshot.id).toBe('t1');

    // Regression (found via GUI testing): the snapshot must write copyStreamIdsForPath
    // (the field exportAll/hydrateFromTask/probeTask all read), not copyStreamIdsByFile
    expect(snapshot.copyStreamIdsForPath).toEqual({});
    expect(snapshot.copyStreamIdsByFile).toBeUndefined();

    const snapshot2 = captureTaskFromState({
      id: 't2', filePath: 'x.mp4', duration: 4, fileFormat: 'mp4', cutSegments: withSegs.cutSegments,
      copyStreamIdsByFile: { 'x.mp4': { 0: true, 1: true } },
    });
    expect(snapshot2.copyStreamIdsForPath).toEqual({ 0: true, 1: true });
  });

  test('task helpers: getTaskFileName / getUncutTasks (Export all uncut warning)', () => {
    const whole = createTask({ filePath: 'C:\\videos\\a.mp4' });
    const wholePosix = createTask({ filePath: '/home/user/b b.mp4' });
    const cut = { ...createTask({ filePath: '/x/c.mp4' }), cutSegments: [{ start: 1, end: 2, name: '', color: '', segId: '1' }] };
    // only the end cutpoint set also counts as cut
    const cutEndOnly = { ...createTask({ filePath: '/x/d.mp4' }), cutSegments: [{ start: undefined, end: 2, name: '', color: '', segId: '1' }] };
    // multiple untouched segments are still "not cut"
    const multiWhole = {
      ...createTask({ filePath: '/x/e.mp4' }),
      cutSegments: [
        { start: undefined, end: undefined, name: '', color: '', segId: '1' },
        { start: undefined, end: undefined, name: '', color: '', segId: '2' },
      ],
    };

    expect(getTaskFileName(whole)).toBe('a.mp4');
    expect(getTaskFileName(wholePosix)).toBe('b b.mp4');

    expect(getUncutTasks([whole, cut, wholePosix, cutEndOnly, multiWhole]).map((t) => t.id)).toEqual([whole.id, wholePosix.id, multiWhole.id]);
    expect(getUncutTasks([cut, cutEndOnly])).toEqual([]);
    expect(getUncutTasks([])).toEqual([]);
  });

  test('batch export via cutMultiple: 5 files x 2 segments each', async () => {
    const React = require('react');
    const ReactDOM = require('react-dom');

    // cutMultiple lives inside a React hook — render a tiny function component to capture it
    let capturedCutMultiple;
    function CaptureComp(props) {
      const ops = useFfmpegOperations({ filePath: props.filePath, enableTransferTimestamps: false });
      capturedCutMultiple = ops.cutMultiple;
      return null;
    }
    ReactDOM.render(React.createElement(CaptureComp, { filePath: 'x.mp4' }), document.createElement('div'));
    expect(typeof capturedCutMultiple).toBe('function');

    const cutMultiple = capturedCutMultiple;
    const files = listMedia().slice(0, 5);

    const outDir = `${__dirname}/../test-media/out`;
    const fs = require('fs');
    if (fs.existsSync(outDir)) fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });

    const tasks = [];
    for (const f of files) {
      const filePath = `${mediaDir}/${f}`;
      const fd = await getFormatData(filePath);
      const duration = parseFloat(fd.duration);
      tasks.push({
        id: f,
        filePath,
        fileFormat: 'mp4',
        duration,
        segments: [
          { start: 0.5, end: 1.5, name: '', color: '', segId: 'a' },
          { start: 2.0, end: 3.0, name: '', color: '', segId: 'b' },
        ],
      });
    }

    let progressValues = [];
    const allOutFiles = [];

    for (const task of tasks) {
      const outFiles = await cutMultiple({
        filePath: task.filePath,
        outputDir: outDir,
        outFormat: 'mp4',
        videoDuration: task.duration,
        copyFileStreams: [{ path: task.filePath, streamIds: ['0', '1'] }],
        keyframeCut: false,
        segments: task.segments,
        segmentsFileNames: [`${task.id}-seg1.mp4`, `${task.id}-seg2.mp4`],
        onProgress: (p) => { progressValues.push(p); },
        appendFfmpegCommandLog: () => {},
        shortestFlag: false,
        ffmpegExperimental: false,
        preserveMovData: false,
        movFastStart: false,
        avoidNegativeTs: 'make_zero',
        customTagsByFile: {},
        customTagsByStreamId: {},
      });
      allOutFiles.push(...outFiles);
    }

    expect(allOutFiles.length).toBe(10);
    for (const out of allOutFiles) {
      expect(await exists(out)).toBe(true);
      const st = await stat(out);
      expect(st.size).toBeGreaterThan(1000);
    }
    expect(progressValues.length).toBeGreaterThan(0);
    expect(Math.max(...progressValues)).toBeLessThanOrEqual(1.0001);

    // Verify exported segment duration is ~1s (keyframeCut=false for exact cut)
    const d1 = await getDuration(allOutFiles[0]);
    expect(d1).toBeGreaterThan(0.9);
    expect(d1).toBeLessThan(1.5);
  });
});
