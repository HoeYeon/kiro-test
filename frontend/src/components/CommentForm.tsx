import React, { useState } from 'react';
import Button from './Button';
import type { CommentFormData } from '../types';

interface CommentFormProps {
  onSubmit: (data: CommentFormData) => Promise<void>;
  loading?: boolean;
  className?: string;
}

const CommentForm: React.FC<CommentFormProps> = ({
  onSubmit,
  loading = false,
  className = '',
}) => {
  const [formData, setFormData] = useState<CommentFormData>({
    content: '',
    author: '',
  });

  const [errors, setErrors] = useState<{
    content?: string;
    author?: string;
  }>({});

  // 폼 유효성 검사
  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    if (!formData.content.trim()) {
      newErrors.content = '댓글 내용을 입력해주세요.';
    } else if (formData.content.trim().length > 1000) {
      newErrors.content = '댓글은 1,000자 이하로 입력해주세요.';
    }

    if (!formData.author.trim()) {
      newErrors.author = '작성자명을 입력해주세요.';
    } else if (formData.author.trim().length > 50) {
      newErrors.author = '작성자명은 50자 이하로 입력해주세요.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 폼 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const cleanedData: CommentFormData = {
        content: formData.content.trim(),
        author: formData.author.trim(),
      };

      await onSubmit(cleanedData);
      
      // 성공 시 폼 초기화
      setFormData({ content: '', author: '' });
      setErrors({});
    } catch (error) {
      // 오류는 부모 컴포넌트에서 처리
      console.error('댓글 작성 실패:', error);
    }
  };

  // 입력 필드 변경 핸들러
  const handleInputChange = (field: keyof CommentFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // 입력 시 해당 필드의 오류 메시지 제거
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`p-4 bg-gray-50 rounded-lg ${className}`}>
      <h3 className="text-lg font-medium text-gray-900 mb-4">댓글 작성</h3>
      
      <div className="space-y-4">
        {/* 작성자 입력 */}
        <div>
          <label htmlFor="comment-author" className="block text-sm font-medium text-gray-700 mb-1">
            작성자
          </label>
          <input
            id="comment-author"
            type="text"
            value={formData.author}
            onChange={(e) => handleInputChange('author', e.target.value)}
            placeholder="작성자명을 입력하세요"
            disabled={loading}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
              errors.author ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          {errors.author && (
            <p className="mt-1 text-sm text-red-600">{errors.author}</p>
          )}
        </div>

        {/* 댓글 내용 입력 */}
        <div>
          <label htmlFor="comment-content" className="block text-sm font-medium text-gray-700 mb-1">
            댓글 내용
          </label>
          <textarea
            id="comment-content"
            value={formData.content}
            onChange={(e) => handleInputChange('content', e.target.value)}
            placeholder="댓글을 입력하세요"
            rows={4}
            disabled={loading}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical disabled:bg-gray-100 disabled:cursor-not-allowed ${
              errors.content ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          {errors.content && (
            <p className="mt-1 text-sm text-red-600">{errors.content}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">
            {formData.content.length}/1,000자
          </p>
        </div>

        {/* 제출 버튼 */}
        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                등록 중...
              </div>
            ) : (
              '댓글 등록'
            )}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default CommentForm;