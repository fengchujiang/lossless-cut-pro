// Must be imported FIRST in test files, before any module that calls window.require()
if (typeof window !== 'undefined' && typeof window.require !== 'function') {
  window.require = (m) => {
    // Pretend dev mode so getFfPath() resolves the bundled ffmpeg relative to the project root
    if (m === 'electron-is-dev') return true;
    return require(m);
  };
}
