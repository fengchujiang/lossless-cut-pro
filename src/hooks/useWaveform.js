import { useState, useRef, useEffect, useMemo } from 'react';
import useDebounceOld from 'react-use/lib/useDebounce'; // Want to phase out this
import { waveformColor } from '../colors';

import { renderWaveformPng } from '../ffmpeg';

// Two render modes:
// - detail: the visible timeline window is short enough to decode on demand. The img
//   then spans the whole visible timeline and follows zoom/scroll like thumbnails do.
// - overview: the visible window is very long (e.g. a 48min video at 1x). Decode the
//   whole file once into a fixed-width PNG spanning the entire timeline instead of
//   asking the user to zoom in first. Zooming into the detail range re-renders again.
export default ({ filePath, zoomWindowStartTime, zoomedDuration, duration, waveformEnabled, mainAudioStream, shouldShowWaveform, ffmpegExtractWindow, waveformDetailWindow }) => {
  const creatingWaveformPromise = useRef();
  const pendingRerunRef = useRef();
  const [waveform, setWaveform] = useState();
  const [waveformLoading, setWaveformLoading] = useState(false);
  const [waveformError, setWaveformError] = useState(false);

  useEffect(() => {
    setWaveform();
    setWaveformError(false);
  }, [filePath]);

  // Derived primitives are the debounce dependencies: in overview mode zoom/scroll no
  // longer changes them, so panning a long timeline never triggers another full decode.
  const { renderWindow, renderAroundTime } = useMemo(() => {
    if (zoomedDuration == null || duration == null) return {};
    if (zoomedDuration <= waveformDetailWindow) {
      const window = Math.max(ffmpegExtractWindow, zoomedDuration);
      return { renderWindow: window, renderAroundTime: (zoomWindowStartTime || 0) + window / 2 };
    }
    return { renderWindow: duration, renderAroundTime: duration / 2 };
  }, [duration, zoomedDuration, zoomWindowStartTime, waveformDetailWindow, ffmpegExtractWindow]);

  useDebounceOld(() => {
    async function run() {
      if (!(filePath && mainAudioStream && renderWindow != null && shouldShowWaveform && waveformEnabled)) return;
      if (creatingWaveformPromise.current) {
        pendingRerunRef.current = run; // Latest dependencies win when the current render finishes
        return;
      }
      try {
        const promise = renderWaveformPng({ filePath, aroundTime: renderAroundTime, window: renderWindow, color: waveformColor });
        creatingWaveformPromise.current = promise;
        setWaveformLoading(true);
        setWaveformError(false);
        const wf = await promise;
        setWaveform(wf);
      } catch (err) {
        console.error('Failed to render waveform', err);
        setWaveformError(true);
      } finally {
        creatingWaveformPromise.current = undefined;
        setWaveformLoading(false);
        const rerun = pendingRerunRef.current;
        pendingRerunRef.current = undefined;
        if (rerun) rerun();
      }
    }

    run();
  }, 500, [filePath, renderWindow, renderAroundTime, waveformEnabled, mainAudioStream, shouldShowWaveform]);

  // Cleanup old
  useEffect(() => () => waveform && URL.revokeObjectURL(waveform.url), [waveform]);

  return { waveform, waveformLoading, waveformError };
};
