import React, { Component } from 'react';
import { Trans } from 'react-i18next';

import logError from './errorLog';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: undefined };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    // console.error is intercepted by src/errorLog.js as well, so log the React
    // crash once here with the component stack attached.
    logError({
      category: 'react-error-boundary',
      message: error && error.message ? error.message : 'React render error',
      error,
      details: { componentStack: errorInfo && errorInfo.componentStack },
    });
  }

  render() {
    const { error } = this.state;
    if (error) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <h1><Trans>Something went wrong</Trans></h1>
          <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{error.message}</div>
        </div>
      );
    }

    // eslint-disable-next-line react/destructuring-assignment
    return this.props.children;
  }
}

export default ErrorBoundary;
