import React, { useState } from 'react';
import Swal from 'sweetalert2';
import i18n from 'i18next';
import { Trans } from 'react-i18next';
import withReactContent from 'sweetalert2-react-content';
import escape from 'lodash/escape';

import { parseDuration } from './util/duration';
import { parseYouTube } from './edlFormats';
import CopyClipboardButton from './components/CopyClipboardButton';
import { errorToast } from './util';

import SortableFiles from './SortableFiles';
import { Switch } from './components/ui';

const electron = window.require('electron'); // eslint-disable-line

const { dialog, app } = electron.remote;

const ReactSwal = withReactContent(Swal);

export async function promptTimeOffset(inputValue) {
  const { value } = await Swal.fire({
    title: i18n.t('Set custom start time offset'),
    text: i18n.t('Instead of video apparently starting at 0, you can offset by a specified value. This only applies to the preview inside Lossless Cut Pro and does not modify the file in any way. (Useful for viewing/cutting videos according to timecodes)'),
    input: 'text',
    inputValue: inputValue || '',
    showCancelButton: true,
    inputPlaceholder: '00:00:00.000',
  });

  if (value === undefined) {
    return undefined;
  }

  const duration = parseDuration(value);
  // Invalid, try again
  if (duration === undefined) return promptTimeOffset(value);

  return duration;
}


export async function askForHtml5ifySpeed(allowedOptions) {
  const availOptions = {
    fastest: i18n.t('Fastest: Low playback speed (no audio)'),
    'fastest-audio': i18n.t('Fastest: Low playback speed'),
    fast: i18n.t('Fast: Full quality remux (no audio), likely to fail'),
    'fast-audio': i18n.t('Fast: Full quality remux, likely to fail'),
    slow: i18n.t('Slow: Low quality encode (no audio)'),
    'slow-audio': i18n.t('Slow: Low quality encode'),
    slowest: i18n.t('Slowest: High quality encode'),
  };
  const inputOptions = {};
  allowedOptions.forEach((allowedOption) => {
    inputOptions[allowedOption] = availOptions[allowedOption];
  });

  const { value } = await Swal.fire({
    title: i18n.t('Convert to supported format'),
    input: 'radio',
    inputValue: 'fastest',
    text: i18n.t('These options will let you convert files to a format that is supported by the player. You can try different options and see which works with your file. Note that the conversion is for preview only. When you run an export, the output will still be lossless with full quality'),
    showCancelButton: true,
    customClass: { input: 'swal2-losslesscut-radio' },
    inputOptions,
    inputValidator: (v) => !v && i18n.t('You need to choose something!'),
  });

  return value;
}

export async function askForYouTubeInput() {
  const example = i18n.t('YouTube video description\n00:00 Intro\n00:01 Chapter 2\n00:00:02.123 Chapter 3');
  const { value } = await Swal.fire({
    title: i18n.t('Import text chapters / YouTube'),
    input: 'textarea',
    inputPlaceholder: example,
    text: i18n.t('Paste or type a YouTube chapters description or textual chapter description'),
    showCancelButton: true,
    inputValidator: (v) => {
      if (v) {
        const edl = parseYouTube(v);
        if (edl.length > 0) return undefined;
      }
      return i18n.t('Please input a valid format.');
    },
  });

  return parseYouTube(value);
}

export async function askForOutDir(defaultPath) {
  const { filePaths } = await dialog.showOpenDialog({
    properties: ['openDirectory', 'createDirectory'],
    defaultPath,
    title: i18n.t('Where do you want to save output files?'),
    message: i18n.t('Where do you want to save output files? Make sure there is enough free space in this folder'),
    buttonLabel: i18n.t('Select output folder'),
  });
  return (filePaths && filePaths.length === 1) ? filePaths[0] : undefined;
}

