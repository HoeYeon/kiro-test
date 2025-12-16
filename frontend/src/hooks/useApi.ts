import { useState, useCallback } from 'react';
import type { ApiState } from '../services/api';
import { ApiError } from '../services/api';

// API 호출을 위한 커스텀 훅
export function useApi<T>() {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  // API 호출 실행 함수
  const execute = useCallback(async (apiCall: () => Promise<T>) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const data = await apiCall();
      setState({ data, loading: false, error: null });
      return data;
    } catch (error) {
      const errorMessage = error instanceof ApiError 
        ? error.message 
        : error instanceof Error 
          ? error.message 
          : '알 수 없는 오류가 발생했습니다.';
      
      setState({ data: null, loading: false, error: errorMessage });
      throw error;
    }
  }, []);

  // 상태 초기화 함수
  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  // 오류 상태만 초기화
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    execute,
    reset,
    clearError,
  };
}

// 게시글 관련 API 호출을 위한 특화된 훅
export function usePostApi() {
  const postsApi = useApi<any>();
  const postApi = useApi<any>();
  const createApi = useApi<any>();
  const updateApi = useApi<any>();
  const deleteApi = useApi<any>();

  return {
    // 게시글 목록
    posts: postsApi,
    // 단일 게시글
    post: postApi,
    // 게시글 생성
    create: createApi,
    // 게시글 수정
    update: updateApi,
    // 게시글 삭제
    delete: deleteApi,
  };
}

// 댓글 관련 API 호출을 위한 특화된 훅
export function useCommentApi() {
  const commentsApi = useApi<any>();
  const createApi = useApi<any>();
  const deleteApi = useApi<any>();

  return {
    // 댓글 목록
    comments: commentsApi,
    // 댓글 생성
    create: createApi,
    // 댓글 삭제
    delete: deleteApi,
  };
}