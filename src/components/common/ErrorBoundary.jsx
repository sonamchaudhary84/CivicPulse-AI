import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    let displayMessage = 'An unexpected error occurred while rendering this view.';
    if (error?.message) {
      try {
        const parsed = JSON.parse(error.message);
        if (parsed?.error) {
          displayMessage = parsed.error;
        }
      } catch {
        displayMessage = error.message;
      }
    }
    return { hasError: true, errorMessage: displayMessage };
  }

  componentDidCatch(error, info) {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E3E8EF] rounded-xl p-6 space-y-4 text-center">
            <div className="mx-auto w-11 h-11 rounded-lg bg-[#D94848]/10 border border-[#D94848]/25 flex items-center justify-center text-[#D94848]">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-lg font-bold text-[#183153]">
                Unable to load this section
              </h1>
              <p className="text-xs text-[#718096] leading-relaxed">
                {this.state.errorMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Return to Home</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
