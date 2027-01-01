import React, { memo, useState } from 'react';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { useTranslation } from 'react-i18next';
import SyntaxHighlighter from 'react-syntax-highlighter';
import { tomorrow as style } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import JSON5 from 'json5';

import { askForMetadataKey } from './dialogs';
import { formatDuration } from './util/duration';
import { getStreamFps } from './ffmpeg';
import Sheet from './Sheet';
import { Button, IconButton, SegmentedControl } from './components/ui';
import {
  Add, Block, Check, Delete, Download, Edit, FileBinary, Info, Subtitles, Videocam, VideocamOff, VolumeOff, VolumeUp,
} from './components/Icons';
import { theme, type } from './theme';

const ReactSwal = withReactContent(Swal);


const activeColor = theme.primary;

const TagEditor = memo(({ existingTags, customTags, onTagChange, onTagReset }) => {
  const { t } = useTranslation();

  const [editingTag, setEditingTag] = useState();
  const [editingTagVal, setEditingTagVal] = useState();
  const [newTag, setNewTag] = useState();

  const mergedTags = { ...existingTags, ...customTags, ...(newTag ? { [newTag]: '' } : {}) };

  function onResetClick() {
    onTagReset(editingTag);
    setEditingTag();
    setNewTag();
  }

  function onEditClick(tag) {
    if (newTag) {
      onTagChange(editingTag, editingTagVal);
      setEditingTag();
      setNewTag();
    } else if (editingTag != null) {
      if (editingTagVal !== existingTags[editingTag]) {
        onTagChange(editingTag, editingTagVal);
        setEditingTag();
      } else { // If not actually changed, no need to update
        onResetClick();
      }
    } else {
      setEditingTag(tag);
      setEditingTagVal(mergedTags[tag]);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    onEditClick();
  }

  async function onAddPress() {
    const tag = await askForMetadataKey();
    if (!tag || Object.keys(mergedTags).includes(tag)) return;
    setEditingTag(tag);
    setEditingTagVal('');
    setNewTag(tag);
  }

  return (
    <>
      <div style={{ marginTop: 8 }}>
        {Object.keys(mergedTags).map((tag) => {
          const editingThis = tag === editingTag;
          const thisTagCustom = customTags[tag] != null;
          const thisTagNew = existingTags[tag] == null;

          return (
            <div key={tag} style={{ display: 'flex', alignItems: 'center', padding: '6px 0', borderBottom: `1px solid ${theme.outlineVariant}` }}>
              <div style={{ width: 150, flexShrink: 0, fontSize: 13, lineHeight: '20px', color: thisTagNew ? activeColor : theme.onSurfaceVariant }}>{tag}</div>
              <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', minWidth: 0 }}>
                {editingThis ? (
                  <form style={{ display: 'inline-flex', flexGrow: 1 }} onSubmit={onSubmit}>
                    <input
                      className="md-input"
                      placeholder={t('Enter value')}
                      style={{ flexGrow: 1, textAlign: 'left' }}
                      value={editingTagVal || ''}
                      type="text"
                      onChange={(e) => setEditingTagVal(e.target.value)}
                    />
                  </form>
                ) : (
                  <span style={{ color: thisTagCustom ? activeColor : theme.onSurface, fontWeight: thisTagCustom ? 600 : 400, fontSize: 13, lineHeight: '20px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{mergedTags[tag]}</span>
                )}
                {(editingTag == null || editingThis) && (
                  <IconButton
                    icon={editingThis ? Check : Edit}
                    size={16}
                    small
                    title={t('Edit')}
                    onClick={() => onEditClick(tag)}
                  />
                )}
                {editingThis && (
                  <IconButton icon={Delete} size={16} small title={t('Reset')} onClick={onResetClick} />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Button variant="outlined" size="sm" icon={Add} onClick={onAddPress} style={{ marginTop: 12 }}>{t('Add metadata')}</Button>
    </>
  );
});

const EditFileDialog = memo(({ editingFile, externalFiles, mainFileFormatData, mainFilePath, customTagsByFile, setCustomTagsByFile }) => {
  const formatData = editingFile === mainFilePath ? mainFileFormatData : externalFiles[editingFile].formatData;
  const existingTags = formatData.tags;
  const customTags = customTagsByFile[editingFile] || {};

  function onTagChange(tag, value) {
    setCustomTagsByFile((old) => ({ ...old, [editingFile]: { ...old[editingFile], [tag]: value } }));
  }

  function onTagReset(tag) {
    setCustomTagsByFile((old) => {
      const { [tag]: deleted, ...rest } = old[editingFile] || {};
      return { ...old, [editingFile]: rest };
    });
  }

  return <TagEditor existingTags={existingTags} customTags={customTags} onTagChange={onTagChange} onTagReset={onTagReset} />;
});

const EditStreamDialog = memo(({ editingStream: { streamId: editingStreamId, path: editingFile }, externalFiles, mainFilePath, mainFileStreams, customTagsByStreamId, setCustomTagsByStreamId }) => {
  const streams = editingFile === mainFilePath ? mainFileStreams : externalFiles[editingFile].streams;
  const stream = streams.find((s) => s.index === editingStreamId);
  if (!stream) return null;

  const existingTags = stream.tags;
  const customTags = (customTagsByStreamId[editingFile] || {})[editingStreamId] || {};

  // This is deep!
  function onTagChange(tag, value) {
    setCustomTagsByStreamId((old) => ({
      ...old,
      [editingFile]: {
        ...old[editingFile],
        [editingStreamId]: {
          ...(old[editingFile] || {})[editingStreamId],
          [tag]: value,
        },
      },
    }));
  }

  function onTagReset(tag) {
    setCustomTagsByStreamId((old) => {
      const { [tag]: deleted, ...rest } = (old[editingFile] || {})[editingStreamId] || {};

      return {
        ...old,
        [editingFile]: {
          ...old[editingFile],
          [editingStreamId]: rest,
        },
      };
    });
  }

  return <TagEditor existingTags={existingTags} customTags={customTags} onTagChange={onTagChange} onTagReset={onTagReset} />;
});

function onInfoClick(s, title) {
  const html = (
    <SyntaxHighlighter language="javascript" style={style} customStyle={{ textAlign: 'left', maxHeight: 300, overflowY: 'auto', fontSize: 13, borderRadius: 12 }}>
      {JSON5.stringify(s, null, 2)}
    </SyntaxHighlighter>
  );

  ReactSwal.fire({
    showCloseButton: true,
    title,
    html,
  });
}

const Stream = memo(({ filePath, stream, onToggle, copyStream, fileDuration, setEditingStream, onExtractStreamPress }) => {
  const { t } = useTranslation();

  const bitrate = parseInt(stream.bit_rate, 10);
  const streamDuration = parseInt(stream.duration, 10);
  const duration = !Number.isNaN(streamDuration) ? streamDuration : fileDuration;

  let Icon;
  if (stream.codec_type === 'audio') {
    Icon = copyStream ? VolumeUp : VolumeOff;
  } else if (stream.codec_type === 'video') {
    Icon = copyStream ? Videocam : VideocamOff;
  } else if (stream.codec_type === 'subtitle') {
    Icon = copyStream ? Subtitles : Block;
  } else {
    Icon = copyStream ? FileBinary : Block;
  }

  const streamFps = getStreamFps(stream);
  const language = stream.tags && stream.tags.language;

  const onClick = () => onToggle && onToggle(stream.index);

  return (
    <tr style={{ opacity: copyStream ? 1 : 0.45 }}>
      <td style={{ whiteSpace: 'nowrap' }}>
        <span style={{ color: theme.onSurfaceVariant, marginRight: 4 }}>{stream.index}</span>
        <IconButton
          icon={Icon}
          size={16}
          small
          onClick={onClick}
          active={copyStream}
          title={t('Click to toggle track inclusion when exporting')}
        />
      </td>
      <td>{stream.codec_type}</td>
      <td>{stream.codec_tag !== '0x0000' && stream.codec_tag_string}</td>
      <td style={{ maxWidth: '3em', overflow: 'hidden' }} title={stream.codec_name}>{stream.codec_name}</td>
      <td>{!Number.isNaN(duration) && `${formatDuration({ seconds: duration, shorten: true })}`}</td>
      <td>{stream.nb_frames}</td>
      <td>{!Number.isNaN(bitrate) && `${(bitrate / 1e6).toFixed(1)}MBit`}</td>
      <td style={{ maxWidth: '2.5em', overflow: 'hidden' }} title={language}>{language}</td>
      <td>{stream.width && stream.height && `${stream.width}x${stream.height}`} {stream.channels && `${stream.channels}c`} {stream.channel_layout} {streamFps && `${streamFps.toFixed(2)}fps`}</td>
      <td style={{ whiteSpace: 'nowrap' }}>
        <IconButton icon={Info} size={16} small onClick={() => onInfoClick(stream, t('Track info'))} title={t('Track info')} />
        <IconButton icon={Edit} size={16} small title={t('Edit track metadata')} onClick={() => setEditingStream({ streamId: stream.index, path: filePath })} />
        <IconButton icon={Download} size={16} small title={t('Extract this track as file')} onClick={onExtractStreamPress} />
      </td>
    </tr>
  );
});

const FileHeading = ({ path, formatData, onTrashClick, onEditClick }) => {
  const { t } = useTranslation();

  return (
    <div style={{ display: 'flex', marginBottom: 8, alignItems: 'center' }}>
      <div title={path} style={{ wordBreak: 'break-all', fontWeight: 500, fontSize: 13, color: theme.onSurface }}>{path.replace(/.*\/([^/]+)$/, '$1')}</div>
      <IconButton icon={Info} size={16} small onClick={() => onInfoClick(formatData, t('File info'))} title={t('File info')} />
      {onEditClick && <IconButton icon={Edit} size={16} small title={t('Edit file metadata')} onClick={onEditClick} />}
      {onTrashClick && <IconButton icon={Delete} size={16} small title={t('Remove')} onClick={onTrashClick} />}
    </div>
  );
};

const Thead = () => {
  const { t } = useTranslation();
  return (
    <thead>
      <tr>
        <th>{t('Keep?')}</th>
        <th>{t('Type')}</th>
        <th>{t('Tag')}</th>
        <th>{t('Codec')}</th>
        <th>{t('Duration')}</th>
        <th>{t('Frames')}</th>
        <th>{t('Bitrate')}</th>
        <th>{t('Lang')}</th>
        <th>{t('Data')}</th>
        <th />
      </tr>
    </thead>
  );
};

const fileStyle = {
  marginBottom: 12,
  backgroundColor: theme.surfaceContainerLow,
  border: `1px solid ${theme.outlineVariant}`,
  padding: 12,
  borderRadius: 16,
  overflowX: 'auto',
};

const StreamsSelector = memo(({
  mainFilePath, mainFileFormatData, streams: mainFileStreams, isCopyingStreamId, toggleCopyStreamId,
  setCopyStreamIdsForPath, onExtractStreamPress, onExtractAllStreamsPress, externalFiles, setExternalFiles,
  showAddStreamSourceDialog, shortestFlag, setShortestFlag, nonCopiedExtraStreams,
  AutoExportToggler, customTagsByFile, setCustomTagsByFile, customTagsByStreamId, setCustomTagsByStreamId,
}) => {
  const [editingFile, setEditingFile] = useState();
  const [editingStream, setEditingStream] = useState();
  const { t } = useTranslation();

  if (!mainFileStreams) return null;

  function getFormatDuration(formatData) {
    if (!formatData || !formatData.duration) return undefined;
    const parsed = parseFloat(formatData.duration, 10);
    if (Number.isNaN(parsed)) return undefined;
    return parsed;
  }

  async function removeFile(path) {
    setCopyStreamIdsForPath(path, () => ({}));
    setExternalFiles((old) => {
      const { [path]: val, ...rest } = old;
      return rest;
    });
  }

  const externalFilesEntries = Object.entries(externalFiles);

  return (
    <>
      <div style={{ color: theme.onSurface, padding: '0 4px' }}>
        <p style={{ ...type.bodyMedium, color: theme.onSurfaceVariant, marginTop: 0 }}>
          {t('Click to select which tracks to keep when exporting:')}
        </p>

        <div style={fileStyle}>
          {/* We only support editing main file metadata for now */}
          <FileHeading path={mainFilePath} formatData={mainFileFormatData} onEditClick={() => setEditingFile(mainFilePath)} />
          <table className="md-table">
            <Thead />
            <tbody>
              {mainFileStreams.map((stream) => (
                <Stream
                  key={stream.index}
                  filePath={mainFilePath}
                  stream={stream}
                  copyStream={isCopyingStreamId(mainFilePath, stream.index)}
                  onToggle={(streamId) => toggleCopyStreamId(mainFilePath, streamId)}
                  setEditingStream={setEditingStream}
                  fileDuration={getFormatDuration(mainFileFormatData)}
                  onExtractStreamPress={() => onExtractStreamPress(stream.index)}
                />
              ))}
            </tbody>
          </table>
        </div>

        {externalFilesEntries.map(([path, { streams, formatData }]) => (
          <div key={path} style={fileStyle}>
            <FileHeading path={path} formatData={formatData} onTrashClick={() => removeFile(path)} />
            <table className="md-table">
              <Thead />
              <tbody>
                {streams.map((stream) => (
                  <Stream
                    key={stream.index}
                    filePath={path}
                    stream={stream}
                    copyStream={isCopyingStreamId(path, stream.index)}
                    onToggle={(streamId) => toggleCopyStreamId(path, streamId)}
                    setEditingStream={setEditingStream}
                    fileDuration={getFormatDuration(formatData)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        ))}

        {externalFilesEntries.length > 0 && (
          <div style={{ margin: '12px 0' }}>
            <div style={{ ...type.bodySmall, color: theme.onSurfaceVariant, marginBottom: 6 }}>
              {t('When tracks have different lengths, do you want to make the output file as long as the longest or the shortest track?')}
            </div>
            <SegmentedControl
              options={[{ label: t('Longest'), value: 'longest' }, { label: t('Shortest'), value: 'shortest' }]}
              value={shortestFlag ? 'shortest' : 'longest'}
              onChange={(value) => setShortestFlag(value === 'shortest')}
            />
          </div>
        )}

        <Button variant="outlined" size="sm" icon={Add} onClick={showAddStreamSourceDialog} style={{ margin: '8px 0' }}>
          {t('Include more tracks from other file')}
        </Button>

        {nonCopiedExtraStreams.length > 0 && (
          <div style={{ margin: '12px 0', display: 'flex', alignItems: 'center' }}>
            <span style={{ ...type.bodySmall, color: theme.onSurfaceVariant, marginRight: 10 }}>
              {t('Discard or extract unprocessable tracks to separate files?')}
            </span>
            <AutoExportToggler />
          </div>
        )}

        {externalFilesEntries.length === 0 && (
          <div style={{ margin: '8px 0' }}>
            <Button variant="outlined" size="sm" icon={Download} onClick={onExtractAllStreamsPress}>
              {t('Export each track as individual files')}
            </Button>
          </div>
        )}
      </div>

      <Sheet visible={editingFile != null} onClosePress={() => setEditingFile()} title={t('Edit file metadata')} maxWidth={640}>
        <EditFileDialog editingFile={editingFile} externalFiles={externalFiles} mainFileFormatData={mainFileFormatData} mainFilePath={mainFilePath} customTagsByFile={customTagsByFile} setCustomTagsByFile={setCustomTagsByFile} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <Button variant="filled" onClick={() => setEditingFile()}>{t('Done')}</Button>
        </div>
      </Sheet>

      <Sheet visible={!!editingStream} onClosePress={() => setEditingStream()} title={t('Edit track {{trackNum}} metadata', { trackNum: editingStream && editingStream.streamId })} maxWidth={640}>
        {editingStream && (
          <EditStreamDialog editingStream={editingStream} externalFiles={externalFiles} mainFilePath={mainFilePath} mainFileStreams={mainFileStreams} customTagsByStreamId={customTagsByStreamId} setCustomTagsByStreamId={setCustomTagsByStreamId} />
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <Button variant="filled" onClick={() => setEditingStream()}>{t('Done')}</Button>
        </div>
      </Sheet>
    </>
  );
});

export default StreamsSelector;
