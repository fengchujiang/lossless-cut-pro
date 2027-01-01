import Swal from 'sweetalert2';
import i18n from 'i18next';
import lodashTemplate from 'lodash/template';

import { formatDuration } from './util/duration';
import logError from './errorLog';

const path = window.require('path');
const fs = window.require('fs-extra');
const open = window.require('open');
const os = window.require('os');

export function getOutDir(customOutDir, filePath) {
  if (customOutDir) return customOutDir;
  if (filePath) return path.dirname(filePath);
  return undefined;
}

export function getFileBaseName(filePath) {
  if (!filePath) return undefined;
  const parsed = path.parse(filePath);
  return parsed.name;
}

export function getOutPath(customOutDir, filePath, nameSuffix) {
  if (!filePath) return undefined;
  return path.join(getOutDir(customOutDir, filePath), `${getFileBaseName(filePath)}-${nameSuffix}`);
}

export async function havePermissionToReadFile(filePath) {
  try {
    const fd = await fs.open(filePath, 'r');
    try {
      await fs.close(fd);
    } catch (err) {
      console.error('Failed to close fd', err);
    }
  } catch (err) {
    if (['EPERM', 'EACCES'].includes(err.code)) return false;
    console.error(err);
  }
  return true;
}

export async function checkDirWriteAccess(dirPath) {
  try {
    await fs.access(dirPath, fs.constants.W_OK);
  } catch (err) {
    if (err.code === 'EPERM') return false; // Thrown on Mac (MAS build) when user has not yet allowed access
    if (err.code === 'EACCES') return false; // Thrown on Linux when user doesn't have access to output dir
    console.error(err);
  }
  return true;
}

export async function dirExists(dirPath) {
  return (await fs.exists(dirPath)) && (await fs.lstat(dirPath)).isDirectory();
}

export async function transferTimestamps(inPath, outPath, offset = 0) {
  try {
    const { atime, mtime } = await fs.stat(inPath);
    await fs.utimes(outPath, (atime.getTime() / 1000) + offset, (mtime.getTime() / 1000) + offset);
  } catch (err) {
    console.error('Failed to set output file modified time', err);
  }
}

export const toast = Swal.mixin({
  toast: true,
  position: 'top',
  showConfirmButton: false,
  timer: 5000,
});

export const errorToast = (title) => {
  // Every error shown to the user is also recorded in the error log, so issues
  // that were only briefly visible in a toast can still be traced later.
  logError({ category: 'ui-error-toast', message: title });
  return toast.fire({
    icon: 'error',
    title,
  });
};

export const openDirToast = async ({ dirPath, ...props }) => {
  const { value } = await toast.fire({ icon: 'success', ...props, timer: 13000, showConfirmButton: true, confirmButtonText: i18n.t('Show'), showCancelButton: true, cancelButtonText: i18n.t('Close') });
  if (value) open(dirPath);
};

export async function showFfmpegFail(err) {
  console.error(err);
  return errorToast(`${i18n.t('Failed to run ffmpeg:')} ${err.stack}`);
}

export function setFileNameTitle(filePath) {
  const appName = 'Lossless Cut Pro';
  document.title = filePath ? `${appName} - ${path.basename(filePath)}` : appName;
}

export function filenamify(name) {
  // Keep unicode (e.g. Chinese segment labels) and only replace characters that are illegal in file names
  // eslint-disable-next-line no-control-regex
  return name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/[. ]+$/, '');
}

export function withBlur(cb) {
  return (e) => {
    cb(e);
    e.target.blur();
  };
}

export function dragPreventer(ev) {
  ev.preventDefault();
}

// With these codecs, the player will not give a playback error, but instead only play audio
export function doesPlayerSupportFile(streams) {
  const videoStreams = streams.filter(s => s.codec_type === 'video');
  // Don't check audio formats, assume all is OK
  if (videoStreams.length === 0) return true;
  // If we have at least one video that is NOT of the unsupported formats, assume the player will be able to play it natively
  // https://github.com/mifi/lossless-cut/issues/595
  return videoStreams.some(s => !['hevc', 'prores', 'mpeg4'].includes(s.codec_name));
}

export const isMasBuild = window.process.mas;

export const isDurationValid = (duration) => Number.isFinite(duration) && duration > 0;

const platform = os.platform();

export const isWindows = platform === 'win32';
export const isMac = platform === 'darwin';

export function getExtensionForFormat(format) {
  const ext = {
    matroska: 'mkv',
    ipod: 'm4a',
  }[format];

  return ext || format;
}

export function getOutFileExtension({ isCustomFormatSelected, outFormat, filePath }) {
  return isCustomFormatSelected ? `.${getExtensionForFormat(outFormat)}` : path.extname(filePath);
}

// Export-time timestamp used in output file names, local wall clock: 20261231-205536
export function formatFileTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

// Old default template (cut position in the timeline). Kept so the saved
// preference can be migrated to the new default unless the user customized it.
// eslint-disable-next-line no-template-curly-in-string
export const legacyOutSegTemplate = '${FILENAME}-${CUT_FROM}-${CUT_TO}${SEG_SUFFIX}${EXT}';
// New default: task display name + export timestamp, e.g. "My clip-20261231-205536.mp4"
// eslint-disable-next-line no-template-curly-in-string
export const defaultOutSegTemplate = '${FILENAME}-${TIMESTAMP}${SEG_SUFFIX}${EXT}';

export function generateSegFileName({ template, inputFileNameWithoutExt, segSuffix, ext, segNum, segLabel, cutFrom, cutTo, timestamp }) {
  const compiled = lodashTemplate(template);
  return compiled({ FILENAME: inputFileNameWithoutExt, SEG_SUFFIX: segSuffix, EXT: ext, SEG_NUM: segNum, SEG_LABEL: segLabel, CUT_FROM: cutFrom, CUT_TO: cutTo, TIMESTAMP: timestamp });
}

// Make a file name unique (within the batch and against files already on disk)
// by appending -1, -2 ... before the extension. Never cuts the extension off.
export function uniqueFileName(name, isTaken, maxLength = 200) {
  if (!isTaken(name)) return name.slice(0, maxLength);
  const { name: stem, ext } = path.parse(name);
  for (let i = 1; i < 10000; i += 1) {
    const suffix = `-${i}`;
    const trimmedStem = stem.slice(0, Math.max(1, maxLength - ext.length - suffix.length));
    const candidate = `${trimmedStem}${suffix}${ext}`;
    if (!isTaken(candidate)) return candidate;
  }
  return name.slice(0, maxLength);
}

// Build output file names for one task's segments:
// - ${FILENAME} = the (renameable) task name, falling back to the source stem
// - ${TIMESTAMP} = export time (shared by a whole batch)
// - multiple segments without a label get -1, -2 ... (SEG_SUFFIX)
// - a name that collides (in the batch or on disk) gets -1, -2 ... appended
export function buildOutSegFileNames({ segments, template, baseName, ext, timestamp, outDir }) {
  const used = new Set();
  const isTaken = (candidate) => {
    const key = candidate.toLowerCase();
    if (used.has(key)) return true;
    if (outDir && fs.existsSync(path.join(outDir, candidate))) return true;
    return false;
  };

  return segments.map(({ start, end, name = '' }, i) => {
    const cutFromStr = formatDuration({ seconds: start, fileNameFriendly: true });
    const cutToStr = formatDuration({ seconds: end, fileNameFriendly: true });
    const segNum = i + 1;

    // https://github.com/mifi/lossless-cut/issues/583
    let segSuffix = '';
    if (name) segSuffix = `-${filenamify(name)}`;
    else if (segments.length > 1) segSuffix = `-${segNum}`;

    const raw = generateSegFileName({
      template, segSuffix, inputFileNameWithoutExt: baseName, ext, segNum, segLabel: filenamify(name), cutFrom: cutFromStr, cutTo: cutToStr, timestamp,
    });
    const unique = uniqueFileName(raw, isTaken);
    used.add(unique.toLowerCase());
    return unique;
  });
}

export const hasDuplicates = (arr) => new Set(arr).size !== arr.length;