export async function askForFileOpenAction() {
  const { value } = await Swal.fire({
    title: i18n.t('You opened a new file. What do you want to do?'),
    icon: 'question',
    input: 'radio',
    inputValue: 'open',
    showCancelButton: true,
    customClass: { input: 'swal2-losslesscut-radio' },
    inputOptions: {
      open: i18n.t('Open the file instead of the current one'),
      add: i18n.t('Include all tracks from the new file'),
    },
    inputValidator: (v) => !v && i18n.t('You need to choose something!'),
  });

  return value;
}

export async function showDiskFull() {
  await Swal.fire({
    icon: 'error',
    text: i18n.t('You ran out of space'),
  });
}

export async function askForImportChapters() {
  const { value } = await Swal.fire({
    icon: 'question',
    text: i18n.t('This file has embedded chapters. Do you want to import the chapters as cut-segments?'),
    showCancelButton: true,
    cancelButtonText: i18n.t('Ignore chapters'),
    confirmButtonText: i18n.t('Import chapters'),
  });

  return value;
}

const maxSegments = 300;

async function askForNumSegments() {
  const { value } = await Swal.fire({
    input: 'number',
    inputAttributes: {
      min: 0,
      max: maxSegments,
    },
    showCancelButton: true,
    inputValue: '2',
    text: i18n.t('Divide timeline into a number of equal length segments'),
    inputValidator: (v) => {
      const parsed = parseInt(v, 10);
      if (!Number.isNaN(parsed) && parsed >= 2 && parsed <= maxSegments) return undefined;
      return i18n.t('Please input a valid number of segments');
    },
  });

  if (value == null) return undefined;

  return parseInt(value, 10);
}

export async function createNumSegments(fileDuration) {
  const numSegments = await askForNumSegments();
  if (numSegments == null) return undefined;
  const edl = [];
  const segDuration = fileDuration / numSegments;
  for (let i = 0; i < numSegments; i += 1) {
    edl.push({ start: i * segDuration, end: i === numSegments - 1 ? undefined : (i + 1) * segDuration });
  }
  return edl;
}

async function askForSegmentDuration(fileDuration) {
  const example = '00:00:05.123';
  const { value } = await Swal.fire({
    input: 'text',
    showCancelButton: true,
    inputValue: '00:00:00.000',
    text: i18n.t('Divide timeline into a number of segments with the specified length'),
    inputValidator: (v) => {
      const duration = parseDuration(v);
      if (duration != null) {
        const numSegments = Math.ceil(fileDuration / duration);
        if (duration > 0 && duration < fileDuration && numSegments <= maxSegments) return undefined;
      }
      return i18n.t('Please input a valid duration. Example: {{example}}', { example });
    },
  });

  if (value == null) return undefined;

  return parseDuration(value);
}

export async function askForMetadataKey() {
  const { value } = await Swal.fire({
    title: i18n.t('Add metadata'),
    text: i18n.t('Enter metadata key'),
    input: 'text',
    showCancelButton: true,
    inputPlaceholder: 'metadata_key',
    inputValidator: (v) => v.includes('=') && i18n.t('Invalid character(s) found in key'),
  });
  return value;
}

export async function confirmExtractAllStreamsDialog() {
  const { value } = await Swal.fire({
    text: i18n.t('Please confirm that you want to extract all tracks as separate files'),
    showCancelButton: true,
    confirmButtonText: i18n.t('Extract all tracks'),
  });
  return !!value;
}

// One combined warning for all videos about to be batch-exported that have never been cut
export async function confirmExportUncutVideosDialog(fileNames) {
  if (!fileNames || fileNames.length < 1) return true;

  const isSingle = fileNames.length === 1;
  const titleText = isSingle
    ? i18n.t('{{name}} has not been cut yet', { name: fileNames[0] })
    : i18n.t('{{count}} videos have not been cut yet', { count: fileNames.length });

  const html = `
    ${isSingle ? '' : `<div class="swal2-losslesscut-filelist">${fileNames.map((name) => `<div class="swal2-losslesscut-filelist__item">• ${escape(name)}</div>`).join('')}</div>`}
    <div>${i18n.t('Do you want to export anyway?')}</div>
  `;

  const { value } = await Swal.fire({
    icon: 'warning',
    titleText,
    html,
    showCancelButton: true,
    confirmButtonText: i18n.t('Export anyway'),
    cancelButtonText: i18n.t('Cancel'),
    reverseButtons: true,
  });

  return !!value;
}

