# 기술 스택

## 핵심 기술

- **React 19.2.0**: UI 라이브러리
- **TypeScript 5.9.3**: 타입 안정성
- **Vite 7.2.4**: 빌드 도구 및 개발 서버
- **React Router 7.10.1**: 클라이언트 사이드 라우팅

## 스타일링

- **Tailwind CSS 4.1.18**: 유틸리티 기반 CSS 프레임워크
- 커스텀 테마 설정 (primary, gray 컬러 팔레트)
- 커스텀 애니메이션 (fade-in, slide-up, bounce-subtle)
- 반응형 디자인

## 상태 관리 및 데이터 페칭

- **Context API + useReducer**: 전역 상태 관리 (AppContext)
- **Custom Hooks**: API 호출 및 상태 관리 (useApi, usePostApi, useCommentApi)
- **Axios 1.13.2**: HTTP 클라이언트

## 테스팅

- **Vitest 3.2.4**: 테스트 러너
- **Testing Library**: React 컴포넌트 테스팅
- **jsdom**: DOM 환경 시뮬레이션

## 코드 품질

- **ESLint 9.39.1**: 린팅
- **TypeScript ESLint**: 타입 체크 린팅
- React Hooks 및 React Refresh 플러그인

## 주요 명령어

```bash
# 개발 서버 실행 (http://localhost:5173)
npm run dev

# 프로덕션 빌드
npm run build

# 빌드 미리보기
npm run preview

# 린팅
npm run lint

# 테스트 실행 (watch 모드)
npm test

# 테스트 실행 (단일 실행)
npm run test:run
```

## 개발 환경

- Node.js 환경
- ES Modules 사용 (`"type": "module"`)
- HMR (Hot Module Replacement) 지원
