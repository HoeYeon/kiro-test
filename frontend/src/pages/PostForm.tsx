import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button, Input, Loading, Alert } from '../components';
import { postApi } from '../services/api';
import { usePostApiWithFeedback } from '../hooks/useApiWithFeedback';
import type { PostFormData, Post } from '../types';

const PostForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const postApiWithFeedback = usePostApiWithFeedback();

  // 폼 상태
  const [formData, setFormData] = useState<PostFormData>({
    title: '',
    content: '',
    author: '',
  });

  // UI 상태
  const [validationErrors, setValidationErrors] = useState<{
    title?: string;
    content?: string;
    author?: string;
  }>({});

  // 수정 모드일 때 기존 게시글 데이터 로드
  useEffect(() => {
    if (isEditMode && id) {
      loadPost(parseInt(id));
    }
  }, [isEditMode, id]);

  const loadPost = async (postId: number) => {
    try {
      const post = await postApiWithFeedback.post.execute(() => postApi.getPost(postId));
      setFormData({
        title: post.title,
        content: post.content,
        author: post.author,
      });
    } catch (error) {
      console.error('게시글 로드 실패:', error);
    }
  };

  // 폼 데이터 변경 핸들러
  const handleInputChange = (field: keyof PostFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // 입력 시 해당 필드의 유효성 검사 오류 제거
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  // 폼 유효성 검사
  const validateForm = (): boolean => {
    const errors: typeof validationErrors = {};

    // 제목 검증
    if (!formData.title.trim()) {
      errors.title = '제목을 입력해주세요.';
    } else if (formData.title.trim().length > 200) {
      errors.title = '제목은 200자 이하로 입력해주세요.';
    }

    // 내용 검증
    if (!formData.content.trim()) {
      errors.content = '내용을 입력해주세요.';
    } else if (formData.content.trim().length > 10000) {
      errors.content = '내용은 10,000자 이하로 입력해주세요.';
    }

    // 작성자 검증
    if (!formData.author.trim()) {
      errors.author = '작성자명을 입력해주세요.';
    } else if (formData.author.trim().length > 50) {
      errors.author = '작성자명은 50자 이하로 입력해주세요.';
    }


    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 폼 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // 유효성 검사
    if (!validateForm()) {
      return;
    }

    try {
      // 폼 데이터 정리 (앞뒤 공백 제거)
      const cleanedData: PostFormData = {
        title: formData.title.trim(),
        content: formData.content.trim(),
        author: formData.author.trim(),
      };

      let result: Post;
      if (isEditMode && id) {
        // 수정 모드
        result = await postApiWithFeedback.update.execute(() => 
          postApi.updatePost(parseInt(id), cleanedData)
        );
      } else {
        // 생성 모드
        result = await postApiWithFeedback.create.execute(() => 
          postApi.createPost(cleanedData)
        );
      }

      // 성공 시 상세 페이지로 이동
      navigate(`/posts/${result.id}`, { replace: true });

    } catch (error) {
      console.error('게시글 저장 실패:', error);
    }
  };

  // 취소 핸들러
  const handleCancel = () => {
    if (isEditMode && id) {
      navigate(`/posts/${id}`);
    } else {
      navigate('/');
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

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* 헤더 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          {isEditMode ? '게시글 수정' : '새 게시글 작성'}
        </h1>
        <p className="mt-2 text-gray-600">
          {isEditMode 
            ? '게시글 내용을 수정하고 저장하세요.' 
            : '새로운 게시글을 작성해보세요.'
          }
        </p>
      </div>

      {/* 로컬 오류 메시지 (필요시) */}
      {(postApiWithFeedback.post.error || postApiWithFeedback.create.error || postApiWithFeedback.update.error) && (
        <div className="mb-6">
          <Alert variant="error" onClose={() => {
            postApiWithFeedback.post.clearError();
            postApiWithFeedback.create.clearError();
            postApiWithFeedback.update.clearError();
          }}>
            {postApiWithFeedback.post.error || postApiWithFeedback.create.error || postApiWithFeedback.update.error}
          </Alert>
        </div>
      )}

      {/* 폼 */}
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="space-y-6">
          {/* 제목 입력 */}
          <Input
            label="제목"
            type="text"
            value={formData.title}
            onChange={(value: string) => handleInputChange('title', value)}
            placeholder="게시글 제목을 입력하세요"
            error={validationErrors.title}
          />

          {/* 작성자 입력 */}
          <Input
            label="작성자"
            type="text"
            value={formData.author}
            onChange={(value: string) => handleInputChange('author', value)}
            placeholder="작성자명을 입력하세요"
            error={validationErrors.author}
          />

          {/* 내용 입력 */}
          <Input
            label="내용"
            type="textarea"
            value={formData.content}
            onChange={(value: string) => handleInputChange('content', value)}
            placeholder="게시글 내용을 입력하세요"
            rows={12}
            error={validationErrors.content}
          />

          {/* 글자 수 표시 */}
          <div className="flex justify-between text-sm text-gray-500">
            <div>
              제목: {formData.title.length}/200자
            </div>
            <div>
              내용: {formData.content.length}/10,000자
            </div>
          </div>
        </div>

        {/* 버튼 영역 */}
        <div className="mt-8 flex justify-end space-x-4">
          <Button
            type="button"
            variant="secondary"
            onClick={handleCancel}
            disabled={postApiWithFeedback.create.loading || postApiWithFeedback.update.loading}
          >
            취소
          </Button>
          
          <Button
            type="submit"
            variant="primary"
            disabled={postApiWithFeedback.create.loading || postApiWithFeedback.update.loading}
          >
            {(postApiWithFeedback.create.loading || postApiWithFeedback.update.loading) ? (
              <div className="flex items-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                {isEditMode ? '수정 중...' : '작성 중...'}
              </div>
            ) : (
              isEditMode ? '수정하기' : '작성하기'
            )}
          </Button>
        </div>
      </form>

      {/* 도움말 */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-sm font-medium text-blue-800 mb-2">작성 가이드</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• 제목은 200자 이하로 작성해주세요.</li>
          <li>• 내용은 10,000자 이하로 작성해주세요.</li>
          <li>• 모든 필드는 필수 입력 사항입니다.</li>
          <li>• 작성 후에는 수정이 가능합니다.</li>
        </ul>
      </div>
    </div>
  );
};

export default PostForm;