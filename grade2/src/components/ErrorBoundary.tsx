import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'Đã xảy ra lỗi không mong muốn.' };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFCFF] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-sky-200 rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-slate-900">
              Ối! Đã có một chút trục trặc
            </h2>
            <p className="text-sm italic text-sky-700 mt-1">
              Oops! Something went wrong.
            </p>
            <p className="text-sm text-slate-600 mt-4 break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="mt-6 px-6 py-3 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700 transition-colors cursor-pointer"
            >
              Tải lại trang / Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
