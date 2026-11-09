import React from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

// Catches render errors so one broken component doesn't blank the whole app.
// resetKey: when it changes (e.g. the route), the error clears automatically.
class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // TODO Backend: send to a logging service (Sentry, etc.)
    console.error("ErrorBoundary caught:", error, info.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="bg-red-50 p-6 rounded-full mb-5">
          <AlertTriangle size={40} className="text-red-500" />
        </div>
        <h2 className="text-2xl font-black uppercase italic tracking-tighter text-gray-900 mb-2">
          Something went wrong
        </h2>
        <p className="text-sm text-gray-500 max-w-sm mb-6">
          This page hit an unexpected error. Try again, or go back to the home page.
        </p>

        {/* Error text only while developing */}
        {import.meta.env.DEV && (
          <pre className="text-[11px] text-left text-red-600 bg-red-50 border border-red-100 rounded-xl p-3 mb-6 max-w-lg overflow-auto">
            {String(error?.message || error)}
          </pre>
        )}

        <div className="flex gap-3">
          <button
            onClick={this.reset}
            className="flex items-center gap-2 bg-black text-white px-6 py-3 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-gray-800 transition-all"
          >
            <RefreshCw size={14} /> Try again
          </button>
          <a
            href="/"
            className="flex items-center gap-2 border border-gray-200 text-gray-700 px-6 py-3 rounded-xl font-black uppercase tracking-widest text-xs hover:border-orange-600 hover:text-orange-600 transition-all"
          >
            <Home size={14} /> Home
          </a>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;