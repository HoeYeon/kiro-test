import React from 'react';
import { createPortal } from 'react-dom';
import { useToast } from '../contexts/AppContext';
import Toast from './Toast';

const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  // 토스트가 없으면 렌더링하지 않음
  if (toasts.length === 0) {
    return null;
  }

  // 포털을 사용하여 body에 직접 렌더링
  return createPortal(
    <div
      className="fixed top-4 right-4 z-50 space-y-2"
      aria-live="polite"
      aria-label="알림 메시지"
    >
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          toast={toast}
          onRemove={removeToast}
        />
      ))}
    </div>,
    document.body
  );
};

export default ToastContainer;