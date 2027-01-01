import React, { memo } from 'react';
import i18n from 'i18next';
import { useTranslation } from 'react-i18next';

import KeyframeCutButton from './components/KeyframeCutButton';
import ExportButton from './components/ExportButton';
import MergeExportButton from './components/MergeExportButton';
import PreserveMovDataButton from './components/PreserveMovDataButton';
import MovFastStartButton from './components/MovFastStartButton';
import ToggleExportConfirm from './components/ToggleExportConfirm';
import OutSegTemplateEditor from './components/OutSegTemplateEditor';
import { Button, Chip, IconButton, SelectField } from './components/ui';
import { ArrowLeft, FolderOpen, Info } from './components/Icons';
import Sheet from './Sheet';

import { withBlur, toast } from './util';
import { isMov as ffmpegIsMov } from './ffmpeg';
import { theme, type } from './theme';

const warningStyle = { color: theme.error, fontSize: 12 };

const Row = ({ label, children, help, warning, fullWidth = false }) => (
  <div className={fullWidth ? 'md-form-row md-form-row--full' : 'md-form-row'}>
    {!fullWidth && <div className="md-form-row__label">{label}</div>}
    <div className="md-form-row__control">
      {children}
      {warning && <span style={{ ...warningStyle, marginLeft: 8 }}>{warning}</span>}
    </div>
    <div className="md-form-row__extra">{help}</div>
  </div>
);

const SectionTitle = ({ children }) => <div className="md-section-label">{children}</div>;

const HelpIcon = ({ onClick }) => <IconButton icon={Info} size={16} small onClick={withBlur(onClick)} title={i18n.t('Help')} style={{ marginLeft: 4 }} />;

