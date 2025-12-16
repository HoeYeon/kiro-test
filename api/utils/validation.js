/**
 * 입력 데이터 유효성 검사 유틸리티
 * SQL 인젝션 방지 및 데이터 검증을 담당합니다.
 */

/**
 * 문자열 입력값을 안전하게 정리합니다.
 * @param {any} input - 입력값
 * @returns {string|null} - 정리된 문자열 또는 null
 */
const sanitizeString = (input) => {
  if (typeof input !== 'string') {
    return null;
  }
  
  // 앞뒤 공백 제거
  const trimmed = input.trim();
  
  // 빈 문자열 체크
  if (trimmed === '') {
    return null;
  }
  
  // 기본적인 HTML 태그 제거 (XSS 방지)
  const cleaned = trimmed.replace(/<[^>]*>/g, '');
  
  // 길이 제한 (제목: 200자, 내용: 10000자, 작성자: 50자)
  return cleaned;
};

/**
 * 정수 ID 값을 검증합니다.
 * @param {any} id - 검증할 ID 값
 * @returns {number|null} - 유효한 정수 ID 또는 null
 */
const validateId = (id) => {
  const parsed = parseInt(id);
  
  if (isNaN(parsed) || parsed <= 0 || !Number.isInteger(parsed)) {
    return null;
  }
  
  // ID 범위 제한 (1 ~ 2147483647)
  if (parsed > 2147483647) {
    return null;
  }
  
  return parsed;
};

/**
 * 게시글 입력 데이터를 검증합니다.
 * @param {Object} data - 검증할 데이터 { title, content, author }
 * @returns {Object} - { isValid: boolean, errors: string[], sanitized: Object }
 */
const validatePostInput = (data) => {
  const errors = [];
  const sanitized = {};
  
  // 입력 데이터 존재 여부 확인
  if (!data || typeof data !== 'object') {
    return {
      isValid: false,
      errors: ['요청 데이터가 올바르지 않습니다.'],
      sanitized: null
    };
  }
  
  // 제목 검증
  const title = sanitizeString(data.title);
  if (!title) {
    errors.push('제목은 필수 입력 항목입니다.');
  } else if (title.length > 200) {
    errors.push('제목은 200자를 초과할 수 없습니다.');
  } else {
    sanitized.title = title;
  }
  
  // 내용 검증
  const content = sanitizeString(data.content);
  if (!content) {
    errors.push('내용은 필수 입력 항목입니다.');
  } else if (content.length > 10000) {
    errors.push('내용은 10,000자를 초과할 수 없습니다.');
  } else {
    sanitized.content = content;
  }
  
  // 작성자 검증
  const author = sanitizeString(data.author);
  if (!author) {
    errors.push('작성자는 필수 입력 항목입니다.');
  } else if (author.length > 50) {
    errors.push('작성자명은 50자를 초과할 수 없습니다.');
  } else {
    sanitized.author = author;
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitized: errors.length === 0 ? sanitized : null
  };
};

/**
 * 댓글 입력 데이터를 검증합니다.
 * @param {Object} data - 검증할 데이터 { content, author }
 * @returns {Object} - { isValid: boolean, errors: string[], sanitized: Object }
 */
const validateCommentInput = (data) => {
  const errors = [];
  const sanitized = {};
  
  // 입력 데이터 존재 여부 확인
  if (!data || typeof data !== 'object') {
    return {
      isValid: false,
      errors: ['요청 데이터가 올바르지 않습니다.'],
      sanitized: null
    };
  }
  
  // 내용 검증
  const content = sanitizeString(data.content);
  if (!content) {
    errors.push('댓글 내용은 필수 입력 항목입니다.');
  } else if (content.length > 1000) {
    errors.push('댓글 내용은 1,000자를 초과할 수 없습니다.');
  } else {
    sanitized.content = content;
  }
  
  // 작성자 검증
  const author = sanitizeString(data.author);
  if (!author) {
    errors.push('작성자는 필수 입력 항목입니다.');
  } else if (author.length > 50) {
    errors.push('작성자명은 50자를 초과할 수 없습니다.');
  } else {
    sanitized.author = author;
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitized: errors.length === 0 ? sanitized : null
  };
};

/**
 * SQL 쿼리 파라미터를 안전하게 검증합니다.
 * @param {Array} params - 쿼리 파라미터 배열
 * @returns {boolean} - 안전한 파라미터인지 여부
 */
const validateQueryParams = (params) => {
  if (!Array.isArray(params)) {
    return false;
  }
  
  for (const param of params) {
    // null, undefined는 허용
    if (param === null || param === undefined) {
      continue;
    }
    
    // 문자열, 숫자, 불린값만 허용
    const type = typeof param;
    if (type !== 'string' && type !== 'number' && type !== 'boolean') {
      return false;
    }
    
    // 문자열인 경우 길이 제한
    if (type === 'string' && param.length > 10000) {
      return false;
    }
  }
  
  return true;
};

/**
 * 요청 본문의 Content-Type을 검증합니다.
 * @param {Object} req - Express request 객체
 * @returns {boolean} - 유효한 Content-Type인지 여부
 */
const validateContentType = (req) => {
  const contentType = req.get('Content-Type');
  
  // POST, PUT 요청의 경우 JSON Content-Type 필수
  if (req.method === 'POST' || req.method === 'PUT') {
    return contentType && contentType.includes('application/json');
  }
  
  return true;
};

module.exports = {
  sanitizeString,
  validateId,
  validatePostInput,
  validateCommentInput,
  validateQueryParams,
  validateContentType
};