// Clear the whole task queue: confirm first, calling out unexported segments
export async function confirmClearTaskQueueDialog({ count, unsavedCount = 0 }) {
  if (!count || count < 1) return false;

  const unsavedHtml = unsavedCount > 0
    ? `<div>${escape(i18n.t('{{unsaved}} of them have unexported cut segments that will be discarded.', { unsaved: unsavedCount }))}</div>`
    : '';

  const { value } = await Swal.fire({
    icon: 'warning',
    titleText: i18n.t('Clear the task queue?'),
    html: `
      <div>${escape(i18n.t('This will remove all {{total}} files from the task queue.', { total: count }))}</div>
      ${unsavedHtml}
      <div>${escape(i18n.t('Files on disk will not be deleted.'))}</div>
    `,
    showCancelButton: true,
    confirmButtonText: i18n.t('Clear all'),
    cancelButtonText: i18n.t('Cancel'),
    reverseButtons: true,
    focusCancel: true,
  });

  return !!value;
}

const ChoiceRow = ({ label, checked, onChange }) => (
  <div className="swal2-losslesscut-choice">
    <Switch checked={checked} onChange={onChange} label={label} />
    <span className="swal2-losslesscut-choice__label">{label}</span>
  </div>
);

const CleanupChoices = ({ cleanupChoicesInitial, onChange: onChangeProp, queueCount = 0 }) => {
  const [choices, setChoices] = useState(cleanupChoicesInitial);

  const getVal = (key) => !!choices[key];
  const onChange = (key, val) => setChoices((c) => {
    const newChoices = { ...c, [key]: val };
    onChangeProp(newChoices);
    return newChoices;
  });

  return (
    <div className="swal2-losslesscut-choices">
      <p className="swal2-losslesscut-choices__intro">{i18n.t('Do you want to move the original file and/or any generated files to trash?')}</p>
      {queueCount > 1 && (
        <p className="swal2-losslesscut-choices__intro">{i18n.t('This will close all {{ count }} files in the task queue and clear the task list.', { count: queueCount })}</p>
      )}

      <ChoiceRow label={i18n.t('Trash auto-generated files')} checked={getVal('tmpFiles')} onChange={(v) => onChange('tmpFiles', v)} />
      <ChoiceRow label={i18n.t('Trash project CSV')} checked={getVal('projectFile')} onChange={(v) => onChange('projectFile', v)} />
      <ChoiceRow label={i18n.t('Trash original source file')} checked={getVal('sourceFile')} onChange={(v) => onChange('sourceFile', v)} />

      <div className="swal2-losslesscut-choices__divider" />

      <ChoiceRow label={i18n.t('Don\'t show dialog again until restarting app')} checked={getVal('dontShowAgain')} onChange={(v) => onChange('dontShowAgain', v)} />
    </div>
  );
};

export async function cleanupFilesDialog(cleanupChoicesIn = {}, { queueCount = 0 } = {}) {
  let cleanupChoices = cleanupChoicesIn;

  const { value } = await ReactSwal.fire({
    title: i18n.t('Cleanup files?'),
    html: <CleanupChoices cleanupChoicesInitial={cleanupChoices} queueCount={queueCount} onChange={(newChoices) => { cleanupChoices = newChoices; }} />,
    confirmButtonText: i18n.t('Confirm'),
    showCancelButton: true,
    cancelButtonText: i18n.t('Cancel'),
  });

  if (value) return cleanupChoices;
  return undefined;
}


