import axios, { AxiosError } from 'axios';
import type { Post, Comment, PostFormData, CommentFormData } from '../types';

// API 기본 설정
const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10초 타임아웃
});

// 로딩 상태 관리를 위한 타입
export interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

// API 오류 타입 정의
export class ApiError extends Error {
  public status: number;
  public code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

// 오류 처리 헬퍼 함수
const handleApiError = (error: AxiosError): never => {
  if (error.response) {
    // 서버에서 응답을 받았지만 오류 상태 코드
    const { status, data } = error.response;
    const errorData = data as { error?: string; code?: string };
    
    let message = '서버 오류가 발생했습니다.';
    
    switch (status) {
      case 400:
        message = errorData.error || '잘못된 요청입니다.';
        break;
      case 404:
        message = '요청한 데이터를 찾을 수 없습니다.';
        break;
      case 422:
        message = errorData.error || '입력 데이터가 유효하지 않습니다.';
        break;
      case 500:
        message = '서버 내부 오류가 발생했습니다.';
        break;
      default:
        message = errorData.error || `서버 오류 (${status})`;
    }
    
    throw new ApiError(message, status, errorData.code);
  } else if (error.request) {
    // 요청이 전송되었지만 응답을 받지 못함
    throw new ApiError('네트워크 연결을 확인해주세요.', 0);
  } else {
    // 요청 설정 중 오류 발생
    throw new ApiError('요청 처리 중 오류가 발생했습니다.', 0);
  }
};

// 요청 인터셉터 - 로딩 상태 관리를 위한 준비
api.interceptors.request.use(
  (config) => {
    // 요청 시작 시 로딩 상태를 true로 설정할 수 있도록 준비
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 응답 인터셉터 - 오류 처리
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    handleApiError(error);
  }
);

// 게시글 API
export const postApi = {
  // 게시글 목록 조회
  getPosts: async (): Promise<Post[]> => {
    try {
      const response = await api.get<Post[]>('/posts');
      return response.data;
    } catch (error) {
      throw error; // handleApiError에서 이미 처리됨
    }
  },

  // 게시글 상세 조회
  getPost: async (id: number): Promise<Post> => {
    try {
      const response = await api.get<Post>(`/posts/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // 게시글 생성
  createPost: async (postData: PostFormData): Promise<Post> => {
    try {
      const response = await api.post<Post>('/posts', postData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // 게시글 수정
  updatePost: async (id: number, postData: PostFormData): Promise<Post> => {
    try {
      const response = await api.put<Post>(`/posts/${id}`, postData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // 게시글 삭제
  deletePost: async (id: number): Promise<void> => {
    try {
      await api.delete(`/posts/${id}`);
    } catch (error) {
      throw error;
    }
  },
};

// 댓글 API
export const commentApi = {
  // 댓글 목록 조회
  getComments: async (postId: number): Promise<Comment[]> => {
    try {
      const response = await api.get<Comment[]>(`/posts/${postId}/comments`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // 댓글 생성
  createComment: async (postId: number, commentData: CommentFormData): Promise<Comment> => {
    try {
      const response = await api.post<Comment>(`/posts/${postId}/comments`, commentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // 댓글 삭제
  deleteComment: async (commentId: number): Promise<void> => {
    try {
      await api.delete(`/comments/${commentId}`);
    } catch (error) {
      throw error;
    }
  },
};

// 재시도 로직을 포함한 API 호출 유틸리티
export const withRetry = async <T>(
  apiCall: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await apiCall();
    } catch (error) {
      lastError = error as Error;
      
      // 마지막 시도이거나 재시도할 수 없는 오류인 경우
      if (attempt === maxRetries || (error instanceof ApiError && error.status >= 400 && error.status < 500)) {
        throw error;
      }
      
      // 지연 후 재시도
      await new Promise(resolve => setTimeout(resolve, delay * attempt));
    }
  }
  
  throw lastError!;
};

// API 상태 확인 유틸리티
export const checkApiHealth = async (): Promise<boolean> => {
  try {
    await api.get('/health');
    return true;
  } catch {
    return false;
  }
};

// 배치 요청 유틸리티 (여러 API 호출을 동시에 처리)
export const batchRequests = async <T>(
  requests: (() => Promise<T>)[]
): Promise<(T | Error)[]> => {
  const results = await Promise.allSettled(requests.map(req => req()));
  
  return results.map(result => 
    result.status === 'fulfilled' ? result.value : new Error(result.reason)
  );
};

// 캐시 관리를 위한 간단한 메모리 캐시
class SimpleCache {
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  set(key: string, data: any, ttl: number = 5 * 60 * 1000) { // 기본 5분 TTL
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  get(key: string): any | null {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key);
      return null;
    }

    return item.data;
  }

  clear() {
    this.cache.clear();
  }

  delete(key: string) {
    this.cache.delete(key);
  }
}

export const apiCache = new SimpleCache();

// 캐시를 사용하는 API 호출 래퍼
export const withCache = async <T>(
  key: string,
  apiCall: () => Promise<T>,
  ttl?: number
): Promise<T> => {
  // 캐시에서 데이터 확인
  const cachedData = apiCache.get(key);
  if (cachedData) {
    return cachedData;
  }

  // 캐시에 없으면 API 호출
  const data = await apiCall();
  apiCache.set(key, data, ttl);
  return data;
};

// 캐시된 게시글 API (선택적 사용)
export const cachedPostApi = {
  getPosts: () => withCache('posts', postApi.getPosts, 2 * 60 * 1000), // 2분 캐시
  getPost: (id: number) => withCache(`post-${id}`, () => postApi.getPost(id), 5 * 60 * 1000), // 5분 캐시
};