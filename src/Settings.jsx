import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, SegmentedControl, SelectField, Switch } from './components/ui';
import { getUiLanguage } from './util/language';
import { theme, type } from './theme';

// Setting row — label + supporting text on the left, control on the right.
// Sizes come from design.md §5.7 (.md-setting-row in main.css) so every row in
// every dialog is identical.
const SettingRow = ({ label, description, children }) => (
  <div className="md-setting-row">
    <div style={{ flexGrow: 1, minWidth: 0 }}>
      <div className="md-setting-row__label">{label}</div>
      {description && <div className="md-setting-row__desc">{description}</div>}
    </div>
    <div className="md-setting-row__control">{children}</div>
  </div>
);

// Uppercase group heading — labelSmall + primary (design.md §2.2)
const GroupLabel = ({ children }) => <div className="md-section-label">{children}</div>;

const Settings = memo(({
  changeOutDir, customOutDir, keyframeCut, setKeyframeCut, invertCutSegments, setInvertCutSegments,
  autoSaveProjectFile, setAutoSaveProjectFile, timecodeShowFrames, setTimecodeShowFrames, askBeforeClose, setAskBeforeClose,
  AutoExportToggler, renderCaptureFormatButton, onTunerRequested, language, setLanguage,
  invertTimelineScroll, setInvertTimelineScroll, ffmpegExperimental, setFfmpegExperimental,
  enableAskForImportChapters, setEnableAskForImportChapters, enableAskForFileOpenAction, setEnableAskForFileOpenAction,
  hideNotifications, setHideNotifications, autoLoadTimecode, setAutoLoadTimecode,
  enableTransferTimestamps, setEnableTransferTimestamps,
}) => {
  const { t } = useTranslation();

  // The app ships exactly two UI languages. Both this dropdown and the top bar
  // switch write the same normalized value ("zh" | "en"), so they can never
  // disagree and every menu is guaranteed to be fully Chinese or fully English.
  function onLangChange(e) {
    setLanguage(e.target.value);
  }

  const uiLang = getUiLanguage(language);

  const strong = { color: theme.onSurface, fontWeight: 500 };

  return (
    <div>
      <GroupLabel>{t('General')}</GroupLabel>

      <SettingRow label={t('App language')}>
        <SelectField
          value={uiLang}
          onChange={onLangChange}
          options={[
            { value: 'zh', label: '中文' },
            { value: 'en', label: 'English' },
          ]}
          style={{ width: 168 }}
        />
      </SettingRow>

      <SettingRow
        label={t('Working directory')}
        description={t('This is where working files, exported files, project files (CSV) are stored.')}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', minWidth: 0 }}>
          <Button variant="outlined" size="sm" onClick={changeOutDir}>
            {customOutDir ? t('Custom working directory') : t('Same directory as input file')}
          </Button>
          {customOutDir && (
            <div
              style={{
                ...type.labelSmall,
                fontWeight: 400,
                color: theme.onSurfaceVariant,
                marginTop: 4,
                maxWidth: 240,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {customOutDir}
            </div>
          )}
        </div>
      </SettingRow>

      <GroupLabel>{t('Output')}</GroupLabel>

      <SettingRow label={t('Set file modification date/time of output files to:')}>
        <SegmentedControl
          options={[{ label: t('Source file\'s time'), value: 'true' }, { label: t('Current time'), value: 'false' }]}
          value={enableTransferTimestamps ? 'true' : 'false'}
          onChange={(value) => setEnableTransferTimestamps(value === 'true')}
        />
      </SettingRow>

      <SettingRow
        label={t('Keyframe cut mode')}
        description={(
          <>
            <b style={strong}>{t('Keyframe cut')}</b>: {t('Cut at the nearest keyframe (not accurate time.) Equiv to')} <i>ffmpeg -ss -i ...</i><br />
            <b style={strong}>{t('Normal cut')}</b>: {t('Accurate time but could leave an empty portion at the beginning of the video. Equiv to')} <i>ffmpeg -i -ss ...</i>
          </>
        )}
      >
        <SegmentedControl
          options={[{ label: t('Keyframe cut'), value: 'keyframe' }, { label: t('Normal cut'), value: 'normal' }]}
          value={keyframeCut ? 'keyframe' : 'normal'}
          onChange={(value) => setKeyframeCut(value === 'keyframe')}
        />
      </SettingRow>

      <SettingRow
        label={t('Choose cutting mode: Remove or keep selected segments from video when exporting?')}
        description={(
          <>
            <b style={strong}>{t('Keep')}</b>: {t('The video inside segments will be kept, while the video outside will be discarded.')}<br />
            <b style={strong}>{t('Remove')}</b>: {t('The video inside segments will be discarded, while the video surrounding them will be kept.')}
          </>
        )}
      >
        <SegmentedControl
          options={[{ label: t('Remove'), value: 'discard' }, { label: t('Keep'), value: 'keep' }]}
          value={invertCutSegments ? 'discard' : 'keep'}
          onChange={(value) => setInvertCutSegments(value === 'discard')}
        />
      </SettingRow>

      <SettingRow
        label={t('Extract unprocessable tracks to separate files or discard them?')}
        description={t('(data tracks such as GoPro GPS, telemetry etc. are not copied over by default because ffmpeg cannot cut them, thus they will cause the media duration to stay the same after cutting video/audio)')}
      >
        <AutoExportToggler />
      </SettingRow>

      <SettingRow
        label={t('Auto save project file?')}
        description={t('The project will be stored along with the output files as a CSV file')}
      >
        <Switch
          checked={autoSaveProjectFile}
          onChange={setAutoSaveProjectFile}
          label={t('Auto save project')}
        />
      </SettingRow>

      <SettingRow label={t('Snapshot capture format')}>
        {renderCaptureFormatButton()}
      </SettingRow>

      <GroupLabel>{t('Timeline')}</GroupLabel>

      <SettingRow label={t('In timecode show')}>
        <SegmentedControl
          options={[{ label: t('Frame numbers'), value: 'frames' }, { label: t('Millisecond fractions'), value: 'ms' }]}
          value={timecodeShowFrames ? 'frames' : 'ms'}
          onChange={(value) => setTimecodeShowFrames(value === 'frames')}
        />
      </SettingRow>

      <SettingRow label={t('Timeline trackpad/wheel sensitivity')}>
        <Button variant="outlined" size="sm" onClick={() => onTunerRequested('wheelSensitivity')}>{t('Change value')}</Button>
      </SettingRow>

      <SettingRow label={t('Timeline keyboard seek speed')}>
        <Button variant="outlined" size="sm" onClick={() => onTunerRequested('keyboardNormalSeekSpeed')}>{t('Change value')}</Button>
      </SettingRow>

      <SettingRow label={t('Timeline keyboard seek acceleration')}>
        <Button variant="outlined" size="sm" onClick={() => onTunerRequested('keyboardSeekAccFactor')}>{t('Change value')}</Button>
      </SettingRow>

      <SettingRow label={t('Invert timeline trackpad/wheel direction?')}>
        <Switch
          checked={invertTimelineScroll}
          onChange={setInvertTimelineScroll}
          label={t('Invert direction')}
        />
      </SettingRow>

      <SettingRow label={t('Auto load timecode from file as an offset in the timeline?')}>
        <Switch
          checked={autoLoadTimecode}
          onChange={setAutoLoadTimecode}
          label={t('Auto load timecode')}
        />
      </SettingRow>

      <GroupLabel>{t('Prompts and notifications')}</GroupLabel>

      <SettingRow label={t('Ask for confirmation when closing app or file?')}>
        <Switch
          checked={askBeforeClose}
          onChange={setAskBeforeClose}
          label={t('Ask before closing')}
        />
      </SettingRow>

      <SettingRow label={t('Ask about importing chapters from opened file?')}>
        <Switch
          checked={enableAskForImportChapters}
          onChange={setEnableAskForImportChapters}
          label={t('Ask about chapters')}
        />
      </SettingRow>

      <SettingRow label={t('Ask about what to do when opening a new file when another file is already already open?')}>
        <Switch
          checked={enableAskForFileOpenAction}
          onChange={setEnableAskForFileOpenAction}
          label={t('Ask on file open')}
        />
      </SettingRow>

      <SettingRow label={t('Hide informational notifications?')}>
        <Switch
          checked={!!hideNotifications}
          onChange={(checked) => setHideNotifications(checked ? 'all' : undefined)}
          label={t('Check to hide notifications')}
        />
      </SettingRow>

      <GroupLabel>{t('Advanced options')}</GroupLabel>

      <SettingRow label={t('Enable experimental ffmpeg features flag?')}>
        <Switch
          checked={ffmpegExperimental}
          onChange={setFfmpegExperimental}
          label={t('Experimental flag')}
        />
      </SettingRow>
    </div>
  );
});

export default Settings;
