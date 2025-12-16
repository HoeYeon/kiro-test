import React from 'react';
import { createPortal } from 'react-dom';
import { useLoading } from '../contexts/AppContext';
import Loading from './Loading';

const GlobalLoading: React.FC = () => {
  const { loading } = useLoading();

  if (!loading) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 bg-white bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 shadow-xl">
        <Loading 
          size="large" 
          text="처리 중입니다..." 
          variant="spinner"
        />
      </div>
    </div>,
    document.body
  );
};

export default GlobalLoading;