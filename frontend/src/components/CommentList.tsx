import React from 'react';
import Button from './Button';
import Loading from './Loading';
import type { Comment } from '../types';

interface CommentListProps {
  comments: Comment[];
  loading?: boolean;
  onDelete?: (commentId: number) => Promise<void>;
  className?: string;
}

const CommentList: React.FC<CommentListProps> = ({
  comments,
  loading = false,
  onDelete,
  className = '',
}) => {
  // 날짜 포맷팅 함수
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

  // 댓글 삭제 핸들러
  const handleDelete = async (commentId: number) => {
    if (!onDelete) return;
    
    try {
      await onDelete(commentId);
    } catch (error) {
      console.error('댓글 삭제 실패:', error);
    }
  };

  if (loading) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <Loading size="medium" text="댓글을 불러오는 중..." />
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <div className={`text-center py-8 text-gray-500 ${className}`}>
        <svg className="mx-auto h-8 w-8 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        <p>아직 댓글이 없습니다.</p>
        <p className="text-sm">첫 번째 댓글을 작성해보세요!</p>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {comments.map((comment) => (
        <div key={comment.id} className="border border-gray-200 rounded-lg p-4">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center text-sm text-gray-600">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="font-medium">{comment.author}</span>
              <span className="mx-2">•</span>
              <span>{formatDate(comment.created_at)}</span>
            </div>
            
            {onDelete && (
              <Button
                onClick={() => handleDelete(comment.id)}
                variant="danger"
                className="text-xs py-1 px-2"
              >
                삭제
              </Button>
            )}
          </div>
          
          <div className="text-gray-800 whitespace-pre-wrap">
            {comment.content}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CommentList;