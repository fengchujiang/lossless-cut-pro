import React, { memo, useState, useEffect } from 'react';
import { useDebounce } from 'use-debounce';
import i18n from 'i18next';
import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import HighlightedText from './HighlightedText';
import { Button } from './ui';
import { Warning } from './Icons';
import { theme } from '../theme';
import { defaultOutSegTemplate } from '../util';

const ReactSwal = withReactContent(Swal);


const OutSegTemplateEditor = memo(({ helpIcon, outSegTemplate, setOutSegTemplate, generateOutSegFileNames, currentSegIndexSafe, isOutSegFileNamesValid }) => {
  const [text, setText] = useState(outSegTemplate);
  const [debouncedText] = useDebounce(text, 500);
  const [validText, setValidText] = useState();
  const [error, setError] = useState();
  const [outSegFileNames, setOutSegFileNames] = useState();
  const [shown, setShown] = useState();

  const { t } = useTranslation();

  useEffect(() => {
    if (debouncedText == null) return;

    try {
      const generatedOutSegFileNames = generateOutSegFileNames({ template: debouncedText });
      setOutSegFileNames(generatedOutSegFileNames);
      const isOutSegTemplateValid = isOutSegFileNamesValid(generatedOutSegFileNames);
      if (!isOutSegTemplateValid) {
        setError(t('This template will result in invalid file names'));
        setValidText();
        return;
      }

      setValidText(debouncedText);
      setError();
    } catch (err) {
      console.error(err);
      setValidText();
      setError(err.message);
    }
  }, [debouncedText, generateOutSegFileNames, isOutSegFileNamesValid, t]);

  const onAllSegmentsPreviewPress = () => ReactSwal.fire({
    title: t('Resulting segment file names'),
    html: (
      <div className="swal2-losslesscut-namelist">
        {outSegFileNames.map((f) => <div key={f} className="swal2-losslesscut-namelist__item">{f}</div>)}
      </div>
    ),
  });

  useEffect(() => {
    if (validText != null) setOutSegTemplate(validText);
  }, [validText, setOutSegTemplate]);

  function reset() {
    setOutSegTemplate(defaultOutSegTemplate);
    setText(defaultOutSegTemplate);
  }

  function onToggleClick() {
    if (!shown) setShown(true);
    else if (error == null) setShown(false);
  }

  return (
    <div style={{ width: '100%', minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
        <div
          role="button"
          onClick={onToggleClick}
          style={{ cursor: 'pointer', fontSize: 13, color: theme.onSurfaceVariant, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}
        >
          {t('Output name(s):')} {outSegFileNames != null && <HighlightedText style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: theme.onSurface }}>{outSegFileNames[currentSegIndexSafe] || outSegFileNames[0]}</HighlightedText>}
        </div>
        {helpIcon}
      </div>

      {shown && (
        <div style={{ marginTop: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
            <input
              className="md-input"
              type="text"
              style={{ flexGrow: 1, textAlign: 'left', fontSize: 13 }}
              onChange={(e) => setText(e.target.value)}
              value={text}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
            />
            {outSegFileNames && <Button variant="outlined" size="sm" onClick={onAllSegmentsPreviewPress} style={{ marginLeft: 6 }}>{t('Preview')}</Button>}
            <Button variant="text" size="sm" onClick={reset} style={{ marginLeft: 2 }}>{t('Reset')}</Button>
            <Button variant="tonal" size="sm" onClick={onToggleClick} style={{ marginLeft: 2 }}>{t('Close')}</Button>
          </div>
          <div>
            {error != null && (
              <div style={{ display: 'flex', alignItems: 'center', padding: '8px 10px', borderRadius: 10, background: theme.errorContainer, color: theme.onErrorContainer, fontSize: 12, lineHeight: '17px', marginBottom: 6 }}>
                <Warning size={16} style={{ marginRight: 6, flexShrink: 0 }} />
                {`${i18n.t('There is an error in the file name template:')} ${error}`}
              </div>
            )}
            {/* eslint-disable-next-line no-template-curly-in-string */}
            <div style={{ fontSize: 12, lineHeight: '18px', color: theme.onSurfaceVariant, marginTop: 2, wordBreak: 'break-word' }}>{`${i18n.t('Variables')}`} {'${FILENAME} ${TIMESTAMP} ${CUT_FROM} ${CUT_TO} ${SEG_NUM} ${SEG_LABEL} ${SEG_SUFFIX} ${EXT}'}</div>
          </div>
        </div>
      )}
    </div>
  );
});

export default OutSegTemplateEditor;
