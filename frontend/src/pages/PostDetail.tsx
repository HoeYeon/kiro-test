import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button, Loading, CommentForm, CommentList, Alert } from '../components';
import { postApi, commentApi } from '../services/api';
import { usePostApiWithFeedback, useCommentApiWithFeedback } from '../hooks/useApiWithFeedback';
import type { Post, Comment, CommentFormData } from '../types';

const PostDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const postApiWithFeedback = usePostApiWithFeedback();
  const commentApiWithFeedback = useCommentApiWithFeedback();
  
  // 상태 관리
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);

  // 삭제 확인 상태
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // 컴포넌트 마운트 시 데이터 로드
  useEffect(() => {
    if (id) {
      loadPostAndComments(parseInt(id));
    }
  }, [id]);

  const loadPostAndComments = async (postId: number) => {
    try {
      // 게시글과 댓글을 병렬로 로드
      const [postData, commentsData] = await Promise.all([
        postApiWithFeedback.post.execute(() => postApi.getPost(postId)),
        loadComments(postId)
      ]);
      
      setPost(postData);
      setComments(commentsData);
    } catch (error) {
      console.error('게시글 로드 실패:', error);
    }
  };

  const loadComments = async (postId: number): Promise<Comment[]> => {
    try {
      const data = await commentApiWithFeedback.comments.execute(() => commentApi.getComments(postId));
      return data || [];
    } catch (error) {
      console.error('댓글 로드 실패:', error);
      return [];
    }
  };

  // 날짜 포맷팅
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

  // 게시글 수정 핸들러
  const handleEdit = () => {
    if (post) {
      navigate(`/posts/${post.id}/edit`);
    }
  };

  // 게시글 삭제 핸들러
  const handleDelete = async () => {
    if (!post) return;

    try {
      await postApiWithFeedback.delete.execute(() => postApi.deletePost(post.id));
      
      // 삭제 성공 시 목록 페이지로 이동
      navigate('/', { replace: true });
    } catch (error) {
      console.error('게시글 삭제 실패:', error);
    } finally {
      setShowDeleteConfirm(false);
    }
  };

  // 댓글 작성 핸들러
  const handleCommentSubmit = async (commentData: CommentFormData) => {
    if (!post) return;

    try {
      await commentApiWithFeedback.create.execute(() => commentApi.createComment(post.id, commentData));
      
      // 댓글 목록 새로고침
      const updatedComments = await loadComments(post.id);
      setComments(updatedComments);
      
    } catch (error) {
      console.error('댓글 작성 실패:', error);
      throw error; // CommentForm에서 오류를 처리할 수 있도록 다시 throw
    }
  };

  // 댓글 삭제 핸들러
  const handleCommentDelete = async (commentId: number) => {
    if (!post) return;

    try {
      await commentApiWithFeedback.delete.execute(() => commentApi.deleteComment(commentId));
      
      // 댓글 목록 새로고침
      const updatedComments = await loadComments(post.id);
      setComments(updatedComments);
      
    } catch (error) {
      console.error('댓글 삭제 실패:', error);
    }
  };

  // 로딩 중일 때
  if (postApiWithFeedback.post.loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Loading size="large" text="게시글을 불러오는 중..." />
      </div>
    );
  }

  // 게시글이 없을 때
  if (!post && !postApiWithFeedback.post.loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-lg font-medium text-gray-900">게시글을 찾을 수 없습니다</h3>
          <p className="mt-1 text-sm text-gray-500">요청하신 게시글이 존재하지 않거나 삭제되었습니다.</p>
          <div className="mt-6">
            <Button onClick={() => navigate('/')} variant="primary">
              목록으로 돌아가기
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* 로컬 오류 메시지 (필요시) */}
      {(postApiWithFeedback.post.error || postApiWithFeedback.delete.error || 
        commentApiWithFeedback.comments.error || commentApiWithFeedback.create.error || 
        commentApiWithFeedback.delete.error) && (
        <div className="mb-6">
          <Alert variant="error" onClose={() => {
            postApiWithFeedback.post.clearError();
            postApiWithFeedback.delete.clearError();
            commentApiWithFeedback.comments.clearError();
            commentApiWithFeedback.create.clearError();
            commentApiWithFeedback.delete.clearError();
          }}>
            {postApiWithFeedback.post.error || postApiWithFeedback.delete.error || 
             commentApiWithFeedback.comments.error || commentApiWithFeedback.create.error || 
             commentApiWithFeedback.delete.error}
          </Alert>
        </div>
      )}

      {post && (
        <>
          {/* 게시글 상세 정보 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
            {/* 헤더 */}
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">{post.title}</h1>
                <div className="flex items-center text-sm text-gray-600 space-x-4">
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span>{post.author}</span>
                  </div>
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>작성: {formatDate(post.created_at)}</span>
                  </div>
                  {post.updated_at && post.updated_at !== post.created_at && (
                    <div className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span>수정: {formatDate(post.updated_at)}</span>
                    </div>
                  )}
                </div>
              </div>
              
              {/* 수정/삭제 버튼 */}
              <div className="flex space-x-2 ml-4">
                <Button
                  onClick={handleEdit}
                  variant="secondary"
                  className="text-sm"
                >
                  수정
                </Button>
                <Button
                  onClick={() => setShowDeleteConfirm(true)}
                  variant="danger"
                  className="text-sm"
                >
                  삭제
                </Button>
              </div>
            </div>

            {/* 게시글 내용 */}
            <div className="prose max-w-none">
              <div className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                {post.content}
              </div>
            </div>

            {/* 하단 버튼 */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <Button
                onClick={() => navigate('/')}
                variant="secondary"
              >
                목록으로 돌아가기
              </Button>
            </div>
          </div>

          {/* 댓글 섹션 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              댓글 ({comments.length})
            </h2>

            {/* 댓글 작성 폼 */}
            <CommentForm
              onSubmit={handleCommentSubmit}
              loading={commentApiWithFeedback.create.loading}
              className="mb-8"
            />

            {/* 댓글 목록 */}
            <CommentList
              comments={comments}
              loading={commentApiWithFeedback.comments.loading}
              onDelete={handleCommentDelete}
            />
          </div>
        </>
      )}

      {/* 삭제 확인 모달 */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">게시글 삭제</h3>
            <p className="text-gray-600 mb-6">
              정말로 이 게시글을 삭제하시겠습니까? 삭제된 게시글과 모든 댓글은 복구할 수 없습니다.
            </p>
            <div className="flex justify-end space-x-4">
              <Button
                onClick={() => setShowDeleteConfirm(false)}
                variant="secondary"
                disabled={postApiWithFeedback.delete.loading}
              >
                취소
              </Button>
              <Button
                onClick={handleDelete}
                variant="danger"
                disabled={postApiWithFeedback.delete.loading}
              >
                {postApiWithFeedback.delete.loading ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    삭제 중...
                  </div>
                ) : (
                  '삭제'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostDetail;