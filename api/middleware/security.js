/**
 * 보안 미들웨어
 * 요청 속도 제한, 헤더 보안, SQL 인젝션 방지 등을 담당합니다.
 */

const { sendError } = require('../utils/errorHandler');

// 간단한 속도 제한 구현 (메모리 기반)
const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW = 1 * 60 * 1000; // 15분
const RATE_LIMIT_MAX_REQUESTS = 100; // 15분당 최대 100개 요청

/**
 * 속도 제한 미들웨어
 */
const rateLimit = (req, res, next) => {
  const clientIp = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();
  
  // 클라이언트별 요청 기록 가져오기
  let clientData = rateLimitStore.get(clientIp);
  
  if (!clientData) {
    clientData = {
      requests: [],
      blocked: false,
      blockUntil: 0
    };
    rateLimitStore.set(clientIp, clientData);
  }
  
  // 차단 상태 확인
  if (clientData.blocked && now < clientData.blockUntil) {
    return sendError(res, 429, 'RATE_LIMIT_EXCEEDED', '너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.');
  }
  
  // 차단 해제
  if (clientData.blocked && now >= clientData.blockUntil) {
    clientData.blocked = false;
    clientData.requests = [];
  }
  
  // 오래된 요청 기록 제거
  clientData.requests = clientData.requests.filter(timestamp => now - timestamp < RATE_LIMIT_WINDOW);
  
  // 현재 요청 추가
  clientData.requests.push(now);
  
  // 속도 제한 확인
  if (clientData.requests.length > RATE_LIMIT_MAX_REQUESTS) {
    clientData.blocked = true;
    clientData.blockUntil = now + RATE_LIMIT_WINDOW;
    return sendError(res, 429, 'RATE_LIMIT_EXCEEDED', '너무 많은 요청이 발생했습니다. 15분 후 다시 시도해주세요.');
  }
  
  // 응답 헤더에 속도 제한 정보 추가
  res.set({
    'X-RateLimit-Limit': RATE_LIMIT_MAX_REQUESTS,
    'X-RateLimit-Remaining': Math.max(0, RATE_LIMIT_MAX_REQUESTS - clientData.requests.length),
    'X-RateLimit-Reset': new Date(now + RATE_LIMIT_WINDOW).toISOString()
  });
  
  next();
};

/**
 * 보안 헤더 설정 미들웨어
 */
const securityHeaders = (req, res, next) => {
  // XSS 방지
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  res.set('X-XSS-Protection', '1; mode=block');
  
  // HTTPS 강제 (프로덕션 환경에서만)
  if (process.env.NODE_ENV === 'production') {
    res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  
  // 서버 정보 숨기기
  res.removeHeader('X-Powered-By');
  
  next();
};

/**
 * 요청 크기 제한 미들웨어
 */
const requestSizeLimit = (req, res, next) => {
  const contentLength = parseInt(req.get('Content-Length') || '0');
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  if (contentLength > maxSize) {
    return sendError(res, 413, 'REQUEST_TOO_LARGE', '요청 크기가 너무 큽니다.');
  }
  
  next();
};

/**
 * 의심스러운 패턴 감지 미들웨어
 */
const suspiciousPatternDetection = (req, res, next) => {
  const suspiciousPatterns = [
    /(\bUNION\b.*\bSELECT\b)/i,
    /(\bDROP\b.*\bTABLE\b)/i,
    /(\bINSERT\b.*\bINTO\b)/i,
    /(\bDELETE\b.*\bFROM\b)/i,
    /(\bUPDATE\b.*\bSET\b)/i,
    /<script[^>]*>.*?<\/script>/i,
    /javascript:/i,
    /on\w+\s*=/i
  ];
  
  const checkString = (str) => {
    if (typeof str !== 'string') return false;
    return suspiciousPatterns.some(pattern => pattern.test(str));
  };
  
  const checkObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) return false;
    
    for (const key in obj) {
      if (checkString(key) || checkString(obj[key]) || checkObject(obj[key])) {
        return true;
      }
    }
    return false;
  };
  
  // URL 파라미터 검사
  if (checkString(req.url)) {
    console.warn(`의심스러운 URL 패턴 감지: ${req.ip} - ${req.url}`);
    return sendError(res, 400, 'SUSPICIOUS_REQUEST', '의심스러운 요청이 감지되었습니다.');
  }
  
  // 요청 본문 검사
  if (req.body && checkObject(req.body)) {
    console.warn(`의심스러운 요청 본문 감지: ${req.ip} - ${JSON.stringify(req.body)}`);
    return sendError(res, 400, 'SUSPICIOUS_REQUEST', '의심스러운 요청이 감지되었습니다.');
  }
  
  // 쿼리 파라미터 검사
  if (req.query && checkObject(req.query)) {
    console.warn(`의심스러운 쿼리 파라미터 감지: ${req.ip} - ${JSON.stringify(req.query)}`);
    return sendError(res, 400, 'SUSPICIOUS_REQUEST', '의심스러운 요청이 감지되었습니다.');
  }
  
  next();
};

// 정리 작업 (메모리 누수 방지)
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of rateLimitStore.entries()) {
    // 오래된 기록 정리
    data.requests = data.requests.filter(timestamp => now - timestamp < RATE_LIMIT_WINDOW);
    
    // 빈 기록 제거
    if (data.requests.length === 0 && !data.blocked) {
      rateLimitStore.delete(ip);
    }
  }
}, 5 * 60 * 1000); // 5분마다 정리

module.exports = {
  rateLimit,
  securityHeaders,
  requestSizeLimit,
  suspiciousPatternDetection
};