import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

const DEFAULT_MESSAGE = 'An unexpected error occurred while rendering this view.';

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: DEFAULT_MESSAGE,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const trimmed = error.message?.trim();
    return {
      hasError: true,
      message: trimmed && trimmed.length <= 240 ? trimmed : DEFAULT_MESSAGE,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error:', error, info.componentStack);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, message: DEFAULT_MESSAGE });
  };

  private handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main
        role="alert"
        className="flex min-h-screen items-center justify-center bg-[#0b0807] p-6 text-stone-100"
      >
        <div className="w-full max-w-md rounded-2xl border border-stone-800 bg-[#14100e] p-6 shadow-2xl">
          <h1 className="text-lg font-bold text-stone-50">Something went wrong</h1>
          <p className="mt-2 text-sm text-stone-300">{this.state.message}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-xl border border-stone-700 bg-stone-900 px-4 py-2 text-sm font-semibold text-stone-200 transition hover:bg-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-400"
            >
              Reload Page
            </button>
          </div>
        </div>
      </main>
    );
  }
}
