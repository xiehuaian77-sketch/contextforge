import React, { Component, ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/**
 * 全局错误边界：任一子组件抛出渲染错误时，
 * 显示可恢复的错误卡片而非整页白屏。
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || "未知错误" };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[ErrorBoundary] 组件渲染异常:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 rounded-xl bg-[#0c0c0e] border border-rose-500/30 space-y-3 text-center my-6">
          <div className="text-2xl">⚠️</div>
          <h3 className="text-sm font-semibold text-rose-300">
            页面组件加载失败
          </h3>
          <p className="text-xs text-gray-400 font-mono break-all max-h-20 overflow-y-auto">
            {this.state.errorMessage}
          </p>
          <button
            onClick={this.handleReset}
            className="px-4 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-mono text-gray-200 border border-white/15 transition-colors"
          >
            重试
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
