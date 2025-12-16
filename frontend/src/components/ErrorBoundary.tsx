import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Alert, Button } from './index';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="max-w-md w-full">
            <Alert variant="error">
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-red-800 mb-2">
                    앱에서 오류가 발생했습니다
                  </h2>
                  <p className="text-red-700">
                    예상치 못한 오류가 발생했습니다. 페이지를 새로고침하거나 잠시 후 다시 시도해주세요.
                  </p>
                </div>
                
                {process.env.NODE_ENV === 'development' && this.state.error && (
                  <details className="mt-4">
                    <summary className="cursor-pointer text-sm font-medium text-red-800 hover:text-red-900">
                      오류 세부 정보 (개발 모드)
                    </summary>
                    <div className="mt-2 p-3 bg-red-100 rounded text-xs font-mono text-red-800 overflow-auto">
                      <div className="mb-2">
                        <strong>오류:</strong> {this.state.error.message}
                      </div>
                      <div className="mb-2">
                        <strong>스택 트레이스:</strong>
                        <pre className="whitespace-pre-wrap">{this.state.error.stack}</pre>
                      </div>
                      {this.state.errorInfo && (
                        <div>
                          <strong>컴포넌트 스택:</strong>
                          <pre className="whitespace-pre-wrap">{this.state.errorInfo.componentStack}</pre>
                        </div>
                      )}
                    </div>
                  </details>
                )}
                
                <div className="flex space-x-3">
                  <Button 
                    onClick={this.handleReset}
                    variant="primary"
                    size="small"
                  >
                    다시 시도
                  </Button>
                  <Button 
                    onClick={() => window.location.reload()}
                    variant="secondary"
                    size="small"
                  >
                    페이지 새로고침
                  </Button>
                </div>
              </div>
            </Alert>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;