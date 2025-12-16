/**
 * 공통 오류 처리 유틸리티
 * 일관된 오류 응답 형식을 제공합니다.
 */

// 표준 오류 코드 정의
const ERROR_CODES = {
  // 클라이언트 오류 (4xx)
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_ID: 'INVALID_ID',
  INVALID_PAGE: 'INVALID_PAGE',
  INVALID_LIMIT: 'INVALID_LIMIT',
  POST_NOT_FOUND: 'POST_NOT_FOUND',
  COMMENT_NOT_FOUND: 'COMMENT_NOT_FOUND',
  INVALID_REQUEST_FORMAT: 'INVALID_REQUEST_FORMAT',
  
  // 서버 오류 (5xx)
  DATABASE_ERROR: 'DATABASE_ERROR',
  TRANSACTION_ERROR: 'TRANSACTION_ERROR',
  TRANSACTION_COMMIT_ERROR: 'TRANSACTION_COMMIT_ERROR',
  DELETE_VERIFICATION_FAILED: 'DELETE_VERIFICATION_FAILED',
  CASCADE_DELETE_FAILED: 'CASCADE_DELETE_FAILED',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR'
};

// 표준 오류 메시지 정의
const ERROR_MESSAGES = {
  [ERROR_CODES.VALIDATION_ERROR]: '입력 데이터가 유효하지 않습니다.',
  [ERROR_CODES.INVALID_ID]: '유효하지 않은 ID입니다.',
  [ERROR_CODES.INVALID_PAGE]: '유효한 페이지 번호를 입력해주세요.',
  [ERROR_CODES.INVALID_LIMIT]: '유효한 페이지당 개수를 입력해주세요.',
  [ERROR_CODES.POST_NOT_FOUND]: '게시글을 찾을 수 없습니다.',
  [ERROR_CODES.COMMENT_NOT_FOUND]: '댓글을 찾을 수 없습니다.',
  [ERROR_CODES.INVALID_REQUEST_FORMAT]: '요청 형식이 올바르지 않습니다.',
  [ERROR_CODES.DATABASE_ERROR]: '데이터베이스 오류가 발생했습니다.',
  [ERROR_CODES.TRANSACTION_ERROR]: '트랜잭션 처리 중 오류가 발생했습니다.',
  [ERROR_CODES.TRANSACTION_COMMIT_ERROR]: '트랜잭션 커밋 중 오류가 발생했습니다.',
  [ERROR_CODES.DELETE_VERIFICATION_FAILED]: '삭제 확인 중 오류가 발생했습니다.',
  [ERROR_CODES.CASCADE_DELETE_FAILED]: '연관 데이터 삭제 중 오류가 발생했습니다.',
  [ERROR_CODES.INTERNAL_SERVER_ERROR]: '서버 내부 오류가 발생했습니다.'
};

/**
 * 표준화된 오류 응답을 생성합니다.
 * @param {Object} res - Express response 객체
 * @param {number} statusCode - HTTP 상태 코드
 * @param {string} errorCode - 오류 코드
 * @param {string} customMessage - 사용자 정의 오류 메시지 (선택적)
 * @param {Array} details - 상세 오류 정보 (선택적)
 */
const sendError = (res, statusCode, errorCode, customMessage = null, details = null) => {
  const errorResponse = {
    error: customMessage || ERROR_MESSAGES[errorCode] || '알 수 없는 오류가 발생했습니다.',
    code: errorCode,
    timestamp: new Date().toISOString()
  };
  
  if (details && Array.isArray(details) && details.length > 0) {
    errorResponse.details = details;
  }
  
  // 서버 오류인 경우 로그 출력
  if (statusCode >= 500) {
    console.error(`[${errorCode}] ${errorResponse.error}`, details || '');
  }
  
  res.status(statusCode).json(errorResponse);
};

/**
 * 유효성 검사 오류 응답을 생성합니다.
 * @param {Object} res - Express response 객체
 * @param {Array} validationErrors - 유효성 검사 오류 배열
 */
const sendValidationError = (res, validationErrors) => {
  sendError(res, 422, ERROR_CODES.VALIDATION_ERROR, null, validationErrors);
};

/**
 * 데이터베이스 오류 응답을 생성합니다.
 * @param {Object} res - Express response 객체
 * @param {Error} error - 데이터베이스 오류 객체
 * @param {string} customMessage - 사용자 정의 메시지 (선택적)
 */
const sendDatabaseError = (res, error, customMessage = null) => {
  console.error('데이터베이스 오류:', error.message);
  sendError(res, 500, ERROR_CODES.DATABASE_ERROR, customMessage);
};

/**
 * 리소스를 찾을 수 없음 오류 응답을 생성합니다.
 * @param {Object} res - Express response 객체
 * @param {string} resourceType - 리소스 타입 ('post' 또는 'comment')
 */
const sendNotFoundError = (res, resourceType) => {
  const errorCode = resourceType === 'post' ? ERROR_CODES.POST_NOT_FOUND : ERROR_CODES.COMMENT_NOT_FOUND;
  sendError(res, 404, errorCode);
};

/**
 * 잘못된 ID 오류 응답을 생성합니다.
 * @param {Object} res - Express response 객체
 * @param {string} idType - ID 타입 ('게시글' 또는 '댓글')
 */
const sendInvalidIdError = (res, idType = '') => {
  const message = idType ? `유효하지 않은 ${idType} ID입니다.` : null;
  sendError(res, 400, ERROR_CODES.INVALID_ID, message);
};

/**
 * 트랜잭션 오류 응답을 생성합니다.
 * @param {Object} res - Express response 객체
 * @param {string} operation - 수행 중이던 작업
 */
const sendTransactionError = (res, operation = '트랜잭션') => {
  const message = `${operation} 처리 중 오류가 발생했습니다.`;
  sendError(res, 500, ERROR_CODES.TRANSACTION_ERROR, message);
};

module.exports = {
  ERROR_CODES,
  ERROR_MESSAGES,
  sendError,
  sendValidationError,
  sendDatabaseError,
  sendNotFoundError,
  sendInvalidIdError,
  sendTransactionError
};