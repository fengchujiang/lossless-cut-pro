import { useState, useRef, useEffect } from 'react';
import useDebounceOld from 'react-use/lib/useDebounce'; // Want to phase out this
import { waveformColor } from '../colors';

import { renderWaveformPng } from '../ffmpeg';

// Renders the waveform for the current visible timeline window (like thumbnails do),
// not a fixed window around the commanded time: the img then spans the whole visible
// timeline and doesn't need to follow the cursor.
export default ({ filePath, zoomWindowStartTime, zoomedDuration, waveformEnabled, mainAudioStream, shouldShowWaveform, ffmpegExtractWindow }) => {
  const creatingWaveformPromise = useRef();
  const pendingRerunRef = useRef();
  const [waveform, setWaveform] = useState();
  const [waveformLoading, setWaveformLoading] = useState(false);

  useEffect(() => {
    setWaveform();
  }, [filePath]);

  useDebounceOld(() => {
    const shouldRun = () => filePath && mainAudioStream && zoomedDuration != null && shouldShowWaveform && waveformEnabled;

    async function run() {
      if (!shouldRun()) return;
      if (creatingWaveformPromise.current) {
        pendingRerunRef.current = true; // Re-run when the current render finishes
        return;
      }
      try {
        const window = Math.max(ffmpegExtractWindow, zoomedDuration);
        const aroundTime = (zoomWindowStartTime || 0) + window / 2;
        const promise = renderWaveformPng({ filePath, aroundTime, window, color: waveformColor });
        creatingWaveformPromise.current = promise;
        setWaveformLoading(true);
        const wf = await promise;
        setWaveform(wf);
      } catch (err) {
        console.error('Failed to render waveform', err);
      } finally {
        creatingWaveformPromise.current = undefined;
        setWaveformLoading(false);
        if (pendingRerunRef.current) {
          pendingRerunRef.current = false;
          run();
        }
      }
    }

    run();
  }, 500, [filePath, zoomWindowStartTime, zoomedDuration, waveformEnabled, mainAudioStream, shouldShowWaveform]);

  // Cleanup old
  useEffect(() => () => waveform && URL.revokeObjectURL(waveform.url), [waveform]);

  return { waveform, waveformLoading };
};
