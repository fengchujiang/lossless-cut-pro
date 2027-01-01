import { formatDuration } from './duration';

it('should format duration properly', () => {
  expect(formatDuration({ seconds: 1.5, fps: 30 })).toBe('00:00:01.15');
  expect(formatDuration({ seconds: 1.5, fps: 30, shorten: true })).toBe('0:01.15');
  expect(formatDuration({ seconds: 1.5, fps: 30, fileNameFriendly: true })).toBe('00.00.01.15');
  expect(formatDuration({ seconds: -1.5, fps: 30 })).toBe('-00:00:01.15');
  expect(formatDuration({ seconds: 101.5 })).toBe('00:01:41.500');
  expect(formatDuration({ seconds: 101.5, shorten: true })).toBe('1:41.500');
  expect(formatDuration({ seconds: 10000 })).toBe('02:46:40.000');
  expect(formatDuration({ seconds: 10000, shorten: true })).toBe('2:46:40');
  expect(formatDuration({ seconds: 10000.5, shorten: true })).toBe('2:46:40.500');
  expect(formatDuration({ seconds: 101.5, showMs: false })).toBe('00:01:41');
  expect(formatDuration({ seconds: 101.5, showMs: false, shorten: true })).toBe('1:41');
});

it('should round to milliseconds instead of truncating float noise', () => {
  // timecodes parsed from HH:MM:SS.mmm are binary floats: 10.033 - 10 = 0.032999...
  expect(formatDuration({ seconds: 10.033 })).toBe('00:00:10.033');
  expect(formatDuration({ seconds: 20.033, fileNameFriendly: true })).toBe('00.00.20.033');
  expect(formatDuration({ seconds: 25.033 })).toBe('00:00:25.033');
  // rounding up to the next second must carry over, not produce ".1000"
  expect(formatDuration({ seconds: 59.9996 })).toBe('00:01:00.000');
  expect(formatDuration({ seconds: 3599.9999 })).toBe('01:00:00.000');
});