export async function createFixedDurationSegments(fileDuration) {
  const segmentDuration = await askForSegmentDuration(fileDuration);
  if (segmentDuration == null) return undefined;
  const edl = [];
  for (let start = 0; start < fileDuration; start += segmentDuration) {
    const end = start + segmentDuration;
    edl.push({ start, end: end >= fileDuration ? undefined : end });
  }
  return edl;
}

export async function showCutFailedDialog({ detectedFileFormat }) {
  const html = (
    <div style={{ textAlign: 'left' }}>
      <Trans>Try one of the following before exporting again:</Trans>
      <ol>
        {detectedFileFormat === 'mp4' && <li><Trans>Change output <b>Format</b> from <b>MP4</b> to <b>MOV</b></Trans></li>}
        <li><Trans>Select a different output <b>Format</b> (<b>matroska</b> and <b>mp4</b> support most codecs)</Trans></li>
        <li><Trans>Disable unnecessary <b>Tracks</b></Trans></li>
        <li><Trans>Try both <b>Normal cut</b> and <b>Keyframe cut</b></Trans></li>
        <li><Trans>Set a different <b>Working directory</b></Trans></li>
        <li><Trans>Try with a <b>Different file</b></Trans></li>
        <li><Trans>See <b>Help</b></Trans></li>
      </ol>
    </div>
  );

  await ReactSwal.fire({ title: i18n.t('Unable to export this file'), html, timer: null, showConfirmButton: true, confirmButtonText: i18n.t('OK') });
}

export function openYouTubeChaptersDialog(text) {
  ReactSwal.fire({
    showCloseButton: true,
    title: i18n.t('YouTube Chapters'),
    html: (
      <div style={{ textAlign: 'left' }}>
        <p>{i18n.t('Copy to YouTube description/comment:')} <CopyClipboardButton text={text} /></p>

        <div className="swal2-losslesscut-code" contentEditable suppressContentEditableWarning>
          {text}
        </div>
      </div>
    ),
  });
}

export async function labelSegmentDialog(currentName) {
  const { value } = await Swal.fire({
    showCancelButton: true,
    title: i18n.t('Label current segment'),
    inputValue: currentName,
    input: 'text',
    inputValidator: (v) => {
      const maxLength = 100;
      return v.length > maxLength ? `${i18n.t('Max length')} ${maxLength}` : undefined;
    },
  });
  return value;
}

export function openAbout() {
  Swal.fire({
    icon: 'info',
    title: i18n.t('About Lossless Cut Pro'),
    text: i18n.t('You are running version {{ version }}', { version: app.getVersion() }),
  });
}

export async function showMergeDialog(paths, onMergeClick) {
  if (!paths) return;
  if (paths.length < 2) {
    errorToast(i18n.t('More than one file must be selected'));
    return;
  }

  let swalElem;
  let outPaths = paths;
  let allStreams = false;
  let segmentsToChapters = false;
  const { dismiss } = await ReactSwal.fire({
    width: '90%',
    showCancelButton: true,
    confirmButtonText: i18n.t('Merge!'),
    willOpen: (el) => { swalElem = el; },
    html: (<SortableFiles
      items={outPaths}
      onChange={(val) => { outPaths = val; }}
      onAllStreamsChange={(val) => { allStreams = val; }}
      onSegmentsToChaptersChange={(val) => { segmentsToChapters = val; }}
      helperContainer={() => swalElem}
    />),
  });

  if (!dismiss) {
    await onMergeClick({ paths: outPaths, allStreams, segmentsToChapters });
  }
}

export async function showOpenAndMergeDialog({ defaultPath, onMergeClick }) {
  const title = i18n.t('Please select files to be merged');
  const message = i18n.t('Please select files to be merged. The files need to be of the exact same format and codecs');
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title,
    defaultPath,
    properties: ['openFile', 'multiSelections'],
    message,
  });
  if (canceled) return;
  showMergeDialog(filePaths, onMergeClick);
}
