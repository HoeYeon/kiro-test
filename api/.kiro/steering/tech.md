# 기술 스택

## 런타임 및 프레임워크

- **Node.js** - JavaScript 런타임
- **Express.js v5.2.1** - 웹 프레임워크
- **CommonJS** - 모듈 시스템 (`require`/`module.exports` 사용)

## 데이터베이스

- **SQLite3 v5.1.7** - 경량 관계형 데이터베이스
- WAL 모드 활성화로 성능 최적화
- Foreign Key 제약 조건 활성화
- 데이터베이스 파일 위치: `database/board.db`

## 주요 라이브러리

- **cors v2.8.5** - CORS 처리
- **dotenv v17.2.3** - 환경 변수 관리
- **nodemon v3.1.11** (dev) - 개발 서버 자동 재시작

## 보안 기능

- Rate Limiting (메모리 기반, 15분당 100 요청)
- 보안 헤더 설정 (XSS, Clickjacking 방지)
- SQL Injection 방지 (Prepared Statements)
- 입력 데이터 Sanitization
- 의심스러운 패턴 감지 미들웨어
- 요청 크기 제한 (10MB)

## 공통 명령어

### 서버 실행
```bash
npm start          # 프로덕션 모드
npm run dev        # 개발 모드 (nodemon)
```

### 데이터베이스 관리
```bash
npm run db:init    # 데이터베이스 초기화 (기존 데이터 삭제)
npm run db:seed    # 샘플 데이터 생성
npm run db:reset   # 초기화 + 샘플 데이터 생성
```

### 환경 변수
- `PORT` - 서버 포트 (기본값: 3001)
- `NODE_ENV` - 환경 설정 (development/production)

## 코드 스타일

- 한국어 주석 및 에러 메시지 사용
- 콜백 기반 비동기 처리 (SQLite3 API 특성)
- 명시적 에러 핸들링 및 로깅
- 표준화된 에러 응답 형식 (errorHandler 유틸리티)
