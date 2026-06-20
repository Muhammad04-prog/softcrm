import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * --- React 19 Compliant Error Boundary ---
 * 
 * In React 19, children prop types must be explicitly declared inside the props interface of the Component class.
 */
export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error
    };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.hash = '/';
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-6 selection:bg-success-emerald/10 font-sans">
          <div className="w-full max-w-md p-8 rounded-2xl bg-bg-card border border-border-subtle shadow-2xl flex flex-col items-center text-center animate-fade-in animate-duration-300">
            <div className="w-12 h-12 rounded-full bg-destructive-red/10 flex items-center justify-center mb-5 text-destructive-red animate-pulse">
              <AlertCircle className="w-6 h-6" />
            </div>

            <h1 className="text-lg font-heading font-black text-text-primary mb-2">
              Workspace Runtime Crash
            </h1>
            <p className="text-xs text-text-muted mb-6 leading-relaxed max-w-xs">
              React rendered an unhandled state exceptions pattern. Don't worry, your CRM financial datasets are securely cached.
            </p>

            <div className="w-full bg-bg-raised/80 rounded-lg p-3.5 mb-6 text-[11px] font-mono text-text-muted border border-border-subtle/40 overflow-x-auto text-left whitespace-pre-wrap max-h-32">
              {this.state.error?.message || 'Unknown Exception Error'}
            </div>

            <button
              onClick={this.handleReset}
              className="w-full h-11 flex items-center justify-center gap-2 px-4 py-2 bg-success-emerald text-white hover:bg-success-emerald/95 text-xs font-bold rounded-lg transition-all focus:ring-2 focus:ring-success-emerald/40 cursor-pointer border-none outline-none"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset CRM Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
