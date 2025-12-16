import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Loading, Alert } from '../components';
import { postApi } from '../services/api';
import { usePostApiWithFeedback } from '../hooks/useApiWithFeedback';
import type { Post } from '../types';

const PostList: React.FC = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const postsApiWithFeedback = usePostApiWithFeedback();

  // 컴포넌트 마운트 시 게시글 목록 로드
  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const data = await postsApiWithFeedback.posts.execute(() => postApi.getPosts());
      setPosts(data || []);
    } catch (error) {
      console.error('게시글 목록 로드 실패:', error);
      setPosts([]);
    }
  };

  const handlePostClick = (postId: number) => {
    navigate(`/posts/${postId}`);
  };

  const handleCreatePost = () => {
    navigate('/posts/new');
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* 헤더 섹션 */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">게시글 목록</h1>
        <Button onClick={handleCreatePost} variant="primary">
          새 게시글 작성
        </Button>
      </div>

      {/* 로컬 로딩 상태 (빠른 피드백용) */}
      {postsApiWithFeedback.posts.loading && (
        <div className="mb-6">
          <Loading size="medium" text="게시글을 불러오는 중..." />
        </div>
      )}

      {/* 로컬 오류 메시지 (필요시) */}
      {postsApiWithFeedback.posts.error && (
        <div className="mb-6">
          <Alert variant="error" onClose={postsApiWithFeedback.posts.clearError}>
            <div className="flex items-center justify-between">
              <span>{postsApiWithFeedback.posts.error}</span>
              <Button 
                onClick={loadPosts} 
                variant="secondary" 
                size="small"
              >
                다시 시도
              </Button>
            </div>
          </Alert>
        </div>
      )}

      {/* 게시글 목록 */}
      {posts.length > 0 ? (
        <div className="space-y-4">
          {posts.map((post) => (
            <div
              key={post.id}
              onClick={() => handlePostClick(post.id)}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer"
            >
              <div className="flex justify-between items-start mb-2">
                <h2 className="text-xl font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                  {post.title || '제목 없음'}
                </h2>
                <span className="text-sm text-gray-500 ml-4 flex-shrink-0">
                  {formatDate(post.created_at)}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center text-sm text-gray-600">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>{post.author || '익명'}</span>
                </div>
                
                {post.updated_at && post.updated_at !== post.created_at && (
                  <span className="text-xs text-gray-400">
                    수정됨: {formatDate(post.updated_at)}
                  </span>
                )}
              </div>

              {/* 게시글 내용 미리보기 */}
              {post.content && (
                <div className="mt-3 text-gray-700">
                  <p className="line-clamp-2">
                    {post.content.length > 100 
                      ? `${post.content.substring(0, 100)}...` 
                      : post.content
                    }
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        !postsApiWithFeedback.posts.loading && (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">게시글이 없습니다</h3>
            <p className="mt-1 text-sm text-gray-500">첫 번째 게시글을 작성해보세요!</p>
            <div className="mt-6">
              <Button onClick={handleCreatePost} variant="primary">
                새 게시글 작성
              </Button>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default PostList;