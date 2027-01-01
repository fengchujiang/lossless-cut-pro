import '../testWindowSetup';
import fs from 'fs';
import os from 'os';
import path from 'path';

import {
  formatFileTimestamp, generateSegFileName, uniqueFileName, buildOutSegFileNames,
  defaultOutSegTemplate, legacyOutSegTemplate,
} from '../util';
import { createTask, getTaskBaseName, getTaskDisplayName, splitFileName } from '../task';

describe('export file naming: task name + export timestamp', () => {
  test('formatFileTimestamp uses local time as YYYYMMDD-HHmmss', () => {
    expect(formatFileTimestamp(new Date(2026, 11, 31, 20, 55, 36))).toBe('20261231-205536');
    expect(formatFileTimestamp(new Date(2026, 0, 5, 3, 4, 5))).toBe('20260105-030405');
  });

  test('default template uses TIMESTAMP instead of CUT_FROM/CUT_TO', () => {
    // eslint-disable-next-line no-template-curly-in-string
    expect(defaultOutSegTemplate).toBe('${FILENAME}-${TIMESTAMP}${SEG_SUFFIX}${EXT}');
    expect(defaultOutSegTemplate).not.toContain('CUT_FROM');
    expect(legacyOutSegTemplate).toContain('CUT_FROM');
  });

  test('generateSegFileName exposes TIMESTAMP and still supports the old variables', () => {
    const ts = '20261231-205536';
    expect(generateSegFileName({
      template: defaultOutSegTemplate, inputFileNameWithoutExt: '旅行合集', segSuffix: '', ext: '.mp4', segNum: 1, segLabel: '', cutFrom: '00.00.00.000', cutTo: '00.00.01.000', timestamp: ts,
    })).toBe('旅行合集-20261231-205536.mp4');
    expect(generateSegFileName({
      template: legacyOutSegTemplate, inputFileNameWithoutExt: 'clip', segSuffix: '-seg1', ext: '.mp4', segNum: 1, segLabel: '', cutFrom: '00.00.00.000', cutTo: '00.00.01.000', timestamp: ts,
    })).toBe('clip-00.00.00.000-00.00.01.000-seg1.mp4');
  });

  test('buildOutSegFileNames: single / multi / labelled segments', () => {
    const ts = '20261231-205536';
    const base = { template: defaultOutSegTemplate, baseName: '旅行合集', ext: '.mp4', timestamp: ts, outDir: undefined };

    expect(buildOutSegFileNames({ ...base, segments: [{ start: 0, end: 1, name: '' }] }))
      .toEqual(['旅行合集-20261231-205536.mp4']);

    expect(buildOutSegFileNames({ ...base, segments: [{ start: 0, end: 1, name: '' }, { start: 1, end: 2, name: '' }] }))
      .toEqual(['旅行合集-20261231-205536-1.mp4', '旅行合集-20261231-205536-2.mp4']);

    expect(buildOutSegFileNames({ ...base, segments: [{ start: 0, end: 1, name: '开场' }, { start: 1, end: 2, name: '' }] }))
      .toEqual(['旅行合集-20261231-205536-开场.mp4', '旅行合集-20261231-205536-2.mp4']);
  });

  test('existing files on disk are not overwritten: -1, -2 ... appended before the extension', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lc-outname-'));
    const ts = '20261231-205536';
    const base = { template: defaultOutSegTemplate, baseName: 'clip', ext: '.mp4', timestamp: ts, outDir: dir };
    try {
      fs.writeFileSync(path.join(dir, 'clip-20261231-205536.mp4'), 'x');
      expect(buildOutSegFileNames({ ...base, segments: [{ start: 0, end: 1, name: '' }] }))
        .toEqual(['clip-20261231-205536-1.mp4']);

      fs.writeFileSync(path.join(dir, 'clip-20261231-205536-1.mp4'), 'x');
      expect(buildOutSegFileNames({ ...base, segments: [{ start: 0, end: 1, name: '' }] }))
        .toEqual(['clip-20261231-205536-2.mp4']);

      // multi-segment batch: seg1's "clip-...-1" collides with the file on disk
      // (gets -1 appended), seg2's "clip-...-2" is free
      expect(buildOutSegFileNames({ ...base, segments: [{ start: 0, end: 1, name: '' }, { start: 1, end: 2, name: '' }] }))
        .toEqual(['clip-20261231-205536-1-1.mp4', 'clip-20261231-205536-2.mp4']);
    } finally {
      fs.readdirSync(dir).forEach((f) => fs.unlinkSync(path.join(dir, f)));
      fs.rmdirSync(dir);
    }
  });

  test('uniqueFileName keeps the extension intact and handles duplicate base names', () => {
    const taken = new Set(['a.mp4', 'a-1.mp4']);
    expect(uniqueFileName('a.mp4', (n) => taken.has(n))).toBe('a-2.mp4');
    expect(uniqueFileName('b.mp4', () => false)).toBe('b.mp4');
  });

  test('task display name helpers: fallback to source file, custom name replaces only the stem', () => {
    expect(splitFileName('test-video-01.mp4')).toEqual({ base: 'test-video-01', ext: '.mp4' });
    expect(splitFileName('noext')).toEqual({ base: 'noext', ext: '' });
    expect(splitFileName('.hidden')).toEqual({ base: '.hidden', ext: '' });

    const task = createTask({ filePath: 'C:\\videos\\假期旅行.mp4' });
    expect(task.displayName).toBeUndefined();
    expect(getTaskBaseName(task)).toBe('假期旅行');
    expect(getTaskDisplayName(task)).toBe('假期旅行.mp4');

    const renamed = { ...task, displayName: '海边片段' };
    expect(getTaskBaseName(renamed)).toBe('海边片段');
    expect(getTaskDisplayName(renamed)).toBe('海边片段.mp4');
    // The source path on disk is never altered by a rename
    expect(renamed.filePath).toBe('C:\\videos\\假期旅行.mp4');
  });
});
