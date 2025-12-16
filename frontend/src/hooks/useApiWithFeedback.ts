import { useCallback } from 'react';
import { useApi } from './useApi';
import { useApp } from '../contexts/AppContext';
import { ApiError } from '../services/api';

// API 호출과 함께 전역 피드백을 제공하는 훅
export function useApiWithFeedback<T>() {
  const api = useApi<T>();
  const { setLoading, showSuccess, showError } = useApp();

  const execute = useCallback(async (
    apiCall: () => Promise<T>,
    options?: {
      successMessage?: string;
      errorMessage?: string;
      showLoading?: boolean;
      showSuccessToast?: boolean;
    }
  ) => {
    const {
      successMessage,
      errorMessage,
      showLoading = true,
      showSuccessToast = false,
    } = options || {};

    try {
      if (showLoading) {
        setLoading(true);
      }

      const result = await api.execute(apiCall);

      if (successMessage && showSuccessToast) {
        showSuccess(successMessage);
      }

      return result;
    } catch (error) {
      const message = errorMessage || 
        (error instanceof ApiError ? error.message : '오류가 발생했습니다.');
      
      showError(message);
      throw error;
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, [api, setLoading, showSuccess, showError]);

  return {
    ...api,
    execute,
  };
}

// 게시글 관련 API 호출을 위한 특화된 훅 (피드백 포함)
export function usePostApiWithFeedback() {
  const postsApi = useApiWithFeedback<any>();
  const postApi = useApiWithFeedback<any>();
  const createApi = useApiWithFeedback<any>();
  const updateApi = useApiWithFeedback<any>();
  const deleteApi = useApiWithFeedback<any>();

  return {
    // 게시글 목록
    posts: {
      ...postsApi,
      execute: (apiCall: () => Promise<any>) => 
        postsApi.execute(apiCall, {
          errorMessage: '게시글 목록을 불러오는데 실패했습니다.',
          showLoading: true,
        })
    },
    
    // 단일 게시글
    post: {
      ...postApi,
      execute: (apiCall: () => Promise<any>) => 
        postApi.execute(apiCall, {
          errorMessage: '게시글을 불러오는데 실패했습니다.',
          showLoading: true,
        })
    },
    
    // 게시글 생성
    create: {
      ...createApi,
      execute: (apiCall: () => Promise<any>) => 
        createApi.execute(apiCall, {
          successMessage: '게시글이 성공적으로 작성되었습니다.',
          errorMessage: '게시글 작성에 실패했습니다.',
          showLoading: true,
          showSuccessToast: true,
        })
    },
    
    // 게시글 수정
    update: {
      ...updateApi,
      execute: (apiCall: () => Promise<any>) => 
        updateApi.execute(apiCall, {
          successMessage: '게시글이 성공적으로 수정되었습니다.',
          errorMessage: '게시글 수정에 실패했습니다.',
          showLoading: true,
          showSuccessToast: true,
        })
    },
    
    // 게시글 삭제
    delete: {
      ...deleteApi,
      execute: (apiCall: () => Promise<any>) => 
        deleteApi.execute(apiCall, {
          successMessage: '게시글이 성공적으로 삭제되었습니다.',
          errorMessage: '게시글 삭제에 실패했습니다.',
          showLoading: true,
          showSuccessToast: true,
        })
    },
  };
}

// 댓글 관련 API 호출을 위한 특화된 훅 (피드백 포함)
export function useCommentApiWithFeedback() {
  const commentsApi = useApiWithFeedback<any>();
  const createApi = useApiWithFeedback<any>();
  const deleteApi = useApiWithFeedback<any>();

  return {
    // 댓글 목록
    comments: {
      ...commentsApi,
      execute: (apiCall: () => Promise<any>) => 
        commentsApi.execute(apiCall, {
          errorMessage: '댓글을 불러오는데 실패했습니다.',
          showLoading: false, // 댓글은 보통 빠르게 로드되므로 로딩 표시 안함
        })
    },
    
    // 댓글 생성
    create: {
      ...createApi,
      execute: (apiCall: () => Promise<any>) => 
        createApi.execute(apiCall, {
          successMessage: '댓글이 성공적으로 작성되었습니다.',
          errorMessage: '댓글 작성에 실패했습니다.',
          showLoading: false,
          showSuccessToast: true,
        })
    },
    
    // 댓글 삭제
    delete: {
      ...deleteApi,
      execute: (apiCall: () => Promise<any>) => 
        deleteApi.execute(apiCall, {
          successMessage: '댓글이 성공적으로 삭제되었습니다.',
          errorMessage: '댓글 삭제에 실패했습니다.',
          showLoading: false,
          showSuccessToast: true,
        })
    },
  };
}