const ExportConfirm = memo(({
  autoMerge, areWeCutting, enabledOutSegments, visible, onClosePress, onExportConfirm, keyframeCut, toggleKeyframeCut,
  setAutoMerge, renderOutFmt, preserveMovData, togglePreserveMovData, movFastStart, toggleMovFastStart, avoidNegativeTs, setAvoidNegativeTs,
  changeOutDir, outputDir, numStreamsTotal, numStreamsToCopy, setStreamsSelectorShown,
  exportConfirmEnabled, toggleExportConfirmEnabled, segmentsToChapters, toggleSegmentsToChapters, outFormat,
  preserveMetadataOnMerge, togglePreserveMetadataOnMerge, outSegTemplate, setOutSegTemplate, generateOutSegFileNames,
  filePath, currentSegIndexSafe, isOutSegFileNamesValid, autoDeleteMergedSegments, setAutoDeleteMergedSegments,
}) => {
  const { t } = useTranslation();

  const isMov = ffmpegIsMov(outFormat);
  const isIpod = outFormat === 'ipod';

  function onPreserveMovDataHelpPress() {
    toast.fire({ icon: 'info', timer: 10000, text: i18n.t('Preserve all MOV/MP4 metadata tags (e.g. EXIF, GPS position etc.) from source file? Note that some players have trouble playing back files where all metadata is preserved, like iTunes and other Apple software') });
  }

  function onMovFastStartHelpPress() {
    toast.fire({ icon: 'info', timer: 10000, text: i18n.t('Enable this to allow faster playback of the resulting file. This may cause processing to take a little longer') });
  }

  function onOutFmtHelpPress() {
    toast.fire({ icon: 'info', timer: 10000, text: i18n.t('Defaults to same format as input file. You can losslessly change the file format (container) of the file with this option. Not all formats support all codecs. Matroska/MP4/MOV support the most common codecs. Sometimes it\'s even impossible to export to the same output format as input.') });
  }

  function onKeyframeCutHelpPress() {
    toast.fire({ icon: 'info', timer: 10000, text: i18n.t('With "keyframe cut", we will cut at the nearest keyframe before the desired start cutpoint. This is recommended for most files. With "Normal cut" you may have to manually set the cutpoint a few frames before the next keyframe to achieve a precise cut') });
  }

  function onTracksHelpPress() {
    toast.fire({ icon: 'info', timer: 10000, text: i18n.t('Not all formats support all track types, and Lossless Cut Pro is unable to properly cut some track types, so you may have to sacrifice some tracks by disabling them in order to get correct result.') });
  }

  function onSegmentsToChaptersHelpPress() {
    toast.fire({ icon: 'info', timer: 10000, text: i18n.t('When merging, do you want to create chapters in the merged file, according to the cut segments? NOTE: This may dramatically increase processing time') });
  }

  function onPreserveMetadataOnMergeHelpPress() {
    toast.fire({ icon: 'info', timer: 10000, text: i18n.t('When merging, do you want to preserve metadata from your original file? NOTE: This may dramatically increase processing time') });
  }

  function onOutSegTemplateHelpPress() {
    toast.fire({ icon: 'info', timer: 10000, text: i18n.t('You can customize the file name of the output segment(s) using special variables.') });
  }

  function onAvoidNegativeTsHelpPress() {
    // https://ffmpeg.org/ffmpeg-all.html#Format-Options
    const texts = {
      make_non_negative: i18n.t('Shift timestamps to make them non-negative. Also note that this affects only leading negative timestamps, and not non-monotonic negative timestamps.'),
      make_zero: i18n.t('Shift timestamps so that the first timestamp is 0. (Lossless Cut Pro default)'),
      auto: i18n.t('Enables shifting when required by the target format.'),
      disabled: i18n.t('Disables shifting of timestamp.'),
    };
    toast.fire({ icon: 'info', timer: 10000, text: `${avoidNegativeTs}: ${texts[avoidNegativeTs]}` });
  }

  const outSegTemplateHelpIcon = <HelpIcon onClick={onOutSegTemplateHelpPress} />;

  const footer = (
    <>
      <Button variant="text" icon={ArrowLeft} onClick={onClosePress} size="sm">
        {i18n.t('Back')}
      </Button>

      <div style={{ display: 'flex', alignItems: 'center', marginLeft: 8 }}>
        <ToggleExportConfirm exportConfirmEnabled={exportConfirmEnabled} toggleExportConfirmEnabled={toggleExportConfirmEnabled} size={18} />
        <div
          style={{ ...type.bodySmall, marginLeft: 6, whiteSpace: 'nowrap', lineHeight: '16px', color: exportConfirmEnabled ? theme.onSurfaceVariant : theme.outline }}
          role="button"
          onClick={toggleExportConfirmEnabled}
        >
          {t('Show this page before exporting?')}
        </div>
      </div>

      <div style={{ flexGrow: 1 }} />

      <ExportButton enabledOutSegments={enabledOutSegments} areWeCutting={areWeCutting} autoMerge={autoMerge} onClick={() => onExportConfirm()} />
    </>
  );

  return (
    <Sheet
      visible={visible}
      onClosePress={onClosePress}
      title={t('Export options')}
      maxWidth={660}
      footer={footer}
    >

      {enabledOutSegments.length >= 2 && (
      <Row label={t('Merge {{segments}} cut segments to one file?', { segments: enabledOutSegments.length })}>
        <MergeExportButton
          autoMerge={autoMerge}
          enabledOutSegments={enabledOutSegments}
          setAutoMerge={setAutoMerge}
          autoDeleteMergedSegments={autoDeleteMergedSegments}
          setAutoDeleteMergedSegments={setAutoDeleteMergedSegments}
        />
      </Row>
      )}

      <Row label={t('Output container format:')} help={<HelpIcon onClick={onOutFmtHelpPress} />}>
        {renderOutFmt({ style: { minWidth: 170 } })}
      </Row>

      <Row
        label={t('Tracks')}
        help={<HelpIcon onClick={onTracksHelpPress} />}
      >
        <Chip
          onClick={() => setStreamsSelectorShown(true)}
          title={`${t('Input has {{ numStreamsTotal }} tracks', { numStreamsTotal })} · ${t('Keeping {{ numStreamsToCopy }} tracks', { numStreamsToCopy })}`}
          selected
        >
          {`${numStreamsToCopy} / ${numStreamsTotal}`}
        </Chip>
      </Row>

      <Row label={t('Save output to path:')}>
        <Chip icon={FolderOpen} onClick={changeOutDir} title={outputDir} style={{ maxWidth: 380 }}>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{outputDir}</span>
        </Chip>
      </Row>

      {(enabledOutSegments.length === 1 || !autoMerge) && (
      <Row fullWidth>
        <OutSegTemplateEditor filePath={filePath} helpIcon={outSegTemplateHelpIcon} outSegTemplate={outSegTemplate} setOutSegTemplate={setOutSegTemplate} generateOutSegFileNames={generateOutSegFileNames} currentSegIndexSafe={currentSegIndexSafe} isOutSegFileNamesValid={isOutSegFileNamesValid} />
      </Row>
      )}

      <SectionTitle>{t('Advanced options')}</SectionTitle>

      {autoMerge && enabledOutSegments.length >= 2 && (
      <>
        <Row label={t('Create chapters from merged segments? (slow)')} help={<HelpIcon onClick={onSegmentsToChaptersHelpPress} />}>
          <Chip selected={segmentsToChapters} onClick={toggleSegmentsToChapters} small>{segmentsToChapters ? t('Yes') : t('No')}</Chip>
        </Row>
        <Row label={t('Preserve original metadata when merging? (slow)')} help={<HelpIcon onClick={onPreserveMetadataOnMergeHelpPress} />}>
          <Chip selected={preserveMetadataOnMerge} onClick={togglePreserveMetadataOnMerge} small>{preserveMetadataOnMerge ? t('Yes') : t('No')}</Chip>
        </Row>
      </>
      )}

      <Row
        label={t('Cut mode:')}
        help={<HelpIcon onClick={onKeyframeCutHelpPress} />}
        warning={!keyframeCut ? t('Note: Keyframe cut is recommended for most common files') : undefined}
      >
        <KeyframeCutButton keyframeCut={keyframeCut} onClick={withBlur(() => toggleKeyframeCut(false))} />
      </Row>

      {isMov && (
      <>
        <Row
          label={t('Enable MOV Faststart?')}
          help={<HelpIcon onClick={onMovFastStartHelpPress} />}
          warning={isIpod && !movFastStart ? t('For the ipod format, it is recommended to activate this option') : undefined}
        >
          <MovFastStartButton movFastStart={movFastStart} toggleMovFastStart={toggleMovFastStart} />
        </Row>
        <Row
          label={t('Preserve all MP4/MOV metadata?')}
          help={<HelpIcon onClick={onPreserveMovDataHelpPress} />}
          warning={isIpod && preserveMovData ? t('For the ipod format, it is recommended to deactivate this option') : undefined}
        >
          <PreserveMovDataButton preserveMovData={preserveMovData} togglePreserveMovData={togglePreserveMovData} />
        </Row>
      </>
      )}

      <Row label={t('Shift timestamps (avoid_negative_ts)')} help={<HelpIcon onClick={onAvoidNegativeTsHelpPress} />}>
        <SelectField
          value={avoidNegativeTs}
          onChange={(e) => setAvoidNegativeTs(e.target.value)}
          options={[
            { value: 'make_zero', label: 'make_zero' },
            { value: 'make_non_negative', label: 'make_non_negative' },
            { value: 'auto', label: 'auto' },
            { value: 'disabled', label: 'disabled' },
          ]}
          style={{ width: 170 }}
        />
      </Row>

      <p style={{ ...type.bodySmall, color: theme.onSurfaceVariant, margin: '14px 0 0 0', lineHeight: '18px' }}>
        {t('Depending on your specific file/player, you may have to try different options for best results.')}
      </p>

    </Sheet>
  );
});

export default ExportConfirm;
