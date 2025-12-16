import React, { createContext, useContext, useReducer, type ReactNode } from 'react';

// 토스트 메시지 타입
export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

// 앱 상태 타입
export interface AppState {
  loading: boolean;
  toasts: Toast[];
  error: string | null;
}

// 액션 타입
export type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADD_TOAST'; payload: Toast }
  | { type: 'REMOVE_TOAST'; payload: string }
  | { type: 'CLEAR_TOASTS' }
  | { type: 'CLEAR_ERROR' };

// 초기 상태
const initialState: AppState = {
  loading: false,
  toasts: [],
  error: null,
};

// 리듀서
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'ADD_TOAST':
      return { 
        ...state, 
        toasts: [...state.toasts, action.payload] 
      };
    
    case 'REMOVE_TOAST':
      return { 
        ...state, 
        toasts: state.toasts.filter(toast => toast.id !== action.payload) 
      };
    
    case 'CLEAR_TOASTS':
      return { ...state, toasts: [] };
    
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    
    default:
      return state;
  }
}

// 컨텍스트 타입
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // 편의 함수들
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addToast: (message: string, type: Toast['type'], duration?: number) => void;
  removeToast: (id: string) => void;
  clearError: () => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showWarning: (message: string) => void;
  showInfo: (message: string) => void;
}

// 컨텍스트 생성
const AppContext = createContext<AppContextType | undefined>(undefined);

// 토스트 ID 생성 함수
const generateToastId = () => `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// 프로바이더 컴포넌트
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // 편의 함수들
  const setLoading = (loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  };

  const setError = (error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  };

  const addToast = (message: string, type: Toast['type'], duration = 5000) => {
    const id = generateToastId();
    const toast: Toast = { id, message, type, duration };
    
    dispatch({ type: 'ADD_TOAST', payload: toast });
    
    // 자동 제거 (duration이 0이면 자동 제거하지 않음)
    if (duration > 0) {
      setTimeout(() => {
        dispatch({ type: 'REMOVE_TOAST', payload: id });
      }, duration);
    }
  };

  const removeToast = (id: string) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  // 타입별 토스트 편의 함수들
  const showSuccess = (message: string) => addToast(message, 'success');
  const showError = (message: string) => addToast(message, 'error', 7000); // 오류는 조금 더 오래 표시
  const showWarning = (message: string) => addToast(message, 'warning');
  const showInfo = (message: string) => addToast(message, 'info');

  const contextValue: AppContextType = {
    state,
    dispatch,
    setLoading,
    setError,
    addToast,
    removeToast,
    clearError,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

// 커스텀 훅
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

// 개별 기능별 커스텀 훅들
export function useLoading() {
  const { state, setLoading } = useApp();
  return { loading: state.loading, setLoading };
}

export function useToast() {
  const { state, addToast, removeToast, showSuccess, showError, showWarning, showInfo } = useApp();
  return {
    toasts: state.toasts,
    addToast,
    removeToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
}

export function useError() {
  const { state, setError, clearError } = useApp();
  return {
    error: state.error,
    setError,
    clearError,
  };
}