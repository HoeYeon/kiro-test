// 게시글 타입 정의
export interface Post {
  id: number;
  title: string;
  content: string;
  author: string;
  created_at: string;
  updated_at: string;
}

// 댓글 타입 정의
export interface Comment {
  id: number;
  post_id: number;
  content: string;
  author: string;
  created_at: string;
}

// API 응답 타입
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  code?: string;
}

// API 상태 관리 타입
export interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

// 폼 데이터 타입
export interface PostFormData {
  title: string;
  content: string;
  author: string;
}

export interface CommentFormData {
  content: string;
  author: string;
}