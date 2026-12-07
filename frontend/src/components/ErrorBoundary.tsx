// ErrorBoundary.tsx
// Is file ka kaam: koi component crash kare to poori screen khali na ho; saaf message aur reload ka button dikhao.

import { Component, type ErrorInfo, type ReactNode } from "react";

interface State {
  error: Error | null; // Pakda hua error
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }; // Shuru me koi error nahi

  // Child me error aaye to state me rakho
  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  // Console me tafseel (debugging ke liye)
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="connect">
          <div className="connect__card">
            <h1 className="connect__title">Something went wrong</h1>
            <p className="muted">The page hit an unexpected error. Reloading usually fixes it.</p>
            <pre className="codeblock">{this.state.error.message}</pre>
            <button type="button" className="btn btn--primary btn--md" onClick={() => window.location.reload()}>
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
