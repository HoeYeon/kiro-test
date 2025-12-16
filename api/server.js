require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ensureSchema, checkDatabaseConnection } = require('./database/db');
const { sendError } = require('./utils/errorHandler');
const { 
  rateLimit, 
  securityHeaders, 
  requestSizeLimit, 
  suspiciousPatternDetection 
} = require('./middleware/security');
const postsRouter = require('./routes/posts');
const commentsRouter = require('./routes/comments');

const app = express();
const PORT = process.env.PORT || 3001;

// 신뢰할 수 있는 프록시 설정 (IP 주소 정확히 가져오기 위함)
app.set('trust proxy', 1);

// 보안 미들웨어 적용
app.use(securityHeaders);
app.use(rateLimit);
app.use(requestSizeLimit);

// CORS 설정
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// JSON 파싱 미들웨어 (크기 제한 및 오류 처리 포함)
app.use(express.json({ 
  limit: '10mb',
  type: 'application/json'
}));

app.use(express.urlencoded({ 
  extended: true,
  limit: '10mb'
}));

// JSON 파싱 오류 처리 미들웨어
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, 400, 'INVALID_REQUEST_FORMAT', 'JSON 형식이 올바르지 않습니다.');
  }
  next(err);
});

// 요청 로깅 미들웨어 (개발 환경에서만)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// 기본 라우트
app.get('/', (req, res) => {
  res.json({ 
    message: '풀스택 게시판 API 서버가 실행 중입니다.',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// 헬스 체크 라우트
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 의심스러운 패턴 감지 (API 라우트 전에 적용)
app.use('/api', suspiciousPatternDetection);

// API 라우트
app.use('/api/posts', postsRouter);
app.use('/api/comments', commentsRouter);

// 404 에러 핸들러
app.use((req, res) => {
  sendError(res, 404, 'POST_NOT_FOUND', '요청한 리소스를 찾을 수 없습니다.');
});

// 전역 에러 핸들러
app.use((err, req, res, next) => {
  console.error('전역 오류 핸들러:', err.stack);
  
  // 이미 응답이 전송된 경우 Express 기본 핸들러에 위임
  if (res.headersSent) {
    return next(err);
  }
  
  sendError(res, 500, 'INTERNAL_SERVER_ERROR', '서버 내부 오류가 발생했습니다.');
});

// 서버 시작 및 데이터베이스 스키마 확인
const startServer = async () => {
  try {
    // 데이터베이스 연결 확인
    await checkDatabaseConnection();
    console.log('데이터베이스 연결 상태 확인 완료');
    
    // 데이터베이스 스키마 확인 및 필요시 생성
    await ensureSchema();
    
    app.listen(PORT, () => {
      console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
    });
  } catch (error) {
    console.error('서버 시작 실패:', error.message);
    console.error('데이터베이스 연결을 확인해주세요.');
    process.exit(1);
  }
};

startServer();

module.exports = app;