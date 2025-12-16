/**
 * 페이지네이션 유틸리티
 * 페이지네이션 파라미터 파싱, 유효성 검증 및 응답 생성을 담당합니다.
 */

// 기본값 상수
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MIN_LIMIT = 1;
const MAX_LIMIT = 100;
const MIN_PAGE = 1;

/**
 * 페이지네이션 파라미터를 파싱하고 유효성을 검증합니다.
 * @param {Object} query - Express req.query 객체
 * @returns {{ page: number, limit: number, offset: number, isValid: boolean, errors: string[] }}
 */
const parsePaginationParams = (query) => {
  const errors = [];
  let page = DEFAULT_PAGE;
  let limit = DEFAULT_LIMIT;

  // query가 없거나 객체가 아닌 경우 기본값 반환
  if (!query || typeof query !== 'object') {
    return {
      page,
      limit,
      offset: 0,
      isValid: true,
      errors: []
    };
  }

  // page 파라미터 파싱
  if (query.page !== undefined && query.page !== '') {
    const parsedPage = parseInt(query.page, 10);
    
    if (isNaN(parsedPage)) {
      errors.push('유효한 페이지 번호를 입력해주세요.');
    } else if (parsedPage < MIN_PAGE) {
      errors.push('페이지 번호는 1 이상이어야 합니다.');
    } else {
      page = parsedPage;
    }
  }

  // limit 파라미터 파싱
  if (query.limit !== undefined && query.limit !== '') {
    const parsedLimit = parseInt(query.limit, 10);
    
    if (isNaN(parsedLimit)) {
      errors.push('유효한 페이지당 개수를 입력해주세요.');
    } else if (parsedLimit < MIN_LIMIT) {
      errors.push('페이지당 개수는 1 이상이어야 합니다.');
    } else if (parsedLimit > MAX_LIMIT) {
      errors.push('페이지당 개수는 100 이하여야 합니다.');
    } else {
      limit = parsedLimit;
    }
  }

  // offset 계산: (page - 1) * limit
  const offset = (page - 1) * limit;

  return {
    page,
    limit,
    offset,
    isValid: errors.length === 0,
    errors
  };
};

/**
 * 페이지네이션 응답 객체를 생성합니다.
 * @param {Array} data - 데이터 배열
 * @param {number} totalCount - 전체 데이터 개수
 * @param {number} page - 현재 페이지
 * @param {number} limit - 페이지당 개수
 * @returns {{ posts: Array, totalCount: number, totalPages: number, currentPage: number, pageSize: number }}
 */
const createPaginatedResponse = (data, totalCount, page, limit) => {
  // totalPages 계산: Math.ceil(totalCount / limit)
  // totalCount가 0인 경우 totalPages는 0
  const totalPages = totalCount > 0 ? Math.ceil(totalCount / limit) : 0;

  return {
    posts: data || [],
    totalCount: totalCount || 0,
    totalPages,
    currentPage: page,
    pageSize: limit
  };
};

module.exports = {
  parsePaginationParams,
  createPaginatedResponse,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MIN_LIMIT,
  MAX_LIMIT,
  MIN_PAGE
};
