import padStart from 'lodash/padStart';

export function formatDuration({ seconds: secondsIn, fileNameFriendly, showMs = true, shorten = false, fps }) {
  const seconds = secondsIn || 0;
  const secondsAbs = Math.abs(seconds);

  // Round to whole milliseconds before splitting into fields. Doing the split
  // with floating point first turned e.g. 10.033 into 10.032 (because 10.033 - 10
  // is 0.032999999999999475). The same formatter is used for the cut point
  // inputs, the segment cards and the output file names, so the truncation was
  // visible everywhere (and ended up in exported file names).
  const totalMs = Math.round(secondsAbs * 1000);
  const wholeSeconds = Math.floor(totalMs / 1000);
  const ms = (totalMs - (wholeSeconds * 1000)) / 1000;

  const minutes = Math.floor((wholeSeconds / 60) % 60);
  const hours = Math.floor(wholeSeconds / 60 / 60);

  // Be nice to filenames and use .
  const delim = fileNameFriendly ? '.' : ':';

  let hoursPart = '';
  if (!shorten || hours !== 0) {
    const hoursPadded = shorten ? `${hours}` : padStart(hours, 2, '0');
    hoursPart = `${hoursPadded}${delim}`;
  }

  const minutesPadded = shorten && hours === 0 ? `${minutes}` : padStart(minutes, 2, '0');

  const secondsPadded = padStart(wholeSeconds % 60, 2, '0');
  let msPart = '';
  if (showMs && !(shorten && ms === 0)) {
    const msPadded = fps != null
      ? padStart(Math.floor(ms * fps), 2, '0')
      : padStart(Math.round(ms * 1000), 3, '0');
    msPart = `.${msPadded}`;
  }

  const sign = secondsIn < 0 ? '-' : '';
  return `${sign}${hoursPart}${minutesPadded}${delim}${secondsPadded}${msPart}`;
}

export function parseDuration(str) {
  if (!str) return undefined;
  const match = str.trim().match(/^(-?)(\d{2}):(\d{2}):(\d{2})\.(\d{3})$/);
  if (!match) return undefined;
  const isNegatve = match[1] === '-';
  const hours = parseInt(match[2], 10);
  const minutes = parseInt(match[3], 10);
  const seconds = parseInt(match[4], 10);
  const ms = parseInt(match[5], 10);
  if (hours > 59 || minutes > 59 || seconds > 59) return undefined;

  let ret = (((((hours * 60) + minutes) * 60) + seconds) + (ms / 1000));
  if (isNegatve) ret *= -1;
  return ret;
}
