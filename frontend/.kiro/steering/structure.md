# 프로젝트 구조

## 디렉토리 구성

```
src/
├── components/       # 재사용 가능한 UI 컴포넌트
├── contexts/         # React Context (전역 상태)
├── hooks/            # 커스텀 훅
├── pages/            # 페이지 컴포넌트 (라우트)
├── services/         # API 통신 로직
├── types/            # TypeScript 타입 정의
├── test/             # 테스트 설정
├── assets/           # 정적 리소스
├── App.tsx           # 루트 컴포넌트
├── main.tsx          # 앱 진입점
└── index.css         # 전역 스타일
```

## 아키텍처 패턴

### 컴포넌트 구조

- **Atomic Design 영향**: 작은 컴포넌트를 조합하여 복잡한 UI 구성
- **Barrel Exports**: `index.ts`를 통한 깔끔한 import 경로
  - `src/components/index.ts`: 모든 공통 컴포넌트 export
  - `src/pages/index.ts`: 모든 페이지 컴포넌트 export
  - `src/hooks/index.ts`: 모든 커스텀 훅 export

### 상태 관리

- **전역 상태**: Context API + useReducer 패턴 (AppContext)
  - 로딩 상태 관리
  - 토스트 알림 관리
  - 전역 에러 관리
- **로컬 상태**: useState 및 커스텀 훅 (useApi)
- **서버 상태**: API 호출 결과를 커스텀 훅으로 관리

### API 레이어

- **서비스 분리**: `services/api.ts`에서 모든 API 로직 관리
- **에러 처리**: 커스텀 ApiError 클래스 및 인터셉터
- **재시도 로직**: `withRetry` 유틸리티
- **캐싱**: SimpleCache 클래스 및 `withCache` 유틸리티
- **타입 안정성**: 모든 API 응답에 TypeScript 타입 적용

### 라우팅

- **React Router 7**: 클라이언트 사이드 라우팅
- **라우트 구조**:
  - `/`: 게시글 목록
  - `/posts/new`: 새 게시글 작성
  - `/posts/:id`: 게시글 상세
  - `/posts/:id/edit`: 게시글 수정

### 에러 처리

- **Error Boundary**: 컴포넌트 레벨 에러 캐치
- **API 에러**: 커스텀 ApiError 클래스로 일관된 에러 처리
- **사용자 피드백**: 토스트 알림으로 에러 메시지 표시

## 네이밍 컨벤션

- **컴포넌트**: PascalCase (예: `Button.tsx`, `PostList.tsx`)
- **훅**: camelCase, `use` 접두사 (예: `useApi.ts`, `usePostApi`)
- **타입/인터페이스**: PascalCase (예: `Post`, `ApiState`)
- **함수/변수**: camelCase (예: `getPosts`, `postData`)
- **상수**: UPPER_SNAKE_CASE (예: `API_BASE_URL`)

## 코드 스타일

- **함수형 컴포넌트**: 모든 컴포넌트는 함수형으로 작성
- **TypeScript**: 모든 파일에 타입 정의 필수
- **명시적 타입**: `type` 또는 `interface` 사용
- **Props 타입**: 인라인 또는 별도 인터페이스 정의
- **Export 방식**: Named export 선호 (index.ts에서 재export)

## 테스트 구조

- **테스트 위치**: `__tests__` 디렉토리 또는 `.test.ts` 파일
- **테스트 설정**: `src/test/setup.ts`에서 전역 설정
- **테스트 환경**: jsdom 사용
