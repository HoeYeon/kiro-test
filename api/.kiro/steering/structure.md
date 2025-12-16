# 프로젝트 구조

## 디렉토리 구성

```
.
├── server.js              # 애플리케이션 진입점
├── package.json           # 프로젝트 설정 및 의존성
├── .env                   # 환경 변수 (git 제외)
├── database/              # 데이터베이스 관련
│   ├── db.js             # DB 연결 및 설정
│   ├── init.js           # DB 초기화 스크립트
│   ├── seed.js           # 샘플 데이터 생성
│   └── board.db          # SQLite 데이터베이스 파일
├── routes/                # API 라우트
│   ├── posts.js          # 게시글 라우트
│   └── comments.js       # 댓글 라우트
├── middleware/            # Express 미들웨어
│   └── security.js       # 보안 미들웨어
└── utils/                 # 유틸리티 함수
    ├── errorHandler.js   # 에러 처리
    └── validation.js     # 입력 검증
```

## 아키텍처 패턴

### 레이어 구조
1. **라우트 레이어** (`routes/`) - HTTP 요청 처리 및 라우팅
2. **미들웨어 레이어** (`middleware/`) - 요청 전처리 (보안, 검증)
3. **데이터 레이어** (`database/`) - 데이터베이스 연결 및 쿼리
4. **유틸리티 레이어** (`utils/`) - 공통 기능 (검증, 에러 처리)

### 주요 설계 원칙

- **중앙 집중식 에러 처리**: `utils/errorHandler.js`에서 표준화된 에러 응답 생성
- **입력 검증 분리**: `utils/validation.js`에서 모든 입력 데이터 검증 및 sanitization
- **보안 미들웨어 우선 적용**: 라우트 처리 전 보안 검사 수행
- **트랜잭션 기반 데이터 무결성**: 삭제 작업 시 BEGIN/COMMIT/ROLLBACK 사용

## API 엔드포인트 구조

### 게시글 (`/api/posts`)
- `GET /api/posts` - 목록 조회
- `POST /api/posts` - 생성
- `GET /api/posts/:id` - 상세 조회
- `PUT /api/posts/:id` - 수정
- `DELETE /api/posts/:id` - 삭제 (댓글 CASCADE DELETE)

### 댓글 (`/api/posts/:id/comments`)
- `GET /api/posts/:id/comments` - 특정 게시글의 댓글 목록
- `POST /api/posts/:id/comments` - 댓글 생성

### 시스템
- `GET /` - API 정보
- `GET /health` - 헬스 체크

## 데이터베이스 스키마

### posts 테이블
- `id` (INTEGER, PK, AUTO_INCREMENT)
- `title` (TEXT, NOT NULL)
- `content` (TEXT, NOT NULL)
- `author` (TEXT, NOT NULL)
- `created_at` (DATETIME, 한국 시간 +9)
- `updated_at` (DATETIME, 한국 시간 +9)

### comments 테이블
- `id` (INTEGER, PK, AUTO_INCREMENT)
- `post_id` (INTEGER, FK → posts.id, ON DELETE CASCADE)
- `content` (TEXT, NOT NULL)
- `author` (TEXT, NOT NULL)
- `created_at` (DATETIME, 한국 시간 +9)

## 코드 작성 규칙

1. **에러 처리**: 항상 `utils/errorHandler.js`의 함수 사용
2. **입력 검증**: 라우트 핸들러 시작 시 `utils/validation.js` 함수로 검증
3. **데이터베이스 쿼리**: Prepared Statements 사용 (SQL Injection 방지)
4. **로깅**: 중요한 작업(삭제, 에러)은 콘솔 로그 출력
5. **응답 형식**: 성공 시 데이터 객체, 실패 시 `{ error, code, timestamp }` 형식
