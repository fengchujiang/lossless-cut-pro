import './swalLocalize';
import React, { Suspense } from 'react';
import ReactDOM from 'react-dom';
// Installs the renderer-side error hooks (console.error / console.warn, window
// error, unhandledrejection) before any app module starts running.
import logError from './errorLog';
import App from './App';
import ErrorBoundary from './ErrorBoundary';
import './i18n';

import './roboto.css';
import './fonts.css';
import './main.css';


const electron = window.require('electron');

const appVersion = electron.remote.app.getVersion();
console.log('Version', appVersion);
logError({
  level: 'info',
  category: 'session-start',
  message: 'Renderer started',
  details: { appVersion, url: window.location.href, userAgent: navigator.userAgent },
});

ReactDOM.render(<ErrorBoundary><Suspense fallback={<div />}><App /></Suspense></ErrorBoundary>, document.getElementById('root'));
